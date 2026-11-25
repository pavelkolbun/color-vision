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

/** Длина кода карты по контракту (ActivateGiftCardRequest.code: minLength = maxLength = 7). */
export const GIFT_CARD_CODE_LENGTH = 7;
export const GIFT_CARD_CVC_LENGTH = 3;

export interface IssuedGiftCard {
  id: number;
  code: string;
  /** Номинал и остаток — в рублях */
  amount: number;
  balance: number;
  imageUrl: string | null;
  senderName: string | null;
  recipientName: string | null;
  message: string | null;
}

interface IssuedGiftCardResource {
  id: number;
  code: string;
  amount: number | string;
  balance: number | string;
  image_url: string | null;
  has_congratulation: boolean;
  sender_name: string | null;
  recipient_name: string | null;
  message: string | null;
}

function toIssuedGiftCard(r: IssuedGiftCardResource): IssuedGiftCard {
  return {
    id: r.id,
    code: r.code,
    amount: num(r.amount) / 100,
    balance: num(r.balance) / 100,
    imageUrl: r.image_url || null,
    ...(r.has_congratulation
      ? { senderName: r.sender_name, recipientName: r.recipient_name, message: r.message }
      : { senderName: null, recipientName: null, message: null }),
  };
}

/** Активировать карту по коду и CVC (POST /v1/users/me/gift-cards/activate). Баланс уходит на счёт пользователя. */
export async function activateGiftCard(code: string, cvv: string): Promise<IssuedGiftCard> {
  const r = await request<IssuedGiftCardResource>('v1/users/me/gift-cards/activate', {
    method: 'POST',
    body: { code, cvv },
  });
  return toIssuedGiftCard(r);
}

/** Активированные карты текущего пользователя (GET /v1/users/me/gift-cards). */
export async function getMyGiftCards(): Promise<IssuedGiftCard[]> {
  const res = await request<IssuedGiftCardResource[]>('v1/users/me/gift-cards');
  return res.map(toIssuedGiftCard);
}
