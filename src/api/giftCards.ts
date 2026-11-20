// Подарочные карты: GET /v1/gift-cards — номиналы (публичный);
// POST /v1/users/me/gift-cards/purchase — покупка, ответ — платёж (как у checkout), дальше форма провайдера.
// Суммы в API — в копейках.
import { num } from '../lib/apiValues';
import { formatPrice } from '../lib/format';
import { request } from './http';
import { PAYMENT_METHOD, toPayment, type Payment, type PaymentResource } from './checkout';

/** Минимальный номинал для промо-текстов («от 1 000 ₽»). Статичный: промо рендерятся без запроса к API. */
export const GIFT_CARD_MIN_AMOUNT_LABEL = formatPrice(1000);

export type GiftCardDelivery = 'phone' | 'email';

export interface GiftCardNominal {
  id: number;
  /** Номинал в рублях */
  amount: number;
  imageUrl: string | null;
}

interface GiftCardResource {
  id: number;
  amount: number | string;
  formatted_amount: string | null;
  currency: string;
  image_url: string | null;
}

export async function getGiftCardNominals(): Promise<GiftCardNominal[]> {
  const res = await request<GiftCardResource[]>('v1/gift-cards');
  return res
    .map((r) => ({ id: r.id, amount: num(r.amount) / 100, imageUrl: r.image_url || null }))
    .sort((a, b) => a.amount - b.amount);
}

export interface GiftCardPurchase {
  idempotencyKey: string;
  giftCardId: number;
  delivery: GiftCardDelivery;
  /** Телефон (+79991234567) или email получателя — в зависимости от delivery. */
  recipientContact: string;
  /** Время отправки в UTC (ISO 8601); null — сразу после оплаты. */
  sendAt: string | null;
  recipientName: string;
  greetingMessage: string;
  senderName: string;
}

const orNull = (s: string) => s.trim() || null;

export async function purchaseGiftCard(p: GiftCardPurchase): Promise<Payment> {
  const res = await request<PaymentResource>('v1/users/me/gift-cards/purchase', {
    method: 'POST',
    body: {
      idempotency_key: p.idempotencyKey,
      gift_card_id: p.giftCardId,
      payment_method: PAYMENT_METHOD,
      delivery_channel: p.delivery === 'phone' ? 'sms' : 'email',
      recipient_phone: p.delivery === 'phone' ? p.recipientContact : null,
      recipient_email: p.delivery === 'email' ? p.recipientContact.trim() : null,
      deliver_at: p.sendAt,
      sender_name: orNull(p.senderName),
      recipient_name: orNull(p.recipientName),
      message: orNull(p.greetingMessage),
    },
  });
  return toPayment(res);
}
