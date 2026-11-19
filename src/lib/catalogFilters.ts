// Фильтры каталога живут в query-строке /catalog: выдачей можно поделиться, она переживает перезагрузку
// и кнопку «назад». Здесь — только чистое преобразование фильтров <-> URL.
import type { MosaicSize, SubframeOption } from '../types';

/** Подборки из меню «Каталог» — флаги is_new / is_bestseller / is_on_sale в API. */
export type CatalogSelection = 'new' | 'bestseller' | 'sale';
/** Тип товара — ProductCategory в API. */
export type CatalogCategory = 'mosaic' | 'paint_by_numbers';

export const SELECTION_LABELS: Record<CatalogSelection, string> = {
  new: 'Новинки',
  bestseller: 'Бестселлеры',
  sale: 'Акции',
};
export const CATEGORY_LABELS: Record<CatalogCategory, string> = {
  mosaic: 'Алмазная мозаика',
  paint_by_numbers: 'Картины по номерам',
};

const isSelection = (v: string | null): v is CatalogSelection => !!v && v in SELECTION_LABELS;
const isCategory = (v: string | null): v is CatalogCategory => !!v && v in CATEGORY_LABELS;

export interface CatalogUrlFilters {
  q: string;
  size: MosaicSize | 'all';
  subframe: SubframeOption | 'all';
  brand: string;
  collection: string;
  minColors: number;
  /** true — только товары в наличии; false — все товары */
  inStockOnly: boolean;
  selection: CatalogSelection | 'all';
  category: CatalogCategory | 'all';
}

export const DEFAULT_CATALOG_FILTERS: CatalogUrlFilters = {
  q: '',
  size: 'all',
  subframe: 'all',
  brand: 'all',
  collection: 'all',
  minColors: 0,
  inStockOnly: false,
  selection: 'all',
  category: 'all',
};

export const CATALOG_PATH = '/catalog';

// Подрамник в URL — значениями API, а не русскими подписями.
const FRAME_TO_URL: Record<SubframeOption, string> = { 'На подрамнике': 'framed', 'Без подрамника': 'unframed' };

interface ReadableParams {
  get(name: string): string | null;
}

export function parseCatalogFilters(params: ReadableParams | null): CatalogUrlFilters {
  if (!params) return DEFAULT_CATALOG_FILTERS;
  const frame = params.get('frame');
  const colors = Number(params.get('colors'));
  const selection = params.get('select');
  const category = params.get('category');
  return {
    q: params.get('q')?.trim() ?? '',
    // Справочник размеров на бэкенде открытый — значение не сверяем, неизвестное даст пустую выдачу.
    size: (params.get('size')?.trim() || 'all') as MosaicSize | 'all',
    subframe: frame === 'framed' ? 'На подрамнике' : frame === 'unframed' ? 'Без подрамника' : 'all',
    brand: params.get('brand')?.trim() || 'all',
    collection: params.get('collection')?.trim() || 'all',
    minColors: Number.isFinite(colors) && colors > 0 ? Math.floor(colors) : 0,
    inStockOnly: params.get('in_stock') === '1',
    selection: isSelection(selection) ? selection : 'all',
    category: isCategory(category) ? category : 'all',
  };
}

/** Query-строка без значений по умолчанию, чтобы URL оставался коротким. */
export function catalogSearch(f: Partial<CatalogUrlFilters>): string {
  const p = new URLSearchParams();
  if (f.q?.trim()) p.set('q', f.q.trim());
  if (f.size && f.size !== 'all') p.set('size', f.size);
  if (f.subframe && f.subframe !== 'all') p.set('frame', FRAME_TO_URL[f.subframe]);
  if (f.brand && f.brand !== 'all') p.set('brand', f.brand);
  if (f.collection && f.collection !== 'all') p.set('collection', f.collection);
  if (f.minColors && f.minColors > 0) p.set('colors', String(f.minColors));
  if (f.inStockOnly) p.set('in_stock', '1');
  if (f.selection && f.selection !== 'all') p.set('select', f.selection);
  if (f.category && f.category !== 'all') p.set('category', f.category);
  const s = p.toString();
  return s ? `?${s}` : '';
}

export const catalogPath = (f: Partial<CatalogUrlFilters> = {}) => CATALOG_PATH + catalogSearch(f);
