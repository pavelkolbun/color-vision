'use client';

import React, { useState } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import { ApiError } from '../../api/http';
import { sendPhoneChangeCode, verifyPhoneChangeCode } from '../../api/users';
import { formatTimer, useOtpResend } from '../../hooks/useOtpResend';
import { EMPTY_PHONE, PhoneInput, formatPhone, isPhoneComplete, toApiPhone } from '../PhoneInput';

const SEND_ERROR = 'Не удалось отправить код. Попробуйте позже.';
const NETWORK_ERROR = 'Нет соединения с сервером. Проверьте интернет и попробуйте снова.';

interface Props {
  onClose: () => void;
  /** Вызывается после успешного verify (204); номер в профиле нужно перечитать с сервера. */
  onChanged: (phone: string) => void;
}

/** Смена номера: новый номер → OTP на него (phone/send) → подтверждение (phone/verify). */
export const ChangePhoneDialog = ({ onClose, onChanged }: Props) => {
  const [phone, setPhone] = useState(EMPTY_PHONE);
  // Номер, на который реально ушёл код: verify должен получить его же, даже если поле потом поменяли.
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [operationId, setOperationId] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { resendIn, start: startResend, reset: resetResend } = useOtpResend();

  const requestCode = async (apiPhone: string) => {
    setIsSubmitting(true);
    setError(null);
    try {
      const ch = await sendPhoneChangeCode(apiPhone);
      setOperationId(ch.operation_id);
      setSentTo(apiPhone);
      startResend(ch);
      setCode('');
    } catch (e) {
      // 422 — номер занят/невалиден/совпадает с текущим, 429 — лимит; у обоих осмысленный текст сервера.
      const status = e instanceof ApiError ? e.status : 0;
      setError(status === 422 || status === 429 ? (e as ApiError).firstError('phone') : SEND_ERROR);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPhoneComplete(phone)) return;
    requestCode(toApiPhone(phone));
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!operationId || !sentTo || !code.trim()) return;
    setIsSubmitting(true);
    setError(null);
    try {
      await verifyPhoneChangeCode({ phone: sentTo, operationId, code: code.trim() });
      onChanged(sentTo);
    } catch (err) {
      setError(err instanceof ApiError && !err.isNetwork ? err.firstError('code') : NETWORK_ERROR);
      setIsSubmitting(false);
    }
  };

  const backToPhone = () => {
    setOperationId(null);
    setSentTo(null);
    setCode('');
    setError(null);
    resetResend();
  };

  const errorBox = error && <p className="text-xs font-semibold text-rose-600">{error}</p>;
  const primaryBtn =
    'h-btn w-full cursor-pointer rounded-xl bg-purple-600 text-xs font-bold text-white hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50';

  return (
    <div
      className="animate-in fade-in fixed inset-0 z-60 flex scroll-contained justify-center bg-black/60 p-4 backdrop-blur-xs duration-150"
      role="dialog"
      aria-modal="true"
    >
      <div className="my-auto w-full max-w-md space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <h3 className="text-base font-bold text-slate-900">Смена номера телефона</h3>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Закрыть"
            className="cursor-pointer text-slate-400 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!operationId ? (
          <form onSubmit={handleSend} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Новый номер телефона</label>
              <PhoneInput value={phone} onChange={setPhone} required autoFocus />
            </div>
            {errorBox}
            <button type="submit" disabled={isSubmitting || !isPhoneComplete(phone)} className={primaryBtn}>
              {isSubmitting ? 'Отправляем…' : 'Отправить код подтверждения'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerify} className="space-y-4">
            <div>
              <label htmlFor="phone-otp" className="mb-1 block text-xs font-semibold text-slate-700">
                Код из SMS, отправленного на {formatPhone(phone)}
              </label>
              <input
                id="phone-otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                autoFocus
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                disabled={isSubmitting}
                className="h-input w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-center font-mono text-lg font-bold tracking-[0.3em] text-slate-900 outline-none focus:border-purple-600 disabled:opacity-50"
              />
            </div>
            {errorBox}
            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={backToPhone}
                disabled={isSubmitting}
                className="flex cursor-pointer items-center gap-1 font-bold text-slate-500 hover:text-slate-800"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Изменить номер
              </button>
              {resendIn > 0 ? (
                <span className="font-mono text-slate-500">Повторно через {formatTimer(resendIn)}</span>
              ) : (
                <button
                  type="button"
                  onClick={() => sentTo && requestCode(sentTo)}
                  disabled={isSubmitting}
                  className="cursor-pointer font-bold text-purple-600 hover:text-purple-700 disabled:opacity-50"
                >
                  Отправить код повторно
                </button>
              )}
            </div>
            <button type="submit" disabled={isSubmitting || !code.trim()} className={primaryBtn}>
              {isSubmitting ? 'Проверяем…' : 'Подтвердить смену номера'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
