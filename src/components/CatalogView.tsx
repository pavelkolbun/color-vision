'use client';

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Filter,
  SlidersHorizontal,
  X,
  Sparkles,
  ArrowUpDown,
  RotateCcw,
  Check,
  Flame,
  Gift,
  Smartphone,
  Layers,
} from 'lucide-react';
import { HeroSlider } from './HeroSlider';
import { StoriesBar } from './StoriesBar';
import { CategoryProductSlider } from './CategoryProductSlider';
import { HomeNewsBlock } from './home/HomeNewsBlock';
import { BonusClubSection } from './BonusClubSection';
import { ProductCard } from './ProductCard';

export const CatalogView: React.FC = () => {
  const {
    products,
    searchQuery,
    selectedSizeFilter,
    setSelectedSizeFilter,
    selectedSubframeFilter,
    setSelectedSubframeFilter,
    selectedBrandFilter,
    setSelectedBrandFilter,
    selectedCollectionFilter,
    setSelectedCollectionFilter,
    sortBy,
    setSortBy,
    resetFilters,
    setActiveTab,
    catalogStatus,
    catalogError,
    reloadCatalog,
  } = useApp();

  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [minColors, setMinColors] = useState<number>(0);

  // Filter logic
  const filteredProducts = products.filter((p) => {
    if (p.status !== 'Опубликован') return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matches =
        p.name.toLowerCase().includes(q) ||
        p.article.toLowerCase().includes(q) ||
        p.collection.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q);
      if (!matches) return false;
    }

    if (selectedSizeFilter !== 'all' && p.size !== selectedSizeFilter) return false;
    if (selectedSubframeFilter !== 'all' && p.subframe !== selectedSubframeFilter) return false;
    if (selectedBrandFilter !== 'all' && p.brand !== selectedBrandFilter) return false;
    if (selectedCollectionFilter !== 'all' && p.collection !== selectedCollectionFilter) return false;
    if (minColors > 0 && p.colorCount < minColors) return false;

    return true;
  });

  // Sorting
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price_asc') return a.price - b.price;
    if (sortBy === 'price_desc') return b.price - a.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    if (sortBy === 'colors') return b.colorCount - a.colorCount;
    return b.reviewsCount - a.reviewsCount;
  });

  const brands = Array.from(new Set(products.map((p) => p.brand)));
  const collections = Array.from(new Set(products.map((p) => p.collection)));

  const activeFiltersCount =
    (selectedSizeFilter !== 'all' ? 1 : 0) +
    (selectedSubframeFilter !== 'all' ? 1 : 0) +
    (selectedBrandFilter !== 'all' ? 1 : 0) +
    (selectedCollectionFilter !== 'all' ? 1 : 0) +
    (minColors > 0 ? 1 : 0) +
    (searchQuery ? 1 : 0);

  const isFilteringActive = activeFiltersCount > 0;

  // Categorized product groups
  const hitProducts = products.filter((p) => p.badges?.includes('Хит продаж') || p.rating >= 4.9);
  const photoMosaicProducts = products.filter((p) => p.collection === 'DIY Портреты' || p.badges?.includes('По фото'));
  const premiumProducts = products.filter((p) => p.size === '40×50' || p.collection === 'Премиум');
  const artProducts = products.filter((p) => p.collection === 'Искусство' || p.collection === 'Животные');

  return (
    <div className="w-full bg-[#f8f9fc] pb-20">
      {/* 1. Editorial Hero Slider (Promotions, Banners & News) */}
      {!isFilteringActive && <HeroSlider />}

      {/* 2. Stories Bar (only on main page, below hero slider, centered) */}
      {!isFilteringActive && <StoriesBar />}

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

      {/* 3. Category Product Sliders (Visible on Homepage when no active search/filters) */}
      {!isFilteringActive && (
        <div className="space-y-4 pt-4">
          {/* Slider 1: Хиты продаж */}
          <CategoryProductSlider
            title="Хиты продаж"
            subtitle="Самые популярные наборы алмазной мозаики по выбору покупателей"
            badge="ТОП ВЫБОР"
            badgeColor="bg-purple-100 text-purple-800 border border-purple-200"
            icon={<Flame className="h-4 w-4 text-amber-500" />}
            products={hitProducts}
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
                  <h3 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
                    Подари творчество любимым
                  </h3>
                  <p className="max-w-sm text-xs leading-relaxed text-slate-600">
                    Сертификаты от 1 500 ₽ с мгновенной доставкой на email. Получатель сам выберет или сгенерирует
                    картину.
                  </p>
                  <button className="flex h-btn cursor-pointer items-center gap-1.5 rounded-xl bg-amber-500 px-4 text-xs font-bold text-white shadow-xs transition-colors hover:bg-amber-600">
                    <Gift className="h-3.5 w-3.5" />
                    <span>Выбрать карту</span>
                  </button>
                </div>
                <div className="absolute right-4 bottom-2 text-7xl opacity-20 transition-transform select-none group-hover:scale-110">
                  🎁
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
                <div className="absolute right-4 bottom-2 text-7xl opacity-20 transition-transform select-none group-hover:scale-110">
                  📱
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
            onViewAll={() => {
              setSelectedSizeFilter('40×50');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />

          {/* Slider 4: Искусство и животные */}
          <CategoryProductSlider
            title="Шедевры искусства и фауна"
            subtitle="Картины великих мастеров и эффектные неоновые сюжеты для стильного интерьера"
            badge="КОЛЛЕКЦИЯ"
            badgeColor="bg-emerald-100 text-emerald-800 border border-emerald-200"
            products={artProducts}
            onViewAll={() => {
              setSelectedCollectionFilter('Искусство');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />

          {/* News teaser */}
          <HomeNewsBlock />

          {/* Loyalty club teaser */}
          <BonusClubSection variant="home" />
        </div>
      )}

      {/* 3. Filter results (only when filters are active) */}
      {isFilteringActive && (
        <div id="full-catalog-section" className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
          <div className="mb-6 space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-purple-600 uppercase">
              <Layers className="h-4 w-4" />
              <span>Результаты фильтрации</span>
            </div>
            <h2 className="font-display text-2xl font-black text-slate-900 sm:text-3xl">
              Найдено наборов ({sortedProducts.length})
            </h2>
          </div>

          {/* Controls Bar: Filters Toggle, Active Badges, Sort */}
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-center">
            <div className="flex flex-wrap items-center gap-2">
              {/* Mobile Filter Button */}
              <button
                onClick={() => setIsMobileFiltersOpen(true)}
                className="flex h-btn cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-800 shadow-xs md:hidden"
              >
                <Filter className="h-4 w-4 text-purple-600" />
                <span>Фильтры {activeFiltersCount > 0 && `(${activeFiltersCount})`}</span>
              </button>

              {/* Quick Size Filter Pills */}
              <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
                {(['all', '30×40', '40×50'] as const).map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSizeFilter(size)}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                      selectedSizeFilter === size
                        ? 'bg-purple-600 font-bold text-white shadow-xs'
                        : 'text-slate-600 hover:text-purple-700'
                    }`}
                  >
                    {size === 'all' ? 'Все размеры' : size}
                  </button>
                ))}
              </div>

              {/* Quick Subframe Filter Pills */}
              <div className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1 shadow-xs sm:flex">
                {(['all', 'На подрамнике', 'Без подрамника'] as const).map((sf) => (
                  <button
                    key={sf}
                    onClick={() => setSelectedSubframeFilter(sf)}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                      selectedSubframeFilter === sf
                        ? 'bg-purple-600 font-bold text-white shadow-xs'
                        : 'text-slate-600 hover:text-purple-700'
                    }`}
                  >
                    {sf === 'all' ? 'Все типы' : sf}
                  </button>
                ))}
              </div>

              {activeFiltersCount > 0 && (
                <button
                  onClick={resetFilters}
                  className="flex cursor-pointer items-center gap-1 rounded-xl px-3 py-1.5 text-xs text-slate-500 transition-colors hover:text-rose-600"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Сбросить ({activeFiltersCount})</span>
                </button>
              )}
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2 self-end md:self-auto">
              <span className="hidden text-xs text-slate-500 sm:inline">Сортировка:</span>
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="h-input cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white px-3 pr-8 text-xs font-medium text-slate-800 shadow-xs outline-none focus:border-purple-600"
                >
                  <option value="popular">По популярности</option>
                  <option value="price_asc">Сначала дешевле</option>
                  <option value="price_desc">Сначала дороже</option>
                  <option value="rating">По рейтингу</option>
                  <option value="colors">По количеству цветов</option>
                </select>
                <ArrowUpDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              </div>
            </div>
          </div>

          {/* Catalog Body: Filters Sidebar + Products Grid */}
          <div className="flex gap-8 pt-6">
            {/* Desktop Filter Sidebar */}
            <aside className="hidden w-64 flex-shrink-0 space-y-6 md:block">
              <div className="space-y-5 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <span className="flex items-center gap-2 text-xs font-bold tracking-wider text-slate-900 uppercase">
                    <SlidersHorizontal className="h-4 w-4 text-purple-600" />
                    Фильтры
                  </span>
                  {activeFiltersCount > 0 && (
                    <button
                      onClick={resetFilters}
                      className="cursor-pointer text-[11px] font-bold text-purple-600 hover:underline"
                    >
                      Очистить
                    </button>
                  )}
                </div>

                {/* Collections */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700">Коллекция</label>
                  <div className="space-y-1">
                    <button
                      onClick={() => setSelectedCollectionFilter('all')}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                        selectedCollectionFilter === 'all'
                          ? 'bg-purple-50 font-bold text-purple-700'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span>Все коллекции</span>
                      {selectedCollectionFilter === 'all' && <Check className="h-3 w-3 text-purple-600" />}
                    </button>
                    {collections.map((col) => (
                      <button
                        key={col}
                        onClick={() => setSelectedCollectionFilter(col)}
                        className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                          selectedCollectionFilter === col
                            ? 'bg-purple-50 font-bold text-purple-700'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <span>{col}</span>
                        {selectedCollectionFilter === col && <Check className="h-3 w-3 text-purple-600" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Subframe */}
                <div className="space-y-2 border-t border-slate-100 pt-2">
                  <label className="text-xs font-bold text-slate-700">Подрамник</label>
                  <div className="space-y-1">
                    {(['all', 'На подрамнике', 'Без подрамника'] as const).map((sf) => (
                      <button
                        key={sf}
                        onClick={() => setSelectedSubframeFilter(sf)}
                        className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                          selectedSubframeFilter === sf
                            ? 'bg-purple-50 font-bold text-purple-700'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <span>{sf === 'all' ? 'Любой' : sf}</span>
                        {selectedSubframeFilter === sf && <Check className="h-3 w-3 text-purple-600" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Brands */}
                <div className="space-y-2 border-t border-slate-100 pt-2">
                  <label className="text-xs font-bold text-slate-700">Бренд</label>
                  <div className="space-y-1">
                    <button
                      onClick={() => setSelectedBrandFilter('all')}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                        selectedBrandFilter === 'all'
                          ? 'bg-purple-50 font-bold text-purple-700'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span>Все бренды</span>
                      {selectedBrandFilter === 'all' && <Check className="h-3 w-3 text-purple-600" />}
                    </button>
                    {brands.map((b) => (
                      <button
                        key={b}
                        onClick={() => setSelectedBrandFilter(b)}
                        className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                          selectedBrandFilter === b
                            ? 'bg-purple-50 font-bold text-purple-700'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <span>{b}</span>
                        {selectedBrandFilter === b && <Check className="h-3 w-3 text-purple-600" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Colors Slider */}
                <div className="space-y-2 border-t border-slate-100 pt-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700">Количество цветов</label>
                    <span className="font-mono text-xs font-bold text-purple-700">от {minColors}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="64"
                    step="4"
                    value={minColors}
                    onChange={(e) => setMinColors(Number(e.target.value))}
                    className="w-full cursor-pointer accent-purple-600"
                  />
                </div>
              </div>
            </aside>

            {/* Products Grid */}
            <div className="flex-1">
              {sortedProducts.length === 0 ? (
                <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-8 py-20 text-center shadow-xs">
                  <div className="text-4xl">🔍</div>
                  <h3 className="text-lg font-bold text-slate-900">По вашему запросу ничего не найдено</h3>
                  <p className="mx-auto max-w-md text-xs text-slate-500">
                    Попробуйте смягчить фильтры или сбросить параметры поиска, чтобы увидеть все доступные наборы.
                  </p>
                  <button
                    onClick={resetFilters}
                    className="h-btn cursor-pointer rounded-full bg-purple-600 px-5 text-xs font-bold text-white shadow-md shadow-purple-500/20 transition-all hover:bg-purple-700"
                  >
                    Сбросить все фильтры
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {sortedProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Filter Drawer */}
      {isMobileFiltersOpen && (
        <div className="animate-in fade-in fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs duration-150 md:hidden">
          <div className="h-full w-full max-w-xs space-y-6 overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Filter className="h-4 w-4 text-purple-600" />
                Фильтры
              </h3>
              <button
                onClick={() => setIsMobileFiltersOpen(false)}
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Sizes */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700">Размер картины</label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['all', '30×40', '40×50'] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setSelectedSizeFilter(s)}
                    className={`h-btn cursor-pointer rounded-lg border text-xs font-semibold ${
                      selectedSizeFilter === s
                        ? 'border-purple-600 bg-purple-600 text-white shadow-xs'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {s === 'all' ? 'Все' : s}
                  </button>
                ))}
              </div>
            </div>

            {/* Subframe */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700">Наличие подрамника</label>
              <div className="space-y-1">
                {(['all', 'На подрамнике', 'Без подрамника'] as const).map((sf) => (
                  <button
                    key={sf}
                    onClick={() => setSelectedSubframeFilter(sf)}
                    className={`h-btn w-full cursor-pointer rounded-lg px-3 text-left text-xs ${
                      selectedSubframeFilter === sf
                        ? 'bg-purple-50 font-bold text-purple-700'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {sf === 'all' ? 'Все варианты' : sf}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2 pt-4">
              <button
                onClick={() => {
                  resetFilters();
                  setIsMobileFiltersOpen(false);
                }}
                className="h-btn flex-1 cursor-pointer rounded-xl bg-slate-100 text-xs font-bold text-slate-700 hover:bg-slate-200"
              >
                Сбросить
              </button>
              <button
                onClick={() => setIsMobileFiltersOpen(false)}
                className="h-btn flex-1 cursor-pointer rounded-xl bg-purple-600 text-xs font-bold text-white shadow-md shadow-purple-500/20 hover:bg-purple-700"
              >
                Показать ({sortedProducts.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
