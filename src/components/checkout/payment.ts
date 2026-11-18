// Переход к оплате. Вызывать только из обработчиков (sessionStorage, window).
// После оплаты картой провайдер ведёт на внешнюю страницу (другой репозиторий), оттуда кнопка
// возвращает пользователя в «Мои заказы». Наш /checkout/result в этом сценарии не открывается.
import type { Payment } from '../../api/checkout';
import { checkoutResultPath } from '../../lib/routes';

// Последний начатый платёж. Нужен, если провайдер вернёт пользователя на /checkout/result без payment_id.
const PENDING_PAYMENT_KEY = 'cvl_pending_payment';

export function newIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  // Фолбэк для небезопасного контекста (http на LAN-адресе при разработке): UUID v4 из Math.random.
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

export function rememberPendingPayment(paymentId: string) {
  try {
    sessionStorage.setItem(PENDING_PAYMENT_KEY, paymentId);
  } catch {
    // приватный режим — обойдёмся payment_id в URL
  }
}

export function readPendingPayment(): string | null {
  try {
    return sessionStorage.getItem(PENDING_PAYMENT_KEY);
  } catch {
    return null;
  }
}

export function forgetPendingPayment() {
  try {
    sessionStorage.removeItem(PENDING_PAYMENT_KEY);
  } catch {
    // ignore
  }
}

/**
 * Форма оплаты провайдера — полный переход (внешний домен). Если ссылки нет (сумма целиком покрыта
 * алмазиками/подарочной картой), сразу идём на страницу результата.
 */
export function goToPayment(payment: Payment, navigate: (path: string) => void) {
  rememberPendingPayment(payment.id);
  if (payment.confirmationUrl) window.location.assign(payment.confirmationUrl);
  else navigate(checkoutResultPath(payment.id));
}
