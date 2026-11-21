'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, ArrowLeft, ChevronRight, MapPin, ShoppingBag } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ApiError } from '../../api/http';
import { placeOrder, previewCheckout, type CheckoutPreview } from '../../api/checkout';
import { getRecentPickupPoints, pointLabel, type PickupPoint } from '../../api/delivery';
import type { CartItem } from '../../types';
import { LEGAL_PAGES } from '../../lib/legalPages';
import { LoadErrorBox, toLoadError, type LoadError } from '../LoadErrorBox';
import { PickupPointPicker } from './PickupPointPicker';
import { goToPayment, newIdempotencyKey } from './payment';
import { plural } from '../../lib/plural';

const ITEM_FORMS: [string, string, string] = ['товар', 'товара', 'товаров'];
const DIAMOND_FORMS: [string, string, string] = ['алмазик', 'алмазика', 'алмазиков'];

const minus = (label: string) => (/^[-−]/.test(label) ? label : `−${label}`);

/** «25 сентября» или «25–27 сентября» по срокам доставки от сегодняшнего дня. */
function deliveryDateLabel(daysMin: number | null, daysMax: number | null): string | null {
  if (daysMin == null) return null;
  const at = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d;
  };
  const fmt = (d: Date) => d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
  const from = at(daysMin);
  if (daysMax == null || daysMax <= daysMin) return fmt(from);
  const to = at(daysMax);
  return from.getMonth() === to.getMonth() ? `${from.getDate()}–${fmt(to)}` : `${fmt(from)} – ${fmt(to)}`;
}

const normalizePhone = (v: string) => {
  const digits = v.replace(/\D/g, '');
  return digits ? `+${digits}` : '';
};
const isPhoneValid = (v: string) => /^\+\d{10,15}$/.test(normalizePhone(v));

/** Что изменилось в корзине после отказа бэкенда (цена, наличие, количество). */
function describeChanges(before: CartItem[], after: CartItem[]): string[] {
  const now = new Map(after.map((i) => [i.productId, i]));
  const changes: string[] = [];
  for (const b of before) {
    const a = now.get(b.productId);
    if (!a) changes.push(`«${b.name}» больше нет в корзине`);
    else if (!a.inStock) changes.push(`«${b.name}» закончился`);
    else {
      if (a.price !== b.price)
        changes.push(
          `«${b.name}»: цена изменилась с ${b.price.toLocaleString('ru-RU')} ₽ на ${a.price.toLocaleString('ru-RU')} ₽`,
        );
      if (a.quantity !== b.quantity) changes.push(`«${b.name}»: количество изменено с ${b.quantity} на ${a.quantity}`);
    }
  }
  return changes;
}

const card = 'rounded-3xl border border-slate-200 bg-white p-5';
const inputCls =
  'h-input w-full rounded-xl border border-input-border bg-white px-4 input-text text-slate-900 outline-none placeholder:text-placeholder focus:border-purple-600';

