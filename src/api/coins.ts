// Именные монетки. Контракт: POST /v1/users/me/coin-submissions (multipart, StoreCoinSubmissionRequest).
// Заявки пользователю не показываем — о решении модератора он узнаёт из уведомления, баланс — из профиля
// (coins_balance). Обмен 12 монеток на картину — через поддержку, в оформлении заказа монеток нет.
import { request } from './http';

/** Сколько монеток нужно собрать для подарочной картины. */
export const COINS_FOR_GIFT = 12;

/** Лимит бэкенда на каждый файл. */
export const COIN_FILE_MAX_BYTES = 10 * 1024 * 1024;

export type CoinSubmissionStatus = 'pending' | 'approved' | 'rejected';

export interface CoinSubmissionInput {
  /** «Фамилия Имя» — как fio в профиле. */
  fio: string;
  /** В формате API: «+375291234567». */
  phone: string;
  deliveryScreenshot: File;
  assembledPhoto: File;
  backPhoto: File;
}

interface CoinSubmissionResource {
  id: number;
  status: CoinSubmissionStatus;
}

export async function submitCoinRequest(input: CoinSubmissionInput): Promise<CoinSubmissionStatus> {
  const form = new FormData();
  form.append('fio', input.fio.trim());
  form.append('phone', input.phone);
  form.append('delivery_screenshot', input.deliveryScreenshot);
  form.append('assembled_photo', input.assembledPhoto);
  form.append('back_photo', input.backPhoto);
  const res = await request<CoinSubmissionResource>('v1/users/me/coin-submissions', { method: 'POST', body: form });
  return res.status;
}
