'use client';

import React from 'react';
import { ArrowRight, Cake, Copy, Crown, Gift, Percent, ShoppingBag, Sparkles, UserPlus, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  BIRTHDAY_BONUS,
  LOYALTY_TIERS,
  MAX_BONUS_PAYMENT_PERCENT,
  REFERRAL_FRIEND_DISCOUNT,
  REFERRAL_INVITER_BONUS,
  WELCOME_BONUS,
} from '../lib/loyalty';

const fmt = (n: number) => n.toLocaleString('ru-RU');

const PERKS = [
  {
    icon: Gift,
    title: `+${fmt(WELCOME_BONUS)} бонусов сразу`,
    text: 'Приветственные баллы начисляются в момент регистрации — их можно потратить уже на первый заказ.',
  },
  {
    icon: Percent,
    title: 'Кэшбэк с каждой покупки',
    text: `До ${LOYALTY_TIERS[LOYALTY_TIERS.length - 1].cashbackPercent}% от суммы заказа возвращается бонусами на ваш счёт.`,
  },
  {
    icon: ShoppingBag,
    title: `Оплата до ${MAX_BONUS_PAYMENT_PERCENT}% баллами`,
    text: '1 балл = 1 рубль. Списывайте бонусы при оформлении заказа на сайте и в приложении.',
  },
  {
    icon: Cake,
    title: `${fmt(BIRTHDAY_BONUS)} бонусов в день рождения`,
    text: 'Дарим подарок к празднику — выберите себе новую картину почти бесплатно.',
  },
];

const REFERRAL_STEPS = [
  { title: 'Поделитесь ссылкой', text: 'Личный код и ссылка — в профиле, кнопка «Поделиться» отправит её другу.' },
  {
    title: 'Друг регистрируется',
    text: `По вашей ссылке он получает скидку ${fmt(REFERRAL_FRIEND_DISCOUNT)} ₽ на первый заказ.`,
  },
  {
    title: 'Вы получаете бонусы',
    text: `После первой покупки друга вам начисляется ${fmt(REFERRAL_INVITER_BONUS)} баллов. Приглашайте без ограничений!`,
  },
];

interface Props {
  // 'home' — компактный блок на главной, 'page' — полный раздел.
  variant?: 'page' | 'home';
}

