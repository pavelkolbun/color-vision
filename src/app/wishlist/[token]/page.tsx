import type { Metadata } from 'next';
import { SharedWishlistPage } from '../../../components/wishlist/SharedWishlistPage';

type Props = { params: Promise<{ token: string }> };

// Содержимое доступно только после входа — в поиск не отдаём.
export const metadata: Metadata = { title: 'Вишлист', robots: { index: false, follow: false } };

export default async function SharedWishlistRoute({ params }: Props) {
  const { token } = await params;
  return <SharedWishlistPage token={decodeURIComponent(token)} />;
}
