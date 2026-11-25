// Профиль текущего пользователя. Контракт: GET /v1/users/me → UserResource.
import type { User } from '../types';
import { flag } from '../lib/apiValues';
import { request } from './http';
import type { OtpChallenge } from './auth';

interface UserResource {
  id: string;
  nickname: string;
  fio: string;
  birthday: string | null;
  phone: string;
  email: string;
  status: string;
  push_notifications_enabled: string;
  sms_notifications_enabled: string;
  personal_data_processing_consent_accepted: string;
  marketing_notifications_consent_accepted: string;
  review_publication_consent_accepted: string;
  referral_code: string;
  diamonds_balance: string;
  coins_balance: string;
  /** Остаток на активированных подарочных картах, в копейках. */
  gift_card_balance: string;
  loyalty_level: { id: string; name: string; accrual_percent: string } | null;
  last_activity_at: string | null;
  created_at: string | null;
}

const date = (v: string | null) => (v ? v.split('T')[0] : '');

function toUser(r: UserResource): User {
  // fio по контракту — «Фамилия Имя [Отчество]».
  const [lastName, firstName] = (r.fio ?? '').trim().split(/\s+/);
  const tier = r.loyalty_level?.name;
  return {
    id: String(r.id),
    phone: r.phone,
    name: r.nickname || [firstName, lastName].filter(Boolean).join(' ') || 'Пользователь CVL',
    firstName,
    lastName,
    birthDate: r.birthday ?? undefined,
    email: r.email || undefined,
    registrationDate: date(r.created_at),
    lastActiveDate: date(r.last_activity_at),
    status: 'активен',
    consentGdpr: flag(r.personal_data_processing_consent_accepted),
    consentGdprDate: '',
    consentMarketing: flag(r.marketing_notifications_consent_accepted),
    consentReviews: flag(r.review_publication_consent_accepted),
    pushEnabled: flag(r.push_notifications_enabled),
    smsEnabled: flag(r.sms_notifications_enabled),
    inAppEnabled: true,
    // Поля ниже в UserResource отсутствуют или приходят из других эндпоинтов — пока заглушки.
    usedCodes: [],
    successfulGenerations: 0,
    bonusPoints: Number(r.diamonds_balance) || 0,
    coins: Number(r.coins_balance) || 0,
    giftCardBalance: (Number(r.gift_card_balance) || 0) / 100,
    loyaltyTier: tier === 'Gold' || tier === 'Platinum' ? tier : 'Silver',
    referralCode: r.referral_code,
    invitedCount: 0,
    profileWidgetsConfig: ['orders', 'wishlist', 'favorites', 'loyalty', 'referral', 'settings'],
  };
}

/** Профиль не дозаполнен — нужен шаг /auth/phone/complete. Email тоже обязателен. */
export const needsRegistration = (u: User) => !u.firstName || !u.lastName || !u.birthDate || !u.email;

export const getMe = async () => toUser(await request<UserResource>('v1/users/me'));

/** Дать согласие на публикацию ПДн в отзывах (UpdateProfileRequest). Без него POST отзыва отвечает 422. */
export const acceptReviewConsent = async () =>
  toUser(
    await request<UserResource>('v1/users/me', {
      method: 'PATCH',
      body: { review_publication_consent_accepted: true },
    }),
  );

export type NotificationSettings = Pick<User, 'pushEnabled' | 'smsEnabled' | 'consentMarketing'>;

/** Настройки уведомлений через PATCH /v1/users/me (UpdateProfileRequest). Передаются только изменённые поля. */
export async function updateNotificationSettings(patch: Partial<NotificationSettings>): Promise<User> {
  const body: Record<string, boolean> = {};
  if (patch.pushEnabled !== undefined) body.push_notifications_enabled = patch.pushEnabled;
  if (patch.smsEnabled !== undefined) body.sms_notifications_enabled = patch.smsEnabled;
  if (patch.consentMarketing !== undefined) body.marketing_notifications_consent_accepted = patch.consentMarketing;
  return toUser(await request<UserResource>('v1/users/me', { method: 'PATCH', body }));
}

/** Основные данные профиля через PATCH /v1/users/me (UpdateProfileRequest). Пустой email — null (сброс). */
export const updateProfile = async (data: { nickname?: string; email?: string | null }) =>
  toUser(
    await request<UserResource>('v1/users/me', {
      method: 'PATCH',
      body: {
        ...(data.nickname !== undefined && { nickname: data.nickname }),
        ...(data.email !== undefined && { email: data.email?.trim() || null }),
      },
    }),
  );

/** Отправить OTP на текущий номер для подтверждения удаления аккаунта (POST /v1/users/me/deletion/send). */
export const sendDeletionCode = () => request<OtpChallenge>('v1/users/me/deletion/send', { method: 'POST', body: {} });

/** Подтвердить удаление (204). BFF удаляет cookie сессии на успешном ответе. */
export const verifyDeletionCode = (operationId: string, code: string) =>
  request<unknown>('v1/users/me/deletion/verify', {
    method: 'POST',
    body: { operation_id: operationId, code },
  });

/** Отправить OTP на новый номер (POST /v1/users/me/phone/send). phone — в формате +79991234567. */
export const sendPhoneChangeCode = (phone: string) =>
  request<OtpChallenge>('v1/users/me/phone/send', { method: 'POST', body: { phone } });

/** Подтвердить новый номер (204). Профиль после этого перечитывается через getMe. */
export const verifyPhoneChangeCode = (params: { phone: string; operationId: string; code: string }) =>
  request<unknown>('v1/users/me/phone/verify', {
    method: 'POST',
    body: { phone: params.phone, operation_id: params.operationId, code: params.code },
  });
