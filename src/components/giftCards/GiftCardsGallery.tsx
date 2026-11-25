'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getMyGiftCards, type IssuedGiftCard } from '../../api/giftCards';
import { formatPrice } from '../../lib/format';
import { LoadErrorBox, toLoadError, type LoadError } from '../LoadErrorBox';

const PROMO_IMAGE = '/assets/gift-cards/bg/1.png';
const frame = 'aspect-[656/368] w-full rounded-3xl';

const Promo: React.FC = () => (
  <div
    role="img"
    aria-label="Подарочные коробки"
    className={`${frame} bg-[url(/assets/gift-cards/bg/1.png)] bg-cover bg-center`}
  />
);

/**
 * Карты пользователя на хабе /gift-cards. Гостю и при пустом списке — промо-картинка;
 * пока грузим — плейсхолдер того же размера, чтобы страница не прыгала.
 */
export const GiftCardsGallery: React.FC = () => {
  const { authStatus } = useApp();
  const authed = authStatus === 'authed';
  const [cards, setCards] = useState<IssuedGiftCard[] | null>(null);
  const [error, setError] = useState<LoadError | null>(null);

  const load = useCallback(() => {
    setError(null);
    setCards(null);
    getMyGiftCards()
      .then(setCards)
      .catch((e) => setError(toLoadError(e)));
  }, []);

  useEffect(() => {
    if (authed) load();
  }, [authed, load]);

  // authStatus ещё не определён — не показываем промо, чтобы не подменять его картами через мгновение.
  if (authStatus === 'unknown') return <div className={`${frame} animate-pulse bg-slate-100`} />;
  if (!authed) return <Promo />;
  if (error) return <LoadErrorBox error={error} title="Не удалось загрузить ваши карты" onRetry={load} />;
  if (!cards) return <div className={`${frame} animate-pulse bg-slate-100`} />;
  if (cards.length === 0) return <Promo />;

  return <GiftCardsSlider cards={cards} />;
};

const arrowCls =
  'absolute top-1/2 hidden h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-slate-900 transition-opacity hover:bg-white disabled:pointer-events-none disabled:opacity-0 sm:flex';

/**
 * Слайдер карт: нативный горизонтальный скролл со снэпом (свайп на тачах, трекпад, стрелки на десктопе).
 * Над лентой — номинал текущей карты; текущая — та, чей центр ближе к центру ленты.
 */
const GiftCardsSlider: React.FC<{ cards: IssuedGiftCard[] }> = ({ cards }) => {
  const trackRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const many = cards.length > 1;
  const current = cards[Math.min(active, cards.length - 1)];

  const onScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const center = track.scrollLeft + track.clientWidth / 2;
    let best = 0;
    let bestDist = Infinity;
    Array.from(track.children).forEach((el, i) => {
      const li = el as HTMLElement;
      const dist = Math.abs(li.offsetLeft + li.offsetWidth / 2 - center);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    setActive(best);
  };

  // Крутим только ленту: scrollIntoView прокрутил бы ещё и страницу по вертикали.
  const scrollTo = (i: number) => {
    const track = trackRef.current;
    const li = track?.children[i] as HTMLElement | undefined;
    if (!track || !li) return;
    track.scrollTo({ left: li.offsetLeft + li.offsetWidth / 2 - track.clientWidth / 2, behavior: 'smooth' });
  };

  return (
    <section aria-roledescription="carousel" aria-label="Ваши подарочные карты" className="space-y-3">
      <p aria-live="polite" className="text-center font-display text-3xl font-black text-slate-900 sm:text-4xl">
        {formatPrice(current.amount)}
      </p>

      <div className="relative">
        {/* Одна карта — во всю ширину; несколько — соседняя выглядывает, подсказывая, что ленту можно листать. */}
        <ul
          ref={trackRef}
          onScroll={many ? onScroll : undefined}
          className="relative -mx-4 flex snap-x snap-mandatory [scrollbar-width:none] gap-3 overflow-x-auto px-4 sm:-mx-6 sm:px-6 [&::-webkit-scrollbar]:hidden"
        >
          {cards.map((card, i) => (
            <li
              key={card.id}
              aria-label={`Карта ${i + 1} из ${cards.length}`}
              className={`${many ? 'w-[92%]' : 'w-full'} shrink-0 snap-center`}
            >
              <img
                src={card.imageUrl ?? PROMO_IMAGE}
                alt={`Подарочная карта на ${formatPrice(card.amount)}`}
                className={`${frame} bg-slate-100 object-cover`}
              />
            </li>
          ))}
        </ul>
        {many && (
          <>
            <button
              type="button"
              aria-label="Предыдущая карта"
              disabled={active === 0}
              onClick={() => scrollTo(active - 1)}
              className={`${arrowCls} left-2`}
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="Следующая карта"
              disabled={active === cards.length - 1}
              onClick={() => scrollTo(active + 1)}
              className={`${arrowCls} right-2`}
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {many && (
        <div className="flex justify-center gap-1.5">
          {cards.map((card, i) => (
            <button
              key={card.id}
              type="button"
              aria-label={`Показать карту ${i + 1}`}
              aria-current={i === active}
              onClick={() => scrollTo(i)}
              className={`h-2 cursor-pointer rounded-full transition-all ${i === active ? 'w-5 bg-purple-700' : 'w-2 bg-slate-300'}`}
            />
          ))}
        </div>
      )}
    </section>
  );
};
