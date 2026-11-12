// Юридические документы: GET /v1/legal — публичный эндпоинт, отдаёт только ссылки на файлы (PDF/DOCX).
// Вызывается из серверных компонентов напрямую к бэкенду, минуя BFF-прокси: токен не нужен,
// а относительный /api/backend на сервере недоступен.
import { API_BASE_URL } from '../lib/apiBase';

export interface LegalLinks {
  privacy_policy_url: string;
  personal_data_processing_consent_url: string;
  user_agreement_url: string;
  marketing_messages_consent_url: string;
  review_publication_consent_url: string;
}

// Документы меняются редко — кешируем ответ на час, чтобы редирект не ждал бэкенд каждый раз.
const REVALIDATE_SECONDS = 60 * 60;

/** Бросает исключение при сетевой ошибке или не-2xx ответе. */
export async function getLegalLinks(): Promise<LegalLinks> {
  const res = await fetch(`${API_BASE_URL}/v1/legal`, {
    headers: { Accept: 'application/json' },
    next: { revalidate: REVALIDATE_SECONDS },
  });
  if (!res.ok) throw new Error(`GET /v1/legal: ${res.status}`);
  return res.json();
}
