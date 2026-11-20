// Оформление заказа и оплата.
// POST /v1/users/me/checkout/preview — расчёт (скидки, алмазики, подарочная карта, доставка, итог);
// POST /v1/users/me/checkout — создание заказа и первого платежа;
// POST /v1/users/me/orders/{id}/payments — повторная оплата того же заказа;
// GET  /v1/users/me/payments/{id} — статус платежа (меняется вебхуком провайдера на бэкенде).
//
// Суммы: бэкенд считает в своих единицах (в каталоге — копейки). Сырые числа только пересылаем обратно
// (selling_price, delivery_price), для показа берём formatted_*.
import type { CartItem } from '../types';
import { num } from '../lib/apiValues';
import { request } from './http';

/** Оплата на вебе — только картой: переход на форму провайдера по confirmation_url. */
export const PAYMENT_METHOD = 'card';

export type PaymentStatus = 'pending' | 'succeeded' | 'canceled' | 'refunded';

export interface CheckoutOptions {
  deliveryPointId: number | null;
  useDiamonds: boolean;
  useGiftCard: boolean;
}

interface CheckoutItemRequest {
  product_id: number;
  quantity: number;
  selling_price: number;
}

interface DeliveryQuoteResource {
  cost: number | string;
  formatted_cost: string | null;
  tariff_name: string;
  delivery_days_min: number | string | null;
  delivery_days_max: number | string | null;
}

interface CheckoutPreviewResource {
  items_count: number | string;
  items_price: number | string;
  formatted_items_price: string | null;
  /** Сумма по ценам со скидкой; items_price — по исходным */
  items_selling_price: number | string;
  discount: number | string;
  formatted_discount: string | null;
  diamonds_discount: number | string;
  formatted_diamonds_discount: string | null;
  diamonds_spent: number | string;
  max_spendable_diamonds: number | string;
  max_diamonds_discount: number | string;
  formatted_max_diamonds_discount: string | null;
  diamonds_balance: number | string;
  gift_card_balance: number | string;
  formatted_gift_card_balance: string | null;
  gift_card_discount: number | string;
  formatted_gift_card_discount: string | null;
  delivery: DeliveryQuoteResource | null;
  total_price: number | string;
  formatted_total_price: string | null;
}

export interface CheckoutDelivery {
  /** Сырое значение — уходит в checkout как delivery_price */
  cost: number;
  costLabel: string;
  tariffName: string;
  daysMin: number | null;
  daysMax: number | null;
}

export interface CheckoutPreview {
  itemsCount: number;
  itemsPrice: string;
  /** 0 — строку скидки не показываем */
  discount: number;
  discountLabel: string;
  diamondsBalance: number;
  diamondsSpent: number;
  diamondsDiscount: number;
  diamondsDiscountLabel: string;
  maxSpendableDiamonds: number;
  maxDiamondsDiscountLabel: string;
  giftCardBalance: number;
  giftCardBalanceLabel: string;
  giftCardDiscount: number;
  giftCardDiscountLabel: string;
  delivery: CheckoutDelivery | null;
  totalPrice: string;
}

export interface Payment {
  id: string;
  orderId: string;
  status: PaymentStatus | string;
  amount: string;
  /** Сумма к оплате деньгами; 0 — всё покрыто алмазиками/подарочной картой */
  amountValue: number;
  /** Форма оплаты провайдера; пустая — оплачивать нечего (всё покрыто алмазиками/картой) */
  confirmationUrl: string;
}

export interface PaymentResource {
  id: string | number;
  order_id: string | number;
  status: string;
  amount: string;
  formatted_amount: string;
  confirmation_url: string | null;
}

const rub = (raw: unknown) =>
  `${(num(raw) / 100).toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₽`;

// formatted_* бэкенд отдаёт без валюты («3 727,00») — дописываем ₽, если его нет.
const money = (formatted: string | null | undefined, raw: unknown) =>
  formatted ? (/[₽]|руб/i.test(formatted) ? formatted : `${formatted} ₽`) : rub(raw);

const optNum = (v: unknown) => (v == null || v === '' ? null : num(v));

/** Цена позиции в единицах бэкенда: CartItem.price — рубли, полученные из копеек делением на 100. */
const toItems = (items: CartItem[]): CheckoutItemRequest[] =>
  items.map((i) => ({
    product_id: Number(i.productId),
    quantity: i.quantity,
    selling_price: Math.round(i.price * 100),
  }));

