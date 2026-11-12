import type { Metadata } from 'next';
import { BonusClubSection } from '../../components/BonusClubSection';

export const metadata: Metadata = { title: 'Бонусный клуб и рефералы' };

export default function BonusClubPage() {
  return <BonusClubSection />;
}
