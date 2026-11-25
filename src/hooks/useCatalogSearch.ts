import { useEffect, useRef, useState } from 'react';
import {
  type CatalogFilterOptions,
  type CatalogQuery,
  getAllProducts,
  getCatalogFilters,
  getProducts,
} from '../api/catalog';
import type { CatalogCategory, CatalogSelection } from '../lib/catalogFilters';
import type { MosaicSize, Product, SubframeOption } from '../types';
import { useDebouncedValue } from './useDebouncedValue';

export interface CatalogFilters {
  search: string;
  size: MosaicSize | 'all';
  subframe: SubframeOption | 'all';
  brand: string;
  collections: string[];
  colors: number[];
  inStockOnly: boolean;
  selection: CatalogSelection | 'all';
  category: CatalogCategory | 'all';
}

export type SearchStatus = 'idle' | 'loading' | 'ready' | 'error';

const SEARCH_DEBOUNCE_MS = 300;

// Справочник фильтров один на всё приложение и меняется редко — грузим один раз за сессию.
let filterOptionsPromise: Promise<CatalogFilterOptions> | null = null;
function loadFilterOptions() {
  filterOptionsPromise ??= getCatalogFilters().catch((e) => {
    filterOptionsPromise = null; // дать повторить после ошибки
    throw e;
  });
  return filterOptionsPromise;
}

const findId = (refs: { id: number | string; label: string }[], name: string, norm = (s: string) => s.trim()) =>
  refs.find((r) => norm(r.label) === norm(name))?.id;

// В справочнике бэкенда разделитель размера разный: «30х40» (кириллица), «50x70» (латиница); в UI — «30×40».
export const normSize = (s: string) => s.replace(/\s+/g, '').replace(/[xхXХ×*]/g, '×');

/** Уникальные размеры по возрастанию площади, при равной — по ширине. Нечисловые — в конце, как пришли. */
export function sortSizes(sizes: string[]) {
  const area = (s: string) => {
    const [w, h] = s.split('×').map(Number);
    return Number.isFinite(w * h) ? [w * h, w] : [Infinity, 0];
  };
  return [...new Set(sizes)].sort((a, b) => {
    const [aa, aw] = area(a);
    const [ba, bw] = area(b);
    return aa - ba || aw - bw;
  });
}

/**
 * UI хранит фильтры по названиям, API ждёт id. Возвращает null, если выбранного значения нет
 * в справочнике бэкенда — выдача заведомо пустая, запрос не нужен.
 */
function toQuery(f: CatalogFilters, o: CatalogFilterOptions): Omit<CatalogQuery, 'page' | 'limit'> | null {
  const q: Omit<CatalogQuery, 'page' | 'limit'> = { search: f.search.trim() || undefined };
  if (f.size !== 'all') {
    const id = findId(o.picture_sizes, f.size, normSize);
    if (id == null) return null;
    q.pictureSizeIds = [Number(id)];
  }
  if (f.brand !== 'all') {
    const id = findId(o.brands, f.brand);
    if (id == null) return null;
    q.brandIds = [Number(id)];
  }
  // Неизвестные справочнику названия отбрасываем; если не осталось ни одного — выдача пустая.
  if (f.collections.length) {
    const ids = f.collections.map((c) => findId(o.collections, c)).filter((id) => id != null);
    if (!ids.length) return null;
    q.collectionIds = ids.map(Number);
  }
  // «Все товары» — параметр не шлём: is_in_stock=0 значило бы «только отсутствующие».
  if (f.inStockOnly) q.isInStock = true;
  if (f.selection === 'new') q.isNew = true;
  if (f.selection === 'bestseller') q.isBestseller = true;
  if (f.selection === 'sale') q.isOnSale = true;
  if (f.category !== 'all') q.category = f.category;
  if (f.subframe !== 'all') q.frameTypes = [f.subframe === 'На подрамнике' ? 'framed' : 'unframed'];
  // Значения не из справочника colors_counts отбрасываем; если не осталось ни одного — выдача пустая.
  if (f.colors.length) {
    const counts = f.colors.filter((c) => o.colors_counts.includes(c));
    if (!counts.length) return null;
    q.colorsCounts = counts;
  }
  return q;
}

/** Выдача каталога по фильтрам и поиску — фильтрует бэкенд. `enabled: false` — запросов нет. */
export function useCatalogSearch(filters: CatalogFilters, enabled: boolean) {
  const search = useDebouncedValue(filters.search, SEARCH_DEBOUNCE_MS);
  const [options, setOptions] = useState<CatalogFilterOptions | null>(null);
  const [items, setItems] = useState<Product[]>([]);
  const [status, setStatus] = useState<SearchStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const requestId = useRef(0);

  const { size, subframe, brand, collections, colors, inStockOnly, selection, category } = filters;
  // Массивы в зависимостях эффекта сравнивались бы по ссылке — сравниваем по содержимому.
  const collectionsKey = JSON.stringify(collections);
  const colorsKey = colors.join(',');
  useEffect(() => {
    if (!enabled) return;
    const id = ++requestId.current;
    const isStale = () => id !== requestId.current;
    setStatus('loading');
    setError(null);
    loadFilterOptions()
      .then((o) => {
        if (isStale()) return;
        setOptions(o);
        const q = toQuery({ search, size, subframe, brand, collections, colors, inStockOnly, selection, category }, o);
        return q ? getAllProducts(q) : [];
      })
      .then((res) => {
        if (isStale() || !res) return;
        setItems(res);
        setStatus('ready');
      })
      .catch((e) => {
        if (isStale()) return;
        setError(e?.message ?? 'Не удалось выполнить поиск.');
        setStatus('error');
      });
  }, [enabled, search, size, subframe, brand, collectionsKey, colorsKey, inStockOnly, selection, category, retryKey]);

  return {
    items,
    options,
    status,
    error,
    /** Ввод ещё не дошёл до запроса — показываем загрузку, а не устаревшую выдачу. */
    isPending: enabled && (status === 'loading' || search !== filters.search),
    retry: () => setRetryKey((k) => k + 1),
  };
}

/** Подсказки в шапке: первые совпадения по строке поиска. */
export function useSearchSuggestions(query: string, limit = 6) {
  const search = useDebouncedValue(query.trim(), SEARCH_DEBOUNCE_MS);
  const [items, setItems] = useState<Product[]>([]);
  const [status, setStatus] = useState<SearchStatus>('idle');
  const requestId = useRef(0);

  useEffect(() => {
    const id = ++requestId.current;
    if (!search) {
      setItems([]);
      setStatus('idle');
      return;
    }
    setStatus('loading');
    getProducts({ search, limit })
      .then((res) => {
        if (id !== requestId.current) return;
        setItems(res.items);
        setStatus('ready');
      })
      .catch(() => {
        if (id !== requestId.current) return;
        setStatus('error');
      });
  }, [search, limit]);

  return { items, status: search !== query.trim() && query.trim() ? 'loading' : status };
}
