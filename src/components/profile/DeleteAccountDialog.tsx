'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { ApiError } from '../../api/http';
import type { OtpChallenge } from '../../api/auth';
import { sendDeletionCode, verifyDeletionCode } from '../../api/users';

const SEND_ERROR = 'Не удалось отправить код. Попробуйте позже.';

const resendSeconds = (ch: OtpChallenge) => {
  const fromServer = ch.resend_available_at
    ? Math.ceil((Date.parse(ch.resend_available_at) - Date.now()) / 1000)
    : ch.retry_after_seconds;
  return Math.max(0, fromServer || 60);
};

const formatTimer = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

interface Props {
  bonusPoints: number;
  onClose: () => void;
  /** Вызывается после успешного verify (204): сессия на сервере уже удалена. */
  onDeleted: () => void;
}

/** Подтверждение удаления аккаунта OTP-кодом на текущий номер (ТЗ: deletion/send → deletion/verify). */
export const DeleteAccountDialog = ({ bonusPoints, onClose, onDeleted }: Props) => {
  const [operationId, setOperationId] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [resendIn, setResendIn] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const requestCode = async () => {
    setIsSending(true);
    setError(null);
    try {
      const ch = await sendDeletionCode();
      setOperationId(ch.operation_id);
      setResendIn(resendSeconds(ch));
      setCode('');
    } catch (e) {
      // 429/422 несут осмысленный текст сервера (лимит отправок и т.п.); сеть/5xx — общий текст.
      const status = e instanceof ApiError ? e.status : 0;
      setError(status === 422 || status === 429 ? (e as ApiError).firstError() : SEND_ERROR);
    } finally {
      setIsSending(false);
    }
  };

  // Код отправляем сразу при открытии. Ref — чтобы StrictMode (двойной эффект в dev) не слал два SMS.
  const sentOnOpen = useRef(false);
  useEffect(() => {
    if (sentOnOpen.current) return;
    sentOnOpen.current = true;
    requestCode();
  }, []);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!operationId || !code.trim()) return;
    setIsVerifying(true);
    setError(null);
    try {
      await verifyDeletionCode(operationId, code.trim());
      onDeleted();
    } catch (err) {
      setError(
        err instanceof ApiError && !err.isNetwork
          ? err.firstError('code')
          : 'Нет соединения с сервером. Проверьте интернет и попробуйте снова.',
      );
      setIsVerifying(false);
    }
  };

  const busy = isSending || isVerifying;

  return (
    <div
      className="animate-in fade-in fixed inset-0 z-60 flex scroll-contained justify-center bg-black/60 p-4 backdrop-blur-xs duration-150"
      role="dialog"
      aria-modal="true"
    >
      <form
        onSubmit={handleConfirm}
        className="my-auto w-full max-w-md space-y-4 rounded-3xl border border-rose-300 bg-white p-6 shadow-2xl"
      >
        <div className="flex items-center gap-3 text-rose-600">
          <AlertTriangle className="h-6 w-6 flex-shrink-0" />
          <h3 className="text-base font-bold text-slate-900">Удаление учетной записи</h3>
        </div>

        <p className="text-xs leading-relaxed text-slate-600">
          Внимание! Удаление учетной записи приведет к безвозвратной утрате накопленных бонусных баллов ({bonusPoints}{' '}
          алмазиков), истории генераций, избранного и списков желаний.
        </p>

        <div>
          <label htmlFor="delete-otp" className="mb-1 block text-xs font-semibold text-slate-700">
            {operationId ? 'Для подтверждения введите код из SMS:' : 'Отправляем код на ваш номер…'}
          </label>
          <input
            id="delete-otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            disabled={!operationId || isVerifying}
            className="h-input w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-center font-mono font-bold tracking-[0.3em] text-slate-900 outline-none focus:border-rose-500 disabled:opacity-50"
          />
          {error && <p className="mt-1.5 text-xs font-semibold text-rose-600">{error}</p>}
          <div className="mt-2 text-center text-xs">
            {resendIn > 0 ? (
              <span className="font-mono text-slate-500">Повторно через {formatTimer(resendIn)}</span>
            ) : (
              <button
                type="button"
                onClick={requestCode}
                disabled={busy}
                className="cursor-pointer font-bold text-rose-600 hover:text-rose-700 disabled:opacity-50"
              >
                {isSending ? 'Отправляем…' : operationId ? 'Отправить код повторно' : 'Отправить код'}
              </button>
            )}
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isVerifying}
            className="h-btn flex-1 cursor-pointer rounded-xl bg-slate-100 text-xs font-bold text-slate-700"
          >
            Отмена
          </button>
          <button
            type="submit"
            disabled={!operationId || !code.trim() || busy}
            className="h-btn flex-1 cursor-pointer rounded-xl bg-rose-600 text-xs font-bold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isVerifying ? 'Удаляем…' : 'Удалить навсегда'}
          </button>
        </div>
      </form>
    </div>
  );
};
