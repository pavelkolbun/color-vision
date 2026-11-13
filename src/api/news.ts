// Новости: GET /v1/news (лента с пагинацией), GET /v1/news/{id} (полный текст).
import { request } from './http';

// В контракте id — string, а cover_url описан как null (генератор не вывел тип); на деле ждём string | null.
export interface NewsPreview {
  id: string | number;
  title: string;
  cover_url: string | null;
  summary: string;
  /** ISO-дата или null, если не задана */
  published_at: string | null;
}

export interface NewsArticle extends NewsPreview {
  /** HTML из админки бэкенда */
  content_html: string;
}

export interface Paginated<T> {
  data: T[];
  meta: { current_page: number; last_page: number; per_page: number; total: number };
}

/** Лента опубликованных новостей; порядок задаёт бэкенд. */
export function getNews(page = 1, limit = 12): Promise<Paginated<NewsPreview>> {
  return request<Paginated<NewsPreview>>(`/v1/news?page=${page}&limit=${limit}`);
}

export function getNewsArticle(id: string | number): Promise<NewsArticle> {
  return request<NewsArticle>(`/v1/news/${encodeURIComponent(String(id))}`);
}
