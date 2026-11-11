'use client';

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Order } from '../types';
import confetti from 'canvas-confetti';
import {
  X,
  ShoppingBag,
  Trash2,
  ArrowRight,
  QrCode,
  CreditCard,
  CheckCircle2,
  ArrowLeft,
  Coins,
} from 'lucide-react';

export const CartCheckoutModal: React.FC = () => {
  const {
    isCartOpen,
    setIsCartOpen,
    cart,
    removeFromCart,
    updateCartQuantity,
    cartTotalCount,
    cartTotalPrice,
    placeOrder,
    currentUser,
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

  if (!isCartOpen) return null;

  const discountAmount = useBonuses ? maxBonusUsable : 0;
  const finalPrice = Math.max(0, cartTotalPrice - discountAmount);

  const handleProceedToCheckout = () => {
    if (cart.length === 0) return;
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
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-300 animate-in fade-in cursor-pointer"
      />

      {/* Slide-over panel right container */}
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10 z-50 pointer-events-none">
        <div className="w-screen max-w-md sm:max-w-lg lg:max-w-xl bg-white border-l border-slate-200 shadow-2xl flex flex-col h-full overflow-hidden animate-in slide-in-from-right duration-300 ease-out pointer-events-auto">
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between flex-shrink-0 bg-slate-50/80">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold font-display text-slate-900">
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
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-200/80 hover:bg-slate-300 text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
              title="Закрыть панель"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>

          {/* ================= STEP 1: CART LIST ================= */}
          {checkoutStep === 'cart' && (
            <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1">
              {cart.length === 0 ? (
                <div className="py-16 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto text-2xl">
                    🛒
                  </div>
                  <h3 className="text-base font-bold text-slate-900">В корзине пока пусто</h3>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto">
                    Выберите понравившийся готовый набор алмазной мозаики или создайте картину по фото.
                  </p>
                  <button
                    onClick={handleClose}
                    className="px-6 py-2.5 rounded-full bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md shadow-purple-500/20 transition-all cursor-pointer"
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
                        key={`${item.product.id}-${item.selectedSubframe}-${item.selectedSize}`}
                        className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center gap-3.5 sm:gap-4 hover:border-purple-200 transition-colors shadow-xs"
                      >
                        <img
                          src={item.product.images[0]}
                          alt={item.product.name}
                          className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-xl flex-shrink-0 border border-slate-200"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate">{item.product.name}</h4>
                          <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                            <span>{item.selectedSize} см</span>
                            <span>•</span>
                            <span className="text-slate-600 font-medium">{item.selectedSubframe}</span>
                          </div>
                          <div className="text-xs sm:text-sm font-black font-mono text-purple-700 mt-1">
                            {(item.product.price * item.quantity).toLocaleString()} ₽
                          </div>
                        </div>

                        {/* Quantity buttons */}
                        <div className="flex items-center gap-2">
                          <div className="flex items-center bg-white rounded-xl border border-slate-200 p-0.5 shadow-xs">
                            <button
                              onClick={() =>
                                updateCartQuantity(item.product.id, item.selectedSubframe, item.selectedSize, -1)
                              }
                              className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer text-xs font-bold"
                            >
                              -
                            </button>
                            <span className="w-8 text-center font-bold text-xs font-mono text-slate-900">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() =>
                                updateCartQuantity(item.product.id, item.selectedSubframe, item.selectedSize, 1)
                              }
                              className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer text-xs font-bold"
                            >
                              +
                            </button>
                          </div>

                          <button
                            onClick={() => removeFromCart(item.product.id, item.selectedSubframe, item.selectedSize)}
                            className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Удалить"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Loyalty Bonus Points Switcher */}
                  {currentUser && currentUser.bonusPoints > 0 && (
                    <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-50 via-indigo-50/50 to-white border border-purple-200 flex items-center justify-between shadow-xs">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-black">
                          <Coins className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                            <span>Списать бонусы программы лояльности</span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-100 text-purple-700 font-mono font-bold">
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
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                          useBonuses
                            ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {useBonuses ? 'Списано' : 'Применить'}
                      </button>
                    </div>
                  )}

                  {/* Total and Checkout Button */}
                  <div className="pt-4 border-t border-slate-200 space-y-3">
                    <div className="space-y-1.5 text-xs text-slate-600">
                      <div className="flex justify-between">
                        <span>Стоимость товаров ({cartTotalCount} шт.):</span>
                        <span className="font-mono text-slate-900 font-bold">{cartTotalPrice.toLocaleString()} ₽</span>
                      </div>
                      {useBonuses && (
                        <div className="flex justify-between text-purple-700 font-medium">
                          <span>Бонусная скидка:</span>
                          <span className="font-mono">- {maxBonusUsable.toLocaleString()} ₽</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span>Доставка по РФ и РБ:</span>
                        <span className="text-emerald-600 font-semibold">Бесплатно</span>
                      </div>
                      <div className="flex justify-between text-base sm:text-lg font-black text-slate-900 pt-2 border-t border-slate-100">
                        <span>Итого к оплате:</span>
                        <span className="font-mono text-purple-700">{finalPrice.toLocaleString()} ₽</span>
                      </div>
                    </div>

                    <button
                      onClick={handleProceedToCheckout}
                      className="w-full py-4 px-6 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-sm tracking-wide shadow-lg shadow-purple-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                    >
                      <span>Перейти к оформлению</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= STEP 2: CHECKOUT FORM ================= */}
          {checkoutStep === 'checkout' && (
            <form onSubmit={handleConfirmPayment} className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
              <button
                type="button"
                onClick={() => setCheckoutStep('cart')}
                className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-purple-700 cursor-pointer font-medium"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Вернуться в корзину</span>
              </button>

              {/* Recipient Details */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-900 uppercase tracking-wider block">
                  1. Контактные данные получателя
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] text-slate-500 block mb-1">Имя и фамилия *</label>
                    <input
                      type="text"
                      required
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      placeholder="Александра Волкова"
                      className="w-full py-2.5 px-3.5 rounded-xl bg-slate-50 text-slate-900 border border-slate-200 text-xs focus:border-purple-600 outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-500 block mb-1">Номер телефона *</label>
                    <input
                      type="tel"
                      required
                      value={recipientPhone}
                      onChange={(e) => setRecipientPhone(e.target.value)}
                      placeholder="+7 (999) 000-00-00"
                      className="w-full py-2.5 px-3.5 rounded-xl bg-slate-50 text-slate-900 border border-slate-200 text-xs focus:border-purple-600 outline-none font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Delivery Type & Address */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-900 uppercase tracking-wider block">
                  2. Способ доставки
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Курьер', 'Пункт выдачи СДЭК', 'Самовывоз'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setDeliveryType(type)}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all cursor-pointer text-center ${
                        deliveryType === type
                          ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
                <div>
                  <label className="text-[11px] text-slate-500 block mb-1">Адрес доставки *</label>
                  <input
                    type="text"
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="г. Москва, ул. Арбат, д. 24, кв. 12"
                    className="w-full py-2.5 px-3.5 rounded-xl bg-slate-50 text-slate-900 border border-slate-200 text-xs focus:border-purple-600 outline-none"
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-900 uppercase tracking-wider block">
                  3. Способ оплаты
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('СБП')}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                      paymentMethod === 'СБП'
                        ? 'bg-purple-50/70 border-purple-600 shadow-xs ring-1 ring-purple-600/30'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
                      <QrCode className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">СБП (по QR-коду)</div>
                      <div className="text-[10px] text-emerald-600 font-semibold">Мгновенно без комиссии</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('Банковская карта')}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                      paymentMethod === 'Банковская карта'
                        ? 'bg-purple-50/70 border-purple-600 shadow-xs ring-1 ring-purple-600/30'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center font-bold">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">Банковская карта</div>
                      <div className="text-[10px] text-slate-500">МИР, Visa, Mastercard</div>
                    </div>
                  </button>
                </div>

                {/* SBP QR Preview simulation */}
                {paymentMethod === 'СБП' && (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-4">
                    <div className="p-2 bg-white rounded-xl flex-shrink-0 border border-slate-200 shadow-xs">
                      <img
                        src="https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=https://photo.colorvisionoflife.com"
                        alt="SBP QR"
                        className="w-16 h-16"
                      />
                    </div>
                    <div className="text-xs text-slate-600 space-y-1">
                      <div className="font-bold text-slate-900">Оплата через мобильный банк</div>
                      <p className="text-[11px] text-slate-500">
                        Отсканируйте QR в приложении любого банка (Сбер, Т-Банк, ВТБ, Альфа) или подтвердите платеж.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Total breakdown */}
              <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                <div>
                  <div className="text-[11px] text-slate-500">Итоговая сумма:</div>
                  <div className="text-xl font-black font-mono text-purple-700">{finalPrice.toLocaleString()} ₽</div>
                </div>
                <button
                  type="submit"
                  className="py-3.5 px-8 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-sm tracking-wide shadow-lg shadow-purple-500/25 transition-all cursor-pointer active:scale-95"
                >
                  Оплатить {finalPrice.toLocaleString()} ₽
                </button>
              </div>
            </form>
          )}

          {/* ================= STEP 3: SUCCESS CONFIRMATION ================= */}
          {checkoutStep === 'success' && completedOrder && (
            <div className="p-6 sm:p-10 text-center space-y-6 flex-1">
              <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200 shadow-sm">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-mono font-bold text-purple-700 tracking-wider uppercase">
                  Заказ #{completedOrder.orderNumber}
                </span>
                <h3 className="text-2xl font-black font-display text-slate-900">Оплата прошла успешно!</h3>
                <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                  Спасибо за заказ в Color Vision of Life! Мы приступили к комплектации ваших наборов.
                </p>
              </div>

              {/* Order receipt details */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left text-xs space-y-2 max-w-md mx-auto">
                <div className="flex justify-between py-1 border-b border-slate-200">
                  <span className="text-slate-500">Сумма оплаты:</span>
                  <span className="font-mono text-slate-900 font-bold">{completedOrder.finalAmount.toLocaleString()} ₽</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200">
                  <span className="text-slate-500">Способ оплаты:</span>
                  <span className="text-slate-900 font-medium">{completedOrder.paymentMethod}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200">
                  <span className="text-slate-500">Получатель:</span>
                  <span className="text-slate-900 font-medium">{completedOrder.recipientName}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">Начислено бонусов CVL Club:</span>
                  <span className="text-purple-700 font-mono font-bold">+{completedOrder.earnedBonusPoints} баллов</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 max-w-md mx-auto">
                <button
                  onClick={() => {
                    handleClose();
                    setActiveTab('orders');
                  }}
                  className="flex-1 py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
                >
                  Мои заказы
                </button>
                <button
                  onClick={handleClose}
                  className="flex-1 py-3 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs transition-colors cursor-pointer shadow-md shadow-purple-500/20"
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
