import { useEffect, useState } from 'react';
import type { OtpChallenge } from '../api/auth';

/** Секунд до повторной отправки OTP — по resend_available_at, иначе retry_after_seconds. */
export const resendSeconds = (ch: OtpChallenge) => {
  const fromServer = ch.resend_available_at
    ? Math.ceil((Date.parse(ch.resend_available_at) - Date.now()) / 1000)
    : ch.retry_after_seconds;
  return Math.max(0, fromServer || 60);
};

export const formatTimer = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

/** Обратный отсчёт до повторной отправки кода. start(ch) — после успешного send. */
export function useOtpResend() {
  const [resendIn, setResendIn] = useState(0);
  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);
  return { resendIn, start: (ch: OtpChallenge) => setResendIn(resendSeconds(ch)), reset: () => setResendIn(0) };
}
