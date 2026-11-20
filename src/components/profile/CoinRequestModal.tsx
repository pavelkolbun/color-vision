'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Plus, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { COIN_FILE_MAX_BYTES, submitCoinRequest } from '../../api/coins';
import { ApiError } from '../../api/http';
import { PHOTO_TYPES } from '../../lib/mosaicCrop';
import { EMPTY_PHONE, PhoneInput, toApiPhone, type PhoneValue } from '../PhoneInput';

// Коды стран, которые умеем распознать в номере из профиля. Длинные — первыми: «+375» раньше «+7».
const KNOWN_CODES: { iso: string; code: string }[] = [
  { iso: 'BY', code: '+375' },
  { iso: 'RU', code: '+7' },
];

/** Номер из профиля («+375291234567») → значение PhoneInput. Неизвестный код — пустое поле. */
function phoneFromProfile(phone?: string): PhoneValue {
  const digits = phone?.replace(/[^\d+]/g, '') ?? '';
  const c = KNOWN_CODES.find((k) => digits.startsWith(k.code));
  return c ? { countryIso: c.iso, phoneCode: c.code, number: digits.slice(c.code.length) } : EMPTY_PHONE;
}

type Slot = 'deliveryScreenshot' | 'assembledPhoto' | 'backPhoto';
type Files = Record<Slot, File | null>;
const NO_FILES: Files = { deliveryScreenshot: null, assembledPhoto: null, backPhoto: null };

// Поля ошибок бэкенда → поле формы, рядом с которым показать сообщение.
const FIELD_OF: Record<string, string> = {
  fio: 'name',
  phone: 'phone',
  delivery_screenshot: 'deliveryScreenshot',
  assembled_photo: 'assembledPhoto',
  back_photo: 'backPhoto',
};

const inputClass =
  'h-input input-text w-full rounded-xl border border-input-border bg-white px-4 text-slate-900 outline-none focus:border-purple-600';

/** Квадрат загрузки фото: пустой — «+», заполненный — превью с крестиком. */
const PhotoSlot: React.FC<{
  label: string;
  file: File | null;
  error?: string;
  onPick: (file: File) => void;
  onClear: () => void;
}> = ({ label, file, error, onPick, onClear }) => {
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className="w-28 shrink-0">
      <div
        className={`relative h-28 w-28 overflow-hidden rounded-2xl border ${error ? 'border-rose-400' : 'border-slate-200'} bg-slate-50`}
      >
        {preview ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview} alt={label} className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={onClear}
              aria-label={`Удалить: ${label}`}
              className="absolute top-1.5 right-1.5 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </>
        ) : (
          <label className="flex h-full w-full cursor-pointer items-center justify-center text-purple-700 transition-colors hover:bg-purple-50">
            <Plus className="h-7 w-7" />
            <span className="sr-only">Добавить: {label}</span>
            <input
              type="file"
              accept={PHOTO_TYPES.join(',')}
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = ''; // чтобы повторный выбор того же файла снова вызвал onChange
                if (f) onPick(f);
              }}
            />
          </label>
        )}
      </div>
      <div className="mt-1.5 text-xs leading-snug text-slate-600">{label}</div>
    </div>
  );
};

