'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { ProductImage } from './ProductImage';

type Props = {
  images: string[];
  initialIndex: number;
  alt: string;
  onClose: () => void;
  /** Сообщает текущий слайд, чтобы после закрытия галерея на странице стояла на нём же. */
  onIndexChange?: (index: number) => void;
};

const SWIPE_THRESHOLD = 50;

/** Полноэкранный просмотр фото со слайдером: стрелки, свайп, клавиатура, миниатюры. */
export const ImageLightbox: React.FC<Props> = ({ images, initialIndex, alt, onClose, onIndexChange }) => {
  const [index, setIndex] = useState(initialIndex);
  const touchStartX = useRef<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const count = images.length;
  const hasMany = count > 1;

  const go = (delta: number) => setIndex((i) => (i + delta + count) % count);

  useEffect(() => {
    onIndexChange?.(index);
  }, [index, onIndexChange]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'ArrowRight') go(1);
    };
    window.addEventListener('keydown', onKey);
    // Блокируем прокрутку страницы под оверлеем.
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose, count]);

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || !hasMany) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > SWIPE_THRESHOLD) go(dx < 0 ? 1 : -1);
  };

  const navButton =
    'absolute top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:flex';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Фото товара: ${alt}`}
      className="animate-in fade-in fixed inset-0 z-50 flex flex-col bg-black/95 duration-150"
      onClick={onClose}
    >
      {/* Верхняя панель */}
      <div className="flex items-center justify-between px-4 py-3 text-sm text-white/80 sm:px-6">
        <span>{hasMany ? `${index + 1} / ${count}` : ''}</span>
        <button
          ref={closeRef}
          onClick={onClose}
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
          aria-label="Закрыть"
          title="Закрыть"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Слайд */}
      <div
        className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {hasMany && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              go(-1);
            }}
            className={`${navButton} left-4`}
            aria-label="Предыдущее фото"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
        )}

        <ProductImage
          key={images[index]}
          src={images[index]}
          alt={alt}
          onClick={(e) => e.stopPropagation()}
          className="max-h-full max-w-full rounded-xl object-contain select-none"
          draggable={false}
        />

        {hasMany && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              go(1);
            }}
            className={`${navButton} right-4`}
            aria-label="Следующее фото"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        )}
      </div>

      {/* Миниатюры */}
      {hasMany && (
        <div
          className="no-scrollbar flex justify-center gap-2 overflow-x-auto px-4 py-4"
          onClick={(e) => e.stopPropagation()}
        >
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setIndex(idx)}
              className={`h-16 w-12 flex-shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 transition-all ${
                idx === index ? 'border-white' : 'border-transparent opacity-50 hover:opacity-100'
              }`}
              aria-label={`Фото ${idx + 1}`}
              aria-current={idx === index}
            >
              <ProductImage src={img} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
