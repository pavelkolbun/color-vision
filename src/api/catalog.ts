// Каталог. Эндпоинты /v1/products, /v1/products/{id}, /v1/products/filters доступны гостю.
// Типы описаны по фактическому ответу бэкенда: он расходится с doc/api.json (цены в копейках,
// selling_price вместо discounted_price/original_price, флаги и числа не строками, нет frame_type/collection).
import type { MosaicSize, Product } from '../types';
import { flag, num } from '../lib/apiValues';
import { request } from './http';

interface Ref {
  id: number | string;
  name: string;
}

export interface ProductPreviewResource {
  id: number | string;
  title: string;
  description: string | null;
  /** Цена до скидки, в копейках */
  price: number | string;
  /** Цена продажи с учётом скидки, в копейках */
  selling_price?: number | string | null;
  category: string;
  is_new: boolean | string;
  is_bestseller: boolean | string;
  is_on_sale: boolean | string;
  promotion_type: string | null;
  discount_percent: number | null;
  currency: string;
  picture_size: Ref | null;
  layout_size: string | null;
  colors_count: number | string | null;
  is_in_stock: boolean | string;
  is_favorite: boolean | string;
  is_in_cart: boolean | string;
  cart_quantity: number | string;
  is_waitlisted: boolean | string;
  is_wishlisted: boolean | string;
  image_url: string;
  sku: string | null;
  brand: Ref | null;
  frame_type?: string | null;
  collection?: Ref | null;
}

export interface ProductResource extends ProductPreviewResource {
  images: { url: string; is_primary: boolean }[];
  reviews_count: number | string;
  rating_average: number | null;
  kit_contents: unknown[];
  package: { length_cm: number; width_cm: number; height_cm: number; weight_g: number | string } | null;
  country: string | null;
}

interface Paginated<T> {
  data: T[];
  meta: { current_page: number; last_page: number; total: number };
}

export interface CatalogQuery {
  page?: number;
  limit?: number;
  search?: string;
  category?: 'mosaic' | 'paint_by_numbers';
  pictureSizeIds?: number[];
  brandIds?: number[];
  frameTypes?: ('framed' | 'unframed')[];
  collectionIds?: number[];
  colorsCounts?: number[];
  isNew?: boolean;
  isBestseller?: boolean;
  isOnSale?: boolean;
  isInStock?: boolean;
}

function toQueryString(q: CatalogQuery): string {
  const p = new URLSearchParams();
  const set = (k: string, v: unknown) => v !== undefined && v !== '' && p.append(k, String(v));
  const many = (k: string, v?: unknown[]) => v?.forEach((x) => p.append(`${k}[]`, String(x)));
  set('page', q.page);
  set('limit', q.limit);
  // Контракт ограничивает search 255 символами.
  set('search', q.search?.trim().slice(0, 255));
  set('category', q.category);
  many('picture_size_ids', q.pictureSizeIds);
  many('brand_ids', q.brandIds);
  many('frame_types', q.frameTypes);
  many('collection_ids', q.collectionIds);
  many('colors_counts', q.colorsCounts);
  // Laravel boolean-валидация принимает 1/0, а не 'true'/'false'.
  if (q.isNew !== undefined) set('is_new', q.isNew ? 1 : 0);
  if (q.isBestseller !== undefined) set('is_bestseller', q.isBestseller ? 1 : 0);
  if (q.isOnSale !== undefined) set('is_on_sale', q.isOnSale ? 1 : 0);
  if (q.isInStock !== undefined) set('is_in_stock', q.isInStock ? 1 : 0);
  const s = p.toString();
  return s ? `?${s}` : '';
}

const kopecksToRub = (v: unknown) => Math.round(num(v)) / 100;

// Тип акции бэкенда → подпись бэйджа, как в мобильном приложении.
const PROMOTION_LABELS: Record<string, string> = { sale: 'Распродажа', good_price: 'Хорошая цена' };

