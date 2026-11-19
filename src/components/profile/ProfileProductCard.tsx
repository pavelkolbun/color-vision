'use client';

import React from 'react';
import { ImageOff, Trash2 } from 'lucide-react';
import type { Product } from '../../types';
import { formatPrice } from '../../lib/format';

/**
 * Карточка товара в списках профиля (Избранное, Вишлист, Лист ожидания).
 * Оформление — как у карточки позиции в «Доставках»: вертикальная обложка 4:5, под ней цена, название, описание.
 */
export const ProfileProductCard: React.FC<{
  product: Product;
  onOpen: () => void;
  onRemove: () => void;
  removeLabel: string;
  /** Нет — вместо цены показываем «Нет в наличии» и не даём кнопку корзины. */
  onAddToCart?: () => void;
}> = ({ product: p, onOpen, onRemove, removeLabel, onAddToCart }) => (
  <div className="flex min-w-0 flex-col">
    <div className="relative">
      <button
        onClick={onOpen}
        className="block aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 hover:opacity-90"
      >
        {p.images[0] ? (
          <img src={p.images[0]} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <ImageOff className="h-6 w-6 text-slate-300" />
          </div>
        )}
      </button>
      <button
        onClick={onRemove}
        className="absolute top-2 right-2 cursor-pointer rounded-xl bg-white/90 p-2 text-slate-500 hover:text-rose-600"
        aria-label={removeLabel}
        title={removeLabel}
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
    <button onClick={onOpen} className="mt-2 cursor-pointer px-1 text-left">
      {onAddToCart ? (
        p.price > 0 && <div className="price text-sm">{formatPrice(p.price)}</div>
      ) : (
        <div className="text-sm font-semibold text-rose-500">Нет в наличии</div>
      )}
      <div className="truncate text-xs font-bold text-slate-900">{p.name}</div>
      <div className="truncate text-xs text-slate-500">
        {p.size} • {p.colorCount} цветов
      </div>
    </button>
    {onAddToCart && (
      <button
        onClick={onAddToCart}
        className="mt-2 h-btn cursor-pointer rounded-xl bg-purple-600 text-xs font-bold text-white hover:bg-purple-700"
      >
        В корзину
      </button>
    )}
  </div>
);
