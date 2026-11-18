import type { Metadata } from 'next';
import { BonusClubSection } from '../../components/BonusClubSection';

export const metadata: Metadata = { title: 'Бонусная программа' };

export default function BonusClubPage() {
  return <BonusClubSection />;
}
