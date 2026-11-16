'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { CART_MAX_QUANTITY } from '../api/cart';
import { LoadErrorBox, toLoadError } from './LoadErrorBox';
import { Order } from '../types';
import confetti from 'canvas-confetti';
import { X, ShoppingBag, Trash2, ArrowRight, QrCode, CreditCard, CheckCircle2, ArrowLeft, Coins } from 'lucide-react';

export const CartCheckoutModal: React.FC = () => {
  const {
    isCartOpen,
    setIsCartOpen,
    cart,
    cartStatus,
    cartError,
    reloadCart,
    removeFromCart,
    updateCartQuantity,
    cartTotalCount,
    cartTotalPrice,
    placeOrder,
    currentUser,
    isLoggedIn,
    setIsAuthModalOpen,
    setActiveTab,
  } = useApp();

  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'checkout' | 'success'>('cart');

  // Checkout form fields
  const [recipientName, setRecipientName] = useState(currentUser?.name || '');
  const [recipientPhone, setRecipientPhone] = useState(currentUser?.phone || '+7 (999) 000-00-00');
  const [deliveryType, setDeliveryType] = useState<'Курьер' | 'Пункт выдачи СДЭК' | 'Самовывоз'>('Курьер');
  const [deliveryAddress, setDeliveryAddress] = useState('г. Москва, ул. Арбат, д. 10, кв. 42');
  const [paymentMethod, setPaymentMethod] = useState<'СБП' | 'Банковская карта'>('СБП');

  // Loyalty bonus points deduction
  const [useBonuses, setUseBonuses] = useState(false);
  const maxBonusUsable = Math.min(currentUser?.bonusPoints || 0, Math.round(cartTotalPrice * 0.3));

  // Completed order placeholder
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  // Гость нажал «Перейти к оформлению» и вошёл — возвращаем его в корзину (уже слитую с серверной).
  const resumeAfterLogin = useRef(false);
  useEffect(() => {
    if (isLoggedIn && resumeAfterLogin.current) {
      resumeAfterLogin.current = false;
      setIsCartOpen(true);
    }
  }, [isLoggedIn]);

  if (!isCartOpen) return null;

  const discountAmount = useBonuses ? maxBonusUsable : 0;
  const finalPrice = Math.max(0, cartTotalPrice - discountAmount);

  const handleProceedToCheckout = () => {
    if (cart.length === 0 || cartStatus !== 'ready') return;
    // A guest keeps the cart but signs in before checkout; the cart stays in place after login.
    if (!isLoggedIn) {
      resumeAfterLogin.current = true;
      setIsCartOpen(false);
      setIsAuthModalOpen(true);
      return;
    }
    setRecipientName((name) => name || currentUser?.name || '');
    setCheckoutStep('checkout');
  };

  const handleConfirmPayment = (e: React.FormEvent) => {
    e.preventDefault();

    const order = placeOrder({
      totalAmount: cartTotalPrice,
      discountAmount,
      usedBonusPoints: discountAmount,
      finalAmount: finalPrice,
      paymentMethod,
      recipientName: recipientName || 'Покупатель',
      recipientPhone: recipientPhone || '+7 (999) 000-00-00',
      deliveryAddress,
      deliveryType,
    });

    setCompletedOrder(order);
    setCheckoutStep('success');
    confetti({ particleCount: 70, spread: 80, origin: { y: 0.6 } });
  };

  const handleClose = () => {
    setIsCartOpen(false);
    setTimeout(() => setCheckoutStep('cart'), 300);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop overlay */}
      <div
        onClick={handleClose}
        className="animate-in fade-in fixed inset-0 cursor-pointer bg-black/60 backdrop-blur-xs transition-opacity duration-300"
      />

      {/* Slide-over panel right container */}
      <div className="pointer-events-none fixed inset-y-0 right-0 z-50 flex max-w-full pl-6 sm:pl-10">
        <div className="animate-in slide-in-from-right pointer-events-auto flex h-full w-screen max-w-md flex-col overflow-hidden border-l border-slate-200 bg-white shadow-2xl duration-300 ease-out sm:max-w-lg lg:max-w-xl">
          {/* Header */}
          <div className="flex flex-shrink-0 items-center justify-between border-b border-slate-200 bg-slate-50/80 p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-100 font-bold text-purple-700 sm:h-10 sm:w-10">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg">
                  {checkoutStep === 'cart'
                    ? `Корзина (${cartTotalCount})`
                    : checkoutStep === 'checkout'
                      ? 'Оформление заказа'
                      : 'Заказ успешно оформлен!'}
                </h2>
                <div className="text-[11px] text-slate-500">
                  {checkoutStep === 'cart'
                    ? 'Проверьте состав наборов перед оплатой'
                    : checkoutStep === 'checkout'
                      ? 'Доставка и безопасная оплата'
                      : 'Номер заказа и электронный чек'}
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

          {/* ================= STEP 1: CART LIST ================= */}
          {checkoutStep === 'cart' && (
            <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">
              {cartStatus === 'error' ? (
                <LoadErrorBox
                  error={toLoadError(cartError)}
                  title="Не удалось загрузить корзину"
                  onRetry={reloadCart}
                />
              ) : cartStatus === 'loading' && cart.length === 0 ? (
                <div className="space-y-3" aria-busy="true">
                  {[0, 1].map((i) => (
                    <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-100" />
                  ))}
                </div>
              ) : cart.length === 0 ? (
                <div className="space-y-4 py-16 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-2xl text-slate-400">
                    🛒
                  </div>
                  <h3 className="text-base font-bold text-slate-900">В корзине пока пусто</h3>
                  <p className="mx-auto max-w-xs text-xs text-slate-500">
                    Выберите понравившийся готовый набор алмазной мозаики или создайте картину по фото.
                  </p>
                  <button
                    onClick={handleClose}
                    className="h-btn cursor-pointer rounded-full bg-purple-600 px-6 text-xs font-bold text-white shadow-md shadow-purple-500/20 transition-all hover:bg-purple-700"
                  >
                    Перейти в каталог
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Cart Items */}
                  <div className="space-y-3">
                    {cart.map((item) => (
                      <div
                        key={item.productId}
                        className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-slate-50 p-3.5 shadow-xs transition-colors hover:border-purple-200 sm:gap-4"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-16 w-16 flex-shrink-0 rounded-xl border border-slate-200 object-cover sm:h-20 sm:w-20"
                        />
                        <div className="min-w-0 flex-1">
                          <h4 className="truncate text-xs font-bold text-slate-900 sm:text-sm">{item.name}</h4>
                          {(item.size || item.subframe) && (
                            <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500">
                              {item.size && <span>{item.size} см</span>}
                              {item.size && item.subframe && <span>•</span>}
                              {item.subframe && <span className="font-medium text-slate-600">{item.subframe}</span>}
                            </div>
                          )}
                          {!item.inStock && (
                            <div className="mt-0.5 text-[11px] font-semibold text-rose-500">Нет в наличии</div>
                          )}
                          <div className="mt-1 font-mono text-xs font-black text-purple-700 sm:text-sm">
                            {(item.price * item.quantity).toLocaleString()} ₽
                          </div>
                        </div>

                        {/* Quantity buttons */}
                        <div className="flex items-center gap-2">
                          <div className="flex items-center rounded-xl border border-slate-200 bg-white p-0.5 shadow-xs">
                            <button
                              onClick={() => updateCartQuantity(item.productId, -1)}
                              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-100"
                            >
                              -
                            </button>
                            <span className="w-8 text-center font-mono text-xs font-bold text-slate-900">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateCartQuantity(item.productId, 1)}
                              disabled={item.quantity >= CART_MAX_QUANTITY}
                              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              +
                            </button>
                          </div>

                          <button
                            onClick={() => removeFromCart(item.productId)}
                            className="cursor-pointer rounded-xl p-2 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                            title="Удалить"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Loyalty Bonus Points Switcher */}
                  {currentUser && currentUser.bonusPoints > 0 && (
                    <div className="flex items-center justify-between rounded-2xl border border-purple-200 bg-gradient-to-r from-purple-50 via-indigo-50/50 to-white p-4 shadow-xs">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-100 font-black text-purple-700">
                          <Coins className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                            <span>Списать бонусы программы лояльности</span>
                            <span className="rounded bg-purple-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-purple-700">
                              баланс: {currentUser.bonusPoints}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Скидка {maxBonusUsable.toLocaleString()} ₽ (до 30% стоимости)
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => setUseBonuses(!useBonuses)}
                        className={`cursor-pointer rounded-xl border px-3.5 py-1.5 text-xs font-bold transition-all ${
                          useBonuses
                            ? 'border-purple-600 bg-purple-600 text-white shadow-xs'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {useBonuses ? 'Списано' : 'Применить'}
                      </button>
                    </div>
                  )}

                  {/* Total and Checkout Button */}
                  <div className="space-y-3 border-t border-slate-200 pt-4">
                    <div className="space-y-1.5 text-xs text-slate-600">
                      <div className="flex justify-between">
                        <span>Стоимость товаров ({cartTotalCount} шт.):</span>
                        <span className="font-mono font-bold text-slate-900">{cartTotalPrice.toLocaleString()} ₽</span>
                      </div>
                      {useBonuses && (
                        <div className="flex justify-between font-medium text-purple-700">
                          <span>Бонусная скидка:</span>
                          <span className="font-mono">- {maxBonusUsable.toLocaleString()} ₽</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span>Доставка по РФ и РБ:</span>
                        <span className="font-semibold text-emerald-600">Бесплатно</span>
                      </div>
                      <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-black text-slate-900 sm:text-lg">
                        <span>Итого к оплате:</span>
                        <span className="font-mono text-purple-700">{finalPrice.toLocaleString()} ₽</span>
                      </div>
                    </div>

                    <button
                      onClick={handleProceedToCheckout}
                      disabled={cartStatus !== 'ready'}
                      className="flex h-btn w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-purple-600 px-6 text-sm font-extrabold tracking-wide text-white shadow-lg shadow-purple-500/25 transition-all hover:bg-purple-700 active:scale-95 disabled:cursor-wait disabled:opacity-60"
                    >
                      <span>Перейти к оформлению</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= STEP 2: CHECKOUT FORM ================= */}
          {checkoutStep === 'checkout' && (
            <form onSubmit={handleConfirmPayment} className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
              <button
                type="button"
                onClick={() => setCheckoutStep('cart')}
                className="flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-purple-700"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Вернуться в корзину</span>
              </button>

              {/* Recipient Details */}
              <div className="space-y-3">
                <label className="block text-xs font-bold tracking-wider text-slate-900 uppercase">
                  1. Контактные данные получателя
                </label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-500">Имя и фамилия *</label>
                    <input
                      type="text"
                      required
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      placeholder="Александра Волкова"
                      className="h-input w-full rounded-xl border border-input-border bg-white px-3.5 input-text text-slate-900 outline-none focus:border-purple-600"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-500">Номер телефона *</label>
                    <input
                      type="tel"
                      required
                      value={recipientPhone}
                      onChange={(e) => setRecipientPhone(e.target.value)}
                      placeholder="+7 (999) 000-00-00"
                      className="h-input w-full rounded-xl border border-input-border bg-white px-3.5 input-text text-slate-900 outline-none focus:border-purple-600"
                    />
                  </div>
                </div>
              </div>

              {/* Delivery Type & Address */}
              <div className="space-y-3">
                <label className="block text-xs font-bold tracking-wider text-slate-900 uppercase">
                  2. Способ доставки
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Курьер', 'Пункт выдачи СДЭК', 'Самовывоз'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setDeliveryType(type)}
                      className={`h-btn cursor-pointer rounded-xl border px-3 text-center text-xs font-semibold transition-all ${
                        deliveryType === type
                          ? 'border-purple-600 bg-purple-600 text-white shadow-xs'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-500">Адрес доставки *</label>
                  <input
                    type="text"
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="г. Москва, ул. Арбат, д. 24, кв. 12"
                    className="h-input w-full rounded-xl border border-input-border bg-white px-3.5 input-text text-slate-900 outline-none focus:border-purple-600"
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div className="space-y-3">
                <label className="block text-xs font-bold tracking-wider text-slate-900 uppercase">
                  3. Способ оплаты
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('СБП')}
                    className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                      paymentMethod === 'СБП'
                        ? 'border-purple-600 bg-purple-50/70 shadow-xs ring-1 ring-purple-600/30'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-100 font-bold text-purple-700">
                      <QrCode className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">СБП (по QR-коду)</div>
                      <div className="text-[10px] font-semibold text-emerald-600">Мгновенно без комиссии</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('Банковская карта')}
                    className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                      paymentMethod === 'Банковская карта'
                        ? 'border-purple-600 bg-purple-50/70 shadow-xs ring-1 ring-purple-600/30'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 font-bold text-sky-700">
                      <CreditCard className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">Банковская карта</div>
                      <div className="text-[10px] text-slate-500">МИР, Visa, Mastercard</div>
                    </div>
                  </button>
                </div>

                {/* SBP QR Preview simulation */}
                {paymentMethod === 'СБП' && (
                  <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex-shrink-0 rounded-xl border border-slate-200 bg-white p-2 shadow-xs">
                      <img
                        src="https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=https://photo.colorvisionoflife.com"
                        alt="SBP QR"
                        className="h-16 w-16"
                      />
                    </div>
                    <div className="space-y-1 text-xs text-slate-600">
                      <div className="font-bold text-slate-900">Оплата через мобильный банк</div>
                      <p className="text-[11px] text-slate-500">
                        Отсканируйте QR в приложении любого банка (Сбер, Т-Банк, ВТБ, Альфа) или подтвердите платеж.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Total breakdown */}
              <div className="flex items-center justify-between border-t border-slate-200 pt-3">
                <div>
                  <div className="text-[11px] text-slate-500">Итоговая сумма:</div>
                  <div className="font-mono text-xl font-black text-purple-700">{finalPrice.toLocaleString()} ₽</div>
                </div>
                <button
                  type="submit"
                  className="h-btn cursor-pointer rounded-2xl bg-purple-600 px-8 text-sm font-extrabold tracking-wide text-white shadow-lg shadow-purple-500/25 transition-all hover:bg-purple-700 active:scale-95"
                >
                  Оплатить {finalPrice.toLocaleString()} ₽
                </button>
              </div>
            </form>
          )}

          {/* ================= STEP 3: SUCCESS CONFIRMATION ================= */}
          {checkoutStep === 'success' && completedOrder && (
            <div className="flex-1 space-y-6 p-6 text-center sm:p-10">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl border border-emerald-200 bg-emerald-100 text-emerald-600 shadow-sm">
                <CheckCircle2 className="h-9 w-9" />
              </div>

              <div className="space-y-1.5">
                <span className="font-mono text-xs font-bold tracking-wider text-purple-700 uppercase">
                  Заказ #{completedOrder.orderNumber}
                </span>
                <h3 className="font-display text-2xl font-black text-slate-900">Оплата прошла успешно!</h3>
                <p className="mx-auto max-w-sm text-xs leading-relaxed text-slate-600">
                  Спасибо за заказ в Color Vision of Life! Мы приступили к комплектации ваших наборов.
                </p>
              </div>

              {/* Order receipt details */}
              <div className="mx-auto max-w-md space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left text-xs">
                <div className="flex justify-between border-b border-slate-200 py-1">
                  <span className="text-slate-500">Сумма оплаты:</span>
                  <span className="font-mono font-bold text-slate-900">
                    {completedOrder.finalAmount.toLocaleString()} ₽
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-200 py-1">
                  <span className="text-slate-500">Способ оплаты:</span>
                  <span className="font-medium text-slate-900">{completedOrder.paymentMethod}</span>
                </div>
                <div className="flex justify-between border-b border-slate-200 py-1">
                  <span className="text-slate-500">Получатель:</span>
                  <span className="font-medium text-slate-900">{completedOrder.recipientName}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">Начислено бонусов CVL Club:</span>
                  <span className="font-mono font-bold text-purple-700">
                    +{completedOrder.earnedBonusPoints} баллов
                  </span>
                </div>
              </div>

              <div className="mx-auto flex max-w-md flex-col gap-2.5 sm:flex-row">
                <button
                  onClick={() => {
                    handleClose();
                    setActiveTab('orders');
                  }}
                  className="h-btn flex-1 cursor-pointer rounded-xl bg-slate-100 px-4 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-200"
                >
                  Мои заказы
                </button>
                <button
                  onClick={handleClose}
                  className="h-btn flex-1 cursor-pointer rounded-xl bg-purple-600 px-4 text-xs font-extrabold text-white shadow-md shadow-purple-500/20 transition-colors hover:bg-purple-700"
                >
                  Продолжить покупки
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
