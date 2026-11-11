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
    setIsGiftCardsOpen,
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
    <div className="w-full pb-20 bg-[#f8f9fc]">
      {/* 1. Editorial Hero Slider (Promotions, Banners & News) */}
      {!isFilteringActive && <HeroSlider />}

      {/* 2. Stories Bar (only on main page, below hero slider, centered) */}
      {!isFilteringActive && <StoriesBar />}

      {/* 3. Category Product Sliders (Visible on Homepage when no active search/filters) */}
      {!isFilteringActive && (
        <div className="space-y-4 pt-4">
          {/* Slider 1: Хиты продаж */}
          <CategoryProductSlider
            title="Хиты продаж"
            subtitle="Самые популярные наборы алмазной мозаики по выбору покупателей"
            badge="ТОП ВЫБОР"
            badgeColor="bg-purple-100 text-purple-800 border border-purple-200"
            icon={<Flame className="w-4 h-4 text-amber-500" />}
            products={hitProducts}
            onViewAll={() => {
              const el = document.getElementById('full-catalog-section');
              el?.scrollIntoView({ behavior: 'smooth' });
            }}
          />

          {/* Slider 2: Мозаика по фото */}
          <CategoryProductSlider
            title="Мозаика по вашей фотографии"
            subtitle="Загрузите семейный портрет, свадебный кадр или питомца в наш генератор схем"
            badge="ИНДИВИДУАЛЬНО"
            badgeColor="bg-sky-100 text-sky-800 border border-sky-200"
            icon={<Sparkles className="w-4 h-4 text-purple-600" />}
            products={photoMosaicProducts}
            onViewAll={() => setActiveTab('mosaic_studio')}
          />

          {/* Interactive Promo Banner: Gift Cards & AR */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Banner A: Gift Cards */}
              <div
                onClick={() => setIsGiftCardsOpen(true)}
                className="relative p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-amber-50 via-orange-50/40 to-white border border-amber-200/90 overflow-hidden group cursor-pointer hover:border-amber-300 transition-all shadow-sm hover:shadow-md"
              >
                <div className="relative z-10 space-y-3">
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-black uppercase shadow-xs">
                    ПОДАРОЧНЫЕ КАРТЫ
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold font-display text-slate-900">
                    Подари творчество любимым
                  </h3>
                  <p className="text-xs text-slate-600 max-w-sm leading-relaxed">
                    Сертификаты от 1 500 ₽ с мгновенной доставкой на email. Получатель сам выберет или сгенерирует картину.
                  </p>
                  <button className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs">
                    <Gift className="w-3.5 h-3.5" />
                    <span>Выбрать карту</span>
                  </button>
                </div>
                <div className="absolute right-4 bottom-2 text-7xl select-none opacity-20 group-hover:scale-110 transition-transform">
                  🎁
                </div>
              </div>

              {/* Banner B: AR Оживи! */}
              <div
                onClick={() => {
                  setActiveTab('ar_live');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="relative p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-sky-50 via-indigo-50/40 to-white border border-sky-200/90 overflow-hidden group cursor-pointer hover:border-sky-300 transition-all shadow-sm hover:shadow-md"
              >
                <div className="relative z-10 space-y-3">
                  <span className="px-2.5 py-0.5 rounded-full bg-sky-500 text-white text-[10px] font-black uppercase shadow-xs">
                    AR «ОЖИВИ!»
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold font-display text-slate-900">
                    Оживите картину через камеру
                  </h3>
                  <p className="text-xs text-slate-600 max-w-sm leading-relaxed">
                    Наведите смартфон на готовую собранную мозаику и посмотрите, как изображение начинает двигаться со звуком.
                  </p>
                  <button className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs">
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Запустить AR</span>
                  </button>
                </div>
                <div className="absolute right-4 bottom-2 text-7xl select-none opacity-20 group-hover:scale-110 transition-transform">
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
              const el = document.getElementById('full-catalog-section');
              el?.scrollIntoView({ behavior: 'smooth' });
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
              const el = document.getElementById('full-catalog-section');
              el?.scrollIntoView({ behavior: 'smooth' });
            }}
          />
        </div>
      )}

      {/* 3. Full Catalog Section with Filters & Search */}
      <div id="full-catalog-section" className="max-w-7xl mx-auto px-4 sm:px-6 pt-12">
        <div className="mb-6 space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold text-purple-600 uppercase tracking-wider">
            <Layers className="w-4 h-4" />
            <span>{isFilteringActive ? 'Результаты фильтрации' : 'Полный каталог всех наборов'}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black font-display text-slate-900">
            {isFilteringActive ? `Найдено наборов (${sortedProducts.length})` : 'Каталог алмазной мозаики'}
          </h2>
        </div>

        {/* Controls Bar: Filters Toggle, Active Badges, Sort */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div className="flex flex-wrap items-center gap-2">
            {/* Mobile Filter Button */}
            <button
              onClick={() => setIsMobileFiltersOpen(true)}
              className="md:hidden flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-bold shadow-xs cursor-pointer"
            >
              <Filter className="w-4 h-4 text-purple-600" />
              <span>Фильтры {activeFiltersCount > 0 && `(${activeFiltersCount})`}</span>
            </button>

            {/* Quick Size Filter Pills */}
            <div className="flex items-center gap-1.5 p-1 bg-white rounded-xl border border-slate-200 shadow-xs">
              {(['all', '30×40', '40×50'] as const).map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSizeFilter(size)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    selectedSizeFilter === size
                      ? 'bg-purple-600 text-white shadow-xs font-bold'
                      : 'text-slate-600 hover:text-purple-700'
                  }`}
                >
                  {size === 'all' ? 'Все размеры' : size}
                </button>
              ))}
            </div>

            {/* Quick Subframe Filter Pills */}
            <div className="hidden sm:flex items-center gap-1.5 p-1 bg-white rounded-xl border border-slate-200 shadow-xs">
              {(['all', 'На подрамнике', 'Без подрамника'] as const).map((sf) => (
                <button
                  key={sf}
                  onClick={() => setSelectedSubframeFilter(sf)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    selectedSubframeFilter === sf
                      ? 'bg-purple-600 text-white shadow-xs font-bold'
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
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-slate-500 hover:text-rose-600 text-xs transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Сбросить ({activeFiltersCount})</span>
              </button>
            )}
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2 self-end md:self-auto">
            <span className="text-xs text-slate-500 hidden sm:inline">Сортировка:</span>
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-white text-slate-800 text-xs font-medium px-3 py-2 pr-8 rounded-xl border border-slate-200 focus:border-purple-600 outline-none cursor-pointer appearance-none shadow-xs"
              >
                <option value="popular">По популярности</option>
                <option value="price_asc">Сначала дешевле</option>
                <option value="price_desc">Сначала дороже</option>
                <option value="rating">По рейтингу</option>
                <option value="colors">По количеству цветов</option>
              </select>
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Catalog Body: Filters Sidebar + Products Grid */}
        <div className="flex gap-8 pt-6">
          {/* Desktop Filter Sidebar */}
          <aside className="hidden md:block w-64 flex-shrink-0 space-y-6">
            <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-purple-600" />
                  Фильтры
                </span>
                {activeFiltersCount > 0 && (
                  <button onClick={resetFilters} className="text-[11px] text-purple-600 hover:underline cursor-pointer font-bold">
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
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors flex items-center justify-between cursor-pointer ${
                      selectedCollectionFilter === 'all'
                        ? 'bg-purple-50 text-purple-700 font-bold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <span>Все коллекции</span>
                    {selectedCollectionFilter === 'all' && <Check className="w-3 h-3 text-purple-600" />}
                  </button>
                  {collections.map((col) => (
                    <button
                      key={col}
                      onClick={() => setSelectedCollectionFilter(col)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors flex items-center justify-between cursor-pointer ${
                        selectedCollectionFilter === col
                          ? 'bg-purple-50 text-purple-700 font-bold'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <span>{col}</span>
                      {selectedCollectionFilter === col && <Check className="w-3 h-3 text-purple-600" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Subframe */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="text-xs font-bold text-slate-700">Подрамник</label>
                <div className="space-y-1">
                  {(['all', 'На подрамнике', 'Без подрамника'] as const).map((sf) => (
                    <button
                      key={sf}
                      onClick={() => setSelectedSubframeFilter(sf)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors flex items-center justify-between cursor-pointer ${
                        selectedSubframeFilter === sf
                          ? 'bg-purple-50 text-purple-700 font-bold'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <span>{sf === 'all' ? 'Любой' : sf}</span>
                      {selectedSubframeFilter === sf && <Check className="w-3 h-3 text-purple-600" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Brands */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="text-xs font-bold text-slate-700">Бренд</label>
                <div className="space-y-1">
                  <button
                    onClick={() => setSelectedBrandFilter('all')}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors flex items-center justify-between cursor-pointer ${
                      selectedBrandFilter === 'all'
                        ? 'bg-purple-50 text-purple-700 font-bold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <span>Все бренды</span>
                    {selectedBrandFilter === 'all' && <Check className="w-3 h-3 text-purple-600" />}
                  </button>
                  {brands.map((b) => (
                    <button
                      key={b}
                      onClick={() => setSelectedBrandFilter(b)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors flex items-center justify-between cursor-pointer ${
                        selectedBrandFilter === b
                          ? 'bg-purple-50 text-purple-700 font-bold'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <span>{b}</span>
                      {selectedBrandFilter === b && <Check className="w-3 h-3 text-purple-600" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Colors Slider */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">Количество цветов</label>
                  <span className="text-xs font-mono font-bold text-purple-700">от {minColors}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="64"
                  step="4"
                  value={minColors}
                  onChange={(e) => setMinColors(Number(e.target.value))}
                  className="w-full accent-purple-600 cursor-pointer"
                />
              </div>
            </div>
          </aside>

          {/* Products Grid */}
          <div className="flex-1">
            {sortedProducts.length === 0 ? (
              <div className="py-20 text-center space-y-4 bg-white rounded-2xl border border-slate-200 p-8 shadow-xs">
                <div className="text-4xl">🔍</div>
                <h3 className="text-lg font-bold text-slate-900">По вашему запросу ничего не найдено</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Попробуйте смягчить фильтры или сбросить параметры поиска, чтобы увидеть все доступные наборы.
                </p>
                <button
                  onClick={resetFilters}
                  className="px-5 py-2.5 rounded-full bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md shadow-purple-500/20 transition-all cursor-pointer"
                >
                  Сбросить все фильтры
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {sortedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {isMobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs md:hidden animate-in fade-in duration-150">
          <div className="w-full max-w-xs bg-white h-full p-6 overflow-y-auto space-y-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Filter className="w-4 h-4 text-purple-600" />
                Фильтры
              </h3>
              <button
                onClick={() => setIsMobileFiltersOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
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
                    className={`py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                      selectedSizeFilter === s
                        ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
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
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs cursor-pointer ${
                      selectedSubframeFilter === sf ? 'bg-purple-50 text-purple-700 font-bold' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {sf === 'all' ? 'Все варианты' : sf}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 flex gap-2">
              <button
                onClick={() => {
                  resetFilters();
                  setIsMobileFiltersOpen(false);
                }}
                className="flex-1 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
              >
                Сбросить
              </button>
              <button
                onClick={() => setIsMobileFiltersOpen(false)}
                className="flex-1 py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md shadow-purple-500/20 cursor-pointer"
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
