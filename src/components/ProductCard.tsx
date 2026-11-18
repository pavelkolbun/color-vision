'use client';

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Product } from '../types';
import { ProductImage } from './ProductImage';
import { Star, Heart, Bookmark, ShoppingBag, BellRing } from 'lucide-react';

export const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const {
    openProductPage,
    addToCart,
    toggleFavorite,
    isFavorite,
    toggleWishlist,
    isWishlisted,
    toggleWaitlist,
    isWaitlisted,
  } = useApp();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const favorite = isFavorite(product.id);
  const wishlisted = isWishlisted(product.id);
  const waitlisted = isWaitlisted(product.id);

  return (
    <div className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-purple-300 hover:bg-white hover:shadow-xl">
      {/* Top Image Container */}
      <div
        className="relative aspect-[4/3] w-full flex-shrink-0 cursor-pointer overflow-hidden bg-slate-100"
        onClick={() => openProductPage(product)}
      >
        <ProductImage
          src={product.images[activeImageIndex] || product.images[0]}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />

        {/* Badges */}
        <div className="pointer-events-none absolute top-2.5 left-2.5 z-10 flex flex-col items-start gap-1">
          {product.badges?.map((badge) => (
            <span
              key={badge}
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-black tracking-wider uppercase ${
                badge.includes('-')
                  ? 'bg-rose-500 text-white shadow-sm'
                  : badge === 'Хит продаж'
                    ? 'bg-purple-600 text-white shadow-md shadow-purple-500/25'
                    : badge === 'Нет в наличии'
                      ? 'border border-slate-300 bg-slate-200 text-slate-700'
                      : 'border border-slate-200 bg-white/95 text-slate-800 shadow-sm backdrop-blur-xs'
              }`}
            >
              {badge}
            </span>
          ))}
        </div>

        {/* Action icons: Favorite & Wishlist */}
        <div className="absolute top-2.5 right-2.5 z-10 flex flex-col gap-1.5">
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleFavorite(product.id);
            }}
            className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full shadow-sm backdrop-blur-md transition-all active:scale-85 ${
              favorite
                ? 'bg-rose-500 text-white shadow-md'
                : 'bg-white/90 text-slate-600 hover:bg-white hover:text-rose-500'
            }`}
            title="В избранное"
          >
            <Heart className={`h-4 w-4 ${favorite ? 'fill-current' : ''}`} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full shadow-sm backdrop-blur-md transition-all active:scale-85 ${
              wishlisted
                ? 'bg-purple-600 text-white shadow-md'
                : 'bg-white/90 text-slate-600 hover:bg-white hover:text-purple-600'
            }`}
            title="В вишлист"
          >
            <Bookmark className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Thumbnail Dots on hover if multiple images */}
        {product.images.length > 1 && (
          <div className="absolute bottom-2 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1">
            {product.images.map((_, idx) => (
              <span
                key={idx}
                onMouseEnter={() => setActiveImageIndex(idx)}
                className={`h-1.5 w-1.5 rounded-full transition-all ${
                  activeImageIndex === idx ? 'w-3.5 bg-purple-600' : 'border border-slate-300 bg-white/80'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Card Info Details */}
      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div className="space-y-1.5">
          {/* Attributes tags */}
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
            {product.size && (
              <span className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-slate-700">
                {product.size}
              </span>
            )}
            {product.subframe && <span className="truncate">{product.subframe}</span>}
            {product.colorCount > 0 && (
              <span className="font-mono font-bold text-purple-700">{product.colorCount} цветов</span>
            )}
          </div>

          {/* Product Name */}
          <h3
            onClick={() => openProductPage(product)}
            className="line-clamp-2 cursor-pointer text-xs leading-snug font-bold text-slate-900 transition-colors group-hover:text-purple-700 sm:text-sm"
          >
            {product.name}
          </h3>

          {/* Rating */}
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <div className="flex items-center text-amber-500">
              <Star className="h-3.5 w-3.5 fill-current" />
              <span className="ml-1 text-xs font-bold text-slate-800">{product.rating.toFixed(1)}</span>
            </div>
            <span>({product.reviewsCount})</span>
          </div>
        </div>

        {/* Price & Action Button */}
        <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
          {/* Нет в наличии — цену не показываем: купить по ней всё равно нельзя (состояние товара по ТЗ 2.3). */}
          {product.inStock ? (
            <div className="flex min-w-0 flex-col">
              <span className="font-mono text-base font-black text-purple-700 sm:text-lg">
                {product.price.toLocaleString()} ₽
              </span>
              {product.oldPrice && (
                <span className="font-mono text-xs text-slate-400 line-through sm:text-sm">
                  {product.oldPrice.toLocaleString()} ₽
                </span>
              )}
            </div>
          ) : (
            <span className="text-xs font-bold text-slate-500 sm:text-sm">Нет в наличии</span>
          )}

          {product.inStock ? (
            <button
              onClick={() => addToCart(product)}
              className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-purple-600 px-3 py-1.5 text-xs font-bold whitespace-nowrap text-white shadow-md shadow-purple-500/20 transition-all hover:bg-purple-700 active:scale-95 sm:px-3.5 sm:py-2"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>В корзину</span>
            </button>
          ) : (
            <button
              onClick={() => toggleWaitlist(product.id)}
              className={`flex cursor-pointer items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition-all ${
                waitlisted
                  ? 'border-purple-200 bg-purple-50 text-purple-700'
                  : 'border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <BellRing className="h-3.5 w-3.5" />
              <span>{waitlisted ? 'Сообщим' : 'Сообщить'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
