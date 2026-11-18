'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, CloudDownload, Loader2, X } from 'lucide-react';
import { fetchColorSchemes, type MosaicColorScheme } from '../../api/mosaic';
import { plural } from '../../lib/plural';
import { LoadErrorBox, toLoadError, type LoadError } from '../LoadErrorBox';
import { BackButton, ErrorNote, PrimaryButton, StepShell, StepTitle } from './ui';

const CODE_LENGTH = 8;

// ---------- 1. Код ----------

export const CodeStep: React.FC<{ onSubmit: (code: string) => void; busy: boolean; error: string | null }> = ({
  onSubmit,
  busy,
  error,
}) => {
  const [code, setCode] = useState('');
  const [focused, setFocused] = useState(false);

  const change = (value: string) => {
    const next = value.replace(/\D/g, '').slice(0, CODE_LENGTH);
    setCode(next);
    // Код вводится без кнопки, как в макете: проверяем, как только набраны все цифры.
    if (next.length === CODE_LENGTH && next !== code) onSubmit(next);
  };

  return (
    <StepShell step={1} centered>
      <div className="mt-4">
        <h2 className="font-display text-lg font-bold text-slate-900 sm:text-xl">Введите код</h2>
        <p className="mt-3 text-sm text-slate-500">Укажите уникальный код из инструкции к набору</p>
      </div>
      <label className="relative mx-auto mt-6 grid w-full max-w-md grid-cols-8 gap-1.5 sm:gap-2">
        <span className="sr-only">Код из 8 цифр</span>
        {Array.from({ length: CODE_LENGTH }, (_, i) => {
          const active = focused && !busy && i === Math.min(code.length, CODE_LENGTH - 1);
          return (
            <span
              key={i}
              className={`flex aspect-[3/4] items-center justify-center rounded-xl border bg-slate-50 font-input text-2xl font-medium text-slate-900 ${
                active ? 'border-purple-600 ring-2 ring-purple-600/20' : 'border-slate-200'
              } ${error ? 'text-rose-600' : ''}`}
            >
              {code[i] ?? ''}
            </span>
          );
        })}
        <input
          value={code}
          onChange={(e) => change(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          disabled={busy}
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          maxLength={CODE_LENGTH}
          className="absolute inset-0 h-full w-full cursor-text opacity-0"
        />
      </label>
      {busy && (
        <p className="mt-4 flex items-center justify-center gap-2 text-sm">
          <Loader2 className="h-4 w-4 animate-spin" /> Проверяем код…
        </p>
      )}
      <ErrorNote message={error} />
      {error && code.length === CODE_LENGTH && !busy && (
        <button onClick={() => onSubmit(code)} className="mt-3 cursor-pointer text-sm font-bold underline">
          Проверить ещё раз
        </button>
      )}
    </StepShell>
  );
};

// ---------- 2. Стиль ----------

export const StyleStep: React.FC<{
  selectedId: number | null;
  onSelect: (id: number) => void;
  onBack: () => void;
  onNext: () => void;
  busy: boolean;
  error: string | null;
}> = ({ selectedId, onSelect, onBack, onNext, busy, error }) => {
  const [schemes, setSchemes] = useState<MosaicColorScheme[] | null>(null);
  const [loadError, setLoadError] = useState<LoadError | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoadError(null);
    fetchColorSchemes()
      .then((list) => !cancelled && setSchemes(list))
      .catch((e) => !cancelled && setLoadError(toLoadError(e)));
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  // Выбор по умолчанию — первая схема, чтобы «Продолжить» сразу было доступно.
  useEffect(() => {
    if (schemes?.length && !schemes.some((s) => s.id === selectedId)) onSelect(schemes[0].id);
  }, [schemes, selectedId, onSelect]);

  return (
    <StepShell
      step={2}
      onBack={onBack}
      footer={
        <>
          <BackButton onClick={onBack} disabled={busy} />
          <PrimaryButton onClick={onNext} busy={busy} disabled={!selectedId}>
            Продолжить
          </PrimaryButton>
        </>
      }
    >
      <StepTitle title="Выберите стиль" subtitle="Стиль влияет на цветопередачу вашей мозаики" />
      {loadError ? (
        <LoadErrorBox error={loadError} title="Не удалось загрузить стили" onRetry={() => setReloadKey((k) => k + 1)} />
      ) : !schemes ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="aspect-[4/5] animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      ) : schemes.length === 0 ? (
        <p className="rounded-2xl bg-slate-50 p-6 text-center text-sm text-slate-500">
          Стили временно недоступны. Попробуйте позже.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {schemes.map((s) => {
            const active = s.id === selectedId;
            return (
              <button
                key={s.id}
                onClick={() => onSelect(s.id)}
                aria-pressed={active}
                className={`cursor-pointer rounded-2xl border p-2.5 text-center transition-colors ${
                  active
                    ? 'border-purple-600 bg-purple-50 text-purple-800 ring-2 ring-purple-600/20'
                    : 'border-slate-200 bg-white text-slate-900 hover:border-slate-300'
                }`}
              >
                <div className="aspect-square overflow-hidden rounded-xl bg-slate-100">
                  {s.imageUrl && <img src={s.imageUrl} alt="" className="h-full w-full object-cover" />}
                </div>
                <div className="mt-2.5 text-sm font-bold">{s.title}</div>
              </button>
            );
          })}
        </div>
      )}
      <ErrorNote message={error} />
    </StepShell>
  );
};

// ---------- 3. Советы ----------

const TIPS = {
  good: ['Крупный план, хорошо видно лицо', 'Детализированный, неоднородный фон', 'Чёткий фокус и хорошее освещение'],
  bad: ['Однотонный фон без деталей', 'Мелкий объект или фото в полный рост', 'Размытое или тёмное фото'],
};

export const TipsStep: React.FC<{ onBack: () => void; onNext: () => void }> = ({ onBack, onNext }) => (
  <StepShell
    step={3}
    onBack={onBack}
    footer={
      <>
        <BackButton onClick={onBack} />
        <PrimaryButton onClick={onNext}>Выбрать фото</PrimaryButton>
      </>
    }
  >
    <StepTitle
      title="Как выбрать фотографию?"
      subtitle="Используйте фото крупным планом, где хорошо видно лицо. Сложный фон — лучший вариант."
    />
    <div className="grid gap-3 sm:grid-cols-2">
      {(['good', 'bad'] as const).map((kind) => (
        <div key={kind} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-slate-900">
          <div className="mb-3 flex items-center gap-2 font-bold">
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-full text-white ${
                kind === 'good' ? 'bg-green-600' : 'bg-rose-600'
              }`}
            >
              {kind === 'good' ? <Check className="h-5 w-5" /> : <X className="h-5 w-5" />}
            </span>
            {kind === 'good' ? 'Подойдёт' : 'Не подойдёт'}
          </div>
          <ul className="space-y-1.5 text-sm text-slate-700">
            {TIPS[kind].map((t) => (
              <li key={t}>• {t}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  </StepShell>
);

// ---------- 5. Варианты ----------

export const VariantsStep: React.FC<{
  variants: string[];
  selected: string;
  onSelect: (url: string) => void;
  aspect: number;
  onBack: () => void;
  onNext: () => void;
  busy: boolean;
  error: string | null;
}> = ({ variants, selected, onSelect, aspect, onBack, onNext, busy, error }) => (
  <StepShell
    step={5}
    onBack={onBack}
    footer={
      <>
        <BackButton onClick={onBack} disabled={busy} />
        <PrimaryButton onClick={onNext} busy={busy}>
          Продолжить
        </PrimaryButton>
      </>
    }
  >
    <StepTitle
      title="Выберите вариант"
      subtitle={`Доступно ${variants.length} ${plural(variants.length, ['вариант', 'варианта', 'вариантов'])} генерации`}
    />
    <div className="mx-auto w-4/5 max-w-sm overflow-hidden rounded-2xl bg-slate-100" style={{ aspectRatio: aspect }}>
      <img src={selected} alt="Выбранный вариант мозаики" className="h-full w-full object-cover" />
    </div>
    <ScrollStrip>
      {variants.map((url, i) => (
        <button
          key={url}
          onClick={() => onSelect(url)}
          aria-label={`Вариант ${i + 1}`}
          aria-pressed={url === selected}
          className={`h-16 w-14 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 ${
            url === selected ? 'border-purple-600' : 'border-transparent opacity-80 hover:opacity-100'
          }`}
        >
          <img src={url} alt="" className="h-full w-full object-cover" />
        </button>
      ))}
    </ScrollStrip>
    <ErrorNote message={error} />
  </StepShell>
);

/**
 * Горизонтальная лента со своей полосой прокрутки, видимой всегда: нативную macOS и мобильные браузеры
 * прячут, пока лента не прокручивается. Ползунок можно тянуть, по дорожке — кликать.
 */
const ScrollStrip: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const listRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; scroll: number } | null>(null);
  const [bar, setBar] = useState({ size: 1, pos: 0 });

  const measure = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setBar({ size: el.clientWidth / el.scrollWidth, pos: max > 0 ? el.scrollLeft / max : 0 });
  }, []);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    // Ширина ленты меняется и по мере загрузки превью.
    [...el.children].forEach((c) => ro.observe(c));
    return () => ro.disconnect();
  }, [measure, children]);

  // Переводит сдвиг по дорожке (px) в сдвиг ленты.
  const ratio = () => {
    const el = listRef.current!;
    const track = trackRef.current!.clientWidth;
    return (el.scrollWidth - el.clientWidth) / (track * (1 - bar.size) || 1);
  };

  const onTrackDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = listRef.current;
    const track = trackRef.current;
    if (!el || !track) return;
    track.setPointerCapture(e.pointerId);
    const rect = track.getBoundingClientRect();
    const thumbLeft = rect.left + bar.pos * rect.width * (1 - bar.size);
    const thumbRight = thumbLeft + bar.size * rect.width;
    // Клик мимо ползунка — центрируем его под курсором, затем тянем.
    if (e.clientX < thumbLeft || e.clientX > thumbRight) {
      el.scrollLeft = (e.clientX - rect.left - (bar.size * rect.width) / 2) * ratio();
    }
    drag.current = { x: e.clientX, scroll: el.scrollLeft };
  };
  const onTrackMove = (e: React.PointerEvent) => {
    if (!drag.current || !listRef.current) return;
    listRef.current.scrollLeft = drag.current.scroll + (e.clientX - drag.current.x) * ratio();
  };
  const onTrackUp = () => {
    drag.current = null;
  };

  const scrollable = bar.size < 1;
  return (
    <div className="mt-4">
      <div
        ref={listRef}
        onScroll={measure}
        className="flex [scrollbar-width:none] gap-2 overflow-x-auto [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
      {scrollable && (
        <div
          ref={trackRef}
          onPointerDown={onTrackDown}
          onPointerMove={onTrackMove}
          onPointerUp={onTrackUp}
          onPointerCancel={onTrackUp}
          className="mt-3 cursor-pointer touch-none py-1"
        >
          <div className="relative h-1 rounded-full bg-slate-200">
            <div
              className="absolute inset-y-0 rounded-full bg-purple-600"
              style={{ width: `${bar.size * 100}%`, left: `${bar.pos * (1 - bar.size) * 100}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

// ---------- 6. Email ----------

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const EmailStep: React.FC<{
  initial: string;
  onBack: () => void;
  onSubmit: (email: string) => void;
  busy: boolean;
  error: string | null;
}> = ({ initial, onBack, onSubmit, busy, error }) => {
  const [email, setEmail] = useState(initial);
  const valid = EMAIL_RE.test(email.trim());
  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (valid && !busy) onSubmit(email.trim());
  };

  return (
    <StepShell
      step={6}
      onBack={onBack}
      centered
      footer={
        <>
          <BackButton onClick={onBack} disabled={busy} />
          <PrimaryButton onClick={submit} disabled={!valid} busy={busy}>
            Продолжить
          </PrimaryButton>
        </>
      }
    >
      <form onSubmit={submit} className="mx-auto mt-4 w-full max-w-md">
        <h2 className="font-display text-lg font-bold text-slate-900 sm:text-xl">Введите email</h2>
        <p className="mt-3 text-sm text-slate-500">На этот адрес мы отправим готовую инструкцию</p>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Введите email"
          autoComplete="email"
          maxLength={254}
          className="mt-6 h-input w-full rounded-xl border border-input-border bg-white px-4 font-input text-base text-slate-900 outline-none placeholder:text-placeholder focus:border-purple-700"
        />
        <ErrorNote message={error} />
      </form>
    </StepShell>
  );
};

// ---------- 7. Готово ----------

export const DoneStep: React.FC<{
  email: string | null;
  pdfUrl: string;
  deliveryFailed: boolean;
  onFinish: () => void;
  busy: boolean;
}> = ({ email, pdfUrl, deliveryFailed, onFinish, busy }) => (
  <StepShell
    step={7}
    centered
    footer={
      <PrimaryButton onClick={onFinish} busy={busy}>
        Закончить
      </PrimaryButton>
    }
  >
    <div className="mt-4">
      <h2 className="font-display text-lg font-bold text-slate-900 sm:text-xl">Готово!</h2>
      <p className="mt-3 text-sm text-slate-500">
        {deliveryFailed
          ? `Не удалось отправить инструкцию на ${email ?? 'вашу почту'}. Скачайте PDF ниже.`
          : 'Инструкция отправлена на вашу почту'}
      </p>
    </div>
    <a
      href={pdfUrl}
      target="_blank"
      rel="noopener noreferrer"
      download
      className="mx-auto mt-6 flex w-full max-w-md items-center justify-center gap-3 rounded-2xl border-2 border-green-700 bg-green-50 py-10 text-lg font-bold text-green-700 transition-colors hover:bg-green-100"
    >
      <CloudDownload className="h-12 w-12" />
      Скачать PDF
    </a>
  </StepShell>
);
