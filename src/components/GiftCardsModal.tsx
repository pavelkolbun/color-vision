'use client';

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import confetti from 'canvas-confetti';
import {
  X,
  Gift,
  Sparkles,
  CreditCard,
  QrCode,
  CheckCircle2,
  Calendar,
  Mail,
  User,
  Heart,
  Send,
} from 'lucide-react';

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-150">
      <div className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-2xl my-auto max-h-[92vh] overflow-y-auto text-slate-900">
        <button
          onClick={handleClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {!isSuccess ? (
          <form onSubmit={handlePurchase} className="space-y-6">
            {/* Header */}
            <div className="space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-purple-600 flex items-center gap-1.5">
                <Gift className="w-4 h-4" />
                <span>Электронный подарочный сертификат</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black font-display text-slate-900">
                Подарочная карта Color Vision of Life
              </h2>
              <p className="text-xs text-slate-500">
                Подарите возможность собрать картину по любому снимку. Сертификат действует 1 год на весь ассортимент.
              </p>
            </div>

            {/* Virtual Card Preview */}
            <div
              className={`w-full aspect-[16/9] max-h-56 rounded-3xl p-6 flex flex-col justify-between shadow-xl bg-gradient-to-tr ${selectedDesign.gradient} ${selectedDesign.textColor} relative overflow-hidden transition-all duration-300`}
            >
              <div className="absolute top-0 right-0 -mr-10 -mt-10 w-44 h-44 bg-white/15 rounded-full blur-2xl" />

              <div className="flex items-center justify-between relative z-10">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">💎</span>
                  <span className="text-xs font-black uppercase tracking-widest font-display">
                    Color Vision of Life
                  </span>
                </div>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-black/20 backdrop-blur-xs">
                  GIFT CARD
                </span>
              </div>

              <div className="relative z-10 space-y-1">
                <div className="text-[10px] uppercase tracking-wider opacity-80">Номинал сертификата</div>
                <div className="text-3xl sm:text-4xl font-black font-mono">
                  {finalAmount.toLocaleString()} ₽
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] relative z-10 pt-2 border-t border-black/10">
                <span>Для: {recipientName || 'Счастливого получателя'}</span>
                <span className="font-mono">CVL-GIFT-2026</span>
              </div>
            </div>

            {/* Select Design */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
                1. Дизайн карты
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {CARD_DESIGNS.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setSelectedDesign(d)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      selectedDesign.id === d.id
                        ? 'border-purple-600 bg-purple-50 ring-2 ring-purple-600/30'
                        : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                    }`}
                  >
                    <div className={`w-full h-4 rounded-lg bg-gradient-to-r ${d.gradient} mb-1.5`} />
                    <div className="text-xs font-bold text-slate-800 truncate">{d.name}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Select Denomination */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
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
                    className={`py-2.5 px-3 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer text-center ${
                      selectedAmount === amt && !customAmount
                        ? 'bg-purple-600 text-white border-purple-600 shadow-md shadow-purple-600/20'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {amt.toLocaleString()} ₽
                  </button>
                ))}
              </div>
            </div>

            {/* Recipient Details */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
                3. Данные получателя
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-slate-500 block mb-1">Имя получателя</label>
                  <input
                    type="text"
                    required
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Например: Анна"
                    className="w-full py-2.5 px-3.5 rounded-xl bg-slate-50 text-slate-900 text-xs border border-slate-200 focus:border-purple-600 focus:bg-white outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-500 block mb-1">Email для доставки *</label>
                  <input
                    type="email"
                    required
                    value={recipientEmail}
                    onChange={(e) => setRecipientEmail(e.target.value)}
                    placeholder="anna@example.com"
                    className="w-full py-2.5 px-3.5 rounded-xl bg-slate-50 text-slate-900 text-xs border border-slate-200 focus:border-purple-600 focus:bg-white outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] text-slate-500 block mb-1">Текст поздравления</label>
                <textarea
                  rows={2}
                  value={greetingMessage}
                  onChange={(e) => setGreetingMessage(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 text-slate-900 text-xs border border-slate-200 focus:border-purple-600 focus:bg-white outline-none resize-none transition-colors"
                />
              </div>
            </div>

            {/* Submit */}
            <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
              <div>
                <div className="text-[11px] text-slate-500">Сумма к оплате:</div>
                <div className="text-xl font-black font-mono text-purple-700">{finalAmount.toLocaleString()} ₽</div>
              </div>

              <button
                type="submit"
                className="py-3.5 px-6 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs sm:text-sm tracking-wide shadow-xl shadow-purple-600/25 transition-all cursor-pointer flex items-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>Оплатить и отправить карту</span>
              </button>
            </div>
          </form>
        ) : (
          /* Success Screen */
          <div className="p-6 text-center space-y-5">
            <div className="w-16 h-16 rounded-3xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-2xl font-black font-display text-slate-900">Карта успешно оформлена!</h3>
              <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                Электронный сертификат на <span className="text-purple-700 font-bold">{finalAmount.toLocaleString()} ₽</span> с персональным кодом отправлен на <span className="text-slate-900 font-mono font-medium">{recipientEmail}</span>.
              </p>
            </div>

            <button
              onClick={handleClose}
              className="px-6 py-2.5 rounded-full bg-purple-600 text-white font-bold text-xs hover:bg-purple-700 transition-colors"
            >
              Отлично
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
