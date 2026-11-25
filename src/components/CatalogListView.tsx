'use client';

import React, { useEffect, useRef, useState } from 'react';
import { X, RotateCcw, Check, Layers } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ProductCard } from './ProductCard';
import { normSize, sortSizes, useCatalogSearch } from '../hooks/useCatalogSearch';
import { useCatalogFilters } from '../hooks/useCatalogFilters';
import { CATEGORY_LABELS, SELECTION_LABELS } from '../lib/catalogFilters';
import { useDebouncedValue } from '../hooks/useDebouncedValue';

/** Полный каталог /catalog: выдача, поиск и фильтры. Фильтры — в query-строке (см. lib/catalogFilters). */
export const CatalogListView: React.FC = () => {
  const { searchQuery, setSearchQuery } = useApp();
  const { filters, setFilters, resetFilters } = useCatalogFilters();
  const { q, size, subframe, brand, collections, colors, inStockOnly, selection, category } = filters;
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  // Поле поиска — в шапке (общий searchQuery), источник истины для выдачи — ?q=.
  // URL -> поле: переход по ссылке, «назад», сброс фильтров.
  useEffect(() => {
    if (q !== searchQuery.trim()) setSearchQuery(q);
  }, [q]);
  // Поле -> URL, с задержкой. Первый прогон пропускаем: на входе поле ещё может хранить старый текст.
  const debouncedQuery = useDebouncedValue(searchQuery.trim(), 500);
  const queryEffectReady = useRef(false);
  useEffect(() => {
    if (!queryEffectReady.current) {
      queryEffectReady.current = true;
      return;
    }
    if (debouncedQuery !== q) setFilters({ q: debouncedQuery });
  }, [debouncedQuery]);

  const isFilteringActive =
    !!q ||
    size !== 'all' ||
    subframe !== 'all' ||
    brand !== 'all' ||
    collections.length > 0 ||
    colors.length > 0 ||
    inStockOnly ||
    selection !== 'all' ||
    category !== 'all';

  // Поиск и фильтры считает бэкенд; на клиенте только сортировка — в API её нет.
  const search = useCatalogSearch(
    { search: q, size, subframe, brand, collections, colors, inStockOnly, selection, category },
    true,
  );

  // Порядок — как отдал бэкенд: сортировки в API нет, на клиенте не пересортировываем.
  const products = search.items;

  const brands = search.options?.brands.map((b) => b.label.trim()) ?? [];
  const collectionOptions = search.options?.collections.map((c) => c.label.trim()) ?? [];
  // Размеры — из справочника бэкенда: новые появляются в фильтре без правки кода.
  const sizeOptions = ['all', ...sortSizes(search.options?.picture_sizes.map((r) => normSize(r.label)) ?? [])];
  const colorCounts = [...new Set(search.options?.colors_counts ?? [])].sort((a, b) => a - b);

  const activeFiltersCount =
    (size !== 'all' ? 1 : 0) +
    (subframe !== 'all' ? 1 : 0) +
    (brand !== 'all' ? 1 : 0) +
    (collections.length > 0 ? 1 : 0) +
    (colors.length > 0 ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (selection !== 'all' ? 1 : 0) +
    (category !== 'all' ? 1 : 0) +
    (q ? 1 : 0);

  // Подборка из меню «Каталог» задаёт заголовок раздела; снимается чипом под заголовком.
  const presetChips = [
    selection !== 'all' && { label: SELECTION_LABELS[selection], clear: () => setFilters({ selection: 'all' }) },
    category !== 'all' && { label: CATEGORY_LABELS[category], clear: () => setFilters({ category: 'all' }) },
  ].filter(Boolean) as { label: string; clear: () => void }[];

  const resetAll = () => {
    setSearchQuery('');
    resetFilters();
  };

  return (
    <div className="w-full bg-[#f8f9fc] pb-20">
      <div id="full-catalog-section" className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
        <div className="mb-6 space-y-1">
          {isFilteringActive && (
            <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-purple-600 uppercase">
              <Layers className="h-4 w-4" />
              <span>Результаты фильтрации</span>
            </div>
          )}
          <h2 className="font-display text-2xl font-black text-slate-900 sm:text-3xl">
            {search.isPending ? 'Ищем наборы…' : isFilteringActive ? `Найдено наборов (${products.length})` : 'Каталог'}
          </h2>
          {presetChips.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {presetChips.map((c) => (
                <button
                  key={c.label}
                  onClick={c.clear}
                  className="flex cursor-pointer items-center gap-1.5 rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-700 transition-colors hover:bg-purple-200"
                >
                  {c.label}
                  <X className="h-3 w-3" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Controls Bar: Filters Toggle, Active Badges */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-2">
            {/* Mobile Filter Button */}
            <button
              onClick={() => setIsMobileFiltersOpen(true)}
              className="flex h-btn cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-800 shadow-xs md:hidden"
            >
              <span>Фильтры {activeFiltersCount > 0 && `(${activeFiltersCount})`}</span>
            </button>

            {/* Quick Size Filter Pills */}
            <div className="no-scrollbar flex max-w-full items-center gap-1.5 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
              {sizeOptions.map((s) => (
                <button
                  key={s}
                  onClick={() => setFilters({ size: s })}
                  className={`shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all ${
                    size === s ? 'bg-purple-600 font-bold text-white shadow-xs' : 'text-slate-600 hover:text-purple-700'
                  }`}
                >
                  {s === 'all' ? 'Все размеры' : s}
                </button>
              ))}
            </div>

            {/* Quick Subframe Filter Pills */}
            <div className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1 shadow-xs sm:flex">
              {(['all', 'На подрамнике', 'Без подрамника'] as const).map((sf) => (
                <button
                  key={sf}
                  onClick={() => setFilters({ subframe: sf })}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    subframe === sf
                      ? 'bg-purple-600 font-bold text-white shadow-xs'
                      : 'text-slate-600 hover:text-purple-700'
                  }`}
                >
                  {sf === 'all' ? 'Все типы' : sf}
                </button>
              ))}
            </div>

            {/* Наличие */}
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
              {([false, true] as const).map((only) => (
                <button
                  key={String(only)}
                  onClick={() => setFilters({ inStockOnly: only })}
                  aria-pressed={inStockOnly === only}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    inStockOnly === only
                      ? 'bg-purple-600 font-bold text-white shadow-xs'
                      : 'text-slate-600 hover:text-purple-700'
                  }`}
                >
                  {only ? 'В наличии' : 'Все товары'}
                </button>
              ))}
            </div>

            {activeFiltersCount > 0 && (
              <button
                onClick={resetAll}
                className="flex cursor-pointer items-center gap-1 rounded-xl px-3 py-1.5 text-xs text-slate-500 transition-colors hover:text-rose-600"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Сбросить ({activeFiltersCount})</span>
              </button>
            )}
          </div>
        </div>

        {/* Catalog Body: Filters Sidebar + Products Grid */}
        <div className="flex gap-8 pt-6">
          {/* Desktop Filter Sidebar */}
          <aside className="hidden w-64 flex-shrink-0 space-y-6 md:block">
            <div className="space-y-5 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-bold tracking-wider text-slate-900 uppercase">
                  Фильтры
                </span>
                {activeFiltersCount > 0 && (
                  <button
                    onClick={resetAll}
                    className="cursor-pointer text-[11px] font-bold text-purple-600 hover:underline"
                  >
                    Очистить
                  </button>
                )}
              </div>

              {/* Collections */}
              <div className="space-y-2">
                <label className="block pb-1.5 text-xs font-bold text-slate-700">Коллекция</label>
                <div className="space-y-1">
                  {collectionOptions.map((col) => {
                    const checked = collections.includes(col);
                    return (
                      <label
                        key={col}
                        className={`flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors hover:bg-slate-50 ${
                          checked ? 'font-bold text-purple-700' : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setFilters({
                              collections: checked ? collections.filter((x) => x !== col) : [...collections, col],
                            })
                          }
                          className="h-4 w-4 shrink-0 cursor-pointer accent-purple-600"
                        />
                        {col}
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Subframe */}
              <div className="space-y-2">
                <label className="block pb-1.5 text-xs font-bold text-slate-700">Подрамник</label>
                <div className="space-y-1">
                  {(['all', 'На подрамнике', 'Без подрамника'] as const).map((sf) => (
                    <button
                      key={sf}
                      onClick={() => setFilters({ subframe: sf })}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                        subframe === sf
                          ? 'bg-purple-50 font-bold text-purple-700'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span>{sf === 'all' ? 'Любой' : sf}</span>
                      {subframe === sf && <Check className="h-3 w-3 text-purple-600" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Brands */}
              <div className="space-y-2">
                <label className="block pb-1.5 text-xs font-bold text-slate-700">Бренд</label>
                <div className="space-y-1">
                  <button
                    onClick={() => setFilters({ brand: 'all' })}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                      brand === 'all'
                        ? 'bg-purple-50 font-bold text-purple-700'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <span>Все бренды</span>
                    {brand === 'all' && <Check className="h-3 w-3 text-purple-600" />}
                  </button>
                  {brands.map((b) => (
                    <button
                      key={b}
                      onClick={() => setFilters({ brand: b })}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                        brand === b
                          ? 'bg-purple-50 font-bold text-purple-700'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span>{b}</span>
                      {brand === b && <Check className="h-3 w-3 text-purple-600" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Colors: значения из справочника бэкенда */}
              {colorCounts.length > 0 && (
                <div className="space-y-2">
                  <label className="block pb-1.5 text-xs font-bold text-slate-700">Количество цветов</label>
                  <div className="grid grid-cols-2 gap-1">
                    {colorCounts.map((c) => {
                      const checked = colors.includes(c);
                      return (
                        <label
                          key={c}
                          className={`flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors hover:bg-slate-50 ${
                            checked ? 'font-bold text-purple-700' : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setFilters({ colors: checked ? colors.filter((x) => x !== c) : [...colors, c] })
                            }
                            className="h-4 w-4 cursor-pointer accent-purple-600"
                          />
                          {c}
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* Products Grid */}
          <div className="flex-1">
            {search.status === 'error' ? (
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-rose-200 bg-white p-8 py-16 text-center">
                <h3 className="text-base font-bold text-slate-900">Не удалось выполнить поиск</h3>
                <p className="max-w-md text-xs text-slate-500">{search.error}</p>
                <button
                  onClick={search.retry}
                  className="flex h-btn cursor-pointer items-center gap-1.5 rounded-xl bg-purple-600 px-5 text-xs font-bold text-white hover:bg-purple-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Повторить
                </button>
              </div>
            ) : search.isPending ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
                {Array.from({ length: 6 }, (_, i) => (
                  <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-slate-200/70" />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-8 py-20 text-center shadow-xs">
                <div className="text-4xl">🔍</div>
                <h3 className="text-lg font-bold text-slate-900">По вашему запросу ничего не найдено</h3>
                <p className="mx-auto max-w-md text-xs text-slate-500">
                  Попробуйте смягчить фильтры или сбросить параметры поиска, чтобы увидеть все доступные наборы.
                </p>
                <button
                  onClick={resetAll}
                  className="h-btn cursor-pointer rounded-full bg-purple-600 px-5 text-xs font-bold text-white shadow-md shadow-purple-500/20 transition-all hover:bg-purple-700"
                >
                  Сбросить все фильтры
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {isMobileFiltersOpen && (
        <div
          className="animate-in fade-in fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs duration-150 md:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div className="h-full w-full max-w-xs scroll-contained space-y-6 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">Фильтры</h3>
              <button
                onClick={() => setIsMobileFiltersOpen(false)}
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Sizes */}
            <div className="space-y-2">
              <label className="block pb-1.5 text-xs font-bold text-slate-700">Размер картины</label>
              <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
                {sizeOptions.map((s) => (
                  <button
                    key={s}
                    onClick={() => setFilters({ size: s })}
                    className={`h-btn min-w-[calc((100%-0.75rem)/3)] shrink-0 cursor-pointer rounded-lg border px-3 text-xs font-semibold whitespace-nowrap ${
                      size === s
                        ? 'border-purple-600 bg-purple-600 text-white shadow-xs'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {s === 'all' ? 'Все' : s}
                  </button>
                ))}
              </div>
            </div>

            {/* Наличие */}
            <div className="space-y-2">
              <label className="block pb-1.5 text-xs font-bold text-slate-700">Наличие</label>
              <div className="grid grid-cols-2 gap-1.5">
                {([false, true] as const).map((only) => (
                  <button
                    key={String(only)}
                    onClick={() => setFilters({ inStockOnly: only })}
                    aria-pressed={inStockOnly === only}
                    className={`h-btn cursor-pointer rounded-lg border text-xs font-semibold ${
                      inStockOnly === only
                        ? 'border-purple-600 bg-purple-600 text-white shadow-xs'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {only ? 'В наличии' : 'Все товары'}
                  </button>
                ))}
              </div>
            </div>

            {/* Subframe */}
            <div className="space-y-2">
              <label className="block pb-1.5 text-xs font-bold text-slate-700">Наличие подрамника</label>
              <div className="space-y-1">
                {(['all', 'На подрамнике', 'Без подрамника'] as const).map((sf) => (
                  <button
                    key={sf}
                    onClick={() => setFilters({ subframe: sf })}
                    className={`h-btn w-full cursor-pointer rounded-lg px-3 text-left text-xs ${
                      subframe === sf ? 'bg-purple-50 font-bold text-purple-700' : 'text-slate-600 hover:bg-slate-50'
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
                  resetAll();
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
                Показать ({products.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
