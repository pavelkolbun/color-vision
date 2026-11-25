'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AlertCircle, CheckCircle2, Info, Loader2, RotateCw, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ApiError } from '../../api/http';
import {
  activateGiftCard,
  GIFT_CARD_CODE_LENGTH,
  GIFT_CARD_CVC_LENGTH,
  type IssuedGiftCard,
} from '../../api/giftCards';
import { formatPrice } from '../../lib/format';
import { tabToPath } from '../../lib/routes';
import { GiftCardsBackLink } from './GiftCardsBackLink';

// Формат кода в контракте не описан (только длина) — принимаем буквы и цифры латиницей, приводим к верхнему регистру.
const normalizeCode = (v: string) =>
  v
    .toUpperCase()
    .replace(/[^0-9A-Z]/g, '')
    .slice(0, GIFT_CARD_CODE_LENGTH);
const normalizeCvc = (v: string) => v.replace(/\D/g, '').slice(0, GIFT_CARD_CVC_LENGTH);

const NETWORK_ERROR = 'Нет соединения с сервером. Проверьте интернет и попробуйте ещё раз.';

type Result = { kind: 'success'; card: IssuedGiftCard } | { kind: 'rejected'; message: string };

const fieldClass =
  'h-input w-full rounded-xl border border-input-border bg-white px-3.5 font-mono text-lg font-bold tracking-[0.3em] text-slate-900 uppercase transition-colors outline-none placeholder:text-slate-300 focus:border-purple-600';

/** «Добавить карту»: код + CVC → POST /users/me/gift-cards/activate. */
export const GiftCardActivateView: React.FC = () => {
  const { isLoggedIn, setIsAuthModalOpen, refreshUser } = useApp();
  const [code, setCode] = useState('');
  const [cvc, setCvc] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Сетевая ошибка — над кнопкой, форма остаётся; отказ сервера (422) — отдельный экран, как в макете.
  const [networkError, setNetworkError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);

  const isComplete = code.length === GIFT_CARD_CODE_LENGTH && cvc.length === GIFT_CARD_CVC_LENGTH;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isComplete || isSubmitting) return;
    // Активация привязывает карту к аккаунту — нужен вход. Введённое сохранится: страница не размонтируется.
    if (!isLoggedIn) {
      setIsAuthModalOpen(true);
      return;
    }
    setIsSubmitting(true);
    setNetworkError(null);
    try {
      setResult({ kind: 'success', card: await activateGiftCard(code, cvc) });
      // Остаток карт показывается в шапке профиля — подтягиваем свежий gift_card_balance.
      refreshUser();
    } catch (err) {
      if (err instanceof ApiError && !err.isNetwork && err.status < 500) {
        setResult({ kind: 'rejected', message: err.firstError() });
      } else {
        setNetworkError(err instanceof ApiError && !err.isNetwork ? err.message : NETWORK_ERROR);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const retry = () => {
    setResult(null);
    setCode('');
    setCvc('');
  };

  if (result) {
    const ok = result.kind === 'success';
    return (
      <div className="mx-auto flex w-full max-w-md flex-col items-center gap-4 px-4 py-12 pb-20 text-center">
        {ok ? (
          <CheckCircle2 className="h-20 w-20 text-emerald-500" />
        ) : (
          <XCircle className="h-20 w-20 fill-rose-500 text-white" />
        )}
        <h1 className="font-display text-xl font-black text-slate-900">
          {ok ? 'Карта добавлена' : 'Карта не добавлена'}
        </h1>
        {ok ? (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">
              На ваш баланс зачислено{' '}
              <span className="font-bold text-purple-700">{formatPrice(result.card.balance)}</span>. Оплатить ими можно
              при оформлении заказа.
            </p>
            {(result.card.recipientName || result.card.message || result.card.senderName) && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left text-sm text-slate-700">
                {result.card.recipientName && <p className="text-center font-bold">{result.card.recipientName},</p>}
                {result.card.message && <p className="text-center whitespace-pre-line">{result.card.message}</p>}
                {result.card.senderName && <p className="mt-2 text-right text-slate-500">{result.card.senderName}</p>}
              </div>
            )}
          </div>
        ) : (
          <p className="text-sm text-slate-600">{result.message}</p>
        )}

        <div className="mt-4 flex w-full flex-col gap-2">
          {ok ? (
            <Link
              href={tabToPath('catalog')}
              className="flex h-btn items-center justify-center rounded-btn bg-purple-600 text-sm font-bold text-white transition-colors hover:bg-purple-700"
            >
              Перейти в каталог
            </Link>
          ) : (
            <button
              type="button"
              onClick={retry}
              className="flex h-btn cursor-pointer items-center justify-center gap-2 rounded-btn bg-purple-600 text-sm font-bold text-white transition-colors hover:bg-purple-700"
            >
              <RotateCw className="h-4 w-4" />
              Попробовать снова
            </button>
          )}
          <Link
            href={tabToPath('gift_cards')}
            className="flex h-btn items-center justify-center rounded-btn bg-purple-50 text-sm font-bold text-purple-700 transition-colors hover:bg-purple-100"
          >
            Вернуться в подарочные карты
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-md space-y-5 px-4 py-8 pb-20">
      <GiftCardsBackLink />
      <h1 className="font-display text-xl font-black text-slate-900 sm:text-2xl">Добавить карту</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4">
          <div>
            <p className="text-sm font-bold text-slate-900">Подарочная карта</p>
            <p className="text-xs text-slate-500">Введите номер и CVC-код карты</p>
          </div>
          <div>
            <label htmlFor="gift-code" className="mb-1 block text-xs font-semibold text-slate-700">
              Номер карты
            </label>
            <input
              id="gift-code"
              value={code}
              onChange={(e) => setCode(normalizeCode(e.target.value))}
              placeholder={'X'.repeat(GIFT_CARD_CODE_LENGTH)}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              autoFocus
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="gift-cvc" className="mb-1 block text-xs font-semibold text-slate-700">
              CVC
            </label>
            <input
              id="gift-cvc"
              value={cvc}
              onChange={(e) => setCvc(normalizeCvc(e.target.value))}
              placeholder={'X'.repeat(GIFT_CARD_CVC_LENGTH)}
              inputMode="numeric"
              autoComplete="off"
              className={`${fieldClass} max-w-32`}
            />
          </div>
        </div>

        <p className="flex items-start gap-1.5 text-xs text-slate-500">
          <Info className="mt-px h-4 w-4 shrink-0" />
          <span>Для электронной подарочной карты номер и CVC-код находятся по ссылке в SMS</span>
        </p>

        {networkError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700"
          >
            <AlertCircle className="mt-px h-4 w-4 shrink-0" />
            <span>{networkError}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={!isComplete || isSubmitting}
          className="flex h-btn w-full cursor-pointer items-center justify-center gap-2 rounded-btn bg-purple-600 text-sm font-bold text-white transition-colors hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {isSubmitting ? 'Активируем…' : 'Активировать карту'}
        </button>
      </form>
    </div>
  );
};
