// Покупка подарочной карты. В контракте API (doc/api.json) эндпоинта пока нет —
// это мок; при появлении эндпоинта заменить тело функции на запрос.

export const GIFT_CARD_DENOMINATIONS = [1000, 2000, 3000, 5000];

export interface GiftCardPurchase {
  amount: number;
  recipientName: string;
  recipientEmail: string;
  greetingMessage: string;
  senderName: string;
}

export async function purchaseGiftCard(_order: GiftCardPurchase): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 800));
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new Error('Нет подключения к интернету. Проверьте сеть и попробуйте ещё раз.');
  }
}
