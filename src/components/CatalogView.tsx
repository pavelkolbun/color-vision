'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '../context/AppContext';
import { GIFT_CARD_MIN_AMOUNT_LABEL } from '../api/giftCards';
import { RotateCcw, Sparkles, Gift, Smartphone } from 'lucide-react';
import { HeroSlider } from './HeroSlider';
import { StoriesBar } from './StoriesBar';
import { CategoryProductSlider } from './CategoryProductSlider';
import { HomeNewsBlock } from './home/HomeNewsBlock';
import { BonusClubSection } from './BonusClubSection';
import { catalogPath } from '../lib/catalogFilters';

/** Главная «/»: витрина. Полный каталог с фильтрами — CatalogListView на /catalog. */
export const CatalogView: React.FC = () => {
  const { products, setActiveTab, catalogStatus, catalogError, reloadCatalog } = useApp();
  const router = useRouter();

  // Categorized product groups
  const hitProducts = products.filter((p) => p.badges?.includes('Хит продаж') || p.rating >= 4.9);
  const photoMosaicProducts = products.filter((p) => p.collection === 'DIY Портреты' || p.badges?.includes('По фото'));
  const premiumProducts = products.filter((p) => p.size === '40×50' || p.collection === 'Премиум');
  const artProducts = products.filter((p) => p.collection === 'Искусство' || p.collection === 'Животные');

  return (
    <div className="w-full bg-[#f8f9fc] pb-20">
      {/* 1. Editorial Hero Slider (Promotions, Banners & News) */}
      <HeroSlider />

      {/* 2. Stories Bar (only on main page, below hero slider, centered) */}
      <StoriesBar />

      {catalogStatus === 'loading' && (
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-5 px-4 pt-6 sm:px-6 lg:grid-cols-4" aria-busy="true">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-slate-200/70" />
          ))}
        </div>
      )}

      {catalogStatus === 'error' && (
        <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-rose-200 bg-white p-8 text-center">
            <h3 className="text-base font-bold text-slate-900">Не удалось загрузить каталог</h3>
            <p className="max-w-md text-xs text-slate-500">{catalogError}</p>
            <button
              onClick={reloadCatalog}
              className="flex h-btn cursor-pointer items-center gap-1.5 rounded-xl bg-purple-600 px-5 text-xs font-bold text-white hover:bg-purple-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Повторить
            </button>
          </div>
        </div>
      )}

      {/* 3. Category Product Sliders */}
      <div className="space-y-4 pt-4">
        {/* Slider 1: Хиты продаж */}
        <CategoryProductSlider
          title="Хиты продаж"
          subtitle="Самые популярные наборы алмазной мозаики по выбору покупателей"
          products={hitProducts}
          viewAllLabel="Все категории"
          onViewAll={() => router.push(catalogPath())}
        />

        {/* Slider 2: Мозаика по фото */}
        <CategoryProductSlider
          title="Мозаика по вашей фотографии"
          subtitle="Загрузите семейный портрет, свадебный кадр или питомца в наш генератор схем"
          badge="ИНДИВИДУАЛЬНО"
          badgeColor="bg-sky-100 text-sky-800 border border-sky-200"
          icon={<Sparkles className="h-4 w-4 text-purple-600" />}
          products={photoMosaicProducts}
          onViewAll={() => setActiveTab('mosaic_studio')}
        />

        {/* Interactive Promo Banner: Gift Cards & AR */}
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Banner A: Gift Cards */}
            <div
              onClick={() => setActiveTab('gift_cards')}
              className="group relative cursor-pointer overflow-hidden rounded-3xl border border-amber-200/90 bg-gradient-to-br from-amber-50 via-orange-50/40 to-white p-6 shadow-sm transition-all hover:border-amber-300 hover:shadow-md sm:p-8"
            >
              <div className="relative z-10 space-y-3">
                <span className="rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-black text-white uppercase shadow-xs">
                  ПОДАРОЧНЫЕ КАРТЫ
                </span>
                <h3 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">Подари творчество любимым</h3>
                <p className="max-w-sm text-xs leading-relaxed text-slate-600">
                  Сертификаты от {GIFT_CARD_MIN_AMOUNT_LABEL} с мгновенной доставкой на email. Получатель сам выберет
                  или сгенерирует картину.
                </p>
                <button className="flex h-btn cursor-pointer items-center gap-1.5 rounded-xl bg-amber-500 px-4 text-xs font-bold text-white shadow-xs transition-colors hover:bg-amber-600">
                  <Gift className="h-3.5 w-3.5" />
                  <span>Выбрать карту</span>
                </button>
              </div>
              <div className="absolute right-4 bottom-2 text-amber-500 opacity-20 transition-transform select-none group-hover:scale-110">
                <Gift className="h-20 w-20" strokeWidth={1.5} />
              </div>
            </div>

            {/* Banner B: AR Оживи! */}
            <div
              onClick={() => {
                setActiveTab('ar_live');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="group relative cursor-pointer overflow-hidden rounded-3xl border border-sky-200/90 bg-gradient-to-br from-sky-50 via-indigo-50/40 to-white p-6 shadow-sm transition-all hover:border-sky-300 hover:shadow-md sm:p-8"
            >
              <div className="relative z-10 space-y-3">
                <span className="rounded-full bg-sky-500 px-2.5 py-0.5 text-[10px] font-black text-white uppercase shadow-xs">
                  AR «ОЖИВИ!»
                </span>
                <h3 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
                  Оживите картину через камеру
                </h3>
                <p className="max-w-sm text-xs leading-relaxed text-slate-600">
                  Наведите смартфон на готовую собранную мозаику и посмотрите, как изображение начинает двигаться со
                  звуком.
                </p>
                <button className="flex h-btn cursor-pointer items-center gap-1.5 rounded-xl bg-sky-500 px-4 text-xs font-bold text-white shadow-xs transition-colors hover:bg-sky-600">
                  <Smartphone className="h-3.5 w-3.5" />
                  <span>Запустить AR</span>
                </button>
              </div>
              <div className="absolute right-4 bottom-2 text-sky-500 opacity-20 transition-transform select-none group-hover:scale-110">
                <Smartphone className="h-20 w-20" strokeWidth={1.5} />
              </div>
            </div>
          </div>
        </div>

        {/* Slider 3: Премиум 40×50 */}
        <CategoryProductSlider
          title="Премиум формат 40×50 Grand Deluxe"
          subtitle="Максимальная глубина и реализм: 48 оттенков кристаллов с антистатическим покрытием"
          badge="48 ОТТЕНКОВ"
          badgeColor="bg-purple-100 text-purple-800 border border-purple-200"
          products={premiumProducts}
          onViewAll={() => router.push(catalogPath({ size: '40×50' }))}
        />

        {/* Slider 4: Искусство и животные */}
        <CategoryProductSlider
          title="Шедевры искусства и фауна"
          subtitle="Картины великих мастеров и эффектные неоновые сюжеты для стильного интерьера"
          badge="КОЛЛЕКЦИЯ"
          badgeColor="bg-emerald-100 text-emerald-800 border border-emerald-200"
          products={artProducts}
          onViewAll={() => router.push(catalogPath({ collections: ['Искусство'] }))}
        />

        {/* News teaser */}
        <HomeNewsBlock />

        {/* Loyalty club teaser */}
        <BonusClubSection variant="home" />
      </div>
    </div>
  );
};
