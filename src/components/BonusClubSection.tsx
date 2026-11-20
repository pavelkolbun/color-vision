'use client';

import React from 'react';
import { ArrowRight, Clock, ShoppingBag, UserPlus, Users } from 'lucide-react';
import { DiamondIcon } from './DiamondIcon';
import { CoinIcon } from './CoinIcon';
import { COINS_FOR_GIFT } from '../api/coins';
import { useApp } from '../context/AppContext';

const fmt = (n: number) => n.toLocaleString('ru-RU');

// Тексты — по макетам приложения. Конкретные проценты и сроки задаются в админке и показываются в профиле,
// поэтому здесь их нет.
const PERKS = [
  {
    icon: DiamondIcon,
    title: 'Алмазики за покупки',
    text: 'С каждого заказа на ваш счёт начисляются алмазики. Один счёт — на сайте и в приложении.',
  },
  {
    icon: ShoppingBag,
    title: '1 алмазик = 1 ₽ скидки',
    text: 'Оплачивайте алмазиками часть стоимости следующих заказов при оформлении.',
  },
  {
    icon: Users,
    title: 'Бонусы за друзей',
    text: 'Получайте алмазики с покупок друзей, которые пришли по вашей ссылке.',
  },
  {
    icon: CoinIcon,
    title: `${COINS_FOR_GIFT} монеток = картина в подарок`,
    text: 'За каждую собранную картину CVL на подрамнике — именная монетка. Даже если купили на маркетплейсе.',
  },
];

// Монетки — отдельная валюта: начисляет модератор по заявке, обмен на картину — через поддержку.
const COIN_STEPS = [
  {
    title: 'Купите и соберите картину',
    text: 'Подойдёт картина CVL на подрамнике с нашего сайта, Wildberries, Ozon или Яндекс Маркета.',
  },
  {
    title: 'Отправьте заявку',
    text: 'В профиле, в разделе «Бонусная программа»: скриншот с датой доставки и фото картины с обеих сторон.',
  },
  {
    title: `Обменяйте ${COINS_FOR_GIFT} монеток`,
    text: 'Напишите в поддержку — менеджер поможет выбрать любую нашу картину бесплатно.',
  },
];

const REFERRAL_STEPS = [
  { title: 'Поделитесь ссылкой', text: 'Личная ссылка — в профиле, в разделе «Бонусная программа».' },
  { title: 'Друг регистрируется', text: 'И покупает мозаику на сайте или в приложении.' },
  {
    title: 'Вы получаете алмазики',
    text: 'Процент от покупок друга начисляется на ваш счёт — это ваши дополнительные скидки.',
  },
];

interface Props {
  // 'home' — компактный блок на главной, 'page' — полный раздел.
  variant?: 'page' | 'home';
}

