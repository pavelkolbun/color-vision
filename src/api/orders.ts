// Заказы текущего пользователя: GET /v1/users/me/orders.
// В doc/api.json ответ описан голым массивом, фактически — Laravel-пагинация { data, links, meta }.
import { flag, num } from '../lib/apiValues';
import { request } from './http';

interface OrderItemResource {
  item_type: string;
  item_id: number | string;
  title: string;
  description: string | null;
  image_url: string | null;
  sku: string | null;
  price: number | string;
  formatted_price: string | null;
  selling_price: number | string;
  formatted_selling_price: string | null;
  quantity: number | string;
  total_price: number | string;
  formatted_total_price: string | null;
  currency: string;
}

interface DeliveryResource {
  status: string;
  type: string;
  city: string;
  address: string;
  recipient_name: string;
  tracking_number: string | null;
  tracking_url: string | null;
  carrier_status: string | null;
  timetable?: string | null;
  delivery_days_min?: number | null;
  delivery_days_max?: number | null;
  // В контракте пока нет — ждём от бэкенда: срок хранения в пункте выдачи и код получения.
  storage_until?: string | null;
  pickup_code?: string | null;
}

interface PaymentResource {
  payment_method: string;
  status: string;
}

interface OrderPreviewResource {
  id: number | string;
  created_at: string | null;
  total_price: number | string;
  formatted_total_price: string;
  currency: string;
  status: string;
  display_status: string;
  can_be_paid: boolean | string;
  payment: PaymentResource | null;
  delivery: DeliveryResource | null;
  items: OrderItemResource[];
}

export interface OrderPreviewItem {
  /** id товара каталога, если позиция — товар */
  productId: string | null;
  title: string;
  imageUrl: string | null;
  quantity: number;
  totalPrice: string;
  /** Цена за единицу */
  price: string;
  description: string | null;
}

export interface OrderDelivery {
  /** Код статуса доставки (перечня в контракте нет) */
  status: string;
  city: string;
  address: string;
  timetable: string | null;
  daysMin: number | null;
  daysMax: number | null;
  /** ISO-дата, до которой заказ хранится в пункте выдачи (поле ожидается от бэкенда) */
  storageUntil: string | null;
  /** Код получения для QR (поле ожидается от бэкенда) */
  pickupCode: string | null;
}

export interface OrderPreview {
  id: string;
  /** ISO 8601 (UTC); форматировать на клиенте */
  createdAt: string | null;
  totalPrice: string;
  status: string;
  statusTone: OrderStatusTone;
  canBePaid: boolean;
  paymentMethod: string | null;
  deliveryAddress: string | null;
  trackingNumber: string | null;
  trackingUrl: string | null;
  delivery: OrderDelivery | null;
  items: OrderPreviewItem[];
}

// Статусы заказа по ТЗ (4.2–4.3): «Ожидает оплаты», оплачен, в доставке, выполнен, отменён, «Требует проверки».
// В контракте перечня кодов нет, а display_status бэкенд сейчас отдаёт кодом (awaiting_payment) —
// переводим сами. Коды, кроме awaiting_payment, — предположение, с синонимами на случай другого написания.
const ORDER_STATUSES: Record<string, string> = {
  awaiting_payment: 'Ожидает оплаты',
  pending: 'Ожидает оплаты',
  paid: 'Оплачен',
  processing: 'Оплачен',
  in_delivery: 'В доставке',
  shipped: 'В доставке',
  delivering: 'В доставке',
  completed: 'Выполнен',
  delivered: 'Выполнен',
  canceled: 'Отменён',
  cancelled: 'Отменён',
  needs_review: 'Требует проверки',
  requires_review: 'Требует проверки',
};

/** Готовый текст от бэкенда оставляем; код — переводим, неизвестный код — «В обработке», а не сырой snake_case. */
function orderStatusLabel(displayStatus: string | null, status: string | null): string {
  for (const v of [displayStatus, status]) {
    if (!v) continue;
    const label = ORDER_STATUSES[v.toLowerCase()];
    if (label) return label;
    if (!/^[a-z0-9_]+$/i.test(v)) return v;
  }
  return 'В обработке';
}

export type OrderStatusTone = 'pending' | 'success' | 'progress' | 'canceled' | 'attention' | 'neutral';

// Тон — по итоговой подписи: так он работает и для кодов, и для готового текста от бэкенда.
const STATUS_TONES: Record<string, OrderStatusTone> = {
  'ожидает оплаты': 'pending',
  оплачен: 'success',
  'в доставке': 'progress',
  выполнен: 'success',
  отменён: 'canceled',
  отменен: 'canceled',
  'требует проверки': 'attention',
};

const PAYMENT_METHODS: Record<string, string> = { card: 'Банковская карта', sbp: 'СБП' };

// Бэкенд отдаёт готовые formatted_* — берём их, чтобы не гадать с единицами (в каталоге цены
// фактически в копейках, вопреки контракту). Фолбэк — так же, как в каталоге: копейки → рубли.
const money = (formatted: string | null, raw: number | string) =>
  formatted || `${Math.round(num(raw) / 100).toLocaleString('ru-RU')} ₽`;

function toOrder(r: OrderPreviewResource): OrderPreview {
  const d = r.delivery;
  const status = orderStatusLabel(r.display_status, r.status);
  return {
    id: String(r.id),
    createdAt: r.created_at,
    totalPrice: money(r.formatted_total_price, r.total_price),
    status,
    statusTone: STATUS_TONES[status.toLowerCase()] ?? 'neutral',
    canBePaid: flag(r.can_be_paid),
    paymentMethod: r.payment ? (PAYMENT_METHODS[r.payment.payment_method] ?? r.payment.payment_method) : null,
    deliveryAddress: d ? [d.city, d.address].filter(Boolean).join(', ') || null : null,
    trackingNumber: d?.tracking_number ?? null,
    trackingUrl: d?.tracking_url ?? null,
    delivery: d
      ? {
          status: d.status ?? '',
          city: d.city ?? '',
          address: d.address ?? '',
          timetable: d.timetable ?? null,
          daysMin: d.delivery_days_min ?? null,
          daysMax: d.delivery_days_max ?? null,
          storageUntil: d.storage_until ?? null,
          pickupCode: d.pickup_code ?? null,
        }
      : null,
    items: (r.items ?? []).map((i) => ({
      productId: i.item_type === 'product' ? String(i.item_id) : null,
      title: i.title,
      imageUrl: i.image_url,
      quantity: num(i.quantity),
      totalPrice: money(i.formatted_total_price, i.total_price),
      price: money(i.formatted_selling_price ?? i.formatted_price, i.selling_price ?? i.price),
      description: i.description,
    })),
  };
}

export interface OrdersPage {
  orders: OrderPreview[];
  hasMore: boolean;
  total: number;
}

interface OrdersResponse {
  data: OrderPreviewResource[];
  meta: { current_page: number; last_page: number; total: number };
}

export async function getMyOrders(page: number, limit: number): Promise<OrdersPage> {
  const res = await request<OrdersResponse>(`v1/users/me/orders?page=${page}&limit=${limit}`);
  return {
    orders: (res.data ?? []).map(toOrder),
    hasMore: res.meta.current_page < res.meta.last_page,
    total: num(res.meta.total),
  };
}