export const BonusClubSection: React.FC<Props> = ({ variant = 'page' }) => {
  const { isLoggedIn, currentUser, setIsAuthModalOpen, setActiveTab, showToast } = useApp();
  const isHome = variant === 'home';
  const HeadingTag = isHome ? 'h2' : 'h1';

  const copyReferral = async () => {
    if (!currentUser) return;
    try {
      await navigator.clipboard.writeText(`https://colorvisionoflife.com/?ref=${currentUser.referralCode}`);
      showToast('Реферальная ссылка скопирована!');
    } catch {
      showToast('Не удалось скопировать ссылку', 'error');
    }
  };

  const primaryCta = isLoggedIn ? (
    <button
      onClick={() => setActiveTab('profile')}
      className="flex h-btn cursor-pointer items-center justify-center gap-2 rounded-btn bg-white px-6 text-sm font-bold text-purple-700 transition-colors hover:bg-purple-50"
    >
      <span>Мои бонусы в профиле</span>
      <ArrowRight className="h-4 w-4" />
    </button>
  ) : (
    <button
      onClick={() => setIsAuthModalOpen(true)}
      className="flex h-btn cursor-pointer items-center justify-center gap-2 rounded-btn bg-accent px-6 text-sm font-bold text-white transition-opacity hover:opacity-90"
    >
      <UserPlus className="h-4 w-4" />
      <span>Вступить в клуб — +{fmt(WELCOME_BONUS)} бонусов</span>
    </button>
  );

  return (
    <section className={isHome ? 'w-full border-b border-slate-200/70 py-8' : 'animate-in fade-in w-full pb-20'}>
      <div className={`mx-auto space-y-8 px-4 sm:px-6 ${isHome ? 'max-w-7xl' : 'max-w-6xl py-8'}`}>
        {/* Hero */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-700 via-indigo-700 to-purple-900 p-6 text-white sm:p-10">
          <Sparkles className="absolute -top-6 -right-6 h-40 w-40 text-white/10" />
          <div className="relative max-w-2xl space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-purple-200 uppercase">
              <Crown className="h-4 w-4" />
              <span>CVL Club · программа лояльности</span>
            </div>
            <HeadingTag className="font-display text-2xl leading-tight font-black sm:text-4xl">
              Бонусный клуб и рефералы
            </HeadingTag>
            <p className="text-sm leading-relaxed text-purple-100 sm:text-base">
              Вступайте в клуб Color Vision of Life: копите баллы с каждой картины, оплачивайте ими новые наборы,
              растите до уровня Platinum и зарабатывайте бонусы, приглашая друзей. Один счёт — на сайте и в приложении.
            </p>

            {isLoggedIn && currentUser && (
              <div className="inline-flex flex-wrap items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 text-sm">
                <span>
                  Ваш баланс: <b className="font-mono">{fmt(currentUser.bonusPoints)}</b> баллов
                </span>
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-bold">
                  Уровень {currentUser.loyaltyTier}
                </span>
              </div>
            )}

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              {primaryCta}
              {isHome && (
                <button
                  onClick={() => setActiveTab('bonus_club')}
                  className="flex h-btn cursor-pointer items-center justify-center gap-1 rounded-btn border border-white/40 px-6 text-sm font-bold text-white transition-colors hover:bg-white/10"
                >
                  <span>Подробнее о программе</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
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
            {/* Tiers */}
            <div className="space-y-4">
              <h2 className="font-display text-xl font-black text-slate-900">Уровни клуба</h2>
              <p className="text-sm text-slate-600">
                Уровень зависит от общей суммы ваших покупок и повышает процент начисления баллов.
              </p>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {LOYALTY_TIERS.map((tier) => {
                  const isCurrent = currentUser?.loyaltyTier === tier.id;
                  return (
                    <div
                      key={tier.id}
                      className={`space-y-2 rounded-3xl border p-5 ${
                        isCurrent ? 'border-purple-400 bg-purple-50' : 'border-slate-200/90 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-display text-lg font-black text-slate-900">{tier.title}</span>
                        {isCurrent && (
                          <span className="rounded-full bg-purple-600 px-2.5 py-0.5 text-[10px] font-bold text-white uppercase">
                            Ваш уровень
                          </span>
                        )}
                      </div>
                      <div className="font-mono text-3xl font-black text-purple-700">{tier.cashbackPercent}%</div>
                      <div className="text-xs text-slate-500">
                        {tier.minSpent === 0 ? 'Сразу после регистрации' : `При покупках от ${fmt(tier.minSpent)} ₽`}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Referral */}
            <div className="space-y-4 rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-purple-600" />
                <h2 className="font-display text-xl font-black text-slate-900">Приглашайте друзей</h2>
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

              {isLoggedIn && currentUser ? (
                <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="text-[10px] font-bold text-slate-500 uppercase">Ваш код</div>
                    <div className="font-mono text-base font-black text-purple-700">{currentUser.referralCode}</div>
                    <div className="text-xs text-slate-500">Приглашено друзей: {currentUser.invitedCount}</div>
                  </div>
                  <button
                    onClick={copyReferral}
                    className="flex h-btn cursor-pointer items-center gap-1.5 rounded-btn bg-purple-600 px-5 text-xs font-bold text-white transition-colors hover:bg-purple-700"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>Скопировать ссылку</span>
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-purple-200 bg-purple-50 p-4 sm:flex-row sm:items-center">
                  <p className="text-sm text-slate-700">Личная реферальная ссылка появится сразу после регистрации.</p>
                  <button
                    onClick={() => setIsAuthModalOpen(true)}
                    className="flex h-btn cursor-pointer items-center gap-1.5 rounded-btn bg-purple-600 px-5 text-xs font-bold text-white transition-colors hover:bg-purple-700"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    <span>Зарегистрироваться</span>
                  </button>
                </div>
              )}
            </div>

            <p className="text-xs text-slate-400">
              Точные правила программы (процент начисления, лимит списания, пороги уровней, срок действия баллов) могут
              меняться — актуальные условия всегда отображаются в профиле.
            </p>
          </>
        )}
      </div>
    </section>
  );
};