/** Заявка на именную монетку. В приложении — отдельный экран, в вебе — модалка поверх «Бонусной программы». */
export const CoinRequestModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const { currentUser } = useApp();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState<PhoneValue>(EMPTY_PHONE);
  const [files, setFiles] = useState<Files>(NO_FILES);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  // При каждом открытии — чистая форма с данными из профиля.
  useEffect(() => {
    if (!open) return;
    setFirstName(currentUser?.firstName ?? '');
    setLastName(currentUser?.lastName ?? '');
    setPhone(phoneFromProfile(currentUser?.phone));
    setFiles(NO_FILES);
    setErrors({});
    setFormError(null);
    setSent(false);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !sending && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, sending, onClose]);

  if (!open) return null;

  const phoneDigits = phone.number.replace(/\D/g, '');
  const complete =
    !!firstName.trim() &&
    !!lastName.trim() &&
    phoneDigits.length >= 9 &&
    !!files.deliveryScreenshot &&
    !!files.assembledPhoto &&
    !!files.backPhoto;

  const pick = (slot: Slot) => (file: File) => {
    const error = !PHOTO_TYPES.includes(file.type)
      ? 'Подойдёт фото в формате JPG или PNG'
      : file.size > COIN_FILE_MAX_BYTES
        ? 'Файл больше 10 МБ'
        : null;
    setErrors((e) => ({ ...e, [slot]: error ?? '' }));
    if (!error) setFiles((f) => ({ ...f, [slot]: file }));
  };
  const clear = (slot: Slot) => () => setFiles((f) => ({ ...f, [slot]: null }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complete || sending) return;
    setSending(true);
    setErrors({});
    setFormError(null);
    try {
      await submitCoinRequest({
        fio: `${lastName.trim()} ${firstName.trim()}`,
        phone: toApiPhone(phone),
        deliveryScreenshot: files.deliveryScreenshot,
        assembledPhoto: files.assembledPhoto,
        backPhoto: files.backPhoto,
      });
      setSent(true);
    } catch (err) {
      if (err instanceof ApiError && err.status === 429) {
        setFormError('Слишком много попыток. Подождите минуту и отправьте снова.');
      } else if (err instanceof ApiError && Object.keys(err.fieldErrors).length) {
        const byField: Record<string, string> = {};
        for (const [k, msgs] of Object.entries(err.fieldErrors)) byField[FIELD_OF[k] ?? 'form'] = msgs[0];
        setErrors(byField);
        if (byField.form) setFormError(byField.form);
      } else {
        setFormError(err instanceof Error ? err.message : 'Не удалось отправить заявку');
      }
    } finally {
      setSending(false);
    }
  };

  const fieldError = (key: string) =>
    errors[key] ? <div className="mt-1 text-xs text-rose-600">{errors[key]}</div> : null;

  return (
    <div
      className="animate-in fade-in fixed inset-0 z-50 flex scroll-contained justify-center bg-black/60 p-3 backdrop-blur-sm duration-150 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="coin-request-title"
    >
      <div className="relative my-auto w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          disabled={sending}
          aria-label="Закрыть"
          className="absolute top-5 right-5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-800"
        >
          <X className="h-4 w-4" />
        </button>

        {sent ? (
          <div className="flex flex-col items-center py-4 text-center">
            <CheckCircle2 className="h-16 w-16 text-emerald-500" />
            <h2 id="coin-request-title" className="mt-4 font-display text-lg font-black">
              Заявка отправлена
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Когда заявка будет одобрена, вы получите уведомление, и на ваш баланс будет зачислена монетка.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 h-btn w-full cursor-pointer rounded-btn bg-purple-700 text-sm font-bold text-white transition-colors hover:bg-purple-800"
            >
              Готово
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <h2 id="coin-request-title" className="pr-10 font-display text-lg font-black">
              Получить монетку
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-sm font-bold">Имя</span>
                <input
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  autoComplete="given-name"
                  placeholder="Введите имя"
                  className={inputClass}
                />
                {fieldError('name')}
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-bold">Фамилия</span>
                <input
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  autoComplete="family-name"
                  placeholder="Введите фамилию"
                  className={inputClass}
                />
              </label>
            </div>

            <div>
              <span className="mb-1.5 block text-sm font-bold">Номер телефона</span>
              <PhoneInput value={phone} onChange={setPhone} />
              {fieldError('phone')}
            </div>

            <div>
              <span className="mb-1.5 block text-sm font-bold">Снимок экрана</span>
              <p className="mb-3 text-xs text-slate-500">
                Скриншот с датой доставки алмазной мозаики или картины по номерам.
              </p>
              <PhotoSlot
                label="Дата доставки"
                file={files.deliveryScreenshot}
                error={errors.deliveryScreenshot}
                onPick={pick('deliveryScreenshot')}
                onClear={clear('deliveryScreenshot')}
              />
              {fieldError('deliveryScreenshot')}
            </div>

            <div>
              <span className="mb-1.5 block text-sm font-bold">Фото картины</span>
              <p className="mb-3 text-xs text-slate-500">Выложенная картина и обратная сторона холста.</p>
              <div className="flex gap-3">
                <PhotoSlot
                  label="Картина целиком"
                  file={files.assembledPhoto}
                  error={errors.assembledPhoto}
                  onPick={pick('assembledPhoto')}
                  onClear={clear('assembledPhoto')}
                />
                <PhotoSlot
                  label="Обратная сторона"
                  file={files.backPhoto}
                  error={errors.backPhoto}
                  onPick={pick('backPhoto')}
                  onClear={clear('backPhoto')}
                />
              </div>
              {fieldError('assembledPhoto')}
              {fieldError('backPhoto')}
              <p className="mt-2 text-xs text-slate-500">JPG или PNG, до 10 МБ каждый.</p>
            </div>

            {formError && <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{formError}</div>}

            <button
              type="submit"
              disabled={!complete || sending}
              className="flex h-btn w-full cursor-pointer items-center justify-center gap-2 rounded-btn bg-purple-700 text-sm font-bold text-white transition-colors hover:bg-purple-800 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {sending && <Loader2 className="h-4 w-4 animate-spin" />}
              Отправить
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
