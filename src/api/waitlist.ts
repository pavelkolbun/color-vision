// Лист ожидания текущего пользователя: /v1/users/me/waitlist/products.
// Подписка на поступление отсутствующего товара; уведомление присылает сервер.
import type { Product } from '../types';
import { request } from './http';
import { toProduct, type ProductPreviewResource } from './catalog';

/** Товары в листе ожидания. Ответ — массив ProductPreviewResource; limit по контракту ≤ 100. */
export async function getWaitlist(): Promise<Product[]> {
  // В doc/api.json — голый массив; на случай Laravel-пагинации принимаем и { data }, как в корзине.
  const res = await request<ProductPreviewResource[] | { data: ProductPreviewResource[] }>(
    'v1/users/me/waitlist/products?limit=100',
  );
  return (Array.isArray(res) ? res : (res?.data ?? [])).map(toProduct);
}

/** Идемпотентно (PUT). 422 — товар уже в наличии или не найден. */
export async function addToWaitlist(productId: string): Promise<void> {
  await request(`v1/users/me/waitlist/products/${productId}`, { method: 'PUT' });
}

export async function removeFromWaitlist(productId: string): Promise<void> {
  await request(`v1/users/me/waitlist/products/${productId}`, { method: 'DELETE' });
}
