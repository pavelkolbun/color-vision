'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { getSlides, type Slide } from '../api/slides';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Sparkles, ArrowRight } from 'lucide-react';

const AUTOPLAY_MS = 6000;
const HEIGHT = 'h-[420px] sm:h-[480px] md:h-[520px]';

const pad = (n: number) => String(n).padStart(2, '0');

export const HeroSlider: React.FC = () => {
  const { setActiveTab } = useApp();
  // null — загрузка; ошибка и пустой список скрывают блок: это промо, без него главная полноценна
  const [slides, setSlides] = useState<Slide[] | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getSlides('home')
      .then((list) => !cancelled && setSlides(list))
      .catch(() => !cancelled && setSlides([]));
    return () => {
      cancelled = true;
    };
  }, []);

  const count = slides?.length ?? 0;

  useEffect(() => {
    if (isPaused || count < 2) return;
    const timer = setInterval(() => setCurrentSlide((prev) => (prev + 1) % count), AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [isPaused, count]);

  if (!slides) {
    return <div className={`w-full animate-pulse border-b border-slate-200/80 bg-slate-200 ${HEIGHT}`} />;
  }
  if (count === 0) return null;

  const slide = slides[Math.min(currentSlide, count - 1)];
  const go = (delta: number) => setCurrentSlide((prev) => (prev + delta + count) % count);

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className={`group relative w-full overflow-hidden border-b border-slate-200/80 ${HEIGHT}`}
    >
      {/* Background Image filling the ENTIRE area of the hero block */}
      <div className="absolute inset-0 h-full w-full">
        <img
          src={slide.imageUrl}
          alt={slide.title}
          key={slide.id}
          className="animate-in fade-in zoom-in-105 h-full w-full object-cover duration-700"
        />
        {/* Soft luxury gradients for text legibility */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/75 to-slate-950/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-slate-950/25" />
      </div>

      {/* Весь слайд кликабелен: ссылка-подложка под контентом. Для клавиатуры и скринридеров
          остаётся кнопка слайда, поэтому здесь aria-hidden и tabIndex=-1 */}
      {slide.buttonLink && (
        <Link href={slide.buttonLink} aria-hidden tabIndex={-1} className="absolute inset-0 z-[5]" />
      )}

      {/* Foreground Content Container aligned with site grid; клики по пустым местам и тексту уходят в ссылку-подложку */}
      <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-between px-4 py-8 sm:px-6 sm:py-12 md:py-14">
        <div />

        {/* Title & Copy */}
        <div className="max-w-2xl space-y-3 sm:space-y-4">
          <h2 className="font-display text-2xl leading-[1.08] font-black tracking-tight text-white sm:text-4xl md:text-5xl">
            {slide.title}
            {slide.highlightedTitle && (
              <>
                <br />
                <span className="bg-gradient-to-r from-amber-300 via-sky-300 to-purple-300 bg-clip-text text-transparent">
                  {slide.highlightedTitle}
                </span>
              </>
            )}
          </h2>

          {slide.description && (
            <p className="max-w-xl text-xs leading-relaxed text-slate-200 sm:text-sm md:text-base">
              {slide.description}
            </p>
          )}

          {/* Action Buttons */}
          <div className="pointer-events-auto flex flex-wrap items-center gap-3 pt-2">
            {slide.buttonText && slide.buttonLink && (
              <Link
                href={slide.buttonLink}
                className="flex h-btn cursor-pointer items-center gap-2 rounded-full bg-purple-600 px-6 text-xs font-extrabold tracking-wide text-white shadow-xl shadow-purple-500/30 transition-all hover:bg-purple-700 active:scale-95 sm:text-sm"
              >
                <Sparkles className="h-4 w-4 text-amber-300" />
                <span>{slide.buttonText}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}

            <button
              onClick={() => {
                setActiveTab('catalog');
              }}
              className="h-btn cursor-pointer rounded-full border border-white/25 bg-white/20 px-5 text-xs font-bold tracking-wide text-white backdrop-blur-md transition-all hover:bg-white/30 sm:text-sm"
            >
              Перейти в каталог
            </button>
          </div>
        </div>

        {/* Bottom Controls: Slide Indicators & Counter */}
        {count > 1 && (
          <div className="flex items-center justify-between pt-4">
            {/* Dots */}
            <div className="pointer-events-auto flex items-center gap-2">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  aria-label={`Слайд ${idx + 1}`}
                  onClick={() => setCurrentSlide(idx)}
                  className={`h-1.5 cursor-pointer rounded-full transition-all ${
                    currentSlide === idx ? 'w-8 bg-purple-400' : 'w-2 bg-white/40 hover:bg-white/70'
                  }`}
                />
              ))}
            </div>

            {/* Slide Counter */}
            <div className="rounded-full border border-white/10 bg-black/50 px-3 py-1 font-mono text-xs text-slate-300 backdrop-blur-md">
              <span className="font-bold text-purple-300">{pad(currentSlide + 1)}</span> / {pad(count)}
            </div>
          </div>
        )}
      </div>

      {count > 1 && (
        <>
          {/* Navigation Arrows */}
          <button
            onClick={() => go(-1)}
            className="absolute top-1/2 left-3 z-20 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/50 text-white opacity-0 backdrop-blur-md transition-all group-hover:opacity-100 hover:bg-black/80 sm:left-6"
            title="Предыдущий слайд"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <button
            onClick={() => go(1)}
            className="absolute top-1/2 right-3 z-20 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/50 text-white opacity-0 backdrop-blur-md transition-all group-hover:opacity-100 hover:bg-black/80 sm:right-6"
            title="Следующий слайд"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}
    </div>
  );
};
