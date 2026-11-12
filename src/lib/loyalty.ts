// Правила программы лояльности и реферальной программы (ТЗ 4.4, 4.5).
// По ТЗ значения настраиваются в админ-панели; пока это константы, позже придут из API.

export const WELCOME_BONUS = 500;
export const BIRTHDAY_BONUS = 1000;
export const MAX_BONUS_PAYMENT_PERCENT = 30;

export const REFERRAL_INVITER_BONUS = 500;
export const REFERRAL_FRIEND_DISCOUNT = 500;

export interface LoyaltyTierInfo {
  id: 'Silver' | 'Gold' | 'Platinum';
  title: string;
  cashbackPercent: number;
  // Сумма покупок (₽), начиная с которой действует уровень.
  minSpent: number;
}

export const LOYALTY_TIERS: LoyaltyTierInfo[] = [
  { id: 'Silver', title: 'Silver', cashbackPercent: 3, minSpent: 0 },
  { id: 'Gold', title: 'Gold', cashbackPercent: 5, minSpent: 10000 },
  { id: 'Platinum', title: 'Platinum', cashbackPercent: 10, minSpent: 30000 },
];
