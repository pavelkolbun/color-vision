'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, Clock, Copy, Gem, Gift, History, Loader2, MessageCircle, Share2, UserPlus } from 'lucide-react';
import { CoinIcon } from '../CoinIcon';
import { CoinRequestModal } from './CoinRequestModal';
import { COINS_FOR_GIFT } from '../../api/coins';
import { SUPPORT_LINKS } from '../../lib/social';
import { DiamondIcon } from '../DiamondIcon';
import { useApp } from '../../context/AppContext';
import {
  getLoyaltySummary,
  getLoyaltyTransactions,
  getReferralSummary,
  type LoyaltySummary,
  type LoyaltyTransaction,
  type ReferralSummary,
} from '../../api/loyalty';
import { LoadErrorBox, toLoadError, type LoadError } from '../LoadErrorBox';
import { formatLongDate } from '../../lib/dateTime';

const fmt = (n: number) => n.toLocaleString('ru-RU');
const PAGE_SIZE = 20;
const DAY = 24 * 60 * 60 * 1000;

/** Загрузка одного ресурса с повтором. */
function useResource<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<LoadError | null>(null);
  const seq = useRef(0);
  const reload = useCallback(() => {
    const s = ++seq.current;
    setError(null);
    setData(null);
    load()
      .then((d) => s === seq.current && setData(d))
      .catch((e) => s === seq.current && setError(toLoadError(e)));
  }, [load]);
  useEffect(reload, [reload]);
  return { data, error, reload };
}

const Skeleton: React.FC<{ className: string }> = ({ className }) => (
  <div className={`animate-pulse rounded-3xl bg-slate-200/70 ${className}`} />
);

const BalanceCard: React.FC<{ summary: LoyaltySummary }> = ({ summary }) => (
  <div className="relative overflow-hidden rounded-3xl bg-purple-700 p-6 text-white">
    <Gem className="absolute -top-4 -right-4 h-36 w-36 rotate-12 text-white/10" />
    <div className="relative">
      <div className="text-sm font-bold">Ваш баланс</div>
      <div className="mt-2 flex items-center gap-2 font-display text-5xl font-black">
        {fmt(summary.balance)}
        <DiamondIcon className="h-10 w-10" />
      </div>
      <div className="mt-3 text-sm text-white/85">1 алмазик = 1 ₽ скидки</div>
    </div>
  </div>
);

