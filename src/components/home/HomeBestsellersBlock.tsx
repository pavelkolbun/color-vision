'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, ChevronLeft, ChevronRight, RotateCcw, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getProducts } from '../../api/catalog';
import { catalogPath } from '../../lib/catalogFilters';
import { formatPrice } from '../../lib/format';
import type { Product } from '../../types';
import { ProductImage } from '../ProductImage';

const BESTSELLERS_LIMIT = 12;

type Status = 'loading' | 'error' | 'ready';

/** Главная: «Хиты продаж» — товары с флагом is_bestseller с бэкенда. Мобильные — свайп, десктоп — 4 в ряд и стрелки. */
export const HomeBestsellersBlock: React.FC = () => {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<Status>('loading');
  const [attempt, setAttempt] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    getProducts({ isBestseller: true, limit: BESTSELLERS_LIMIT })
      .then((res) => {
        if (cancelled) return;
        setProducts(res.items);
        setStatus('ready');
      })
      .catch(() => !cancelled && setStatus('error'));
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const updateArrows = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 1);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    updateArrows();
    const ro = new ResizeObserver(updateArrows);
    ro.observe(el);
    return () => ro.disconnect();
  }, [products, status, updateArrows]);

  // Листаем на ширину видимой области — на десктопе это ровно «страница» из 4 карточек.
  const scroll = (dir: -1 | 1) => {
    const el = trackRef.current;
    el?.scrollBy({ left: dir * el.clientWidth, behavior: 'smooth' });
  };

  // Пусто — блок не показываем: это витрина, а не раздел.
  if (status === 'ready' && products.length === 0) return null;

  const openAll = () => router.push(catalogPath());

  return (
    <section className="w-full py-8">
      <div className="mx-auto max-w-7xl space-y-5 px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-black tracking-tight text-slate-900 sm:text-3xl">Хиты продаж</h2>
            <p className="text-xs text-slate-500 sm:text-sm">Выбор наших клиентов</p>
          </div>
          <button
            onClick={openAll}
            className="flex shrink-0 cursor-pointer items-center gap-1 text-xs font-bold text-purple-600 hover:text-purple-700 hover:underline sm:text-sm"
          >
            <span>Смотреть все</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {status === 'loading' && (
          <div className="no-scrollbar -mx-4 flex gap-4 overflow-hidden px-4 sm:mx-0 sm:px-0 lg:gap-6" aria-busy="true">
            {Array.from({ length: 4 }, (_, i) => (
              <div
                key={i}
                className="aspect-[3/4] w-[70%] shrink-0 animate-pulse rounded-2xl bg-slate-200/70 sm:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-4.5rem)/4)]"
              />
            ))}
          </div>
        )}

        {status === 'error' && (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-rose-200 bg-white p-8 text-center">
            <h3 className="text-base font-bold text-slate-900">Не удалось загрузить хиты продаж</h3>
            <p className="max-w-md text-xs text-slate-500">Проверьте подключение к интернету и попробуйте ещё раз.</p>
            <button
              onClick={() => setAttempt((n) => n + 1)}
              className="flex h-btn cursor-pointer items-center gap-1.5 rounded-xl bg-purple-600 px-5 text-xs font-bold text-white hover:bg-purple-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Повторить
            </button>
          </div>
        )}

        {status === 'ready' && (
          <div className="relative">
            <div
              ref={trackRef}
              onScroll={updateArrows}
              className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto scroll-smooth px-4 py-1 sm:mx-0 sm:scroll-px-0 sm:px-0 lg:gap-6"
            >
              {products.map((product) => (
                <div
                  key={product.id}
                  className="w-[70%] shrink-0 snap-start sm:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-4.5rem)/4)]"
                >
                  <BestsellerCard product={product} />
                </div>
              ))}
            </div>

            <ArrowButton side="left" disabled={!canPrev} onClick={() => scroll(-1)} />
            <ArrowButton side="right" disabled={!canNext} onClick={() => scroll(1)} />
          </div>
        )}
      </div>
    </section>
  );
};

const ArrowButton: React.FC<{ side: 'left' | 'right'; disabled: boolean; onClick: () => void }> = ({
  side,
  disabled,
  onClick,
}) => {
  const Icon = side === 'left' ? ChevronLeft : ChevronRight;
  return (
    <button
      onClick={onClick}
      aria-label={side === 'left' ? 'Предыдущие товары' : 'Следующие товары'}
      // Только на десктопе и только когда есть куда листать: на мобильных — свайп.
      className={`absolute top-[38%] z-10 hidden h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition-colors hover:border-purple-300 hover:text-purple-700 lg:flex ${
        side === 'left' ? '-left-5' : '-right-5'
      } ${disabled ? 'lg:hidden' : ''}`}
    >
      <Icon className="h-5 w-5" />
    </button>
  );
};

const BestsellerCard: React.FC<{ product: Product }> = ({ product }) => {
  const { openProductPage, addToCart } = useApp();
  const open = () => openProductPage(product);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition-colors hover:border-purple-300">
      <div className="relative aspect-square cursor-pointer overflow-hidden bg-slate-100" onClick={open}>
        <ProductImage
          src={product.images[0]}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        {product.discountPercent ? (
          <span className="absolute top-3 left-3 rounded-full bg-rose-500 px-2.5 py-1 text-[11px] font-black text-white">
            −{product.discountPercent}%
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-4 sm:p-5">
        <h3
          onClick={open}
          className="line-clamp-2 cursor-pointer text-sm leading-snug font-bold text-slate-900 transition-colors group-hover:text-purple-700 sm:text-base"
        >
          {product.name}
        </h3>

        <div className="flex items-center gap-1.5 text-xs text-slate-500 sm:text-sm">
          {product.size && <span>{product.size}</span>}
          {/* Превью каталога рейтинга не содержит (0) — тогда звёзды не показываем, а не «0.0». */}
          {product.size && product.rating > 0 && <span aria-hidden>·</span>}
          {product.rating > 0 && (
            <span className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {product.rating.toFixed(1)}
            </span>
          )}
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          {product.inStock ? (
            <>
              <div className="flex min-w-0 flex-col">
                {product.oldPrice && (
                  <span className="font-mono text-xs text-slate-400 line-through">{formatPrice(product.oldPrice)}</span>
                )}
                <span className="price text-base sm:text-lg">{formatPrice(product.price)}</span>
              </div>
              <button
                onClick={() => addToCart(product)}
                className="shrink-0 cursor-pointer rounded-full bg-purple-600 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-purple-700 sm:text-sm"
              >
                В корзину
              </button>
            </>
          ) : (
            <span className="text-xs font-bold text-slate-500 sm:text-sm">Нет в наличии</span>
          )}
        </div>
      </div>
    </article>
  );
};
