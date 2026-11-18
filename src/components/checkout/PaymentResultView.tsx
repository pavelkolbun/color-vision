'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, Clock, Package, RefreshCw, RotateCcw, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getPayment, retryPayment, type Payment, type PaymentStatus } from '../../api/checkout';
import { tabToPath } from '../../lib/routes';
import { LoadErrorBox, toLoadError, type LoadError } from '../LoadErrorBox';
import { forgetPendingPayment, goToPayment, newIdempotencyKey, readPendingPayment } from './payment';

// Статус меняет вебхук провайдера на бэкенде — опрашиваем, пока платёж в pending.
const POLL_INTERVAL_MS = 2500;
// Дольше не ждём на экране: показываем «оплата обрабатывается» с ручной проверкой.
const POLL_TIMEOUT_MS = 90_000;

const FINAL_STATUSES: string[] = ['succeeded', 'canceled', 'refunded'] satisfies PaymentStatus[];

type View = 'loading' | 'pending' | 'slow' | 'succeeded' | 'canceled' | 'refunded' | 'error' | 'missing';

export const PaymentResultView: React.FC<{ paymentId: string | null }> = ({ paymentId: fromUrl }) => {
  const router = useRouter();
  const { authStatus, setIsAuthModalOpen, reloadCart, refreshUser, setIsCartOpen } = useApp();

  const [paymentId, setPaymentId] = useState<string | null>(fromUrl);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [view, setView] = useState<View>('loading');
  const [error, setError] = useState<LoadError | null>(null);
  const [pollKey, setPollKey] = useState(0);
  const [retrying, setRetrying] = useState(false);
  const [retryError, setRetryError] = useState<string | null>(null);
  const retryKey = useRef<string | null>(null);
  const finalized = useRef(false);

  // payment_id из URL; если провайдер вернул без него — последний начатый платёж этой вкладки.
  useEffect(() => {
    if (fromUrl) return;
    const stored = readPendingPayment();
    if (stored) setPaymentId(stored);
    else setView('missing');
  }, [fromUrl]);

  useEffect(() => {
    if (!paymentId || authStatus !== 'authed') return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    const startedAt = Date.now();
    setView((v) => (v === 'slow' || v === 'error' ? 'loading' : v));
    setError(null);

    const tick = async () => {
      try {
        const p = await getPayment(paymentId);
        if (cancelled) return;
        setPayment(p);
        // Неизвестный статус (промежуточный у провайдера) — тоже ожидание: «не прошла» с повтором
        // для него рискует второй оплатой. Отказом считаем только явный canceled.
        if (!FINAL_STATUSES.includes(p.status)) {
          if (Date.now() - startedAt > POLL_TIMEOUT_MS) setView('slow');
          else {
            setView('pending');
            timer = setTimeout(tick, POLL_INTERVAL_MS);
          }
          return;
        }
        setView(p.status as View);
      } catch (e) {
        if (cancelled) return;
        setError(toLoadError(e));
        setView('error');
      }
    };
    tick();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [paymentId, authStatus, pollKey]);

  // Заказ оплачен: корзину бэкенд уже очистил при оформлении, алмазики списаны — перечитываем.
  useEffect(() => {
    if (view === 'succeeded' && !finalized.current) {
      finalized.current = true;
      forgetPendingPayment();
      reloadCart();
      refreshUser();
    }
  }, [view]);

  const handleRetry = async () => {
    if (!payment) return;
    setRetrying(true);
    setRetryError(null);
    retryKey.current ??= newIdempotencyKey(); // тот же ключ при повторе после сбоя сети
    try {
      const next = await retryPayment(payment.orderId, retryKey.current);
      goToPayment(next, router.push);
    } catch (e) {
      setRetrying(false);
      setRetryError(e instanceof Error ? e.message : 'Не удалось создать платёж. Попробуйте ещё раз.');
    }
  };

  const ordersPath = tabToPath('orders');
  // Платить деньгами было нечего: формы провайдера не было, говорим про заказ, а не про банк.
  const nothingToPay = payment?.amountValue === 0;

  const screen = (icon: React.ReactNode, title: string, text: string, actions: React.ReactNode) => (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-md flex-col items-center justify-center gap-6 px-4 py-10 text-center">
      {icon}
      <div className="space-y-2">
        <h1 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">{title}</h1>
        <p className="text-sm leading-relaxed text-slate-600">{text}</p>
        {payment && (
          <p className="text-xs text-slate-400">
            Заказ № {payment.orderId}
            {!nothingToPay && ` · ${payment.amount}`}
          </p>
        )}
      </div>
      <div className="flex w-full flex-col gap-2">{actions}</div>
    </div>
  );

  const circle = (cls: string, children: React.ReactNode) => (
    <div className={`flex h-24 w-24 items-center justify-center rounded-full ${cls}`}>{children}</div>
  );

  const primary =
    'flex h-btn w-full cursor-pointer items-center justify-center gap-2 rounded-btn bg-purple-700 px-6 text-sm font-bold text-white transition-colors hover:bg-purple-800 disabled:cursor-wait disabled:opacity-60';
  const secondary =
    'flex h-btn w-full cursor-pointer items-center justify-center gap-2 rounded-btn bg-purple-50 px-6 text-sm font-bold text-purple-700 transition-colors hover:bg-purple-100';

  if (authStatus === 'guest') {
    return screen(
      circle('bg-slate-100 text-slate-400', <Package className="h-10 w-10" />),
      'Войдите, чтобы увидеть статус оплаты',
      'Статус платежа доступен только владельцу заказа.',
      <button onClick={() => setIsAuthModalOpen(true)} className={primary}>
        Войти
      </button>,
    );
  }

  switch (view) {
    case 'missing':
      return screen(
        circle('bg-slate-100 text-slate-400', <Package className="h-10 w-10" />),
        'Платёж не найден',
        'Статус оплаты можно посмотреть в разделе «Мои заказы».',
        <Link href={ordersPath} className={primary}>
          Мои заказы
        </Link>,
      );

    case 'error':
      return (
        <div className="mx-auto max-w-md px-4 py-16">
          <LoadErrorBox error={error} title="Не удалось проверить оплату" onRetry={() => setPollKey((k) => k + 1)} />
        </div>
      );

    case 'succeeded':
      return screen(
        circle('bg-emerald-600 text-white', <Check className="h-12 w-12" strokeWidth={3} />),
        nothingToPay ? 'Заказ оформлен!' : 'Оплата прошла успешно!',
        nothingToPay
          ? 'Заказ полностью оплачен подарочной картой или Алмазиками — доплачивать ничего не нужно. Мы уже начали собирать вашу посылку.'
          : 'Спасибо за заказ. Мы уже начали собирать вашу посылку.',
        <Link href={ordersPath} className={primary}>
          <Package className="h-4 w-4" />
          Мои заказы
        </Link>,
      );

    case 'canceled':
      return screen(
        circle('bg-rose-500 text-white', <X className="h-12 w-12" strokeWidth={3} />),
        'Оплата не прошла',
        'Банк отклонил транзакцию или оплата была отменена. Деньги не были списаны. Вы можете попробовать снова — заказ сохранён.',
        <>
          {retryError && (
            <p className="text-xs text-rose-600" role="alert">
              {retryError}
            </p>
          )}
          <button onClick={handleRetry} disabled={retrying} className={primary}>
            <RotateCcw className="h-4 w-4" />
            {retrying ? 'Переходим к оплате…' : 'Повторить оплату'}
          </button>
          <button
            onClick={() => {
              router.push('/catalog');
              setIsCartOpen(true);
            }}
            className={secondary}
          >
            Вернуться в корзину
          </button>
        </>,
      );

    case 'refunded':
      return screen(
        circle('bg-slate-100 text-slate-500', <RotateCcw className="h-10 w-10" />),
        'Платёж возвращён',
        'Деньги по этому платежу возвращены. Подробности — в разделе «Мои заказы».',
        <Link href={ordersPath} className={primary}>
          Мои заказы
        </Link>,
      );

    case 'slow':
      return screen(
        circle('bg-purple-50 text-purple-700', <Clock className="h-10 w-10" />),
        'Оплата обрабатывается',
        'Банк ещё не подтвердил платёж. Обычно это занимает несколько минут — статус обновится в «Моих заказах» автоматически.',
        <>
          <button onClick={() => setPollKey((k) => k + 1)} className={primary}>
            <RefreshCw className="h-4 w-4" />
            Проверить ещё раз
          </button>
          <Link href={ordersPath} className={secondary}>
            Мои заказы
          </Link>
        </>,
      );

    default:
      return screen(
        circle('bg-purple-50 text-purple-700', <RefreshCw className="h-10 w-10 animate-spin" />),
        nothingToPay ? 'Оформляем заказ' : 'Проверяем оплату',
        nothingToPay ? 'Это займёт несколько секунд.' : 'Ожидаем подтверждение от банка. Не закрывайте страницу.',
        null,
      );
  }
};
