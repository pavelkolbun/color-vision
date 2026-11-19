// Бренды: GET /v1/brands — публичный эндпоинт, пагинированный.
import { request } from './http';

export interface Brand {
  id: string;
  name: string;
  imageUrl: string | null;
}

interface BrandResource {
  id: number | string;
  name: string;
  image_url: string | null;
}

interface Paginated<T> {
  data: T[];
  meta: { current_page: number; last_page: number };
}

/** Все бренды (до maxPages × 100) в порядке бэкенда. Брендов немного — постраничная подгрузка не нужна. */
export async function getBrands(maxPages = 5): Promise<Brand[]> {
  const items: Brand[] = [];
  for (let page = 1; page <= maxPages; page++) {
    const res = await request<Paginated<BrandResource>>(`v1/brands?page=${page}&limit=100`);
    for (const b of res.data) {
      const name = b.name?.trim();
      if (name) items.push({ id: String(b.id), name, imageUrl: b.image_url || null });
    }
    if (page >= res.meta.last_page) break;
  }
  return items;
}