export const BonusClubSection: React.FC<Props> = ({ variant = 'page' }) => {
  const { isLoggedIn, currentUser, setIsAuthModalOpen, setActiveTab } = useApp();
  const isHome = variant === 'home';
  const HeadingTag = isHome ? 'h2' : 'h1';

  const toProfile = () => setActiveTab('loyalty');

  const primaryCta = isLoggedIn ? (
    <button
      onClick={toProfile}
      className="flex h-btn cursor-pointer items-center justify-center gap-2 rounded-btn bg-white px-6 text-sm font-bold text-purple-700 transition-colors hover:bg-purple-50"
    >
      <span>Мои бонусы</span>
      <ArrowRight className="h-4 w-4" />
    </button>
  ) : (
    <button
      onClick={() => setIsAuthModalOpen(true)}
      className="flex h-btn cursor-pointer items-center justify-center gap-2 rounded-btn bg-accent px-6 text-sm font-bold text-white transition-opacity hover:opacity-90"
    >
      <UserPlus className="h-4 w-4" />
      <span>Войти и копить бонусы</span>
    </button>
  );

  return (
    <section className={isHome ? 'w-full py-8' : 'animate-in fade-in w-full pb-20'}>
      <div className={`mx-auto space-y-8 px-4 sm:px-6 ${isHome ? 'max-w-7xl' : 'max-w-6xl py-8'}`}>
        {/* Hero */}
        <div className="relative overflow-hidden rounded-3xl bg-purple-700 p-6 text-white sm:p-10">
          <DiamondIcon className="pointer-events-none absolute -top-3 -right-3 h-31 w-31 rotate-12 lg:-top-6 lg:-right-6 lg:h-44 lg:w-44" />
          <div className="relative max-w-2xl space-y-4">
            <div className="text-xs font-bold tracking-wider text-purple-200 uppercase">Бонусная программа</div>
            <HeadingTag className="font-display text-2xl leading-tight font-black sm:text-4xl">
              Алмазики и монетки
            </HeadingTag>
            <p className="text-sm leading-relaxed text-purple-100 sm:text-base">
              Покупайте мозаику, приглашайте друзей и получайте алмазики — 1 алмазик = 1 ₽ скидки. Собирайте картины,
              копите именные монетки и обменивайте {COINS_FOR_GIFT} монеток на картину в подарок.
            </p>

            {isLoggedIn && currentUser && (
              <div className="inline-flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 text-sm">
                Ваш баланс:
                <span className="flex items-center gap-1.5" aria-label={`Монетки: ${fmt(currentUser.coins ?? 0)}`}>
                  <b className="font-display">{fmt(currentUser.coins ?? 0)}</b>
                  <CoinIcon className="h-5 w-5" />
                </span>
                <span className="h-5 w-px bg-white/30" aria-hidden="true" />
                <span className="flex items-center gap-1.5" aria-label={`Алмазики: ${fmt(currentUser.bonusPoints)}`}>
                  <b className="font-display">{fmt(currentUser.bonusPoints)}</b>
                  <DiamondIcon className="h-5 w-5" />
                </span>
              </div>
            )}

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">{primaryCta}</div>
          </div>
        </div>

        {/* Perks */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PERKS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="space-y-2 rounded-3xl border border-slate-200/90 bg-white p-5">
              <Icon className="h-6 w-6 text-purple-600" />
              <h3 className="text-sm font-bold text-slate-900">{title}</h3>
              <p className="text-xs leading-relaxed text-slate-600">{text}</p>
            </div>
          ))}
        </div>

        {!isHome && (
          <>
            {/* Referral */}
            <div className="space-y-4 rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-purple-600" />
                <h2 className="font-display text-xl font-black text-slate-900">Получайте бонусы за друзей</h2>
              </div>
              <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {REFERRAL_STEPS.map((step, i) => (
                  <li key={step.title} className="flex gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-purple-100 font-mono text-sm font-black text-purple-700">
                      {i + 1}
                    </span>
                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-slate-900">{step.title}</h3>
                      <p className="text-xs leading-relaxed text-slate-600">{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <button
                onClick={isLoggedIn ? toProfile : () => setIsAuthModalOpen(true)}
                className="flex h-btn cursor-pointer items-center gap-2 rounded-btn bg-purple-700 px-5 text-sm font-bold text-white transition-colors hover:bg-purple-800"
              >
                <UserPlus className="h-4 w-4" />
                <span>{isLoggedIn ? 'Пригласить друзей' : 'Войти, чтобы получить ссылку'}</span>
              </button>
            </div>

            {/* Coins */}
            <div className="space-y-4 rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2">
                <CoinIcon className="h-5 w-5" />
                <h2 className="font-display text-xl font-black text-slate-900">Именные монетки</h2>
              </div>
              <p className="text-sm leading-relaxed text-slate-600">
                За каждую купленную и собранную картину на подрамнике бренда CVL — одна именная монетка. Соберите{' '}
                {COINS_FOR_GIFT} монеток и получите любую нашу картину бесплатно. Участвовать можно сколько угодно раз.
              </p>
              <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {COIN_STEPS.map((step, i) => (
                  <li key={step.title} className="flex gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-purple-100 font-mono text-sm font-black text-purple-700">
                      {i + 1}
                    </span>
                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-slate-900">{step.title}</h3>
                      <p className="text-xs leading-relaxed text-slate-600">{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <ul className="list-disc space-y-1 pl-5 text-xs leading-relaxed text-slate-600">
                <li>Принимаются картины всех размеров, кроме 20×20 и 30×30, с датой доставки от 1 ноября 2024 года.</li>
                <li>
                  Если половина и более собранных картин — 40×50, в подарок вы получите картину такого же размера.
                </li>
              </ul>

              <button
                onClick={isLoggedIn ? toProfile : () => setIsAuthModalOpen(true)}
                className="flex h-btn cursor-pointer items-center gap-2 rounded-btn bg-purple-700 px-5 text-sm font-bold text-white transition-colors hover:bg-purple-800"
              >
                <CoinIcon className="h-4 w-4" />
                <span>{isLoggedIn ? 'Получить монетку' : 'Войти, чтобы получить монетку'}</span>
              </button>
            </div>

            {/* Expiry */}
            <div className="flex gap-3 rounded-3xl bg-orange-50 p-6">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-orange-500" />
              <div className="space-y-1">
                <h2 className="text-base font-bold text-orange-600">Как сохранить алмазики</h2>
                <p className="text-sm leading-relaxed text-orange-600">
                  У алмазиков есть срок действия, а если долго не совершать покупок, баланс сгорает. О приближении срока
                  мы предупредим в профиле — там же видны точные даты.
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
};
