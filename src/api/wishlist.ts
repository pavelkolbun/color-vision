// Вишлист текущего пользователя: /v1/users/me/wishlist/products.
// Шеринг — токен владельца (/v1/users/me/wishlist/share) и чтение по токену (/v1/wishlists/shared/{token}).
// Фон, бронирование и отметка «выполнено» (is_completed) — отдельные эндпоинты, в UI пока не используются.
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

interface WishlistShareResource {
  token: string;
  url: string;
  shared_at: string | null;
}

/** Создаёт или возвращает действующий токен общего доступа. */
export async function shareWishlist(): Promise<string> {
  const res = await request<WishlistShareResource>('v1/users/me/wishlist/share', { method: 'POST' });
  return res.token;
}

export interface SharedWishlist {
  name: string;
  description: string;
}

/** Шапка чужого вишлиста. Требует авторизации получателя. */
export async function getSharedWishlist(token: string): Promise<SharedWishlist> {
  const res = await request<SharedWishlist>(`v1/wishlists/shared/${encodeURIComponent(token)}`);
  return { name: res?.name ?? '', description: res?.description ?? '' };
}

/** Товары чужого вишлиста — все страницы. */
export async function getSharedWishlistProducts(token: string): Promise<Product[]> {
  const items: Product[] = [];
  for (let page = 1; ; page++) {
    const res = await request<WishlistPage>(
      `v1/wishlists/shared/${encodeURIComponent(token)}/products?limit=100&page=${page}`,
    );
    items.push(...(res?.data ?? []).map((r) => toProduct(r as unknown as ProductPreviewResource)));
    if (!res?.meta || page >= num(res.meta.last_page)) return items;
  }
}
