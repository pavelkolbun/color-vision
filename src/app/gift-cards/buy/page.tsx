import type { Metadata } from 'next';
import { GiftCardPurchaseView } from '../../../components/giftCards/GiftCardPurchaseView';

export const metadata: Metadata = { title: 'Купить подарочную карту' };

export default function GiftCardsBuyPage() {
  return <GiftCardPurchaseView />;
}
