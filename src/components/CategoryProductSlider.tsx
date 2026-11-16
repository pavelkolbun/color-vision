'use client';

import React, { useRef } from 'react';
import { Product } from '../types';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { ProductCard } from './ProductCard';

interface CategoryProductSliderProps {
  title: string;
  subtitle?: string;
  badge?: string;
  badgeColor?: string;
  icon?: React.ReactNode;
  products: Product[];
  onViewAll?: () => void;
  /** Подпись ссылки справа в шапке слайдера */
  viewAllLabel?: string;
}

export const CategoryProductSlider: React.FC<CategoryProductSliderProps> = ({
  title,
  subtitle,
  badge,
  badgeColor = 'bg-purple-100 text-purple-800 border border-purple-200',
  icon,
  products,
  onViewAll,
  viewAllLabel = 'Смотреть все',
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === 'left' ? -340 : 340;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  if (products.length === 0) return null;

  return (
    <section className="w-full border-b border-slate-200/70 py-8">
      <div className="mx-auto max-w-7xl space-y-4 px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              {badge && (
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-black tracking-wider uppercase ${badgeColor}`}
                >
                  {badge}
                </span>
              )}
              {icon}
            </div>
            <h2 className="flex items-center gap-2 font-display text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
              <span>{title}</span>
            </h2>
            {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
          </div>

          <div className="flex items-center gap-3 self-end sm:self-auto">
            {onViewAll && (
              <button
                onClick={onViewAll}
                className="mr-2 flex cursor-pointer items-center gap-1 text-xs font-bold text-purple-600 hover:text-purple-700 hover:underline"
              >
                <span>{viewAllLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}

            {/* Slider Navigation Arrows */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => scroll('left')}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-xs transition-colors hover:bg-purple-50 hover:text-purple-700"
                title="Назад"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => scroll('right')}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-xs transition-colors hover:bg-purple-50 hover:text-purple-700"
                title="Вперед"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal Slider Track */}
        <div
          ref={scrollContainerRef}
          className="no-scrollbar flex items-stretch gap-4 overflow-x-auto scroll-smooth px-1 py-2 sm:gap-5"
        >
          {products.map((product) => (
            <div key={product.id} className="flex w-[260px] flex-shrink-0 flex-col sm:w-[280px]">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
