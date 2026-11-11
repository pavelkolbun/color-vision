import type { Metadata } from 'next';
import { FAQSection } from '../../components/FAQSection';

export const metadata: Metadata = { title: 'Вопросы и ответы' };

export default function FAQPage() {
  return <FAQSection />;
}
