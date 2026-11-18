// Программа лояльности («алмазики») и реферальная программа (ТЗ 4.4, 4.5).
// GET /v1/users/me/loyalty, /loyalty/transactions, /referral. Правила (проценты, сроки) задаются в админке.
import { num } from '../lib/apiValues';
import { request } from './http';

interface LoyaltySummaryResource {
  diamonds_balance: number | string;
  spendable_balance: number | string;
  expiring_soon: number | string;
  expiring_at: string | null;
  activity_deadline: string | null;
  last_purchase_at: string | null;
  inactivity_days: number | string;
  accrual_percent: number | string;
}

export interface LoyaltySummary {
  balance: number;
  /** Сколько алмазиков сгорит к expiringAt; 0 — ничего не сгорает. */
  expiringSoon: number;
  expiringAt: Date | null;
  /** Крайний срок покупки, после которого сгорит весь баланс; null — правило не действует. */
  activityDeadline: Date | null;
  /** Дней без покупок. */
  inactivityDays: number;
}

const date = (v: string | null) => {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
};

export async function getLoyaltySummary(): Promise<LoyaltySummary> {
  const r = await request<LoyaltySummaryResource>('v1/users/me/loyalty');
  return {
    balance: num(r.diamonds_balance),
    expiringSoon: num(r.expiring_soon),
    expiringAt: date(r.expiring_at),
    activityDeadline: date(r.activity_deadline),
    inactivityDays: num(r.inactivity_days),
  };
}

interface LoyaltyTransactionResource {
  id: string;
  order_id: string;
  amount: string;
  type: string;
  description: string;
  created_at: string | null;
}

export interface LoyaltyTransaction {
  id: string;
  /** Со знаком: + начисление, − списание/сгорание. */
  amount: number;
  description: string;
  createdAt: Date | null;
}

export interface LoyaltyTransactionsPage {
  items: LoyaltyTransaction[];
  hasMore: boolean;
}

// Значения type в контракте не перечислены: знак берём из amount, а если он без знака — по типу списания.
const DEBIT_TYPES = /spend|debit|write_?off|expire|burn/i;

export async function getLoyaltyTransactions(page: number, limit: number): Promise<LoyaltyTransactionsPage> {
  const res = await request<{ data: LoyaltyTransactionResource[]; meta: { current_page: number; last_page: number } }>(
    `v1/users/me/loyalty/transactions?page=${page}&limit=${limit}`,
  );
  return {
    items: (res.data ?? []).map((t) => {
      const raw = num(t.amount);
      const signed = String(t.amount).trim().startsWith('-') || !DEBIT_TYPES.test(t.type) ? raw : -Math.abs(raw);
      return { id: t.id, amount: signed, description: t.description, createdAt: date(t.created_at) };
    }),
    hasMore: res.meta ? res.meta.current_page < res.meta.last_page : false,
  };
}

interface ReferralSummaryResource {
  referral_code: string;
  referral_link: string;
  invited_count: number | string;
  total_diamonds_earned: number | string;
}

export interface ReferralSummary {
  code: string;
  link: string;
  invitedCount: number;
  earned: number;
}

export async function getReferralSummary(): Promise<ReferralSummary> {
  const r = await request<ReferralSummaryResource>('v1/users/me/referral');
  return {
    code: r.referral_code,
    link: r.referral_link,
    invitedCount: num(r.invited_count),
    earned: num(r.total_diamonds_earned),
  };
}
