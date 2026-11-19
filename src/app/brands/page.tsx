import type { Metadata } from 'next';
import { BrandsSection } from '../../components/BrandsSection';

export const metadata: Metadata = { title: 'Бренды' };

export default function BrandsPage() {
  return <BrandsSection />;
}
