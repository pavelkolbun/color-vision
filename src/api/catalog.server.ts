// Товар для серверного кода (generateMetadata страницы товара): напрямую к бэкенду, минуя BFF-прокси —
// эндпоинт публичный, а относительный /api/backend на сервере недоступен. Отдельный файл, как news.server.ts,
// чтобы API_BASE_URL не попадал в клиентский бандл.
import { cache } from 'react';
import { API_BASE_URL } from '../lib/apiBase';
import type { Product } from '../types';
import { type ProductResource, toProduct } from './catalog';

const REVALIDATE_SECONDS = 5 * 60;

/** null — товара нет или бэкенд недоступен: метаданные тогда общие, страница сама покажет состояние. */
export const fetchProduct = cache(async (id: string): Promise<Product | null> => {
  try {
    const res = await fetch(`${API_BASE_URL}/v1/products/${encodeURIComponent(id)}`, {
      headers: { Accept: 'application/json' },
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!res.ok) return null;
    return toProduct((await res.json()) as ProductResource);
  } catch {
    return null;
  }
});
