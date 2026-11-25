'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import confetti from 'canvas-confetti';
import { X, Phone, ArrowRight, AlertCircle, CheckCircle2, Lock, Gift, ArrowLeft, Mail } from 'lucide-react';

import { ApiError, REGISTRATION_INCOMPLETE } from '../api/http';
import { sendOtp, verifyOtp, completeRegistration } from '../api/auth';
import { PhoneInput, EMPTY_PHONE, formatPhone, isPhoneComplete, toApiPhone } from './PhoneInput';
import { getMe, needsRegistration } from '../api/users';
import type { User } from '../types';
import { LEGAL_PAGES } from '../lib/legalPages';

const SEND_ERROR = 'Не удалось отправить код. Проверьте соединение и повторите попытку позднее.';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, setIsAuthModalOpen, isRegistrationIncomplete, loginUser, logoutUser, showToast } = useApp();

  const [step, setStep] = useState<'phone' | 'otp' | 'profile_details'>('phone');
  const [phone, setPhone] = useState(EMPTY_PHONE);
  const [otpCode, setOtpCode] = useState('');
  const [operationId, setOperationId] = useState<string | null>(null);
  // Секунд до доступной повторной отправки — значение даёт сервер (resend_available_at / retry_after_seconds).
  const [resendIn, setResendIn] = useState(0);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Mandatory fields for registration step:
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [email, setEmail] = useState('');
  const [detailsError, setDetailsError] = useState<string | null>(null);
  // Номер из профиля: при восстановленной сессии шаг ввода телефона пропущен.
  const [knownPhone, setKnownPhone] = useState('');

  // Checkboxes per Section 2.1
  const [consentGdpr, setConsentGdpr] = useState(true);
  const [consentMarketing, setConsentMarketing] = useState(false);

  function prefillDetails(user: User) {
    setFirstName((v) => v || user.firstName || '');
    setLastName((v) => v || user.lastName || '');
    setBirthDate((v) => v || user.birthDate || '');
    setEmail((v) => v || user.email || '');
    if (user.phone) setKnownPhone(user.phone);
  }

  const openRegistrationStep = () => {
    setStep('profile_details');
    showToast('Номер подтвержден! Заполните данные для завершения регистрации');
  };

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  // Сессия есть, но регистрация не завершена (status incomplete / registration_incomplete) — сразу на дорегистрацию.
  useEffect(() => {
    if (!isAuthModalOpen || !isRegistrationIncomplete) return;
    setStep('profile_details');
    getMe()
      .then(prefillDetails)
      .catch(() => {}); // профиль может быть закрыт до завершения регистрации — тогда поля пустые
  }, [isAuthModalOpen, isRegistrationIncomplete]);

  if (!isAuthModalOpen) return null;

  const fullPhone = formatPhone(phone);
  const apiPhone = toApiPhone(phone);

  const errorText = (e: unknown, field?: string, fallback?: string) =>
    e instanceof ApiError ? (e.isNetwork && fallback ? fallback : e.firstError(field)) : fallback || 'Ошибка';

  const requestOtp = async () => {
    setIsSubmitting(true);
    setOtpError(null);
    try {
      const ch = await sendOtp(apiPhone);
      setOperationId(ch.operation_id);
      const fromServer = ch.resend_available_at
        ? Math.ceil((Date.parse(ch.resend_available_at) - Date.now()) / 1000)
        : ch.retry_after_seconds;
      setResendIn(Math.max(0, fromServer || 60));
      setOtpCode('');
      setStep('otp');
      showToast(`SMS с кодом отправлено на ${fullPhone}`);
    } catch (e) {
      // 429 и 422 по номеру несут осмысленный текст от сервера; сетевые/5xx — текст из ТЗ.
      const status = e instanceof ApiError ? e.status : 0;
      setOtpError(status === 422 || status === 429 ? errorText(e, 'phone') : SEND_ERROR);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRequestOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPhoneComplete(phone)) return;
    if (!consentGdpr) {
      setOtpError('Необходимо предоставить согласие на обработку персональных данных');
      return;
    }
    requestOtp();
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!operationId) return;
    setIsSubmitting(true);
    setOtpError(null);
    try {
      const auth = await verifyOtp({ phone: apiPhone, operationId, code: otpCode, marketingConsent: consentMarketing });
      let user: User | null = null;
      try {
        user = await getMe();
      } catch (err) {
        // До завершения регистрации профиль может отвечать registration_incomplete.
        if (!(err instanceof ApiError && err.code === REGISTRATION_INCOMPLETE)) throw err;
      }
      if (user) prefillDetails(user);
      // status incomplete — регистрация не завершена; профиль проверяем как запасной признак.
      if (auth.status === 'incomplete' || !user || needsRegistration(user)) {
        openRegistrationStep();
      } else {
        loginUser(user);
        handleClose();
      }
    } catch (err) {
      // Неверный/истёкший код, лимит попыток — тексты приходят с бэкенда.
      setOtpError(errorText(err, 'code', 'Неверный код, попробуйте еще раз'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCompleteRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim()) return setDetailsError('Укажите ваше имя');
    if (!lastName.trim()) return setDetailsError('Укажите вашу фамилию');
    if (!birthDate.trim()) return setDetailsError('Укажите дату рождения');
    if (!email.trim()) return setDetailsError('Укажите email');

    setIsSubmitting(true);
    setDetailsError(null);
    try {
      // Email уходит в /auth/phone/complete: PATCH /users/me до завершения регистрации бэкенд отклоняет.
      await completeRegistration({
        nickname: firstName.trim(),
        fio: `${lastName.trim()} ${firstName.trim()}`,
        birthday: birthDate,
        email: email.trim(),
      });
      loginUser(await getMe());
      confetti({ particleCount: 60, spread: 70, origin: { y: 0.5 } });
      handleClose();
    } catch (err) {
      setDetailsError(errorText(err, 'email', 'Не удалось сохранить данные. Попробуйте ещё раз.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = () => requestOtp();

  const handleClose = () => {
    setIsAuthModalOpen(false);
    setTimeout(() => {
      setStep('phone');
      setOtpCode('');
      setOperationId(null);
      setOtpError(null);
      setDetailsError(null);
      setKnownPhone('');
    }, 250);
  };

  // На шаге дорегистрации сессия уже есть, но пользоваться сайтом без завершённой регистрации нельзя.
  const canClose = step !== 'profile_details';

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true">
      {/* Backdrop overlay */}
      <div
        onClick={canClose ? handleClose : undefined}
        className={`animate-in fade-in fixed inset-0 ${canClose ? 'cursor-pointer' : ''} bg-black/60 backdrop-blur-xs transition-opacity duration-300`}
      />

      {/* Slide-over panel container on the right */}
      <div className="pointer-events-none fixed inset-y-0 right-0 z-50 flex max-w-full pl-6 sm:pl-10">
        <div className="animate-in slide-in-from-right pointer-events-auto flex h-full w-screen max-w-md flex-col overflow-hidden border-l border-slate-200 bg-white shadow-2xl duration-300 ease-out sm:max-w-lg">
          {/* Drawer Header */}
          <div className="flex flex-shrink-0 items-center justify-between border-b border-slate-200 bg-slate-50/80 p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-purple-100 font-bold text-purple-700 shadow-xs sm:h-10 sm:w-10">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg">
                  {step === 'profile_details' ? 'Завершение регистрации' : 'Войти в приложение'}
                </h2>
                {step !== 'phone' && (
                  <div className="text-[11px] text-slate-500">
                    {step === 'profile_details'
                      ? 'Последний шаг: расскажите о себе'
                      : `Код подтверждения на ${fullPhone}`}
                  </div>
                )}
              </div>
            </div>

            {canClose && (
              <button
                onClick={handleClose}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-200/80 text-slate-700 transition-colors hover:bg-slate-300 sm:h-9 sm:w-9"
                title="Закрыть панель"
              >
                <X className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
            )}
          </div>

          {/* Drawer Body (Scrollable) */}
          <div className="flex-1 scroll-contained space-y-6 p-5 sm:p-7">
            {/* ================= STEP 1: PHONE INPUT ================= */}
            {step === 'phone' && (
              <form onSubmit={handleRequestOtp} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700">
                    Номер телефона <span className="text-rose-500">*</span>
                  </label>
                  <PhoneInput value={phone} onChange={setPhone} required autoFocus />
                </div>

                {/* Checkboxes */}
                <div className="space-y-3 pt-2 text-xs">
                  <label className="flex cursor-pointer items-start gap-2.5 text-slate-700">
                    <input
                      type="checkbox"
                      required
                      checked={consentGdpr}
                      onChange={(e) => setConsentGdpr(e.target.checked)}
                      className="mt-0.5 h-4 w-4 cursor-pointer rounded accent-purple-600"
                    />
                    <span className="leading-snug">
                      Я даю согласие на{' '}
                      <a
                        href={LEGAL_PAGES.personalData.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-purple-600 underline"
                      >
                        обработку персональных данных
                      </a>
                      <span className="text-rose-500"> *</span>
                    </span>
                  </label>

                  <label className="flex cursor-pointer items-start gap-2.5 text-slate-700">
                    <input
                      type="checkbox"
                      checked={consentMarketing}
                      onChange={(e) => setConsentMarketing(e.target.checked)}
                      className="mt-0.5 h-4 w-4 cursor-pointer rounded accent-purple-600"
                    />
                    <span className="leading-snug">
                      Я согласен на получение{' '}
                      <a
                        href={LEGAL_PAGES.marketingConsent.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-purple-600 underline"
                      >
                        рекламных и маркетинговых сообщений
                      </a>
                    </span>
                  </label>
                </div>

                {/* User agreement footnote */}
                <div className="pt-1 text-[11px] leading-tight text-slate-400">
                  Нажимая кнопку «Получить код», вы принимаете условия{' '}
                  <a
                    href={LEGAL_PAGES.terms.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-600 underline"
                  >
                    Пользовательского соглашения
                  </a>{' '}
                  и{' '}
                  <a
                    href={LEGAL_PAGES.privacy.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-600 underline"
                  >
                    Политики обработки персональных данных
                  </a>
                  .
                </div>

                {otpError && (
                  <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                    <AlertCircle className="h-4 w-4 flex-shrink-0 text-rose-600" />
                    <span>{otpError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!isPhoneComplete(phone) || isSubmitting}
                  className="flex h-btn w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-purple-600 px-6 text-sm font-extrabold tracking-wide text-white shadow-lg shadow-purple-500/25 transition-all hover:bg-purple-700 disabled:bg-slate-200 disabled:text-slate-400"
                >
                  <span>{isSubmitting ? 'Отправляем…' : 'Получить код'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}

            {/* ================= STEP 2: OTP VERIFICATION ================= */}
            {step === 'otp' && (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <button
                  type="button"
                  onClick={() => setStep('phone')}
                  className="flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-purple-700"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Вернуться к вводу номера</span>
                </button>

                <div className="space-y-2 pt-2 text-center">
                  <label className="block text-xs text-slate-600">Введите 5-значный код из SMS для {fullPhone}</label>

                  <input
                    type="text"
                    maxLength={5}
                    autoFocus
                    value={otpCode}
                    onChange={(e) => {
                      setOtpCode(e.target.value.replace(/\D/g, ''));
                      setOtpError(null);
                    }}
                    placeholder="12345"
                    className="h-input w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-4 text-center font-mono text-2xl font-black tracking-[0.4em] text-slate-900 transition-all outline-none focus:border-purple-600 focus:bg-white"
                  />

                  <div className="flex items-center justify-between px-1 pt-1 text-xs text-slate-500">
                    <span />

                    <div>
                      {resendIn > 0 ? (
                        <span className="font-mono text-slate-500">Повторно через {formatTimer(resendIn)}</span>
                      ) : (
                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={handleResendOtp}
                          className="cursor-pointer font-bold text-purple-600 hover:underline"
                        >
                          Отправить повторно
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {otpError && (
                  <div className="flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-center text-xs text-rose-700">
                    <AlertCircle className="h-4 w-4 flex-shrink-0 text-rose-600" />
                    <span>{otpError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={otpCode.length !== 5 || isSubmitting}
                  className="h-btn w-full cursor-pointer rounded-2xl bg-purple-600 px-6 text-sm font-extrabold tracking-wide text-white shadow-lg shadow-purple-500/25 transition-all hover:bg-purple-700 disabled:bg-slate-200 disabled:text-slate-400"
                >
                  Подтвердить
                </button>
              </form>
            )}

            {/* ================= STEP 3: REGISTRATION MANDATORY DETAILS ================= */}
            {step === 'profile_details' && (
              <form onSubmit={handleCompleteRegistration} className="space-y-4">
                <div className="space-y-1 rounded-2xl border border-purple-200 bg-purple-50 p-3.5 text-xs">
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span>Номер {knownPhone || fullPhone} подтвержден</span>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    Для завершения создания личного кабинета заполните информацию ниже. Поля со звёздочкой обязательны.
                  </p>
                </div>

                {/* First Name (Mandatory) */}
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Имя <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      autoFocus
                      value={firstName}
                      onChange={(e) => {
                        setFirstName(e.target.value);
                        setDetailsError(null);
                      }}
                      placeholder="Александра"
                      className="h-input w-full rounded-xl border border-input-border bg-white px-4 input-text text-slate-900 outline-none focus:border-purple-600"
                    />
                  </div>
                </div>

                {/* Last Name (Mandatory) */}
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Фамилия <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => {
                        setLastName(e.target.value);
                        setDetailsError(null);
                      }}
                      placeholder="Волкова"
                      className="h-input w-full rounded-xl border border-input-border bg-white px-4 input-text text-slate-900 outline-none focus:border-purple-600"
                    />
                  </div>
                </div>

                {/* Birth Date (Mandatory) */}
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Дата рождения <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      required
                      max={new Date().toISOString().split('T')[0]}
                      value={birthDate}
                      onChange={(e) => {
                        setBirthDate(e.target.value);
                        setDetailsError(null);
                      }}
                      className="h-input w-full rounded-xl border border-input-border bg-white px-4 input-text text-slate-900 outline-none focus:border-purple-600"
                    />
                  </div>
                  <span className="mt-1 block flex items-center gap-1 text-[11px] font-medium text-amber-700">
                    <Gift className="h-3.5 w-3.5 text-amber-500" />
                    <span>Дарим 1 000 бонусов в ваш день рождения на любую картину!</span>
                  </span>
                </div>

                {/* Email (Mandatory) */}
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Email <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      maxLength={255}
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setDetailsError(null);
                      }}
                      placeholder="name@example.com"
                      className="h-input w-full rounded-xl border border-input-border bg-white pr-4 pl-10 input-text text-slate-900 outline-none focus:border-purple-600"
                    />
                  </div>
                </div>

                {detailsError && (
                  <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                    <AlertCircle className="h-4 w-4 flex-shrink-0 text-rose-600" />
                    <span>{detailsError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!firstName.trim() || !lastName.trim() || !birthDate.trim() || !email.trim() || isSubmitting}
                  className="mt-2 flex h-btn w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-purple-600 px-6 text-sm font-extrabold tracking-wide text-white shadow-lg shadow-purple-500/25 transition-all hover:bg-purple-700 disabled:bg-slate-200 disabled:text-slate-400"
                >
                  <span>Завершить регистрацию</span>
                </button>

                {/* Единственный выход с шага: модалка здесь не закрывается. */}
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => {
                    logoutUser();
                    handleClose();
                  }}
                  className="w-full cursor-pointer py-2 text-xs font-medium text-slate-500 hover:text-purple-700 disabled:cursor-default disabled:opacity-50"
                >
                  Выйти
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
