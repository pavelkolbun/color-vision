'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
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
    description: '48 ювелирных оттенков кристаллов 5D. Создайте сверкающий портрет по вашему любимому фото с гарантией идеальной детализации.',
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
    description: 'Наведите камеру смартфона на готовую собранную мозаику — технология распознает полотно и запустит живое видео поверх картины со звуком.',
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
    description: 'Электронные и дизайнерские сертификаты от 1 500 ₽. Мгновенная доставка на email с вашим персональным поздравлением.',
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=1600&q=80',
    primaryActionText: 'Выбрать подарочную карту',
    openGiftCards: true,
  },
  {
    id: 'slide-4',
    badge: 'КЛУБ ПРИВИЛЕГИЙ',
    badgeColor: 'bg-fuchsia-600 text-white shadow-md shadow-fuchsia-500/30',
    title: 'Программа лояльности CVL Club',
    highlightText: '500 бонусов при регистрации',
    description: 'Кэшбэк до 10% с каждой покупки. Оплачивайте баллами до 30% стоимости картин и делитесь промокодом с друзьями.',
    image: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=1600&q=80',
    primaryActionText: 'Зарегистрироваться в клубе',
    openAuth: true,
  },
];

export const HeroSlider: React.FC = () => {
  const { setActiveTab, setIsGiftCardsOpen, setIsAuthModalOpen, isLoggedIn } = useApp();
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
      setIsGiftCardsOpen(true);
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
      className="relative w-full h-[420px] sm:h-[480px] md:h-[520px] overflow-hidden border-b border-slate-200/80 group"
    >
      {/* Background Image filling the ENTIRE area of the hero block */}
      <div className="absolute inset-0 w-full h-full">
        <img
          src={slide.image}
          alt={slide.title}
          key={slide.id}
          className="w-full h-full object-cover animate-in fade-in zoom-in-105 duration-700"
        />
        {/* Soft luxury gradients for text legibility */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/75 to-slate-950/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-slate-950/25" />
      </div>

      {/* Foreground Content Container aligned with site grid */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 h-full py-8 sm:py-12 md:py-14 flex flex-col justify-between">
        {/* Badge */}
        <div className="flex items-center gap-2">
          <span
            className={`px-3 py-1 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-wider ${slide.badgeColor}`}
          >
            {slide.badge}
          </span>
        </div>

        {/* Title & Copy */}
        <div className="space-y-3 sm:space-y-4 max-w-2xl">
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-black font-display tracking-tight text-white leading-[1.08]">
            {slide.title} <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-sky-300 to-purple-300">
              {slide.highlightText}
            </span>
          </h2>

          <p className="text-xs sm:text-sm md:text-base text-slate-200 leading-relaxed max-w-xl">
            {slide.description}
          </p>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={() => handleAction(slide)}
              className="px-6 py-3.5 rounded-full bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs sm:text-sm tracking-wide shadow-xl shadow-purple-500/30 transition-all cursor-pointer flex items-center gap-2 active:scale-95"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>{slide.primaryActionText}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                setActiveTab('catalog');
                window.scrollTo({ top: 600, behavior: 'smooth' });
              }}
              className="px-5 py-3.5 rounded-full bg-white/20 hover:bg-white/30 text-white font-bold text-xs sm:text-sm tracking-wide backdrop-blur-md border border-white/25 transition-all cursor-pointer"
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
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  currentSlide === idx ? 'w-8 bg-purple-400' : 'w-2 bg-white/40 hover:bg-white/70'
                }`}
              />
            ))}
          </div>

          {/* Slide Counter */}
          <div className="text-xs font-mono text-slate-300 bg-black/50 px-3 py-1 rounded-full backdrop-blur-md border border-white/10">
            <span className="text-purple-300 font-bold">0{currentSlide + 1}</span> / 0{HERO_SLIDES.length}
          </div>
        </div>
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={() => setCurrentSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
        className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-md border border-white/15 opacity-0 group-hover:opacity-100 transition-all cursor-pointer z-20"
        title="Предыдущий слайд"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        onClick={() => setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
        className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-md border border-white/15 opacity-0 group-hover:opacity-100 transition-all cursor-pointer z-20"
        title="Следующий слайд"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
};
