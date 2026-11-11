'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import confetti from 'canvas-confetti';
import {
  X,
  Phone,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Lock,
  Gift,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';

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

    if (otpCode.length !== 5 && otpCode !== '12345') {
      setOtpError('Неверный код подтверждения (используйте 12345)');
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
      consentMarketing
    );

    confetti({ particleCount: 60, spread: 70, origin: { y: 0.5 } });
    handleClose();
  };

  const handleResendOtp = () => {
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
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-300 animate-in fade-in cursor-pointer"
      />

      {/* Slide-over panel container on the right */}
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10 z-50 pointer-events-none">
        <div className="w-screen max-w-md sm:max-w-lg bg-white border-l border-slate-200 shadow-2xl flex flex-col h-full overflow-hidden animate-in slide-in-from-right duration-300 ease-out pointer-events-auto">
          {/* Drawer Header */}
          <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between flex-shrink-0 bg-slate-50/80">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold shadow-xs">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold font-display text-slate-900">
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
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-200/80 hover:bg-slate-300 text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
              title="Закрыть панель"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>

          {/* Drawer Body (Scrollable) */}
          <div className="p-5 sm:p-7 overflow-y-auto space-y-6 flex-1">
            {/* Mode Switcher Tabs */}
            {step === 'phone' && (
              <div className="grid grid-cols-2 p-1 rounded-2xl bg-slate-100 border border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setOtpError(null);
                  }}
                  className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    authMode === 'login'
                      ? 'bg-purple-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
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
                  className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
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
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-50 via-indigo-50/60 to-white border border-purple-200 flex items-center gap-3 shadow-xs">
                <Gift className="w-6 h-6 text-purple-600 flex-shrink-0" />
                <div className="text-xs">
                  <span className="font-bold text-slate-900 block">+500 приветственных бонусов</span>
                  <span className="text-slate-600 text-[11px]">
                    Начислим сразу после завершения регистрации на ваш баланс!
                  </span>
                </div>
              </div>
            )}

            {/* ================= STEP 1: PHONE INPUT ================= */}
            {step === 'phone' && (
              <form onSubmit={handleRequestOtp} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Номер телефона <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="bg-slate-50 text-slate-900 text-xs font-mono px-3 py-3 rounded-xl border border-slate-200 outline-none cursor-pointer"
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
                      className="flex-1 bg-slate-50 text-slate-900 text-sm font-mono px-4 py-3 rounded-xl border border-slate-200 focus:border-purple-600 focus:bg-white outline-none"
                    />
                  </div>
                </div>

                {/* Checkboxes */}
                <div className="space-y-3 pt-2 text-xs">
                  <label className="flex items-start gap-2.5 cursor-pointer text-slate-700">
                    <input
                      type="checkbox"
                      required
                      checked={consentGdpr}
                      onChange={(e) => setConsentGdpr(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-purple-600 rounded cursor-pointer"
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
                        className="text-purple-600 underline font-semibold"
                      >
                        согласие на обработку персональных данных
                      </button>
                      <span className="text-rose-500"> *</span>
                    </span>
                  </label>

                  <label className="flex items-start gap-2.5 cursor-pointer text-slate-500">
                    <input
                      type="checkbox"
                      checked={consentMarketing}
                      onChange={(e) => setConsentMarketing(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-purple-600 rounded cursor-pointer"
                    />
                    <span className="leading-snug text-[11px]">
                      Согласен получать персональные скидки, подарки к дню рождения и анонсы коллекций
                    </span>
                  </label>
                </div>

                {/* User agreement footnote */}
                <div className="text-[11px] text-slate-400 leading-tight pt-1">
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
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
                    <span>{otpError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!phoneNumber.trim()}
                  className="w-full py-3.5 px-6 rounded-2xl bg-purple-600 hover:bg-purple-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-extrabold text-sm tracking-wide transition-all shadow-lg shadow-purple-500/25 cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Получить код в SMS</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            {/* ================= STEP 2: OTP VERIFICATION ================= */}
            {step === 'otp' && (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <button
                  type="button"
                  onClick={() => setStep('phone')}
                  className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-purple-700 cursor-pointer font-medium"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Вернуться к вводу номера</span>
                </button>

                <div className="space-y-2 text-center pt-2">
                  <label className="text-xs text-slate-600 block">
                    Введите 5-значный код из SMS для {fullPhone}
                  </label>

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
                    className="w-full text-center tracking-[0.4em] text-2xl font-mono font-black py-3.5 px-4 bg-slate-50 text-slate-900 rounded-2xl border-2 border-slate-200 focus:border-purple-600 focus:bg-white outline-none transition-all"
                  />

                  <div className="text-xs text-slate-500 flex items-center justify-between px-1 pt-1">
                    <span className="text-[11px] text-slate-400">Тест: 12345</span>

                    <div>
                      {isTimerRunning ? (
                        <span className="font-mono text-slate-500">Код действует: {formatTimer(otpTimer)}</span>
                      ) : (
                        <button
                          type="button"
                          onClick={handleResendOtp}
                          className="text-purple-600 font-bold hover:underline cursor-pointer"
                        >
                          Отправить повторно
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {otpError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs text-center flex items-center justify-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
                    <span>{otpError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={otpCode.length !== 5}
                  className="w-full py-3.5 px-6 rounded-2xl bg-purple-600 hover:bg-purple-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-extrabold text-sm tracking-wide transition-all shadow-lg shadow-purple-500/25 cursor-pointer"
                >
                  {authMode === 'register' ? 'Подтвердить и продолжить' : 'Подтвердить и войти'}
                </button>
              </form>
            )}

            {/* ================= STEP 3: REGISTRATION MANDATORY DETAILS ================= */}
            {step === 'profile_details' && (
              <form onSubmit={handleCompleteRegistration} className="space-y-4">
                <div className="p-3.5 rounded-2xl bg-purple-50 border border-purple-200 text-xs space-y-1">
                  <div className="font-bold text-slate-900 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Номер {fullPhone} подтвержден</span>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    Для завершения создания личного кабинета заполните информацию ниже. Все поля являются обязательными.
                  </p>
                </div>

                {/* First Name (Mandatory) */}
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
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
                      className="w-full bg-slate-50 text-slate-900 text-xs sm:text-sm px-4 py-3 rounded-xl border border-slate-200 focus:border-purple-600 focus:bg-white outline-none"
                    />
                  </div>
                </div>

                {/* Last Name (Mandatory) */}
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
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
                      className="w-full bg-slate-50 text-slate-900 text-xs sm:text-sm px-4 py-3 rounded-xl border border-slate-200 focus:border-purple-600 focus:bg-white outline-none"
                    />
                  </div>
                </div>

                {/* Birth Date (Mandatory) */}
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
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
                      className="w-full bg-slate-50 text-slate-900 text-xs sm:text-sm px-4 py-3 rounded-xl border border-slate-200 focus:border-purple-600 focus:bg-white outline-none"
                    />
                  </div>
                  <span className="text-[11px] text-amber-700 block mt-1 flex items-center gap-1 font-medium">
                    <Gift className="w-3.5 h-3.5 text-amber-500" />
                    <span>Дарим 1 000 бонусов в ваш день рождения на любую картину!</span>
                  </span>
                </div>

                {detailsError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
                    <span>{detailsError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!firstName.trim() || !lastName.trim() || !birthDate.trim()}
                  className="w-full py-3.5 px-6 rounded-2xl bg-purple-600 hover:bg-purple-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-extrabold text-sm tracking-wide transition-all shadow-lg shadow-purple-500/25 cursor-pointer flex items-center justify-center gap-2 mt-2"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Завершить регистрацию (+500 бонусов)</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Legal Document View Modal */}
      {legalModalText && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-lg bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h4 className="text-sm font-bold text-slate-900">{legalModalText.title}</h4>
              <button onClick={() => setLegalModalText(null)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed max-h-64 overflow-y-auto pr-1">
              {legalModalText.content}
            </p>
            <button
              onClick={() => setLegalModalText(null)}
              className="w-full py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs hover:bg-slate-200 cursor-pointer"
            >
              Закрыть
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
