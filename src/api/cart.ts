// Серверная корзина текущего пользователя: /v1/users/me/cart/items.
// Позиция — конкретный товар (productId); размер и подрамник — характеристики товара, не выбор покупателя.
import type { CartItem } from '../types';
import { flag, num } from '../lib/apiValues';
import { request } from './http';

/** Лимит количества одной позиции (UpdateCartItemRequest: 1..10). */
export const CART_MAX_QUANTITY = 10;

interface CartItemResource {
  id: number | string;
  product: {
    id: number | string;
    title: string | null;
    /** в копейках, как в каталоге */
    price: number | string | null;
    selling_price: number | string | null;
    is_in_stock: boolean | string;
    image_url: string | null;
  };
  quantity: number | string;
}

const kopecksToRub = (v: unknown) => Math.round(num(v)) / 100;

function toCartItem(r: CartItemResource): CartItem {
  const p = r.product;
  return {
    productId: String(p.id),
    name: p.title ?? '',
    image: p.image_url ?? '',
    price: kopecksToRub(p.selling_price ?? p.price),
    inStock: flag(p.is_in_stock),
    quantity: num(r.quantity),
  };
}

export async function getCartItems(): Promise<CartItem[]> {
  // В doc/api.json — голый массив; на случай Laravel-пагинации (как у заказов) принимаем и { data }.
  const res = await request<CartItemResource[] | { data: CartItemResource[] }>('v1/users/me/cart/items?limit=100');
  const list = Array.isArray(res) ? res : (res?.data ?? []);
  return list.map(toCartItem);
}

/**
 * Задаёт количество позиций (upsert). Не переданные позиции не трогает; quantity: 0 удаляет,
 * но для явного удаления — removeCartItem. Ответ — сводка корзины (CartResource), нам не нужна.
 */
export async function setCartQuantities(items: { productId: string; quantity: number }[]): Promise<void> {
  await request('v1/users/me/cart/items', {
    method: 'PATCH',
    body: { items: items.map((i) => ({ product_id: Number(i.productId), quantity: i.quantity })) },
  });
}

export async function removeCartItem(productId: string): Promise<void> {
  await request(`v1/users/me/cart/items/${productId}`, { method: 'DELETE' });
}