/** Предупреждения о сгорании: по дате и по неактивности — каждое только если пришло из API. */
const ExpiryNotices: React.FC<{ summary: LoyaltySummary }> = ({ summary }) => {
  const daysLeft = summary.activityDeadline
    ? Math.max(0, Math.ceil((summary.activityDeadline.getTime() - Date.now()) / DAY))
    : null;
  return (
    <>
      {summary.expiringSoon > 0 && summary.expiringAt && (
        <div className="flex gap-3 rounded-3xl bg-rose-50 p-5">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <div className="font-bold text-rose-700">Скоро сгорят {fmt(summary.expiringSoon)} алмазиков</div>
            <div className="mt-1 text-sm text-rose-600">Потратьте их до {formatLongDate(summary.expiringAt)} года.</div>
          </div>
        </div>
      )}
      {daysLeft !== null && summary.balance > 0 && (
        <div className="flex gap-3 rounded-3xl bg-orange-50 p-5">
          <Clock className="mt-0.5 h-5 w-5 shrink-0 text-orange-500" />
          <div>
            <div className="font-bold text-orange-600">
              {daysLeft > 0 ? `Осталось ${daysLeft} дн.` : 'Баланс сгорает сегодня'}
            </div>
            <div className="mt-1 text-sm text-orange-600">
              {summary.inactivityDays > 0 && `Вы не совершали покупок ${summary.inactivityDays} дн. `}
              Сделайте покупку до {formatLongDate(summary.activityDeadline)}, чтобы сохранить баланс.
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const ReferralCard: React.FC<{ referral: ReferralSummary }> = ({ referral }) => {
  const { showToast } = useApp();
  const [canShare, setCanShare] = useState(false);
  useEffect(() => setCanShare(typeof navigator !== 'undefined' && !!navigator.share), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(referral.link);
      showToast('Ссылка скопирована');
    } catch {
      showToast('Не удалось скопировать ссылку', 'error');
    }
  };
  const share = () =>
    navigator
      .share({ title: 'Color Vision of Life', text: 'Присоединяйся к Color Vision of Life', url: referral.link })
      .catch(() => {});

  return (
    <div className="space-y-5 rounded-3xl border border-slate-200/90 bg-white p-6">
      <div>
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <UserPlus className="h-5 w-5 text-purple-700" />
          Приглашайте друзей
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Поделитесь ссылкой с друзьями. Когда они зарегистрируются и купят мозаику, вы получите алмазики на свой счёт —
          это ваши дополнительные скидки.
        </p>
      </div>

      <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 py-1.5 pr-1.5 pl-4">
        <span className="min-w-0 flex-1 truncate text-sm text-slate-900">{referral.link}</span>
        <button
          onClick={copy}
          aria-label="Скопировать ссылку"
          className="flex h-btn cursor-pointer items-center gap-1.5 rounded-xl bg-purple-700 px-3.5 text-xs font-bold text-white transition-colors hover:bg-purple-800"
        >
          <Copy className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Копировать</span>
        </button>
      </div>
      {canShare && (
        <button
          onClick={share}
          className="flex h-btn w-full cursor-pointer items-center justify-center gap-2 rounded-btn border border-purple-200 bg-purple-50 text-sm font-bold text-purple-700 transition-colors hover:bg-purple-100"
        >
          <Share2 className="h-4 w-4" />
          Поделиться
        </button>
      )}

      <div className="grid grid-cols-2 divide-x divide-slate-200 border-t border-slate-100 pt-5 text-center">
        <div>
          <div className="font-display text-3xl font-black text-purple-700">{fmt(referral.invitedCount)}</div>
          <div className="mt-1 text-xs text-slate-500">Друзей пришло</div>
        </div>
        <div>
          <div className="flex items-center justify-center gap-1 font-display text-3xl font-black text-emerald-600">
            {fmt(referral.earned)}
            <DiamondIcon className="h-6 w-6" />
          </div>
          <div className="mt-1 text-xs text-slate-500">Вы заработали</div>
        </div>
      </div>
    </div>
  );
};

/** Именные монетки: баланс, условия (пока захардкожены), заявка и обмен через поддержку. */
const CoinsCard: React.FC = () => {
  const { currentUser, refreshUser } = useApp();
  const [requestOpen, setRequestOpen] = useState(false);
  // Монетки начисляет модератор — при открытии раздела берём свежий coins_balance из профиля.
  useEffect(refreshUser, []); // eslint-disable-line react-hooks/exhaustive-deps
  const coins = currentUser?.coins ?? 0;
  const progress = Math.min(coins, COINS_FOR_GIFT);

  return (
    <div className="rounded-3xl border border-slate-200/90 bg-white p-6">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[2fr_3fr]">
        <div className="space-y-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <CoinIcon className="h-5 w-5" />
            Именные монетки
          </h2>
          <div>
            <div className="flex items-center gap-2 font-display text-5xl font-black text-slate-900">
              {fmt(coins)}
              <CoinIcon className="h-10 w-10" />
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-accent"
                style={{ width: `${(progress / COINS_FOR_GIFT) * 100}%` }}
              />
            </div>
            <div className="mt-2 text-sm text-slate-600">
              {coins >= COINS_FOR_GIFT
                ? 'Монеток хватает на подарочную картину!'
                : `${progress} из ${COINS_FOR_GIFT} — до подарочной картины`}
            </div>
          </div>

          <button
            onClick={() => setRequestOpen(true)}
            className="h-btn w-full cursor-pointer rounded-btn bg-purple-700 text-sm font-bold text-white transition-colors hover:bg-purple-800"
          >
            Получить монетку
          </button>

          <div className="rounded-2xl bg-purple-50 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Gift className="h-4 w-4 text-purple-700" />
              Обменять {COINS_FOR_GIFT} монеток на картину
            </div>
            <p className="mt-1 text-sm text-slate-600">
              Напишите в поддержку — менеджер поможет выбрать картину и спишет монетки.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href={SUPPORT_LINKS.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-btn items-center gap-1.5 rounded-xl border border-purple-200 bg-white px-3.5 text-xs font-bold text-purple-700 transition-colors hover:bg-purple-100"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Telegram
              </a>
              <a
                href={SUPPORT_LINKS.max}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-btn items-center gap-1.5 rounded-xl border border-purple-200 bg-white px-3.5 text-xs font-bold text-purple-700 transition-colors hover:bg-purple-100"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                MAX
              </a>
            </div>
          </div>
        </div>

        <div className="space-y-4 text-sm leading-relaxed text-slate-700">
          <h3 className="font-bold text-slate-900">Условия для получения монетки</h3>
          <p>
            За каждую купленную и собранную картину на подрамнике бренда CVL даётся одна именная монетка. Соберите{' '}
            {COINS_FOR_GIFT} монеток и получите любую нашу картину бесплатно.
          </p>
          <div className="rounded-r-xl border-l-4 border-purple-600 bg-slate-50 py-2 pr-3 pl-4">
            <div className="font-bold text-slate-900">Важно</div>
            Картины принимаются всех размеров, кроме 20×20 и 30×30, с датой доставки от 1 ноября 2024 года.
          </div>
          <div>
            <div className="font-bold text-slate-900">Что нужно сделать</div>
            <p className="mt-1">Нажмите «Получить монетку» и отправьте:</p>
            <ol className="mt-1 list-decimal space-y-0.5 pl-5">
              <li>фамилию и имя;</li>
              <li>номер телефона;</li>
              <li>снимок экрана с датой доставки алмазной мозаики или картины по номерам;</li>
              <li>фотографии выложенной картины и обратной стороны холста.</li>
            </ol>
          </div>
          <ul className="list-disc space-y-0.5 pl-5">
            <li>Участвовать можно неограниченное количество раз.</li>
            <li>Если половина и более собранных картин — 40×50, в подарок вы получите картину такого же размера.</li>
            <li>Покупки могут быть как на нашем сайте, так и на Wildberries, Ozon и Яндекс Маркете.</li>
          </ul>
        </div>
      </div>

      <CoinRequestModal open={requestOpen} onClose={() => setRequestOpen(false)} />
    </div>
  );
};

const TransactionsList: React.FC = () => {
  const [items, setItems] = useState<LoyaltyTransaction[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<LoadError | null>(null);

  const load = useCallback(async (next: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getLoyaltyTransactions(next, PAGE_SIZE);
      setItems((prev) => (next === 1 ? res.items : [...prev, ...res.items]));
      setPage(next);
      setHasMore(res.hasMore);
    } catch (e) {
      setError(toLoadError(e));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    load(1);
  }, [load]);

  return (
    <div className="rounded-3xl border border-slate-200/90 bg-white p-6">
      <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
        <History className="h-5 w-5 text-purple-700" />
        История
      </h2>

      {items.length > 0 && (
        <ul className="mt-4 divide-y divide-slate-100">
          {items.map((t) => (
            <li key={t.id} className="flex items-center justify-between gap-4 py-3">
              <div className="min-w-0">
                <div className="truncate text-sm text-slate-900">{t.description}</div>
                {t.createdAt && <div className="text-xs text-slate-500">{formatLongDate(t.createdAt)}</div>}
              </div>
              <div className={`shrink-0 font-bold ${t.amount >= 0 ? 'text-emerald-600' : 'text-slate-500'}`}>
                {t.amount >= 0 ? '+' : '−'}
                {fmt(Math.abs(t.amount))}
                <DiamondIcon className="ml-1 h-4 w-4 align-[-2px]" />
              </div>
            </li>
          ))}
        </ul>
      )}

      {!loading && !error && items.length === 0 && (
        <p className="mt-4 text-sm text-slate-500">
          Пока пусто. Алмазики начисляются за покупки и за приглашённых друзей.
        </p>
      )}
      {error && (
        <div className="mt-4">
          <LoadErrorBox error={error} title="Не удалось загрузить историю" onRetry={() => load(page + 1)} />
        </div>
      )}
      {loading && (
        <div className="flex justify-center py-6">
          <Loader2 className="h-6 w-6 animate-spin text-purple-600" />
        </div>
      )}
      {hasMore && !loading && !error && (
        <button
          onClick={() => load(page + 1)}
          className="mt-3 h-btn w-full cursor-pointer rounded-btn text-sm font-bold text-purple-700 hover:bg-purple-50"
        >
          Показать ещё
        </button>
      )}
    </div>
  );
};

/** Профиль → «Алмазики»: баланс, сгорание, рефералка, история. В приложении это два экрана, в вебе — один. */
export const LoyaltySection: React.FC = () => {
  const { syncLoyalty } = useApp();
  const summary = useResource(getLoyaltySummary);
  const referral = useResource(getReferralSummary);

  useEffect(() => {
    if (summary.data) syncLoyalty({ bonusPoints: summary.data.balance });
  }, [summary.data]);
  useEffect(() => {
    if (referral.data) syncLoyalty({ invitedCount: referral.data.invitedCount });
  }, [referral.data]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[3fr_2fr]">
        <div className="space-y-4">
          {summary.error ? (
            <LoadErrorBox error={summary.error} title="Не удалось загрузить баланс" onRetry={summary.reload} />
          ) : summary.data ? (
            <>
              <BalanceCard summary={summary.data} />
              <ExpiryNotices summary={summary.data} />
            </>
          ) : (
            <Skeleton className="h-44" />
          )}
        </div>

        {referral.error ? (
          <LoadErrorBox
            error={referral.error}
            title="Не удалось загрузить реферальную программу"
            onRetry={referral.reload}
          />
        ) : referral.data ? (
          <ReferralCard referral={referral.data} />
        ) : (
          <Skeleton className="h-80" />
        )}
      </div>

      <CoinsCard />

      <TransactionsList />
    </div>
  );
};