export const CheckoutView: React.FC = () => {
  const router = useRouter();
  const { authStatus, currentUser, setIsAuthModalOpen, cart, cartStatus, cartError, reloadCart, setIsCartOpen } =
    useApp();
  const authed = authStatus === 'authed';

  // Доставка
  const [point, setPoint] = useState<PickupPoint | null>(null);
  /** Город последнего пункта выдачи — окно выбора открывается сразу с ним. */
  const [lastCity, setLastCity] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  // Получатель
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [touched, setTouched] = useState(false);

  // Оплата
  const [useDiamonds, setUseDiamonds] = useState(false);
  const [useGiftCard, setUseGiftCard] = useState(false);
  const [consent, setConsent] = useState(false);

  // Расчёт
  const [preview, setPreview] = useState<CheckoutPreview | null>(null);
  const [previewStatus, setPreviewStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [previewError, setPreviewError] = useState<LoadError | null>(null);
  const [previewKey, setPreviewKey] = useState(0);

  // Отправка
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [changes, setChanges] = useState<string[] | null>(null);
  const awaitingCartDiff = useRef<{ before: CartItem[]; message: string } | null>(null);

  const outOfStock = cart.filter((i) => !i.inStock);
  const itemsSignature = cart.map((i) => `${i.productId}:${i.quantity}:${i.price}`).join('|');

  // Ключ идемпотентности живёт, пока не изменился состав/параметры заказа: повтор после сбоя сети
  // уходит с тем же ключом и не создаёт второй заказ, а изменённый заказ — уже новая попытка.
  const orderSignature = `${itemsSignature}#${point?.id}#${useDiamonds}#${useGiftCard}`;
  const idempotency = useRef({ signature: '', key: '' });
  const keyFor = (signature: string) => {
    if (idempotency.current.signature !== signature) idempotency.current = { signature, key: newIdempotencyKey() };
    return idempotency.current.key;
  };

  // Предзаполнение: последний ПВЗ и получатель из прошлого заказа, иначе — из профиля.
  useEffect(() => {
    if (!authed) return;
    let cancelled = false;
    getRecentPickupPoints()
      .then((points) => {
        if (cancelled) return;
        const last = points[0];
        if (!last) return;
        setLastCity(last.city || null);
        setPoint((p) => p ?? last);
        setRecipientName((v) => v || last.recipientName);
        setRecipientPhone((v) => v || last.recipientPhone);
      })
      .catch(() => {}); // не критично: пользователь выберет пункт вручную
    return () => {
      cancelled = true;
    };
  }, [authed]);

  useEffect(() => {
    if (!currentUser) return;
    const fullName = [currentUser.firstName, currentUser.lastName].filter(Boolean).join(' ');
    setRecipientName((v) => v || fullName || currentUser.name || '');
    setRecipientPhone((v) => v || currentUser.phone || '');
  }, [currentUser?.id]);

  // Пересчёт при изменении корзины, пункта выдачи и переключателей.
  const previewSeq = useRef(0);
  useEffect(() => {
    if (!authed || cartStatus !== 'ready' || cart.length === 0 || outOfStock.length > 0) return;
    const seq = ++previewSeq.current;
    setPreviewStatus('loading');
    setPreviewError(null);
    previewCheckout(cart, { deliveryPointId: point?.id ?? null, useDiamonds, useGiftCard })
      .then((res) => {
        if (seq !== previewSeq.current) return;
        setPreview(res);
        setPreviewStatus('ready');
      })
      .catch((e) => {
        if (seq !== previewSeq.current) return;
        setPreviewError(toLoadError(e));
        setPreviewStatus('error');
      });
  }, [authed, cartStatus, itemsSignature, point?.id, useDiamonds, useGiftCard, previewKey]);

  // После 422 корзина перезагружается — когда она пришла, показываем, что именно изменилось.
  useEffect(() => {
    const pending = awaitingCartDiff.current;
    if (!pending || cartStatus !== 'ready') return;
    awaitingCartDiff.current = null;
    const diff = describeChanges(pending.before, cart);
    setChanges(diff.length ? diff : [pending.message]);
  }, [cartStatus, cart]);

  const nameValid = recipientName.trim().length > 0 && recipientName.trim().length <= 100;
  const phoneValid = isPhoneValid(recipientPhone);
  const delivery = preview?.delivery ?? null;
  const previewFresh = previewStatus === 'ready' && preview !== null;
  const canSubmit =
    !!point && !!delivery && previewFresh && consent && nameValid && phoneValid && !submitting && !changes;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!canSubmit) return;
    setSubmitting(true);
    setSubmitError(null);
    const snapshot = cart;
    try {
      const payment = await placeOrder({
        idempotencyKey: keyFor(orderSignature),
        items: snapshot,
        deliveryPointId: point.id,
        deliveryPrice: delivery.cost,
        recipientName: recipientName.trim(),
        recipientPhone: normalizePhone(recipientPhone),
        useDiamonds,
        useGiftCard,
      });
      goToPayment(payment, router.push);
      // остаёмся в submitting: идёт переход на форму оплаты
    } catch (err) {
      setSubmitting(false);
      if (err instanceof ApiError && err.status === 422) {
        // Цена, наличие или количество разошлись с бэкендом: актуализируем корзину и расчёт,
        // оплату не запускаем, пока пользователь не подтвердит обновлённый заказ.
        awaitingCartDiff.current = { before: snapshot, message: err.firstError() };
        reloadCart();
        setPreviewKey((k) => k + 1);
      } else {
        setSubmitError(err instanceof Error ? err.message : 'Не удалось оформить заказ. Попробуйте ещё раз.');
      }
    }
  };

  // Корзина — выезжающая панель из layout, открывается поверх текущей страницы.
  const backToCart = () => {
    setChanges(null);
    setIsCartOpen(true);
  };

  // ---------- Состояния до формы ----------

  const shell = (children: React.ReactNode) => (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:py-8">
      <div className="mb-5 flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-slate-700 hover:bg-slate-100"
          aria-label="Назад"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">Оформление заказа</h1>
      </div>
      {children}
    </div>
  );

  const message = (title: string, text: string, action?: React.ReactNode) =>
    shell(
      <div className={`${card} mx-auto flex max-w-md flex-col items-center gap-3 py-12 text-center`}>
        <ShoppingBag className="h-10 w-10 text-slate-300" />
        <p className="text-base font-bold text-slate-900">{title}</p>
        <p className="text-sm text-slate-500">{text}</p>
        {action}
      </div>,
    );

  const primaryBtn =
    'h-btn cursor-pointer rounded-btn bg-purple-700 px-6 text-sm font-bold text-white transition-colors hover:bg-purple-800';

  if (authStatus === 'unknown' || (authed && cartStatus === 'loading' && cart.length === 0)) {
    return shell(
      <div className="grid gap-4 lg:grid-cols-[1fr_380px]" aria-busy="true">
        <div className="h-96 animate-pulse rounded-3xl bg-slate-100" />
        <div className="h-72 animate-pulse rounded-3xl bg-slate-100" />
      </div>,
    );
  }

  if (!authed) {
    return message(
      'Войдите, чтобы оформить заказ',
      'Корзина сохранится — после входа вы вернётесь к оформлению.',
      <button onClick={() => setIsAuthModalOpen(true)} className={primaryBtn}>
        Войти
      </button>,
    );
  }

  if (cartStatus === 'error') {
    return shell(
      <LoadErrorBox error={toLoadError(cartError)} title="Не удалось загрузить корзину" onRetry={reloadCart} />,
    );
  }

  if (cart.length === 0) {
    return message(
      'В корзине пока пусто',
      'Добавьте наборы из каталога, чтобы оформить заказ.',
      <Link href="/catalog" className={`${primaryBtn} flex items-center`}>
        Перейти в каталог
      </Link>,
    );
  }

  // ---------- Форма ----------

  const canSpendDiamonds = (preview?.maxSpendableDiamonds ?? 0) > 0;
  const totalLabel = previewFresh ? preview.totalPrice : '…';
  const deliveryDate = delivery ? deliveryDateLabel(delivery.daysMin, delivery.daysMax) : null;
  const itemsCount = preview?.itemsCount ?? cart.reduce((s, i) => s + i.quantity, 0);

  return shell(
    <>
      <form onSubmit={handleSubmit} className="grid items-start gap-4 lg:grid-cols-[1fr_380px]" noValidate>
        <div className="space-y-4">
          {/* Пункт выдачи */}
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className={`${card} flex w-full cursor-pointer items-center gap-3 text-left transition-colors hover:border-purple-300`}
          >
            <MapPin className="h-6 w-6 flex-shrink-0 text-purple-700" />
            <span className="min-w-0 flex-1">
              {point ? (
                <>
                  <span className="block text-sm font-medium text-slate-900">{pointLabel(point)}</span>
                  {point.timetable && <span className="block text-xs text-slate-500">{point.timetable}</span>}
                </>
              ) : (
                <span className={`block text-sm font-medium ${touched ? 'text-rose-600' : 'text-purple-700'}`}>
                  Выберите пункт выдачи
                </span>
              )}
            </span>
            <ChevronRight className="h-5 w-5 flex-shrink-0 text-slate-400" />
          </button>

          {/* Доставка и состав */}
          <div className={card}>
            {point && previewStatus === 'ready' && !delivery ? (
              <p className="text-sm font-medium text-rose-600">
                Доставка в этот пункт недоступна — выберите другой пункт выдачи.
              </p>
            ) : delivery ? (
              <>
                {deliveryDate && <p className="text-base font-bold text-slate-900">{deliveryDate}</p>}
                <p className="text-xs font-semibold text-emerald-600">
                  Доставка {delivery.cost === 0 ? '0 ₽' : delivery.costLabel}
                  {delivery.tariffName && <span className="font-normal text-slate-500"> · {delivery.tariffName}</span>}
                </p>
              </>
            ) : (
              <p className="text-sm text-slate-500">Срок и стоимость доставки появятся после выбора пункта выдачи</p>
            )}
            <p className="mt-1 text-xs text-slate-500">
              {itemsCount} {plural(itemsCount, ITEM_FORMS)}
            </p>
            <div className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1">
              {cart.map((item) => (
                <div key={item.productId} className="relative flex-shrink-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    title={item.name}
                    className={`h-20 w-20 rounded-xl object-cover ${item.inStock ? '' : 'opacity-40'}`}
                  />
                  {item.quantity > 1 && (
                    <span className="absolute right-1 bottom-1 rounded-md bg-white/90 px-1.5 text-[11px] font-bold text-slate-900">
                      ×{item.quantity}
                    </span>
                  )}
                </div>
              ))}
            </div>
            {outOfStock.length > 0 && (
              <div className="mt-3 flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-xs text-rose-700">
                <AlertTriangle className="h-4 w-4 flex-shrink-0" />
                <span>
                  Нет в наличии: {outOfStock.map((i) => `«${i.name}»`).join(', ')}. Удалите эти товары из корзины, чтобы
                  продолжить.{' '}
                  <button type="button" onClick={backToCart} className="cursor-pointer font-bold underline">
                    Открыть корзину
                  </button>
                </span>
              </div>
            )}
          </div>

          {/* Получатель */}
          <div className={`${card} space-y-4`}>
            <div>
              <label htmlFor="recipient-name" className="mb-1.5 block text-sm font-bold text-slate-900">
                Имя
              </label>
              <input
                id="recipient-name"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                maxLength={100}
                autoComplete="name"
                placeholder="Имя и фамилия получателя"
                className={inputCls}
                aria-invalid={touched && !nameValid}
              />
              {touched && !nameValid && <p className="mt-1 text-xs text-rose-600">Укажите имя получателя</p>}
            </div>
            <div>
              <label htmlFor="recipient-phone" className="mb-1.5 block text-sm font-bold text-slate-900">
                Номер телефона
              </label>
              <input
                id="recipient-phone"
                type="tel"
                value={recipientPhone}
                onChange={(e) => setRecipientPhone(e.target.value)}
                autoComplete="tel"
                placeholder="+7 900 000-00-00"
                className={inputCls}
                aria-invalid={touched && !phoneValid}
              />
              {touched && !phoneValid && (
                <p className="mt-1 text-xs text-rose-600">
                  Укажите номер в международном формате, например +7 900 000-00-00
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Итог */}
        <div className="space-y-4 lg:sticky lg:top-24">
          {preview && (preview.diamondsBalance > 0 || preview.giftCardBalance > 0) && (
            <div className={`${card} space-y-4`}>
              {preview.diamondsBalance > 0 && (
                <label
                  className={`flex items-start gap-3 ${canSpendDiamonds ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'}`}
                >
                  <input
                    type="checkbox"
                    checked={useDiamonds && canSpendDiamonds}
                    disabled={!canSpendDiamonds}
                    onChange={(e) => setUseDiamonds(e.target.checked)}
                    className="mt-0.5 h-5 w-5 flex-shrink-0 cursor-pointer accent-purple-700 disabled:cursor-not-allowed"
                  />
                  <span className="text-xs text-slate-600">
                    <span className="block text-sm font-bold text-slate-900">Списать Алмазики</span>
                    {canSpendDiamonds ? (
                      <>
                        Можно списать: {preview.maxSpendableDiamonds.toLocaleString('ru-RU')}{' '}
                        {plural(preview.maxSpendableDiamonds, DIAMOND_FORMS)} (до {preview.maxDiamondsDiscountLabel})
                        {preview.maxSpendableDiamonds < preview.diamondsBalance &&
                          ` из ${preview.diamondsBalance.toLocaleString('ru-RU')} на балансе`}
                      </>
                    ) : (
                      <>
                        На балансе {preview.diamondsBalance.toLocaleString('ru-RU')}{' '}
                        {plural(preview.diamondsBalance, DIAMOND_FORMS)}, но списать их к этому заказу пока нельзя —
                        начисленные Алмазики становятся доступны после периода ожидания
                      </>
                    )}
                    {useDiamonds && preview.diamondsDiscount > 0 && (
                      <span className="block text-accent">
                        Скидка: {preview.diamondsDiscountLabel} (будет списано{' '}
                        {preview.diamondsSpent.toLocaleString('ru-RU')} {plural(preview.diamondsSpent, DIAMOND_FORMS)})
                      </span>
                    )}
                  </span>
                </label>
              )}
              {preview.giftCardBalance > 0 && (
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={useGiftCard}
                    onChange={(e) => setUseGiftCard(e.target.checked)}
                    className="mt-0.5 h-5 w-5 flex-shrink-0 cursor-pointer accent-purple-700"
                  />
                  <span className="text-xs text-slate-600">
                    <span className="block text-sm font-bold text-slate-900">Списать с подарочной карты</span>
                    Доступно: {preview.giftCardBalanceLabel}
                    {useGiftCard && preview.giftCardDiscount > 0 && (
                      <span className="block text-accent">К списанию: {preview.giftCardDiscountLabel}</span>
                    )}
                  </span>
                </label>
              )}
            </div>
          )}

          <div className={`${card} space-y-4`}>
            {previewStatus === 'error' && previewError && !preview ? (
              <LoadErrorBox
                error={previewError}
                title="Не удалось рассчитать заказ"
                onRetry={() => setPreviewKey((k) => k + 1)}
              />
            ) : (
              <div className={`space-y-1.5 text-xs text-slate-600 ${previewStatus === 'loading' ? 'opacity-60' : ''}`}>
                <div className="flex items-baseline justify-between text-base font-bold text-slate-900">
                  <span>Итого</span>
                  <span>{totalLabel}</span>
                </div>
                {preview ? (
                  <>
                    <div className="flex justify-between">
                      <span>
                        {preview.itemsCount} {plural(preview.itemsCount, ITEM_FORMS)} на сумму
                      </span>
                      <span>{preview.itemsPrice}</span>
                    </div>
                    {preview.discount > 0 && (
                      <div className="flex justify-between">
                        <span>Скидка</span>
                        <span>{minus(preview.discountLabel)}</span>
                      </div>
                    )}
                    {preview.diamondsDiscount > 0 && (
                      <div className="flex justify-between text-accent">
                        <span>Скидка Алмазиками</span>
                        <span>{minus(preview.diamondsDiscountLabel)}</span>
                      </div>
                    )}
                    {preview.giftCardDiscount > 0 && (
                      <div className="flex justify-between text-purple-700">
                        <span>Подарочная карта</span>
                        <span>{minus(preview.giftCardDiscountLabel)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Доставка</span>
                      <span>{delivery ? (delivery.cost === 0 ? 'Бесплатно' : delivery.costLabel) : '—'}</span>
                    </div>
                  </>
                ) : (
                  <div className="h-16 animate-pulse rounded-xl bg-slate-100" />
                )}
                {previewStatus === 'error' && previewError && preview && (
                  <p className="pt-1 text-rose-600">
                    {previewError.isNetwork ? 'Нет подключения к интернету.' : previewError.message}{' '}
                    <button
                      type="button"
                      onClick={() => setPreviewKey((k) => k + 1)}
                      className="cursor-pointer font-bold underline"
                    >
                      Пересчитать
                    </button>
                  </p>
                )}
              </div>
            )}

            <label className="flex cursor-pointer items-start gap-3 text-xs text-slate-600">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 h-5 w-5 flex-shrink-0 cursor-pointer accent-purple-700"
              />
              <span className={touched && !consent ? 'text-rose-600' : ''}>
                Я ознакомлен(а) с{' '}
                <Link href={LEGAL_PAGES.privacy.href} target="_blank" className="text-purple-700 hover:underline">
                  политикой обработки персональных данных
                </Link>{' '}
                и даю{' '}
                <Link href={LEGAL_PAGES.personalData.href} target="_blank" className="text-purple-700 hover:underline">
                  согласие на обработку персональных данных
                </Link>
              </span>
            </label>

            {submitError && (
              <p className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700" role="alert">
                {submitError} Нажмите «Заказать» ещё раз — повторный запрос не создаст второй заказ.
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || !!changes || outOfStock.length > 0}
              className="flex h-btn w-full cursor-pointer items-center justify-between rounded-btn bg-accent px-5 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>{submitting ? 'Переходим к оплате…' : 'Заказать'}</span>
              <span>{totalLabel}</span>
            </button>
            <p className="text-center text-[11px] text-slate-400">Оплата банковской картой на защищённой странице</p>
          </div>
        </div>
      </form>

      {changes && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center"
          role="alertdialog"
          aria-modal="true"
        >
          <div className="absolute inset-0 bg-black/50" />
          <div className="relative w-full space-y-4 rounded-t-3xl bg-white p-6 sm:max-w-md sm:rounded-3xl">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-accent" />
              <h2 className="text-base font-bold text-slate-900">Заказ изменился</h2>
            </div>
            <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600">
              {changes.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
            <p className="text-xs text-slate-500">
              Мы обновили корзину и пересчитали сумму. Проверьте заказ перед оплатой.
            </p>
            <div className="flex flex-col gap-2">
              <button onClick={() => setChanges(null)} className={primaryBtn}>
                Проверить обновлённый заказ
              </button>
              <button
                onClick={backToCart}
                className="h-btn cursor-pointer rounded-btn bg-purple-50 px-6 text-sm font-bold text-purple-700 hover:bg-purple-100"
              >
                Вернуться в корзину
              </button>
            </div>
          </div>
        </div>
      )}

      {pickerOpen && (
        <PickupPointPicker
          selected={point}
          initialCity={lastCity}
          onClose={() => setPickerOpen(false)}
          onSave={(p) => {
            setPoint(p);
            setPickerOpen(false);
          }}
        />
      )}
    </>,
  );
};
