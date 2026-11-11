'use client';

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import confetti from 'canvas-confetti';
import { X, Gift, Sparkles, CreditCard, QrCode, CheckCircle2, Calendar, Mail, User, Heart, Send } from 'lucide-react';

const CARD_DESIGNS = [
  {
    id: 'hummingbird',
    name: 'Hummingbird Fantasy',
    gradient: 'from-purple-600 via-orange-500 to-amber-400',
    textColor: 'text-white',
  },
  {
    id: 'gold',
    name: 'Royal Gold',
    gradient: 'from-amber-300 via-yellow-500 to-amber-900',
    textColor: 'text-black',
  },
  {
    id: 'universe',
    name: 'Cosmic Diamond',
    gradient: 'from-indigo-600 via-purple-600 to-pink-500',
    textColor: 'text-white',
  },
  {
    id: 'minimal',
    name: 'Dark Platinum',
    gradient: 'from-neutral-800 via-neutral-900 to-black',
    textColor: 'text-white',
  },
];

const DENOMINATIONS = [1500, 3000, 5000, 10000];

export const GiftCardsModal: React.FC = () => {
  const { isGiftCardsOpen, setIsGiftCardsOpen, showToast, currentUser } = useApp();

  const [selectedDesign, setSelectedDesign] = useState(CARD_DESIGNS[0]);
  const [selectedAmount, setSelectedAmount] = useState(3000);
  const [customAmount, setCustomAmount] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [senderName, setSenderName] = useState(currentUser?.name || '');
  const [greetingMessage, setGreetingMessage] = useState('С праздником! Создай свою уникальную картину по фото!');
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isGiftCardsOpen) return null;

  const finalAmount = customAmount ? Number(customAmount) : selectedAmount;

  const handlePurchase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientEmail) return;

    setIsSuccess(true);
    confetti({ particleCount: 70, spread: 80, origin: { y: 0.6 } });
    showToast(`Подарочная карта на ${finalAmount.toLocaleString()} ₽ успешно оформлена!`);
  };

  const handleClose = () => {
    setIsGiftCardsOpen(false);
    setTimeout(() => setIsSuccess(false), 300);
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
            <div
              className={`flex aspect-[16/9] max-h-56 w-full flex-col justify-between rounded-3xl bg-gradient-to-tr p-6 shadow-xl ${selectedDesign.gradient} ${selectedDesign.textColor} relative overflow-hidden transition-all duration-300`}
            >
              <div className="absolute top-0 right-0 -mt-10 -mr-10 h-44 w-44 rounded-full bg-white/15 blur-2xl" />

              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">💎</span>
                  <span className="font-display text-xs font-black tracking-widest uppercase">
                    Color Vision of Life
                  </span>
                </div>
                <span className="rounded-full bg-black/20 px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase backdrop-blur-xs">
                  GIFT CARD
                </span>
              </div>

              <div className="relative z-10 space-y-1">
                <div className="text-[10px] tracking-wider uppercase opacity-80">Номинал сертификата</div>
                <div className="font-mono text-3xl font-black sm:text-4xl">{finalAmount.toLocaleString()} ₽</div>
              </div>

              <div className="relative z-10 flex items-center justify-between border-t border-black/10 pt-2 text-[11px]">
                <span>Для: {recipientName || 'Счастливого получателя'}</span>
                <span className="font-mono">CVL-GIFT-2026</span>
              </div>
            </div>

            {/* Select Design */}
            <div className="space-y-2">
              <label className="block text-xs font-bold tracking-wider text-slate-800 uppercase">1. Дизайн карты</label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {CARD_DESIGNS.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setSelectedDesign(d)}
                    className={`cursor-pointer rounded-xl border p-2.5 text-left transition-all ${
                      selectedDesign.id === d.id
                        ? 'border-purple-600 bg-purple-50 ring-2 ring-purple-600/30'
                        : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                    }`}
                  >
                    <div className={`h-4 w-full rounded-lg bg-gradient-to-r ${d.gradient} mb-1.5`} />
                    <div className="truncate text-xs font-bold text-slate-800">{d.name}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Select Denomination */}
            <div className="space-y-2">
              <label className="block text-xs font-bold tracking-wider text-slate-800 uppercase">
                2. Номинал карты
              </label>
              <div className="grid grid-cols-4 gap-2">
                {DENOMINATIONS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => {
                      setSelectedAmount(amt);
                      setCustomAmount('');
                    }}
                    className={`cursor-pointer rounded-xl border px-3 py-2.5 text-center font-mono text-xs font-bold transition-all ${
                      selectedAmount === amt && !customAmount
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
                3. Данные получателя
              </label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] text-slate-500">Имя получателя</label>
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

            {/* Submit */}
            <div className="flex items-center justify-between border-t border-slate-200 pt-2">
              <div>
                <div className="text-[11px] text-slate-500">Сумма к оплате:</div>
                <div className="font-mono text-xl font-black text-purple-700">{finalAmount.toLocaleString()} ₽</div>
              </div>

              <button
                type="submit"
                className="flex cursor-pointer items-center gap-2 rounded-2xl bg-purple-600 px-6 py-3.5 text-xs font-extrabold tracking-wide text-white shadow-xl shadow-purple-600/25 transition-all hover:bg-purple-700 sm:text-sm"
              >
                <Send className="h-4 w-4" />
                <span>Оплатить и отправить карту</span>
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
                <span className="font-bold text-purple-700">{finalAmount.toLocaleString()} ₽</span> с персональным кодом
                отправлен на <span className="font-mono font-medium text-slate-900">{recipientEmail}</span>.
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
