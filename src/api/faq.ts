// FAQ: GET /v1/faq — публичный эндпоинт, токен не нужен.
import { request } from './http';

// В контракте id — string, фактически бэкенд отдаёт числа. Принимаем оба варианта.
export interface FaqQuestion {
  id: string | number;
  question: string;
  answer: string;
}

export interface FaqCategory {
  id: string | number;
  name: string;
  questions: FaqQuestion[];
}

/** Категории с вопросами; бэкенд отдаёт только опубликованные и уже в нужном порядке. */
export function getFaq(): Promise<FaqCategory[]> {
  return request<FaqCategory[]>('/v1/faq');
}
