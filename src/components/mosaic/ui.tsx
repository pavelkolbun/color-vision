'use client';

import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, Loader2 } from 'lucide-react';
import { ApiError } from '../../api/http';

export const TOTAL_STEPS = 7;

/** Сообщение для пользователя: технические ошибки (5xx) не показываем как есть (ТЗ 2.4). */
export function friendlyError(e: unknown, fallback: string, field?: string): string {
  if (e instanceof ApiError) {
    if (e.isNetwork) return e.message;
    if (e.status >= 500) return fallback;
    return e.firstError(field) || fallback;
  }
  return fallback;
}

/** Фиолетовый экран мастера: шапка «← Мозаика по фото · Шаг N из 7», контент, кнопки снизу. */
export const StepShell: React.FC<{
  step?: number;
  onBack?: () => void;
  footer?: React.ReactNode;
  centered?: boolean;
  children: React.ReactNode;
}> = ({ step, onBack, footer, centered, children }) => (
  <div className="mx-auto w-full max-w-xl sm:px-4 sm:py-8">
    <section className="flex min-h-[calc(100dvh-180px)] flex-col bg-gradient-to-b from-purple-500 via-purple-400 to-fuchsia-200 px-4 pt-4 pb-6 text-white sm:min-h-[720px] sm:rounded-[32px] sm:px-6">
      <header className="grid grid-cols-[40px_1fr_auto] items-center gap-2">
        {onBack ? (
          <button
            onClick={onBack}
            aria-label="Назад"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-white/15"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
        ) : (
          <span />
        )}
        <h1 className="text-center text-lg font-bold">Мозаика по фото</h1>
        {step ? (
          <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold whitespace-nowrap text-purple-700">
            Шаг {step} из {TOTAL_STEPS}
          </span>
        ) : (
          <span className="w-10" />
        )}
      </header>
      <div className={`mt-8 flex flex-1 flex-col ${centered ? 'text-center' : ''}`}>{children}</div>
      {footer && <div className="mt-6 flex gap-3">{footer}</div>}
    </section>
  </div>
);

export const StepTitle: React.FC<{ title: string; subtitle?: React.ReactNode }> = ({ title, subtitle }) => (
  <div className="mb-5">
    <h2 className="text-2xl font-extrabold">{title}</h2>
    {subtitle && <p className="mt-2 text-sm leading-snug text-white/90">{subtitle}</p>}
  </div>
);

export const BackButton: React.FC<{ onClick: () => void; disabled?: boolean }> = ({ onClick, disabled }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className="flex h-btn cursor-pointer items-center gap-2 rounded-full bg-white/90 px-5 text-sm font-bold text-purple-700 transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
  >
    <ArrowLeft className="h-4 w-4" />
    Назад
  </button>
);

export const PrimaryButton: React.FC<{
  onClick?: () => void;
  disabled?: boolean;
  busy?: boolean;
  type?: 'button' | 'submit';
  children: React.ReactNode;
}> = ({ onClick, disabled, busy, type = 'button', children }) => (
  <button
    type={type}
    onClick={onClick}
    disabled={disabled || busy}
    className="flex h-btn flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-purple-700 px-5 text-sm font-bold text-white transition-colors hover:bg-purple-800 disabled:cursor-not-allowed disabled:bg-slate-300/70 disabled:text-white/80"
  >
    {busy && <Loader2 className="h-4 w-4 animate-spin" />}
    {children}
  </button>
);

export const ErrorNote: React.FC<{ message: string | null }> = ({ message }) =>
  message ? (
    <div role="alert" className="mt-4 flex items-start gap-2 rounded-2xl bg-white p-3 text-left text-sm text-rose-700">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  ) : null;

const LONG_WAIT_MS = 5 * 60 * 1000;

/**
 * Модалка ожидания генерации. Бэкенд процент не отдаёт — показываем оценку по прошедшему времени,
 * которая асимптотически подходит к 95 % и не «доходит» до конца раньше реального результата.
 */
export const ProgressModal: React.FC<{
  title: string;
  startedAt: number;
  failed?: { message: string; onRetry: () => void; onClose: () => void; retrying: boolean };
  offline?: boolean;
}> = ({ title, startedAt, failed, offline }) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (failed) return;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [failed]);

  const elapsed = Math.max(0, now - startedAt);
  const percent = Math.min(95, Math.round(95 * (1 - Math.exp(-elapsed / 60000))));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal>
      <div className="w-full max-w-md rounded-3xl bg-white p-6 text-center text-slate-900">
        <h3 className="text-xl font-extrabold">{failed ? 'Не удалось завершить генерацию' : title}</h3>
        {failed ? (
          <>
            <p className="mt-2 text-sm text-slate-600">{failed.message}</p>
            <div className="mt-5 flex gap-3">
              <button
                onClick={failed.onClose}
                disabled={failed.retrying}
                className="h-btn flex-1 cursor-pointer rounded-full bg-slate-100 px-4 text-sm font-bold text-slate-700 hover:bg-slate-200 disabled:opacity-60"
              >
                Закрыть
              </button>
              <PrimaryButton onClick={failed.onRetry} busy={failed.retrying}>
                Повторить
              </PrimaryButton>
            </div>
          </>
        ) : (
          <>
            <p className="mt-2 text-sm text-slate-600">Пожалуйста, подождите, мы создаём вашу мозаику</p>
            <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-purple-700 transition-all duration-500"
                style={{ width: `${percent}%` }}
              />
            </div>
            <p className="mt-2 text-sm font-bold text-purple-700">{percent}%</p>
            {elapsed > LONG_WAIT_MS && (
              <p className="mt-3 text-xs text-slate-500">
                Генерация занимает больше времени, чем обычно. Вы можете дождаться результата или вернуться в приложение
                позднее.
              </p>
            )}
            {offline && (
              <p className="mt-3 text-xs text-rose-600">Нет связи с сервером. Продолжаем проверять результат…</p>
            )}
          </>
        )}
      </div>
    </div>
  );
};
