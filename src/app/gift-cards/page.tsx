import type { Metadata } from 'next';
import { GiftCardsView } from '../../components/GiftCardsView';

export const metadata: Metadata = { title: 'Подарочные карты' };

export default function GiftCardsPage() {
  return <GiftCardsView />;
}
