'use client';

import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import confetti from 'canvas-confetti';
import {
  Gift,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Plus,
  Pencil,
  Info,
  Smartphone,
  Mail,
  Zap,
  CalendarClock,
} from 'lucide-react';
import { GIFT_CARD_DENOMINATIONS, purchaseGiftCard, type GiftCardDelivery } from '../api/giftCards';
import { formatLongDate, fromLocalInputs, nextTimeSlot, toDateInputValue } from '../lib/dateTime';
import { DatePicker } from './DatePicker';
import { TimeSelect } from './TimeSelect';

const TIME_STEP = 15;
import { PhoneInput, EMPTY_PHONE, formatPhone, toApiPhone } from './PhoneInput';
import { GiftGreetingModal, type GiftGreeting } from './GiftGreetingModal';

export const GiftCardsView: React.FC = () => {
  const { showToast } = useApp();

  const [selectedAmount, setSelectedAmount] = useState(3000);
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
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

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

    setIsSubmitting(true);
    setError(null);
    try {
      await purchaseGiftCard({
        amount: selectedAmount,
        delivery,
        recipientContact,
        sendAt,
        recipientName,
        greetingMessage,
        senderName,
      });
      setIsSuccess(true);
      confetti({ particleCount: 70, spread: 80, origin: { y: 0.6 } });
      showToast(`Подарочная карта на ${selectedAmount.toLocaleString()} ₽ успешно оформлена!`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось оформить карту. Попробуйте ещё раз.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGreetingSave = (g: GiftGreeting) => {
    setRecipientName(g.recipientName);
    setGreetingMessage(g.greetingMessage);
    setSenderName(g.senderName);
    setIsGreetingOpen(false);
  };

  const handleReset = () => {
    setIsSuccess(false);
    setError(null);
    setRecipientName('');
    setRecipientPhone(EMPTY_PHONE);
    setRecipientEmail('');
    setSendMode('now');
    setSendDate('');
    setSendTime('');
  };

  // Границы выбора — от текущего момента в таймзоне пользователя. Блок «по расписанию» рендерится
  // только после действия пользователя, т.е. на клиенте, поэтому new Date() здесь не ломает гидрацию.
  const schedule = (() => {
    if (sendMode !== 'scheduled') return null;
    const now = new Date();
    const todayMinTime = nextTimeSlot(now, TIME_STEP, TIME_STEP);
    const todayValue = toDateInputValue(now);
    const minDate = todayMinTime ? now : new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    return { todayValue, todayMinTime: todayMinTime ?? undefined, minDate };
  })();

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8 pb-20 sm:px-6">
      {!isSuccess ? (
        <form onSubmit={handlePurchase} className="space-y-6">
          {/* Header */}
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-purple-600 uppercase">
              <Gift className="h-4 w-4" />
              <span>Электронный подарочный сертификат</span>
            </div>
            <h1 className="font-display text-xl font-black text-slate-900 sm:text-2xl">
              Подарочная карта Color Vision of Life
            </h1>
            <p className="text-xs text-slate-500">
              Подарите возможность собрать картину по любому снимку. Сертификат действует 1 год на весь ассортимент.
            </p>
          </div>

          {/* Virtual Card Preview */}
          <div className="relative flex aspect-[656/368] w-full flex-col justify-between bg-[url(/assets/gift-cards/bg/1.png)] bg-cover bg-center p-6 text-slate-900"></div>

          {/* Select Denomination */}
          <div className="space-y-2">
            <label className="block text-xs font-bold tracking-wider text-slate-800 uppercase">1. Номинал карты</label>
            <div className="grid grid-cols-4 gap-2">
              {GIFT_CARD_DENOMINATIONS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setSelectedAmount(amt)}
                  className={`h-btn cursor-pointer rounded-xl border px-3 text-center font-input text-amount font-bold transition-all ${
                    selectedAmount === amt
                      ? 'border-purple-600 bg-purple-600 text-white shadow-md shadow-purple-600/20'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {amt.toLocaleString()} ₽
                </button>
              ))}
            </div>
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
            <label className="block text-xs font-bold tracking-wider text-slate-800 uppercase">
              3. Когда отправить?
            </label>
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
            {(greetingMessage || senderName) && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
                {greetingMessage && <p className="whitespace-pre-line">{greetingMessage}</p>}
                {senderName && <p className="mt-1 text-right text-slate-500">— {senderName}</p>}
              </div>
            )}
            <button
              type="button"
              onClick={() => setIsGreetingOpen(true)}
              className="flex h-btn cursor-pointer items-center gap-2 rounded-btn bg-accent px-6 text-xs font-extrabold tracking-wide text-white shadow-xl shadow-accent/25 transition-all hover:brightness-95 sm:text-sm"
            >
              {greetingMessage || senderName ? <Pencil className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              <span>{greetingMessage || senderName ? 'Изменить поздравление' : 'Добавить поздравление'}</span>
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
              <div className="font-mono text-xl font-black text-purple-700">{selectedAmount.toLocaleString()} ₽</div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex h-btn cursor-pointer items-center gap-2 rounded-btn bg-purple-600 px-6 text-xs font-extrabold tracking-wide text-white shadow-xl shadow-purple-600/25 transition-all hover:bg-purple-700 disabled:cursor-wait disabled:opacity-70 sm:text-sm"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{isSubmitting ? 'Оформляем…' : error ? 'Повторить оплату' : 'Оплатить и отправить карту'}</span>
            </button>
          </div>
        </form>
      ) : (
        /* Success Screen */
        <div className="space-y-5 p-6 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl border border-emerald-200 bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>

          <div className="space-y-1.5">
            <h3 className="font-display text-2xl font-black text-slate-900">Карта успешно оформлена!</h3>
            <p className="mx-auto max-w-sm text-xs leading-relaxed text-slate-600">
              Электронный сертификат на{' '}
              <span className="font-bold text-purple-700">{selectedAmount.toLocaleString()} ₽</span> с персональным
              кодом {sendMode === 'now' ? 'отправлен' : 'будет отправлен'}{' '}
              {delivery === 'phone' ? 'по SMS на номер' : 'на'}{' '}
              <span className="font-mono font-medium text-slate-900">
                {delivery === 'phone' ? formatPhone(recipientPhone) : recipientEmail}
              </span>
              {sendMode === 'scheduled' && sendDate && (
                <>
                  {' '}
                  {formatLongDate(fromLocalInputs(sendDate, sendTime))} в {sendTime}
                </>
              )}
              .
            </p>
          </div>

          <button
            onClick={handleReset}
            className="h-btn rounded-full bg-purple-600 px-6 text-xs font-bold text-white transition-colors hover:bg-purple-700"
          >
            Оформить ещё одну
          </button>
        </div>
      )}

      <GiftGreetingModal
        open={isGreetingOpen}
        initial={{ recipientName, greetingMessage, senderName }}
        onSave={handleGreetingSave}
        onClose={() => setIsGreetingOpen(false)}
      />
    </div>
  );
};
