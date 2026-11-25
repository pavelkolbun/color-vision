import React from 'react';
import Link from 'next/link';
import { CreditCard, Wallet } from 'lucide-react';
import { GIFT_CARDS_ACTIVATE_PATH, GIFT_CARDS_BUY_PATH } from '../../lib/routes';
import { GiftCardHowItWorks } from './GiftCardHowItWorks';
import { GiftCardBalance } from './GiftCardBalance';

// Стандартные кнопки сайта (h-btn, rounded-btn), обе — основной фиолетовый.
const ACTIONS = [
  {
    href: GIFT_CARDS_BUY_PATH,
    label: 'Купить карту',
    Icon: CreditCard,
  },
  {
    href: GIFT_CARDS_ACTIVATE_PATH,
    label: 'Активировать карту',
    Icon: Wallet,
  },
] as const;

/** Разводящая страница «Подарочные карты»: промо, «Купить» / «Активировать», «Как работает». */
export const GiftCardsHub: React.FC = () => {
  return (
    <div className="mx-auto w-full max-w-2xl space-y-6 px-4 py-8 pb-20 sm:px-6">
      <h1 className="font-display text-xl font-black text-slate-900 sm:text-2xl">Подарочная карта</h1>
      <GiftCardBalance />

      <div
        role="img"
        aria-label="Подарочные коробки"
        className="aspect-[656/368] w-full rounded-3xl bg-[url(/assets/gift-cards/bg/1.png)] bg-cover bg-center"
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ACTIONS.map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex h-btn items-center justify-center gap-2 rounded-btn bg-purple-700 px-5 text-sm font-bold text-white transition-colors hover:bg-purple-800"
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </Link>
        ))}
      </div>

      <GiftCardHowItWorks />
    </div>
  );
};
