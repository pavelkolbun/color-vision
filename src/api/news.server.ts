// Новости для серверного кода (generateMetadata): напрямую к бэкенду, минуя BFF-прокси —
// эндпоинт публичный, а относительный /api/backend на сервере недоступен.
// Отдельный файл, чтобы API_BASE_URL не попадал в клиентский бандл через src/api/news.ts.
import { API_BASE_URL } from '../lib/apiBase';
import type { NewsArticle } from './news';

// Превью ссылок не обязано быть мгновенно свежим — кешируем ответ на 5 минут.
const REVALIDATE_SECONDS = 5 * 60;

/** null — новости нет (404) или бэкенд недоступен: метаданные тогда откатываются к общим. */
export async function fetchNewsArticle(id: string): Promise<NewsArticle | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/v1/news/${encodeURIComponent(id)}`, {
      headers: { Accept: 'application/json' },
      next: { revalidate: REVALIDATE_SECONDS },
    });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}
