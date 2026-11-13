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
// summary приходит из админки с лишними переводами строк по краям и внутри — приводим к одному абзацу.
function normalize<T extends NewsPreview>(n: T): T {
  return { ...n, summary: (n.summary ?? '').replace(/\s+/g, ' ').trim() };
}

/** Лента опубликованных новостей; порядок задаёт бэкенд. Доступна гостю. */
export async function getNews(page = 1, limit = 12): Promise<Paginated<NewsPreview>> {
  const res = await request<Paginated<NewsPreview>>(`/v1/news?page=${page}&limit=${limit}`);
  return { ...res, data: res.data.map(normalize) };
}

export async function getNewsArticle(id: string | number): Promise<NewsArticle> {
  return normalize(await request<NewsArticle>(`/v1/news/${encodeURIComponent(String(id))}`));
}
