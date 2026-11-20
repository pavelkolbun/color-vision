import type { Metadata } from 'next';
import { GiftCardsHub } from '../../components/giftCards/GiftCardsHub';

export const metadata: Metadata = { title: 'Подарочные карты' };

export default function GiftCardsPage() {
  return <GiftCardsHub />;
}
