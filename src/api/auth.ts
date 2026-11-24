// Авторизация по номеру телефона (ТЗ 2.1). Контракт: /v1/auth/phone/* в doc/api.json.
import { request } from './http';

export interface PhoneCountry {
  id: number;
  name: string;
  iso_code: string;
  phone_code: string;
  /** Пример номера без кода страны, напр. «29 123 45 67» */
  phone_mask_raw: string;
  flag: string;
}

export interface OtpChallenge {
  operation_id: string;
  expires_at: string | null;
  resend_available_at: string | null;
  expires_in_seconds: number | string;
  retry_after_seconds: number;
}

export const getPhoneCountries = () => request<PhoneCountry[]>('v1/auth/phone/countries');

export const detectPhoneCountry = () => request<PhoneCountry>('v1/auth/phone/countries/detect');

/** Запросить OTP. Пользовательское соглашение и политика принимаются нажатием кнопки (ТЗ 2.1). */
export const sendOtp = (phone: string) =>
  request<OtpChallenge>('v1/auth/phone/send', {
    method: 'POST',
    body: {
      phone,
      privacy_policy_accepted: true,
      personal_data_processing_consent_accepted: true,
      user_agreement_accepted: true,
    },
  });

/** Подтвердить OTP. access_token BFF забирает в cookie, сюда он не приходит. */
export const verifyOtp = (params: {
  phone: string;
  operationId: string;
  code: string;
  marketingConsent: boolean;
  referralCode?: string;
}) =>
  request<{ operation_id: string; status: string }>('v1/auth/phone/verify', {
    method: 'POST',
    body: {
      phone: params.phone,
      operation_id: params.operationId,
      code: params.code,
      device_id: getDeviceId(),
      marketing_consent_accepted: params.marketingConsent,
      referral_code: params.referralCode || null,
    },
  });

/**
 * Дорегистрация нового пользователя. fio — «Фамилия Имя» (минимум два слова).
 * email обязателен: PATCH /users/me до завершения регистрации недоступен.
 */
export const completeRegistration = (data: { nickname: string; fio: string; birthday: string; email: string }) =>
  request<unknown>('v1/auth/phone/complete', { method: 'POST', body: data });

export const logout = () => request<unknown>('v1/auth/phone/logout', { method: 'POST' });

// Идентификатор устройства для сессий «по устройству» (ТЗ 2.1). Вызывается только из обработчиков.
const DEVICE_KEY = 'cvl_device_id';
function getDeviceId(): string | null {
  try {
    let id = localStorage.getItem(DEVICE_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(DEVICE_KEY, id);
    }
    return id;
  } catch {
    return null;
  }
}
