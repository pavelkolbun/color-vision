'use client';

import React, { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { LoadErrorBox, toLoadError } from './LoadErrorBox';
import { useRouter } from 'next/navigation';
import { CHECKOUT_PATH } from '../lib/routes';
import { X, ShoppingBag, Trash2, ArrowRight, Loader2 } from 'lucide-react';
import { formatPrice } from '../lib/format';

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
    getMaxQuantity,
    getStockNotice,
    isQuantityPending,
    cartTotalCount,
    cartTotalPrice,
    isLoggedIn,
    setIsAuthModalOpen,
    setActiveTab,
  } = useApp();
  const router = useRouter();

  // Гость нажал «Перейти к оформлению» и вошёл — сразу ведём на оформление (корзина уже слита с серверной).
  const resumeAfterLogin = useRef(false);
  useEffect(() => {
    if (isLoggedIn && resumeAfterLogin.current) {
      resumeAfterLogin.current = false;
      router.push(CHECKOUT_PATH);
    }
  }, [isLoggedIn]);

  if (!isCartOpen) return null;

  const handleProceedToCheckout = () => {
    if (cart.length === 0 || cartStatus !== 'ready') return;
    // A guest keeps the cart but signs in before checkout; the cart stays in place after login.
    if (!isLoggedIn) {
      resumeAfterLogin.current = true;
      setIsCartOpen(false);
      setIsAuthModalOpen(true);
      return;
    }
    setIsCartOpen(false);
    router.push(CHECKOUT_PATH);
  };

  const handleClose = () => {
    setIsCartOpen(false);
  };

  const handleGoToCatalog = () => {
    setIsCartOpen(false);
    setActiveTab('catalog');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true">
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
                  Корзина ({cartTotalCount})
                </h2>
                <div className="text-[11px] text-slate-500">Проверьте состав наборов перед оформлением</div>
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

          <div className="flex-1 scroll-contained space-y-6 p-5 sm:p-6">
            {cartStatus === 'error' ? (
              <LoadErrorBox error={toLoadError(cartError)} title="Не удалось загрузить корзину" onRetry={reloadCart} />
            ) : cartStatus === 'loading' && cart.length === 0 ? (
              <div className="space-y-3" aria-busy="true">
                {[0, 1].map((i) => (
                  <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-100" />
                ))}
              </div>
            ) : cart.length === 0 ? (
              <div className="space-y-4 py-16 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                  <ShoppingBag className="h-7 w-7" />
                </div>
                <h3 className="text-base font-bold text-slate-900">В корзине пока пусто</h3>
                <p className="mx-auto max-w-xs text-xs text-slate-500">
                  Выберите понравившийся готовый набор алмазной мозаики или создайте картину по фото.
                </p>
                <button
                  onClick={handleGoToCatalog}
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
                        {getStockNotice(item.productId) && (
                          <div className="mt-0.5 text-[11px] font-semibold text-amber-600" role="status">
                            {getStockNotice(item.productId)}
                          </div>
                        )}
                        <div className="mt-1 price text-xs sm:text-sm">{formatPrice(item.price * item.quantity)}</div>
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
                            disabled={item.quantity >= getMaxQuantity(item.productId)}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label="Увеличить количество"
                            aria-busy={isQuantityPending(item.productId)}
                          >
                            {isQuantityPending(item.productId) ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : '+'}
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

                {/* Total and Checkout Button */}
                <div className="space-y-3 border-t border-slate-200 pt-4">
                  <div className="space-y-1.5 text-xs text-slate-600">
                    <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-black text-slate-900 sm:text-lg">
                      <span>Итого:</span>
                      <span className="price">{formatPrice(cartTotalPrice)}</span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Доставка, скидки и списание Алмазиков рассчитываются при оформлении заказа.
                    </p>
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
        </div>
      </div>
    </div>
  );
};
