// Доставка: только в пункты выдачи (ПВЗ). Курьерской доставки в контракте нет.
// GET /v1/delivery/points — поиск ПВЗ; GET /v1/users/me/delivery-points — последние ПВЗ пользователя.
import { num } from '../lib/apiValues';
import { request } from './http';

export interface PickupPoint {
  id: number;
  carrierKey: string;
  name: string;
  city: string;
  address: string;
  timetable: string | null;
}

interface ProviderPointResource {
  id: number | null;
  carrier_key: string | null;
  name: string | null;
  city: string | null;
  address: string | null;
  timetable: string | null;
}

/** /users/me/delivery-points: тот же пункт плюс данные получателя из прошлого заказа. */
interface DeliveryPointResource extends ProviderPointResource {
  recipient_name: string;
  recipient_phone: string;
}

export interface RecentPickupPoint extends PickupPoint {
  recipientName: string;
  recipientPhone: string;
}

function toPoint(r: ProviderPointResource): PickupPoint | null {
  if (r.id == null) return null;
  return {
    id: num(r.id),
    carrierKey: r.carrier_key ?? '',
    name: r.name ?? '',
    city: r.city ?? '',
    address: r.address ?? '',
    timetable: r.timetable,
  };
}

/** «г. Москва, ул. Пушкинская, 12а» — для строки выбранного пункта. */
export const pointLabel = (p: PickupPoint) => [p.city, p.address].filter(Boolean).join(', ') || p.name;

async function getPoints(params: Record<string, string>): Promise<PickupPoint[]> {
  const q = new URLSearchParams(params);
  const res = await request<{ data: ProviderPointResource[] }>(`v1/delivery/points?${q}`);
  return (res?.data ?? []).map(toPoint).filter(Boolean);
}

/** Пункты выдачи в городе (поиск по адресу — фильтром на клиенте). */
export const getCityPickupPoints = (city: string, limit = 100) => getPoints({ city, limit: String(limit) });

/**
 * Города для выбора. Отдельного справочника городов в API нет — ищем пункты по строке
 * и берём уникальные города из ответа. Города, начинающиеся с запроса, — первыми.
 */
export async function searchCities(query: string): Promise<string[]> {
  const points = await getPoints({ search: query, limit: '100' });
  const q = query.trim().toLowerCase();
  const cities = [...new Set(points.map((p) => p.city.trim()).filter(Boolean))];
  const rank = (c: string) => (c.toLowerCase().startsWith(q) ? 0 : c.toLowerCase().includes(q) ? 1 : 2);
  return cities.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b, 'ru'));
}

export async function getRecentPickupPoints(): Promise<RecentPickupPoint[]> {
  const res = await request<DeliveryPointResource[] | { data: DeliveryPointResource[] }>('v1/users/me/delivery-points');
  const list = Array.isArray(res) ? res : (res?.data ?? []);
  return list
    .map((r) => {
      const p = toPoint(r);
      return p && { ...p, recipientName: r.recipient_name ?? '', recipientPhone: r.recipient_phone ?? '' };
    })
    .filter(Boolean);
}