function toPreview(r: CheckoutPreviewResource): CheckoutPreview {
  const d = r.delivery;
  return {
    itemsCount: num(r.items_count),
    itemsPrice: money(r.formatted_items_price, r.items_price),
    // Скидка на товары: discount, а если бэкенд его не заполнил — разница исходной суммы и суммы со скидкой.
    ...(num(r.discount) > 0
      ? { discount: num(r.discount), discountLabel: money(r.formatted_discount, r.discount) }
      : (() => {
          const diff = Math.max(0, num(r.items_price) - num(r.items_selling_price));
          return { discount: diff, discountLabel: rub(diff) };
        })()),
    diamondsBalance: num(r.diamonds_balance),
    diamondsSpent: num(r.diamonds_spent),
    diamondsDiscount: num(r.diamonds_discount),
    diamondsDiscountLabel: money(r.formatted_diamonds_discount, r.diamonds_discount),
    maxSpendableDiamonds: num(r.max_spendable_diamonds),
    maxDiamondsDiscountLabel: money(r.formatted_max_diamonds_discount, r.max_diamonds_discount),
    giftCardBalance: num(r.gift_card_balance),
    giftCardBalanceLabel: money(r.formatted_gift_card_balance, r.gift_card_balance),
    giftCardDiscount: num(r.gift_card_discount),
    giftCardDiscountLabel: money(r.formatted_gift_card_discount, r.gift_card_discount),
    delivery: d
      ? {
          cost: num(d.cost),
          costLabel: money(d.formatted_cost, d.cost),
          tariffName: d.tariff_name ?? '',
          daysMin: optNum(d.delivery_days_min),
          daysMax: optNum(d.delivery_days_max),
        }
      : null,
    totalPrice: money(r.formatted_total_price, r.total_price),
  };
}

export function toPayment(r: PaymentResource): Payment {
  return {
    id: String(r.id),
    orderId: String(r.order_id),
    status: r.status,
    amount: money(r.formatted_amount, r.amount),
    amountValue: num(r.amount),
    confirmationUrl: r.confirmation_url ?? '',
  };
}

export async function previewCheckout(items: CartItem[], opts: CheckoutOptions): Promise<CheckoutPreview> {
  const res = await request<CheckoutPreviewResource>('v1/users/me/checkout/preview', {
    method: 'POST',
    body: {
      source: 'cart',
      items: toItems(items),
      delivery_point_id: opts.deliveryPointId,
      use_diamonds: opts.useDiamonds,
      use_gift_card: opts.useGiftCard,
    },
  });
  return toPreview(res);
}

export interface PlaceOrderParams extends CheckoutOptions {
  /** Один ключ на попытку оформления: повтор после сбоя сети не создаст второй заказ. */
  idempotencyKey: string;
  items: CartItem[];
  deliveryPointId: number;
  deliveryPrice: number;
  recipientName: string;
  recipientPhone: string;
}

export async function placeOrder(p: PlaceOrderParams): Promise<Payment> {
  const res = await request<PaymentResource>('v1/users/me/checkout', {
    method: 'POST',
    body: {
      idempotency_key: p.idempotencyKey,
      source: 'cart',
      items: toItems(p.items),
      delivery_point_id: p.deliveryPointId,
      delivery_price: p.deliveryPrice,
      recipient_name: p.recipientName,
      recipient_phone: p.recipientPhone,
      use_diamonds: p.useDiamonds,
      use_gift_card: p.useGiftCard,
      payment_method: PAYMENT_METHOD,
    },
  });
  return toPayment(res);
}

/** Повторная оплата: новый платёж по тому же заказу, заказ не пересоздаётся. */
export async function retryPayment(orderId: string, idempotencyKey: string): Promise<Payment> {
  const res = await request<PaymentResource>(`v1/users/me/orders/${encodeURIComponent(orderId)}/payments`, {
    method: 'POST',
    body: { idempotency_key: idempotencyKey, payment_method: PAYMENT_METHOD },
  });
  return toPayment(res);
}

export async function getPayment(paymentId: string): Promise<Payment> {
  return toPayment(await request<PaymentResource>(`v1/users/me/payments/${encodeURIComponent(paymentId)}`));
}
