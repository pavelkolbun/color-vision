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
}

export const CategoryProductSlider: React.FC<CategoryProductSliderProps> = ({
  title,
  subtitle,
  badge,
  badgeColor = 'bg-purple-100 text-purple-800 border border-purple-200',
  icon,
  products,
  onViewAll,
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
    <section className="w-full py-8 border-b border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              {badge && (
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${badgeColor}`}>
                  {badge}
                </span>
              )}
              {icon}
            </div>
            <h2 className="text-xl sm:text-2xl font-black font-display text-slate-900 tracking-tight flex items-center gap-2">
              <span>{title}</span>
            </h2>
            {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
          </div>

          <div className="flex items-center gap-3 self-end sm:self-auto">
            {onViewAll && (
              <button
                onClick={onViewAll}
                className="text-xs font-bold text-purple-600 hover:text-purple-700 hover:underline flex items-center gap-1 cursor-pointer mr-2"
              >
                <span>Смотреть все</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Slider Navigation Arrows */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => scroll('left')}
                className="w-8 h-8 rounded-full bg-white hover:bg-purple-50 text-slate-700 hover:text-purple-700 flex items-center justify-center border border-slate-200 transition-colors shadow-xs cursor-pointer"
                title="Назад"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => scroll('right')}
                className="w-8 h-8 rounded-full bg-white hover:bg-purple-50 text-slate-700 hover:text-purple-700 flex items-center justify-center border border-slate-200 transition-colors shadow-xs cursor-pointer"
                title="Вперед"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal Slider Track */}
        <div
          ref={scrollContainerRef}
          className="flex items-stretch gap-4 sm:gap-5 overflow-x-auto no-scrollbar py-2 px-1 scroll-smooth"
        >
          {products.map((product) => (
            <div key={product.id} className="w-[260px] sm:w-[280px] flex-shrink-0 flex flex-col">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
