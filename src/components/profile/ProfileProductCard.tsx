'use client';

import React from 'react';
import { BellRing, Check, Heart, ImageOff, Trash2 } from 'lucide-react';
import type { Product } from '../../types';
import { formatPrice } from '../../lib/format';

/**
 * Карточка товара в списках профиля (Избранное, Вишлист, Лист ожидания).
 * Оформление — как у карточки позиции в «Доставках»: вертикальная обложка 4:5, под ней цена, название, описание.
 *
 * Товар не в наличии: обложка под оверлеем «Нет в наличии», вместо «В корзину» — кнопка листа ожидания
 * (если передан `waitlist`; во вкладке «Лист ожидания» её нет — товар там уже есть).
 */
export const ProfileProductCard: React.FC<{
  product: Product;
  onOpen: () => void;
  /** Без onRemove кнопки удаления нет (чужой вишлист). */
  onRemove?: () => void;
  removeLabel?: string;
  onAddToCart?: () => void;
  waitlist?: { active: boolean; onToggle: () => void };
  /** 'favorite' — кнопка удаления в виде активного сердечка (вкладка «Избранное»), иначе — корзина. */
  removeIcon?: 'trash' | 'favorite';
}> = ({ product: p, onOpen, onRemove, removeLabel, onAddToCart, waitlist, removeIcon = 'trash' }) => {
  const available = p.inStock;
  return (
    <div className="flex min-w-0 flex-col">
      <div className="relative">
        <button
          onClick={onOpen}
          className="relative block aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 hover:opacity-90"
        >
          {p.images[0] ? (
            <img src={p.images[0]} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center">
              <ImageOff className="h-6 w-6 text-slate-300" />
            </div>
          )}
          {!available && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/60 backdrop-grayscale">
              <span className="rounded-full bg-slate-900/80 px-3 py-1 text-[11px] font-bold text-white">
                Нет в наличии
              </span>
            </div>
          )}
        </button>
        {!onRemove ? null : removeIcon === 'favorite' ? (
          <button
            onClick={onRemove}
            className="absolute top-2 right-2 cursor-pointer p-2 text-purple-600 transition-colors hover:text-purple-700 active:scale-90"
            aria-label={removeLabel}
            title={removeLabel}
          >
            <Heart className="h-6 w-6 fill-current" />
          </button>
        ) : (
          <button
            onClick={onRemove}
            className="absolute top-2 right-2 cursor-pointer rounded-xl bg-white/90 p-2 text-slate-500 hover:text-rose-600"
            aria-label={removeLabel}
            title={removeLabel}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
      <button onClick={onOpen} className="mt-2 cursor-pointer px-1 text-left">
        {available ? (
          p.price > 0 && <div className="price text-sm">{formatPrice(p.price)}</div>
        ) : (
          <div className="text-sm font-semibold text-slate-500">Нет в наличии</div>
        )}
        <div className="truncate text-xs font-bold text-slate-900">{p.name}</div>
        <div className="truncate text-xs text-slate-500">
          {p.size} • {p.colorCount} цветов
        </div>
      </button>
      {available && onAddToCart && (
        <button
          onClick={onAddToCart}
          className="mt-2 h-btn cursor-pointer rounded-xl bg-purple-600 text-xs font-bold text-white hover:bg-purple-700"
        >
          В корзину
        </button>
      )}
      {!available && waitlist && (
        <button
          onClick={waitlist.onToggle}
          aria-pressed={waitlist.active}
          className={`mt-2 flex h-btn cursor-pointer items-center justify-center gap-1.5 rounded-xl border text-xs font-bold transition-colors ${
            waitlist.active
              ? 'border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100'
              : 'border-purple-600 bg-white text-purple-700 hover:bg-purple-50'
          }`}
        >
          {waitlist.active ? <Check className="h-4 w-4" /> : <BellRing className="h-4 w-4" />}
          <span>{waitlist.active ? 'В листе ожидания' : 'В лист ожидания'}</span>
        </button>
      )}
    </div>
  );
};
