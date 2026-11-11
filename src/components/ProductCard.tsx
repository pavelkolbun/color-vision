'use client';

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Product } from '../types';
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
    <div className="group relative bg-white hover:bg-white rounded-2xl border border-slate-200/90 hover:border-purple-300 transition-all duration-300 flex flex-col justify-between overflow-hidden shadow-xs hover:shadow-xl hover:-translate-y-1 h-full">
      {/* Top Image Container */}
      <div
        className="relative w-full aspect-[4/3] bg-slate-100 overflow-hidden cursor-pointer flex-shrink-0"
        onClick={() => openProductPage(product)}
      >
        <img
          src={product.images[activeImageIndex] || product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 items-start z-10 pointer-events-none">
          {product.badges?.map((badge) => (
            <span
              key={badge}
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                badge.includes('-')
                  ? 'bg-rose-500 text-white shadow-sm'
                  : badge === 'Хит продаж'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-500/25'
                  : badge === 'Нет в наличии'
                  ? 'bg-slate-200 text-slate-700 border border-slate-300'
                  : 'bg-white/95 backdrop-blur-xs text-slate-800 border border-slate-200 shadow-sm'
              }`}
            >
              {badge}
            </span>
          ))}
        </div>

        {/* Action icons: Favorite & Wishlist */}
        <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5 z-10">
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleFavorite(product.id);
            }}
            className={`w-8 h-8 rounded-full backdrop-blur-md flex items-center justify-center transition-all active:scale-85 cursor-pointer shadow-sm ${
              favorite
                ? 'bg-rose-500 text-white shadow-md'
                : 'bg-white/90 text-slate-600 hover:text-rose-500 hover:bg-white'
            }`}
            title="В избранное"
          >
            <Heart className={`w-4 h-4 ${favorite ? 'fill-current' : ''}`} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            className={`w-8 h-8 rounded-full backdrop-blur-md flex items-center justify-center transition-all active:scale-85 cursor-pointer shadow-sm ${
              wishlisted
                ? 'bg-purple-600 text-white shadow-md'
                : 'bg-white/90 text-slate-600 hover:text-purple-600 hover:bg-white'
            }`}
            title="В вишлист"
          >
            <Bookmark className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Thumbnail Dots on hover if multiple images */}
        {product.images.length > 1 && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1 z-10">
            {product.images.map((_, idx) => (
              <span
                key={idx}
                onMouseEnter={() => setActiveImageIndex(idx)}
                className={`w-1.5 h-1.5 rounded-full transition-all ${
                  activeImageIndex === idx ? 'w-3.5 bg-purple-600' : 'bg-white/80 border border-slate-300'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Card Info Details */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div className="space-y-1.5">
          {/* Attributes tags */}
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
            <span className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-700">
              {product.size}
            </span>
            <span>•</span>
            <span className="truncate">{product.subframe}</span>
            <span>•</span>
            <span className="text-purple-700 font-bold font-mono">{product.colorCount} цветов</span>
          </div>

          {/* Product Name */}
          <h3
            onClick={() => openProductPage(product)}
            className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-purple-700 transition-colors line-clamp-2 cursor-pointer leading-snug"
          >
            {product.name}
          </h3>

          {/* Rating */}
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <div className="flex items-center text-amber-500">
              <Star className="w-3.5 h-3.5 fill-current" />
              <span className="ml-1 font-bold text-slate-800 text-xs">{product.rating.toFixed(1)}</span>
            </div>
            <span>({product.reviewsCount})</span>
            <span className="text-slate-300">•</span>
            <span className="text-[10px] text-slate-400 font-mono">{product.article}</span>
          </div>
        </div>

        {/* Price & Action Button */}
        <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base sm:text-lg font-black text-purple-700 font-mono">
                {product.price.toLocaleString()} ₽
              </span>
              {product.oldPrice && (
                <span className="text-[11px] text-slate-400 line-through font-mono">
                  {product.oldPrice.toLocaleString()} ₽
                </span>
              )}
            </div>
          </div>

          {product.inStock ? (
            <button
              onClick={() => addToCart(product)}
              className="flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs transition-all shadow-md shadow-purple-500/20 cursor-pointer active:scale-95"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>В корзину</span>
            </button>
          ) : (
            <button
              onClick={() => toggleWaitlist(product.id)}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold transition-all border cursor-pointer ${
                waitlisted
                  ? 'bg-purple-50 text-purple-700 border-purple-200'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
              }`}
            >
              <BellRing className="w-3.5 h-3.5" />
              <span>{waitlisted ? 'В листе' : 'Лист'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
