import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { tabToPath } from '../../lib/routes';

/**
 * «Назад» на подстраницах подарочных карт. Ссылка на разводящую страницу, а не router.back():
 * на покупку/активацию могут прийти по прямой ссылке (из SMS), и истории внутри сайта не будет.
 */
export const GiftCardsBackLink = () => (
  <Link
    href={tabToPath('gift_cards')}
    className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 transition-colors hover:text-slate-900"
  >
    <ArrowLeft className="h-4 w-4" />
    Подарочные карты
  </Link>
);
