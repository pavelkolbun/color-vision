// Вишлист текущего пользователя: /v1/users/me/wishlist/products.
// Шеринг, фон и отметка «выполнено» (is_completed) — отдельные эндпоинты, в UI пока не используются.
import type { Product } from '../types';
import { num } from '../lib/apiValues';
import { request } from './http';
import { toProduct, type ProductPreviewResource } from './catalog';

/**
 * WishlistProductResource — урезанное превью: без цены, бренда и флагов акций.
 * toProduct заполнит недостающее нулями/пустыми значениями; цена 0 значит «неизвестна».
 */
type WishlistProductResource = Pick<
  ProductPreviewResource,
  'id' | 'title' | 'picture_size' | 'layout_size' | 'colors_count' | 'is_in_stock' | 'image_url' | 'sku'
> & { is_completed: boolean | string };

interface WishlistPage {
  data: WishlistProductResource[];
  meta?: { current_page: number | string; last_page: number | string };
}

/** Товары вишлиста. Ответ пагинирован (limit ≤ 100) — собираем все страницы. */
export async function getWishlist(): Promise<Product[]> {
  const items: Product[] = [];
  for (let page = 1; ; page++) {
    const res = await request<WishlistPage>(`v1/users/me/wishlist/products?limit=100&page=${page}`);
    items.push(...(res?.data ?? []).map((r) => toProduct(r as unknown as ProductPreviewResource)));
    if (!res?.meta || page >= num(res.meta.last_page)) return items;
  }
}

/** Идемпотентно (PUT). */
export async function addToWishlist(productId: string): Promise<void> {
  await request(`v1/users/me/wishlist/products/${productId}`, { method: 'PUT' });
}

export async function removeFromWishlist(productId: string): Promise<void> {
  await request(`v1/users/me/wishlist/products/${productId}`, { method: 'DELETE' });
}
