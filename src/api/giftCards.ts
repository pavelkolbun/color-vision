// Покупка подарочной карты. В контракте API (doc/api.json) эндпоинта пока нет —
// это мок; при появлении эндпоинта заменить тело функции на запрос.

export const GIFT_CARD_DENOMINATIONS = [1000, 2000, 3000, 5000];

/** Минимальный номинал для промо-текстов («от 1 000 ₽»), чтобы не расходиться с формой. */
export const GIFT_CARD_MIN_AMOUNT_LABEL = `${Math.min(...GIFT_CARD_DENOMINATIONS).toLocaleString('ru-RU')} ₽`;

export type GiftCardDelivery = 'phone' | 'email';

export interface GiftCardPurchase {
  amount: number;
  delivery: GiftCardDelivery;
  /** Телефон или email получателя — в зависимости от delivery. */
  recipientContact: string;
  /** Время отправки в UTC (ISO 8601); null — сразу после покупки. */
  sendAt: string | null;
  recipientName: string;
  greetingMessage: string;
  senderName: string;
}

export async function purchaseGiftCard(_order: GiftCardPurchase): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 800));
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new Error('Нет подключения к интернету. Проверьте сеть и попробуйте ещё раз.');
  }
}
