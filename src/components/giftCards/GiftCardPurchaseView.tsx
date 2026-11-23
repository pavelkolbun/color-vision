'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '../../context/AppContext';
import { Loader2, AlertCircle, Plus, Pencil, Info, Smartphone, Mail, Zap, CalendarClock } from 'lucide-react';
import { ApiError } from '../../api/http';
import {
  getGiftCardNominals,
  purchaseGiftCard,
  type GiftCardDelivery,
  type GiftCardNominal,
} from '../../api/giftCards';
import { goToPayment, newIdempotencyKey } from '../checkout/payment';
import { LoadErrorBox, toLoadError, type LoadError } from '../LoadErrorBox';
import { fromLocalInputs, formatLongDate, nextTimeSlot, toDateInputValue } from '../../lib/dateTime';
import { DatePicker } from '../DatePicker';
import { TimeSelect } from '../TimeSelect';

const TIME_STEP = 15;
import { PhoneInput, EMPTY_PHONE, toApiPhone } from '../PhoneInput';
import { GiftGreetingModal, type GiftGreeting } from '../GiftGreetingModal';
import { formatPrice } from '../../lib/format';
import { GiftCardsBackLink } from './GiftCardsBackLink';

export const GiftCardPurchaseView: React.FC = () => {
  const { isLoggedIn, setIsAuthModalOpen } = useApp();
  const router = useRouter();

  // Номиналы — с сервера: у каждого свой gift_card_id и картинка.
  const [nominals, setNominals] = useState<GiftCardNominal[] | null>(null);
  const [nominalsError, setNominalsError] = useState<LoadError | null>(null);
  const [nominalsKey, setNominalsKey] = useState(0);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  useEffect(() => {
    let alive = true;
    setNominalsError(null);
    getGiftCardNominals()
      .then((list) => {
        if (!alive) return;
        setNominals(list);
        // По умолчанию — 3 000 ₽, как было в макете; если такого номинала нет — первый.
        setSelectedId((cur) => cur ?? (list.find((n) => n.amount === 3000) ?? list[0])?.id ?? null);
      })
      .catch((e) => alive && setNominalsError(toLoadError(e)));
    return () => {
      alive = false;
    };
  }, [nominalsKey]);
  const selected = nominals?.find((n) => n.id === selectedId) ?? null;

  const [recipientName, setRecipientName] = useState('');
  const [delivery, setDelivery] = useState<GiftCardDelivery>('phone');
  const [recipientPhone, setRecipientPhone] = useState(EMPTY_PHONE);
  const [recipientEmail, setRecipientEmail] = useState('');
  const recipientContact = delivery === 'phone' ? toApiPhone(recipientPhone) : recipientEmail;
  const [sendMode, setSendMode] = useState<'now' | 'scheduled'>('now');
  const [sendDate, setSendDate] = useState('');
  const [sendTime, setSendTime] = useState('');
  // «Сегодня» зависит от таймзоны пользователя — считаем только на клиенте, иначе расхождение при гидрации.
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => setToday(new Date()), []);
  const [greetingMessage, setGreetingMessage] = useState('');
  const [senderName, setSenderName] = useState('');
  const [isGreetingOpen, setIsGreetingOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Ключ идемпотентности живёт, пока не изменились данные покупки: повтор после сбоя сети не создаст
  // второй платёж, а покупка с другими данными получит новый ключ.
  const idempotency = useRef<{ payload: string; key: string } | null>(null);

  const handlePurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || !selected) return;
    // Покупка — только для вошедших (эндпоинт /users/me/*). Форма сохранится: компонент не размонтируется.
    if (!isLoggedIn) {
      setIsAuthModalOpen(true);
      return;
    }

    let sendAt: string | null = null;
    if (sendMode === 'scheduled') {
      if (!sendDate || !sendTime) {
        setError('Выберите дату и время отправки.');
        return;
      }
      const at = fromLocalInputs(sendDate, sendTime);
      if (Number.isNaN(at.getTime()) || at.getTime() <= Date.now()) {
        setError('Выберите дату и время в будущем.');
        return;
      }
      sendAt = at.toISOString();
    }

    const order = {
      giftCardId: selected.id,
      delivery,
      recipientContact,
      sendAt,
      recipientName,
      greetingMessage,
      senderName,
    };
    const payload = JSON.stringify(order);
    if (idempotency.current?.payload !== payload) idempotency.current = { payload, key: newIdempotencyKey() };

    setIsSubmitting(true);
    setError(null);
    try {
      // Дальше — форма провайдера (полный переход), спиннер остаётся до ухода со страницы.
      goToPayment(await purchaseGiftCard({ ...order, idempotencyKey: idempotency.current.key }), router.push);
    } catch (err) {
      setIsSubmitting(false);
      setError(
        err instanceof ApiError && !err.isNetwork
          ? err.firstError()
          : 'Нет соединения с сервером. Проверьте интернет и попробуйте ещё раз.',
      );
    }
  };

  const hasGreeting = Boolean(recipientName || greetingMessage || senderName);

  const handleGreetingSave = (g: GiftGreeting) => {
    setRecipientName(g.recipientName);
    setGreetingMessage(g.greetingMessage);
    setSenderName(g.senderName);
    setIsGreetingOpen(false);
  };

  // Границы выбора — от текущего момента в таймзоне пользователя. Блок «по расписанию» рендерится
  // только после действия пользователя, т.е. на клиенте, поэтому new Date() здесь не ломает гидрацию.
  const schedule = (() => {
    if (sendMode !== 'scheduled') return null;
    const now = new Date();
    const todayMinTime = nextTimeSlot(now, TIME_STEP);
    const todayValue = toDateInputValue(now);
    const minDate = todayMinTime ? now : new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    return { todayValue, todayMinTime: todayMinTime ?? undefined, minDate };
  })();

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8 pb-20 sm:px-6">
      <form onSubmit={handlePurchase} className="space-y-6">
        <GiftCardsBackLink />

        {/* Header */}
        <div className="space-y-1">
          <h1 className="font-display text-xl font-black text-slate-900 sm:text-2xl">
            Подарочная карта Color Vision of Life
          </h1>
          <p className="text-xs text-slate-500">
            Подарите возможность собрать картину по любому снимку. Сертификат действует 1 год на весь ассортимент.
          </p>
        </div>

        {/* Virtual Card Preview */}
        <div className="relative aspect-[656/368] w-full overflow-hidden bg-slate-100">
          {/* Картинки всех номиналов грузятся сразу и лежат стопкой — при переключении меняется только
              видимость, без перезагрузки и без мелькания локального фона. Одинаковые URL — один <img>.
              Пока картинка не загрузилась — нейтральная подложка. */}
          {[...new Set(nominals?.map((n) => n.imageUrl).filter(Boolean))].map((url) => (
            <img
              key={url}
              src={url}
              alt={url === selected?.imageUrl ? `Подарочная карта на ${formatPrice(selected.amount)}` : ''}
              aria-hidden={url !== selected?.imageUrl}
              className={`absolute inset-0 h-full w-full object-cover ${url === selected?.imageUrl ? 'opacity-100' : 'opacity-0'}`}
              onError={(e) => (e.currentTarget.style.display = 'none')}
            />
          ))}
        </div>

        {/* Select Denomination */}
        <div className="space-y-2">
          <label className="block text-xs font-bold tracking-wider text-slate-800 uppercase">1. Номинал карты</label>
          {nominalsError ? (
            <LoadErrorBox
              error={nominalsError}
              title="Не удалось загрузить номиналы"
              onRetry={() => setNominalsKey((k) => k + 1)}
            />
          ) : !nominals ? (
            <div className="grid grid-cols-4 gap-2" aria-busy="true">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-btn animate-pulse rounded-xl bg-slate-100" />
              ))}
            </div>
          ) : nominals.length === 0 ? (
            <p className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
              Подарочные карты сейчас недоступны. Загляните позже.
            </p>
          ) : (
            <div className="grid grid-cols-4 gap-2">
              {nominals.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setSelectedId(n.id)}
                  className={`h-btn cursor-pointer rounded-xl border px-3 text-center font-input text-amount font-bold transition-all ${
                    selectedId === n.id
                      ? 'border-purple-600 bg-purple-600 text-white shadow-md shadow-purple-600/20'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {formatPrice(n.amount)}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Delivery Method */}
        <div className="space-y-3">
          <label className="block text-xs font-bold tracking-wider text-slate-800 uppercase">
            2. Как вы хотите отправить подарочную карту?
          </label>
          <div role="radiogroup" aria-label="Способ отправки" className="grid grid-cols-2 gap-2">
            {(
              [
                { value: 'phone', label: 'На телефон', Icon: Smartphone },
                { value: 'email', label: 'На Email', Icon: Mail },
              ] as const
            ).map(({ value, label, Icon }) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={delivery === value}
                onClick={() => setDelivery(value)}
                className={`flex h-btn cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 text-sm font-bold transition-all ${
                  delivery === value
                    ? 'border-purple-600 bg-purple-600 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <div className="space-y-1.5">
            {delivery === 'phone' ? (
              <PhoneInput
                key="phone"
                required
                value={recipientPhone}
                onChange={setRecipientPhone}
                aria-label="Телефон получателя"
                aria-describedby="gift-delivery-hint"
              />
            ) : (
              <input
                key="email"
                type="email"
                required
                autoComplete="email"
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                placeholder="Email получателя *"
                aria-label="Email получателя"
                aria-describedby="gift-delivery-hint"
                className="h-input w-full rounded-xl border border-input-border bg-white px-3.5 input-text text-slate-900 transition-colors outline-none focus:border-purple-600"
              />
            )}
            <p id="gift-delivery-hint" className="flex items-start gap-1.5 text-xs text-slate-500">
              <Info className="mt-px h-4 w-4 shrink-0" />
              <span>
                {delivery === 'phone'
                  ? 'Получателю придёт SMS со ссылкой на активацию подарочной карты'
                  : 'На указанный email придёт PDF письмо'}
              </span>
            </p>
          </div>
        </div>

        {/* Send Time */}
        <div className="space-y-3">
          <label className="block text-xs font-bold tracking-wider text-slate-800 uppercase">3. Когда отправить?</label>
          <div role="radiogroup" aria-label="Когда отправить" className="grid grid-cols-2 gap-2">
            {(
              [
                { value: 'now', label: 'Сейчас', Icon: Zap },
                { value: 'scheduled', label: 'Выбрать дату и время', Icon: CalendarClock },
              ] as const
            ).map(({ value, label, Icon }) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={sendMode === value}
                onClick={() => setSendMode(value)}
                className={`flex h-btn cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 text-sm font-bold transition-all ${
                  sendMode === value
                    ? 'border-purple-600 bg-purple-600 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {sendMode === 'now' ? (
            <p className="flex items-start gap-1.5 text-xs text-slate-500">
              <Info className="mt-px h-4 w-4 shrink-0" />
              <span>
                {delivery === 'phone' ? 'Отправим карту по СМС' : 'Отправим карту на электронный адрес'}
                {today && <> сегодня, {formatLongDate(today)}, сразу после покупки</>}
              </span>
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <DatePicker
                value={sendDate}
                onChange={(d) => {
                  setSendDate(d);
                  const min = d === schedule.todayValue ? schedule.todayMinTime : undefined;
                  if (min && sendTime && sendTime < min) setSendTime('');
                }}
                min={schedule.minDate}
                aria-label="Дата отправки"
              />
              <TimeSelect
                value={sendTime}
                onChange={setSendTime}
                min={sendDate === schedule.todayValue ? schedule.todayMinTime : undefined}
                stepMinutes={TIME_STEP}
                required
                aria-label="Время отправки"
              />
            </div>
          )}
        </div>

        {/* Greeting */}
        <div className="space-y-2">
          {hasGreeting && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
              {recipientName && <p className="text-center font-bold">{recipientName},</p>}
              {greetingMessage && <p className="text-center whitespace-pre-line">{greetingMessage}</p>}
              {senderName && <p className="mt-1 text-right text-slate-500">{senderName}</p>}
            </div>
          )}
          <button
            type="button"
            onClick={() => setIsGreetingOpen(true)}
            className="flex h-btn cursor-pointer items-center gap-2 rounded-btn bg-accent px-6 text-xs font-extrabold tracking-wide text-white shadow-xl shadow-accent/25 transition-all hover:brightness-95 sm:text-sm"
          >
            {hasGreeting ? <Pencil className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            <span>{hasGreeting ? 'Изменить поздравление' : 'Добавить поздравление'}</span>
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700"
          >
            <AlertCircle className="mt-px h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Submit */}
        <div className="flex items-center justify-between border-t border-slate-200 pt-2">
          <div>
            <div className="text-[11px] text-slate-500">Сумма к оплате:</div>
            <div className="price text-xl">{selected ? formatPrice(selected.amount) : '—'}</div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || !selected}
            className="flex h-btn cursor-pointer items-center gap-2 rounded-btn bg-purple-600 px-6 text-xs font-extrabold tracking-wide text-white shadow-xl shadow-purple-600/25 transition-all hover:bg-purple-700 disabled:cursor-wait disabled:opacity-70 sm:text-sm"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>
              {isSubmitting ? 'Переходим к оплате…' : error ? 'Повторить оплату' : 'Оплатить и отправить карту'}
            </span>
          </button>
        </div>
      </form>

      <GiftGreetingModal
        open={isGreetingOpen}
        initial={{ recipientName, greetingMessage, senderName }}
        onSave={handleGreetingSave}
        onClose={() => setIsGreetingOpen(false)}
      />
    </div>
  );
};
