'use client';

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import confetti from 'canvas-confetti';
import { Gift, CheckCircle2, Loader2, AlertCircle, Plus, Pencil } from 'lucide-react';
import { GIFT_CARD_DENOMINATIONS, purchaseGiftCard } from '../api/giftCards';
import { GiftGreetingModal, type GiftGreeting } from './GiftGreetingModal';

export const GiftCardsView: React.FC = () => {
  const { showToast } = useApp();

  const [selectedAmount, setSelectedAmount] = useState(3000);
  const [recipientName, setRecipientName] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [greetingMessage, setGreetingMessage] = useState('');
  const [senderName, setSenderName] = useState('');
  const [isGreetingOpen, setIsGreetingOpen] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setError(null);
    try {
      await purchaseGiftCard({ amount: selectedAmount, recipientName, recipientEmail, greetingMessage, senderName });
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
    setRecipientEmail('');
  };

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

          {/* Recipient Details */}
          <div className="space-y-3">
            <label className="block text-xs font-bold tracking-wider text-slate-800 uppercase">
              2. Данные получателя
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <input
                  type="text"
                  required
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="Имя получателя *"
                  aria-label="Имя получателя"
                  className="h-input w-full rounded-xl border border-input-border bg-white px-3.5 input-text text-slate-900 transition-colors outline-none focus:border-purple-600"
                />
              </div>
              <div>
                <input
                  type="email"
                  required
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  placeholder="Email для доставки *"
                  aria-label="Email для доставки"
                  className="h-input w-full rounded-xl border border-input-border bg-white px-3.5 input-text text-slate-900 transition-colors outline-none focus:border-purple-600"
                />
              </div>
            </div>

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
              кодом отправлен на <span className="font-mono font-medium text-slate-900">{recipientEmail}</span>.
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
