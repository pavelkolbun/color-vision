'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Bookmark, Gift, Link2Off, Loader2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ApiError } from '../../api/http';
import { getSharedWishlist, getSharedWishlistProducts, type SharedWishlist } from '../../api/wishlist';
import type { Product } from '../../types';
import { LoadErrorBox, toLoadError, type LoadError } from '../LoadErrorBox';
import { LoginPrompt } from '../LoginPrompt';
import { ProfileProductCard } from '../profile/ProfileProductCard';

type State =
  | { status: 'loading' }
  | { status: 'ready'; wishlist: SharedWishlist; products: Product[] }
  | { status: 'not_found' }
  | { status: 'error'; error: LoadError };

/**
 * Чужой вишлист по ссылке /wishlist/{token}. Бэкенд отдаёт его только авторизованным,
 * поэтому гостю показываем приглашение войти; после входа страница загружает данные на том же URL.
 */
export const SharedWishlistPage: React.FC<{ token: string }> = ({ token }) => {
  const { authStatus, openProductPage, addToCart, isWaitlisted, toggleWaitlist } = useApp();
  const [state, setState] = useState<State>({ status: 'loading' });
  const seq = useRef(0);

  const load = () => {
    const s = ++seq.current;
    setState({ status: 'loading' });
    Promise.all([getSharedWishlist(token), getSharedWishlistProducts(token)])
      .then(([wishlist, products]) => s === seq.current && setState({ status: 'ready', wishlist, products }))
      .catch((e) => {
        if (s !== seq.current) return;
        // Отозванная или неверная ссылка.
        if (e instanceof ApiError && (e.status === 404 || e.status === 403)) setState({ status: 'not_found' });
        else setState({ status: 'error', error: toLoadError(e) });
      });
  };

  useEffect(() => {
    if (authStatus === 'authed') load();
    else seq.current++;
  }, [authStatus, token]);

  if (authStatus === 'guest') {
    return (
      <LoginPrompt description="Вам прислали вишлист. Войдите по номеру телефона, чтобы посмотреть его и выбрать подарок." />
    );
  }

  return (
    <div className="animate-in fade-in mx-auto w-full max-w-6xl space-y-6 px-4 py-8 pb-24 sm:px-6">
      {(authStatus === 'unknown' || state.status === 'loading') && (
        <div className="flex justify-center rounded-3xl border border-slate-200 bg-white p-10">
          <Loader2 className="h-6 w-6 animate-spin text-purple-600" />
        </div>
      )}

      {authStatus === 'authed' && state.status === 'error' && (
        <LoadErrorBox error={state.error} title="Не удалось загрузить вишлист" onRetry={load} />
      )}

      {authStatus === 'authed' && state.status === 'not_found' && (
        <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-12 text-center">
          <Link2Off className="mx-auto h-10 w-10 text-slate-300" />
          <div className="text-sm font-bold text-slate-900">Ссылка недействительна</div>
          <p className="text-xs text-slate-500">Владелец вишлиста закрыл к нему доступ или ссылка устарела.</p>
        </div>
      )}

      {authStatus === 'authed' && state.status === 'ready' && (
        <>
          <div className="space-y-1">
            <h1 className="flex items-center gap-2 font-display text-xl font-bold text-slate-900">
              <Gift className="h-5 w-5 text-purple-600" />
              Вишлист
            </h1>
            {state.wishlist.description && <p className="text-sm text-slate-500">{state.wishlist.description}</p>}
          </div>

          {state.products.length === 0 ? (
            <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-12 text-center">
              <Bookmark className="mx-auto h-10 w-10 text-slate-300" />
              <div className="text-sm font-bold text-slate-900">В вишлисте пока нет товаров</div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 lg:grid-cols-4">
              {state.products.map((p) => (
                <ProfileProductCard
                  key={p.id}
                  product={p}
                  onOpen={() => openProductPage(p)}
                  onAddToCart={() => addToCart(p)}
                  waitlist={{ active: isWaitlisted(p.id), onToggle: () => toggleWaitlist(p.id) }}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};