// Адаптер к доменной модели Product, на которой построен UI.
export function toProduct(r: ProductPreviewResource | ProductResource): Product {
  const full = 'images' in r ? r : null;
  const original = kopecksToRub(r.price);
  const price = r.selling_price != null ? kopecksToRub(r.selling_price) : original;
  const badges = [
    flag(r.is_on_sale) && num(r.discount_percent) > 0 && `-${Math.round(num(r.discount_percent))}%`,
    flag(r.is_on_sale) && (PROMOTION_LABELS[r.promotion_type ?? ''] ?? (num(r.discount_percent) > 0 ? null : 'Скидка')),
  ].filter(Boolean) as string[];
  const images = full?.images?.length
    ? [...full.images].sort((a, b) => Number(b.is_primary) - Number(a.is_primary)).map((i) => i.url)
    : [r.image_url].filter(Boolean);

  return {
    id: String(r.id),
    name: r.title,
    article: r.sku ?? '',
    // Справочник размеров на бэкенде открытый; MosaicSize в UI пока — два значения из ТЗ.
    size: (r.picture_size?.name?.trim() ?? '') as MosaicSize,
    canvasSize: r.layout_size ?? '',
    brand: r.brand?.name?.trim() ?? '',
    // frame_type в ответе пока нет; без него подрамник не показываем вовсе.
    subframe: r.frame_type === 'framed' ? 'На подрамнике' : r.frame_type === 'unframed' ? 'Без подрамника' : undefined,
    collection: r.collection?.name?.trim() ?? '',
    colorCount: num(r.colors_count),
    description: r.description ?? '',
    images,
    // Каталог отдаёт только опубликованные товары.
    status: 'Опубликован',
    inStock: flag(r.is_in_stock),
    price,
    oldPrice: original > price ? original : undefined,
    // discount_percent бэкенда приоритетнее; без него считаем по ценам (бывают скидки не в процентах).
    discountPercent:
      original > price
        ? num(r.discount_percent) > 0
          ? Math.round(num(r.discount_percent))
          : Math.round((1 - price / original) * 100) || undefined
        : undefined,
    packageContents: (full?.kit_contents ?? [])
      .map((k) =>
        typeof k === 'string' ? k : ((k as { name?: string })?.name ?? (k as { title?: string })?.title ?? ''),
      )
      .map((k) => String(k).trim())
      .filter(Boolean),
    packageDimensions: {
      length: full?.package?.length_cm ?? 0,
      width: full?.package?.width_cm ?? 0,
      height: full?.package?.height_cm ?? 0,
      // Бэкенд отдаёт граммы, UI и моки — килограммы.
      weight: num(full?.package?.weight_g) / 1000,
    },
    country: full?.country?.trim() ?? '',
    rating: full?.rating_average ?? 0,
    reviewsCount: num(full?.reviews_count),
    badges,
  };
}

export async function getProducts(query: CatalogQuery = {}) {
  const res = await request<Paginated<ProductPreviewResource>>(`v1/products${toQueryString(query)}`);
  return {
    items: res.data.map(toProduct),
    page: res.meta.current_page,
    lastPage: res.meta.last_page,
    total: res.meta.total,
  };
}

/**
 * Все страницы выдачи по запросу (до maxPages × 100) в порядке бэкенда.
 * TODO: перейти на постраничную подгрузку — целиком выдача больше не нужна (клиентской сортировки нет).
 */
export async function getAllProducts(query: Omit<CatalogQuery, 'page' | 'limit'> = {}, maxPages = 10) {
  const items: Product[] = [];
  for (let page = 1; page <= maxPages; page++) {
    const res = await getProducts({ ...query, page, limit: 100 });
    items.push(...res.items);
    if (page >= res.lastPage) break;
  }
  return items;
}

export const getProduct = async (id: string) => toProduct(await request<ProductResource>(`v1/products/${id}`));

// Справочники фильтров приходят с label, а не name, как в Ref у товара.
interface FilterRef {
  id: number | string;
  label: string;
}

export interface CatalogFilterOptions {
  picture_sizes: FilterRef[];
  brands: FilterRef[];
  frame_types: { value: 'framed' | 'unframed'; label: string }[];
  collections: FilterRef[];
  colors_counts: number[];
}

export const getCatalogFilters = () => request<CatalogFilterOptions>('v1/products/filters');
