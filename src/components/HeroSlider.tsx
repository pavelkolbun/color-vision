'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { GIFT_CARD_MIN_AMOUNT_LABEL } from '../api/giftCards';
import { ChevronLeft, ChevronRight, Sparkles, ArrowRight } from 'lucide-react';

interface HeroSlide {
  id: string;
  badge: string;
  badgeColor: string;
  title: string;
  highlightText: string;
  description: string;
  image: string;
  primaryActionText: string;
  primaryActionTab?: 'catalog' | 'mosaic_studio' | 'ar_live' | 'profile';
  openGiftCards?: boolean;
  openAuth?: boolean;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-1',
    badge: 'АКЦИЯ НЕДЕЛИ • -25%',
    badgeColor: 'bg-purple-600 text-white shadow-md shadow-purple-500/30',
    title: 'Алмазная мозаика по фото',
    highlightText: 'Grand Deluxe 40×50',
    description:
      '48 ювелирных оттенков кристаллов 5D. Создайте сверкающий портрет по вашему любимому фото с гарантией идеальной детализации.',
    image: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=1600&q=80',
    primaryActionText: 'Собрать мозаику по фото',
    primaryActionTab: 'mosaic_studio',
  },
  {
    id: 'slide-2',
    badge: 'ТЕХНОЛОГИЯ AR • ЭКСКЛЮЗИВ',
    badgeColor: 'bg-sky-500 text-white shadow-md shadow-sky-500/30',
    title: 'Модуль дополненной реальности',
    highlightText: '«Оживи!» прямо в браузере',
    description:
      'Наведите камеру смартфона на готовую собранную мозаику — технология распознает полотно и запустит живое видео поверх картины со звуком.',
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1600&q=80',
    primaryActionText: 'Попробовать AR «Оживи!»',
    primaryActionTab: 'ar_live',
  },
  {
    id: 'slide-3',
    badge: 'ИДЕАЛЬНЫЙ ПОДАРОК',
    badgeColor: 'bg-amber-500 text-white shadow-md shadow-amber-500/30',
    title: 'Подарочные карты',
    highlightText: 'Color Vision of Life',
    description: `Электронные и дизайнерские сертификаты от ${GIFT_CARD_MIN_AMOUNT_LABEL}. Мгновенная доставка на email с вашим персональным поздравлением.`,
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=1600&q=80',
    primaryActionText: 'Выбрать подарочную карту',
    openGiftCards: true,
  },
  {
    id: 'slide-4',
    badge: 'КЛУБ ПРИВИЛЕГИЙ',
    badgeColor: 'bg-fuchsia-600 text-white shadow-md shadow-fuchsia-500/30',
    title: 'Программа лояльности «Алмазики»',
    highlightText: '500 бонусов при регистрации',
    description:
      'Кэшбэк до 10% с каждой покупки. Оплачивайте баллами до 30% стоимости картин и делитесь промокодом с друзьями.',
    image: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=1600&q=80',
    primaryActionText: 'Зарегистрироваться в клубе',
    openAuth: true,
  },
];

export const HeroSlider: React.FC = () => {
  const { setActiveTab, setIsAuthModalOpen, isLoggedIn } = useApp();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Auto advance every 6 seconds
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [isPaused]);

  const slide = HERO_SLIDES[currentSlide];

  const handleAction = (s: HeroSlide) => {
    if (s.openGiftCards) {
      setActiveTab('gift_cards');
    } else if (s.openAuth && !isLoggedIn) {
      setIsAuthModalOpen(true);
    } else if (s.primaryActionTab) {
      setActiveTab(s.primaryActionTab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="group relative h-[420px] w-full overflow-hidden border-b border-slate-200/80 sm:h-[480px] md:h-[520px]"
    >
      {/* Background Image filling the ENTIRE area of the hero block */}
      <div className="absolute inset-0 h-full w-full">
        <img
          src={slide.image}
          alt={slide.title}
          key={slide.id}
          className="animate-in fade-in zoom-in-105 h-full w-full object-cover duration-700"
        />
        {/* Soft luxury gradients for text legibility */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/75 to-slate-950/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-slate-950/25" />
      </div>

      {/* Foreground Content Container aligned with site grid */}
      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-between px-4 py-8 sm:px-6 sm:py-12 md:py-14">
        {/* Badge */}
        <div className="flex items-center gap-2">
          <span
            className={`rounded-full px-3 py-1 text-[10px] font-black tracking-wider uppercase sm:text-xs ${slide.badgeColor}`}
          >
            {slide.badge}
          </span>
        </div>

        {/* Title & Copy */}
        <div className="max-w-2xl space-y-3 sm:space-y-4">
          <h2 className="font-display text-2xl leading-[1.08] font-black tracking-tight text-white sm:text-4xl md:text-5xl">
            {slide.title} <br />
            <span className="bg-gradient-to-r from-amber-300 via-sky-300 to-purple-300 bg-clip-text text-transparent">
              {slide.highlightText}
            </span>
          </h2>

          <p className="max-w-xl text-xs leading-relaxed text-slate-200 sm:text-sm md:text-base">{slide.description}</p>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => handleAction(slide)}
              className="flex h-btn cursor-pointer items-center gap-2 rounded-full bg-purple-600 px-6 text-xs font-extrabold tracking-wide text-white shadow-xl shadow-purple-500/30 transition-all hover:bg-purple-700 active:scale-95 sm:text-sm"
            >
              <Sparkles className="h-4 w-4 text-amber-300" />
              <span>{slide.primaryActionText}</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              onClick={() => {
                setActiveTab('catalog');
                window.scrollTo({ top: 600, behavior: 'smooth' });
              }}
              className="h-btn cursor-pointer rounded-full border border-white/25 bg-white/20 px-5 text-xs font-bold tracking-wide text-white backdrop-blur-md transition-all hover:bg-white/30 sm:text-sm"
            >
              Перейти в каталог
            </button>
          </div>
        </div>

        {/* Bottom Controls: Slide Indicators & Counter */}
        <div className="flex items-center justify-between pt-4">
          {/* Dots */}
          <div className="flex items-center gap-2">
            {HERO_SLIDES.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentSlide(idx)}
                className={`h-1.5 cursor-pointer rounded-full transition-all ${
                  currentSlide === idx ? 'w-8 bg-purple-400' : 'w-2 bg-white/40 hover:bg-white/70'
                }`}
              />
            ))}
          </div>

          {/* Slide Counter */}
          <div className="rounded-full border border-white/10 bg-black/50 px-3 py-1 font-mono text-xs text-slate-300 backdrop-blur-md">
            <span className="font-bold text-purple-300">0{currentSlide + 1}</span> / 0{HERO_SLIDES.length}
          </div>
        </div>
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={() => setCurrentSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
        className="absolute top-1/2 left-3 z-20 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/50 text-white opacity-0 backdrop-blur-md transition-all group-hover:opacity-100 hover:bg-black/80 sm:left-6"
        title="Предыдущий слайд"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      <button
        onClick={() => setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
        className="absolute top-1/2 right-3 z-20 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/50 text-white opacity-0 backdrop-blur-md transition-all group-hover:opacity-100 hover:bg-black/80 sm:right-6"
        title="Следующий слайд"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
};
