'use client';

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import confetti from 'canvas-confetti';
import { X, Gift, CheckCircle2, Send, Loader2, AlertCircle } from 'lucide-react';
import { GIFT_CARD_DENOMINATIONS, purchaseGiftCard } from '../api/giftCards';

export const GiftCardsModal: React.FC = () => {
  const { isGiftCardsOpen, setIsGiftCardsOpen, showToast } = useApp();

  const [selectedAmount, setSelectedAmount] = useState(3000);
  const [recipientName, setRecipientName] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [greetingMessage, setGreetingMessage] = useState('С праздником! Создай свою уникальную картину по фото!');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isGiftCardsOpen) return null;

  const handlePurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setError(null);
    try {
      await purchaseGiftCard({ amount: selectedAmount, recipientName, recipientEmail, greetingMessage });
      setIsSuccess(true);
      confetti({ particleCount: 70, spread: 80, origin: { y: 0.6 } });
      showToast(`Подарочная карта на ${selectedAmount.toLocaleString()} ₽ успешно оформлена!`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось оформить карту. Попробуйте ещё раз.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setIsGiftCardsOpen(false);
    setTimeout(() => {
      setIsSuccess(false);
      setError(null);
    }, 300);
  };

  return (
    <div className="animate-in fade-in fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-3 backdrop-blur-sm duration-150 sm:p-6">
      <div className="relative my-auto max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl sm:p-8">
        <button
          onClick={handleClose}
          className="absolute top-5 right-5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-800"
        >
          <X className="h-4 w-4" />
        </button>

        {!isSuccess ? (
          <form onSubmit={handlePurchase} className="space-y-6">
            {/* Header */}
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-purple-600 uppercase">
                <Gift className="h-4 w-4" />
                <span>Электронный подарочный сертификат</span>
              </div>
              <h2 className="font-display text-xl font-black text-slate-900 sm:text-2xl">
                Подарочная карта Color Vision of Life
              </h2>
              <p className="text-xs text-slate-500">
                Подарите возможность собрать картину по любому снимку. Сертификат действует 1 год на весь ассортимент.
              </p>
            </div>

            {/* Virtual Card Preview */}
            <div className="relative flex aspect-[656/368] w-full flex-col justify-between bg-[url(/assets/gift-cards/bg/1.png)] bg-cover bg-center p-6 text-slate-900"></div>

            {/* Select Denomination */}
            <div className="space-y-2">
              <label className="block text-xs font-bold tracking-wider text-slate-800 uppercase">
                1. Номинал карты
              </label>
              <div className="grid grid-cols-4 gap-2">
                {GIFT_CARD_DENOMINATIONS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setSelectedAmount(amt)}
                    className={`cursor-pointer rounded-xl border px-3 py-2.5 text-center font-mono text-xs font-bold transition-all ${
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
                  <label className="mb-1 block text-[11px] text-slate-500">Имя получателя *</label>
                  <input
                    type="text"
                    required
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Например: Анна"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 transition-colors outline-none focus:border-purple-600 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-500">Email для доставки *</label>
                  <input
                    type="email"
                    required
                    value={recipientEmail}
                    onChange={(e) => setRecipientEmail(e.target.value)}
                    placeholder="anna@example.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 transition-colors outline-none focus:border-purple-600 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] text-slate-500">Текст поздравления</label>
                <textarea
                  rows={2}
                  value={greetingMessage}
                  onChange={(e) => setGreetingMessage(e.target.value)}
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 transition-colors outline-none focus:border-purple-600 focus:bg-white"
                />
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
                className="flex cursor-pointer items-center gap-2 rounded-2xl bg-purple-600 px-6 py-3.5 text-xs font-extrabold tracking-wide text-white shadow-xl shadow-purple-600/25 transition-all hover:bg-purple-700 disabled:cursor-wait disabled:opacity-70 sm:text-sm"
              >
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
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
              onClick={handleClose}
              className="rounded-full bg-purple-600 px-6 py-2.5 text-xs font-bold text-white transition-colors hover:bg-purple-700"
            >
              Отлично
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
