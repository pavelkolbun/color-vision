'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import confetti from 'canvas-confetti';
import { X, Phone, ArrowRight, AlertCircle, CheckCircle2, Lock, Gift, ArrowLeft, Sparkles } from 'lucide-react';

// Mock OTP until the API is wired up.
const MOCK_OTP = '12345';
const MAX_OTP_ATTEMPTS = 5;

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, setIsAuthModalOpen, loginUser, showToast } = useApp();

  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [step, setStep] = useState<'phone' | 'otp' | 'profile_details'>('phone');
  const [countryCode, setCountryCode] = useState('+7');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpTimer, setOtpTimer] = useState(300); // 5 minutes
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [otpError, setOtpError] = useState<string | null>(null);
  // ТЗ 2.1: no more than 5 wrong attempts per code, after that the code is void and a new one must be requested.
  const [otpAttemptsLeft, setOtpAttemptsLeft] = useState(MAX_OTP_ATTEMPTS);

  // Mandatory fields for registration step:
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [detailsError, setDetailsError] = useState<string | null>(null);

  // Checkboxes per Section 2.1
  const [consentGdpr, setConsentGdpr] = useState(true);
  const [consentMarketing, setConsentMarketing] = useState(false);

  // Legal modal view
  const [legalModalText, setLegalModalText] = useState<{ title: string; content: string } | null>(null);

  // Countdown timer for OTP
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning && otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer((t) => t - 1);
      }, 1000);
    } else if (otpTimer === 0) {
      setIsTimerRunning(false);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, otpTimer]);

  if (!isAuthModalOpen) return null;

  const fullPhone = `${countryCode} ${phoneNumber}`;

  const handleRequestOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber.trim()) return;

    if (!consentGdpr) {
      setOtpError('Необходимо предоставить согласие на обработку персональных данных');
      return;
    }

    setOtpError(null);
    setOtpAttemptsLeft(MAX_OTP_ATTEMPTS);
    setStep('otp');
    setOtpTimer(300);
    setIsTimerRunning(true);
    showToast(`SMS с 5-значным кодом отправлено на ${fullPhone} (тест: 12345)`);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpTimer === 0) {
      setOtpError('Срок действия кода истек, запросите новый код');
      return;
    }

    if (otpAttemptsLeft <= 0) {
      setOtpError('Превышено количество попыток. Запросите новый код');
      return;
    }

    if (otpCode !== MOCK_OTP) {
      const left = otpAttemptsLeft - 1;
      setOtpAttemptsLeft(left);
      if (left <= 0) {
        // The code is void: stop the timer so «Отправить повторно» becomes available.
        setIsTimerRunning(false);
        setOtpError('Превышено количество попыток. Запросите новый код');
      } else {
        setOtpError(`Неверный код, попробуйте еще раз. Осталось попыток: ${left}`);
      }
      return;
    }

    setOtpError(null);

    // If registration mode, move to mandatory profile details step!
    if (authMode === 'register') {
      setStep('profile_details');
      showToast('Номер подтвержден! Заполните данные для завершения регистрации');
    } else {
      // Login mode
      loginUser(fullPhone, undefined, consentMarketing);
      handleClose();
    }
  };

  const handleCompleteRegistration = (e: React.FormEvent) => {
    e.preventDefault();

    // All fields are mandatory:
    if (!firstName.trim()) {
      setDetailsError('Укажите ваше имя');
      return;
    }
    if (!lastName.trim()) {
      setDetailsError('Укажите вашу фамилию');
      return;
    }
    if (!birthDate.trim()) {
      setDetailsError('Укажите дату рождения');
      return;
    }

    setDetailsError(null);
    loginUser(
      fullPhone,
      {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        birthDate: birthDate.trim(),
        name: `${firstName.trim()} ${lastName.trim()}`,
      },
      consentMarketing,
    );

    confetti({ particleCount: 60, spread: 70, origin: { y: 0.5 } });
    handleClose();
  };

  const handleResendOtp = () => {
    setOtpAttemptsLeft(MAX_OTP_ATTEMPTS);
    setOtpTimer(300);
    setIsTimerRunning(true);
    setOtpCode('');
    setOtpError(null);
    showToast(`Новый код отправлен на ${fullPhone} (тест: 12345)`);
  };

  const handleClose = () => {
    setIsAuthModalOpen(false);
    setTimeout(() => {
      setStep('phone');
      setOtpCode('');
      setOtpError(null);
      setDetailsError(null);
    }, 250);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop overlay */}
      <div
        onClick={handleClose}
        className="animate-in fade-in fixed inset-0 cursor-pointer bg-black/60 backdrop-blur-xs transition-opacity duration-300"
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
                  {step === 'profile_details'
                    ? 'Завершение регистрации'
                    : authMode === 'register'
                      ? 'Регистрация в CVL Club'
                      : 'Вход в аккаунт'}
                </h2>
                <div className="text-[11px] text-slate-500">
                  {step === 'profile_details'
                    ? 'Шаг 2 из 2: Заполните обязательные данные'
                    : step === 'otp'
                      ? `Код подтверждения на ${fullPhone}`
                      : 'Быстрый вход по номеру телефона без паролей'}
                </div>
              </div>
            </div>

            <button
              onClick={handleClose}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-200/80 text-slate-700 transition-colors hover:bg-slate-300 sm:h-9 sm:w-9"
              title="Закрыть панель"
            >
              <X className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          </div>

          {/* Drawer Body (Scrollable) */}
          <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-7">
            {/* Mode Switcher Tabs */}
            {step === 'phone' && (
              <div className="grid grid-cols-2 rounded-2xl border border-slate-200 bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setOtpError(null);
                  }}
                  className={`cursor-pointer rounded-xl py-2 text-xs font-bold transition-all ${
                    authMode === 'login' ? 'bg-purple-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Вход
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setOtpError(null);
                  }}
                  className={`cursor-pointer rounded-xl py-2 text-xs font-bold transition-all ${
                    authMode === 'register'
                      ? 'bg-purple-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Регистрация
                </button>
              </div>
            )}

            {/* Loyalty bonus promo banner during registration */}
            {authMode === 'register' && step !== 'profile_details' && (
              <div className="flex items-center gap-3 rounded-2xl border border-purple-200 bg-gradient-to-r from-purple-50 via-indigo-50/60 to-white p-3.5 shadow-xs">
                <Gift className="h-6 w-6 flex-shrink-0 text-purple-600" />
                <div className="text-xs">
                  <span className="block font-bold text-slate-900">+500 приветственных бонусов</span>
                  <span className="text-[11px] text-slate-600">
                    Начислим сразу после завершения регистрации на ваш баланс!
                  </span>
                </div>
              </div>
            )}

            {/* ================= STEP 1: PHONE INPUT ================= */}
            {step === 'phone' && (
              <form onSubmit={handleRequestOtp} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700">
                    Номер телефона <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 font-mono text-xs text-slate-900 outline-none"
                    >
                      <option value="+7">🇷🇺 +7</option>
                      <option value="+375">🇧🇾 +375</option>
                      <option value="+77">🇰🇿 +77</option>
                      <option value="+380">🇺🇦 +380</option>
                      <option value="+994">🇦🇿 +994</option>
                    </select>

                    <input
                      type="tel"
                      required
                      autoFocus
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="(999) 123-45-67"
                      className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-mono text-sm text-slate-900 outline-none focus:border-purple-600 focus:bg-white"
                    />
                  </div>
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
                      Я даю{' '}
                      <button
                        type="button"
                        onClick={() =>
                          setLegalModalText({
                            title: 'Согласие на обработку персональных данных',
                            content:
                              'Пользователь свободно, своей волей и в своем интересе дает бессрочное согласие бренду Color Vision of Life на обработку персональных данных (номер телефона, имя, фамилия, дата рождения, email, сведения о заказах) в соответствии с ФЗ № 152-ФЗ.',
                          })
                        }
                        className="font-semibold text-purple-600 underline"
                      >
                        согласие на обработку персональных данных
                      </button>
                      <span className="text-rose-500"> *</span>
                    </span>
                  </label>

                  <label className="flex cursor-pointer items-start gap-2.5 text-slate-500">
                    <input
                      type="checkbox"
                      checked={consentMarketing}
                      onChange={(e) => setConsentMarketing(e.target.checked)}
                      className="mt-0.5 h-4 w-4 cursor-pointer rounded accent-purple-600"
                    />
                    <span className="text-[11px] leading-snug">
                      Согласен получать персональные скидки, подарки к дню рождения и анонсы коллекций
                    </span>
                  </label>
                </div>

                {/* User agreement footnote */}
                <div className="pt-1 text-[11px] leading-tight text-slate-400">
                  Нажимая кнопку «Получить код», вы принимаете условия{' '}
                  <button
                    type="button"
                    onClick={() =>
                      setLegalModalText({
                        title: 'Пользовательское соглашение',
                        content:
                          'Настоящее Соглашение регулирует использование интернет-магазина и сервиса генерации инструкций алмазной мозаики Color Vision of Life.',
                      })
                    }
                    className="text-slate-600 underline"
                  >
                    Пользовательского соглашения
                  </button>{' '}
                  и{' '}
                  <button
                    type="button"
                    onClick={() =>
                      setLegalModalText({
                        title: 'Политика конфиденциальности',
                        content:
                          'Политика защиты персональных данных пользователей интернет-магазина Color Vision of Life гарантирует сохранность и безопасность ваших данных.',
                      })
                    }
                    className="text-slate-600 underline"
                  >
                    Политики конфиденциальности
                  </button>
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
                  disabled={!phoneNumber.trim()}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-purple-600 px-6 py-3.5 text-sm font-extrabold tracking-wide text-white shadow-lg shadow-purple-500/25 transition-all hover:bg-purple-700 disabled:bg-slate-200 disabled:text-slate-400"
                >
                  <span>Получить код в SMS</span>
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
                    className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-4 py-3.5 text-center font-mono text-2xl font-black tracking-[0.4em] text-slate-900 transition-all outline-none focus:border-purple-600 focus:bg-white"
                  />

                  <div className="flex items-center justify-between px-1 pt-1 text-xs text-slate-500">
                    <span className="text-[11px] text-slate-400">Тест: 12345</span>

                    <div>
                      {isTimerRunning ? (
                        <span className="font-mono text-slate-500">Код действует: {formatTimer(otpTimer)}</span>
                      ) : (
                        <button
                          type="button"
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
                  disabled={otpCode.length !== 5 || otpAttemptsLeft <= 0}
                  className="w-full cursor-pointer rounded-2xl bg-purple-600 px-6 py-3.5 text-sm font-extrabold tracking-wide text-white shadow-lg shadow-purple-500/25 transition-all hover:bg-purple-700 disabled:bg-slate-200 disabled:text-slate-400"
                >
                  {authMode === 'register' ? 'Подтвердить и продолжить' : 'Подтвердить и войти'}
                </button>
              </form>
            )}

            {/* ================= STEP 3: REGISTRATION MANDATORY DETAILS ================= */}
            {step === 'profile_details' && (
              <form onSubmit={handleCompleteRegistration} className="space-y-4">
                <div className="space-y-1 rounded-2xl border border-purple-200 bg-purple-50 p-3.5 text-xs">
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span>Номер {fullPhone} подтвержден</span>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    Для завершения создания личного кабинета заполните информацию ниже. Все поля являются обязательными.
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
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-900 outline-none focus:border-purple-600 focus:bg-white sm:text-sm"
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
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-900 outline-none focus:border-purple-600 focus:bg-white sm:text-sm"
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
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-900 outline-none focus:border-purple-600 focus:bg-white sm:text-sm"
                    />
                  </div>
                  <span className="mt-1 block flex items-center gap-1 text-[11px] font-medium text-amber-700">
                    <Gift className="h-3.5 w-3.5 text-amber-500" />
                    <span>Дарим 1 000 бонусов в ваш день рождения на любую картину!</span>
                  </span>
                </div>

                {detailsError && (
                  <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                    <AlertCircle className="h-4 w-4 flex-shrink-0 text-rose-600" />
                    <span>{detailsError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!firstName.trim() || !lastName.trim() || !birthDate.trim()}
                  className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-purple-600 px-6 py-3.5 text-sm font-extrabold tracking-wide text-white shadow-lg shadow-purple-500/25 transition-all hover:bg-purple-700 disabled:bg-slate-200 disabled:text-slate-400"
                >
                  <Sparkles className="h-4 w-4 text-amber-300" />
                  <span>Завершить регистрацию (+500 бонусов)</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Legal Document View Modal */}
      {legalModalText && (
        <div className="animate-in fade-in fixed inset-0 z-60 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs duration-150">
          <div className="w-full max-w-lg space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h4 className="text-sm font-bold text-slate-900">{legalModalText.title}</h4>
              <button
                onClick={() => setLegalModalText(null)}
                className="cursor-pointer text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="max-h-64 overflow-y-auto pr-1 text-xs leading-relaxed text-slate-600">
              {legalModalText.content}
            </p>
            <button
              onClick={() => setLegalModalText(null)}
              className="w-full cursor-pointer rounded-xl bg-slate-100 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-200"
            >
              Закрыть
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
