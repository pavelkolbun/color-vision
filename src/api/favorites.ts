// Избранное текущего пользователя: /v1/users/me/favorites.
import type { Product } from '../types';
import { request } from './http';
import { toProduct, type ProductPreviewResource } from './catalog';

/** Избранные товары. Ответ — массив ProductPreviewResource; limit по контракту ≤ 100. */
export async function getFavorites(): Promise<Product[]> {
  const res = await request<ProductPreviewResource[] | { data: ProductPreviewResource[] }>(
    'v1/users/me/favorites?limit=100',
  );
  return (Array.isArray(res) ? res : (res?.data ?? [])).map(toProduct);
}

/** Идемпотентно (PUT). */
export async function addFavorite(productId: string): Promise<void> {
  await request(`v1/users/me/favorites/${productId}`, { method: 'PUT' });
}

export async function removeFavorite(productId: string): Promise<void> {
  await request(`v1/users/me/favorites/${productId}`, { method: 'DELETE' });
}
