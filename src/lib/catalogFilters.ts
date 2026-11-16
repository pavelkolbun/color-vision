// Фильтры каталога живут в query-строке /catalog: выдачей можно поделиться, она переживает перезагрузку
// и кнопку «назад». Здесь — только чистое преобразование фильтров <-> URL.
import type { MosaicSize, SubframeOption } from '../types';

export interface CatalogUrlFilters {
  q: string;
  size: MosaicSize | 'all';
  subframe: SubframeOption | 'all';
  brand: string;
  collection: string;
  minColors: number;
  /** true — только товары в наличии; false — все товары */
  inStockOnly: boolean;
}

export const DEFAULT_CATALOG_FILTERS: CatalogUrlFilters = {
  q: '',
  size: 'all',
  subframe: 'all',
  brand: 'all',
  collection: 'all',
  minColors: 0,
  inStockOnly: false,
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
  return {
    q: params.get('q')?.trim() ?? '',
    // Справочник размеров на бэкенде открытый — значение не сверяем, неизвестное даст пустую выдачу.
    size: (params.get('size')?.trim() || 'all') as MosaicSize | 'all',
    subframe: frame === 'framed' ? 'На подрамнике' : frame === 'unframed' ? 'Без подрамника' : 'all',
    brand: params.get('brand')?.trim() || 'all',
    collection: params.get('collection')?.trim() || 'all',
    minColors: Number.isFinite(colors) && colors > 0 ? Math.floor(colors) : 0,
    inStockOnly: params.get('in_stock') === '1',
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
  const s = p.toString();
  return s ? `?${s}` : '';
}

export const catalogPath = (f: Partial<CatalogUrlFilters> = {}) => CATALOG_PATH + catalogSearch(f);
