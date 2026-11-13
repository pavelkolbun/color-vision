import type { Metadata } from 'next';
import { NewsSection } from '../../../components/NewsSection';

export const metadata: Metadata = { title: 'Новости' };

export default function NewsPage() {
  return <NewsSection />;
}
