// Новости для серверного кода (SSR страницы статьи и generateMetadata): напрямую к бэкенду, минуя BFF-прокси —
// эндпоинт публичный, а относительный /api/backend на сервере недоступен.
// Отдельный файл, чтобы API_BASE_URL не попадал в клиентский бандл через src/api/news.ts.
import { cache } from 'react';
import { API_BASE_URL } from '../lib/apiBase';
import type { NewsArticle } from './news';

// Статья не обязана быть мгновенно свежей — кешируем ответ на 5 минут.
const REVALIDATE_SECONDS = 5 * 60;

export type NewsArticleResult =
  | { status: 'ok'; article: NewsArticle }
  | { status: 'not_found' }
  /** Бэкенд недоступен или ответил ошибкой — страница догружает статью на клиенте с повтором. */
  | { status: 'error' };

// cache — один запрос на рендер, хотя статью читают и generateMetadata, и страница.
export const fetchNewsArticle = cache(async (id: string): Promise<NewsArticleResult> => {
  try {
    const res = await fetch(`${API_BASE_URL}/v1/news/${encodeURIComponent(id)}`, {
      headers: { Accept: 'application/json' },
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (res.status === 404) return { status: 'not_found' };
    if (!res.ok) return { status: 'error' };
    return { status: 'ok', article: await res.json() };
  } catch {
    return { status: 'error' };
  }
});
