import type { Metadata } from 'next';
import { GiftCardActivateView } from '../../../components/giftCards/GiftCardActivateView';

export const metadata: Metadata = { title: 'Активировать подарочную карту', robots: { index: false } };

export default function GiftCardsActivatePage() {
  return <GiftCardActivateView />;
}
