// Уведомления текущего пользователя: /v1/users/me/notifications (Laravel-пагинация { data, links, meta }).
import { flag, num } from '../lib/apiValues';
import { request } from './http';

interface NotificationResource {
  id: number | string;
  title: string;
  body: string;
  image_url: string | null;
  url: string | null;
  is_read: boolean | string;
  read_at: string | null;
  sent_at: string | null;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  imageUrl: string | null;
  /** Куда ведёт уведомление: путь сайта или внешняя ссылка */
  url: string | null;
  isRead: boolean;
  /** ISO 8601 (UTC); форматировать на клиенте */
  sentAt: string | null;
}

const toNotification = (r: NotificationResource): AppNotification => ({
  id: String(r.id),
  title: r.title,
  body: r.body,
  imageUrl: r.image_url || null,
  url: r.url || null,
  isRead: flag(r.is_read),
  sentAt: r.sent_at,
});

export interface NotificationsPage {
  notifications: AppNotification[];
  hasMore: boolean;
}

interface NotificationsResponse {
  data: NotificationResource[];
  meta: { current_page: number; last_page: number };
}

export async function getMyNotifications(page: number, limit: number): Promise<NotificationsPage> {
  const res = await request<NotificationsResponse>(`v1/users/me/notifications?page=${page}&limit=${limit}`);
  return {
    notifications: (res.data ?? []).map(toNotification),
    hasMore: num(res.meta?.current_page) < num(res.meta?.last_page),
  };
}

export async function getUnreadNotificationsCount(): Promise<number> {
  const res = await request<{ unread_count: number | string }>('v1/users/me/notifications/unread-count');
  return num(res.unread_count);
}

export async function markNotificationRead(id: string): Promise<AppNotification> {
  const res = await request<NotificationResource | { data: NotificationResource }>(
    `v1/users/me/notifications/${encodeURIComponent(id)}/read`,
    { method: 'PATCH' },
  );
  return toNotification('data' in res ? res.data : res);
}

export async function markAllNotificationsRead(): Promise<void> {
  await request('v1/users/me/notifications/read-all', { method: 'PATCH' });
}
