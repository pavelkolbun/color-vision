// Базовый клиент к бэкенду. Все запросы идут через BFF-прокси /api/backend
// (src/app/api/backend/[...path]/route.ts), токен живёт в httpOnly-cookie.

export class ApiError extends Error {
  status: number;
  /** Ошибки валидации Laravel: { field: ['сообщение'] } */
  fieldErrors: Record<string, string[]>;
  /** true — запрос не дошёл (нет сети / сервер недоступен) */
  isNetwork: boolean;
  /** Машинный код ошибки бэкенда (error_code), напр. registration_incomplete */
  code?: string;

  constructor(
    message: string,
    status: number,
    fieldErrors: Record<string, string[]> = {},
    isNetwork = false,
    code?: string,
  ) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
    this.isNetwork = isNetwork;
    this.code = code;
  }

  /** Первое сообщение для поля или общее сообщение. */
  firstError(field?: string): string {
    return (field && this.fieldErrors[field]?.[0]) || Object.values(this.fieldErrors)[0]?.[0] || this.message;
  }
}

const NETWORK_MESSAGE = 'Нет подключения к интернету. Проверьте сеть и попробуйте ещё раз.';

// Подписка на 401: контекст сбрасывает сессию (блокировка, смена номера, удаление на другом устройстве).
let onUnauthorized: (() => void) | null = null;
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

/** Пользователь вошёл, но не дозаполнил профиль (нет имени, даты рождения или email). */
export const REGISTRATION_INCOMPLETE = 'registration_incomplete';

// Подписка на registration_incomplete: контекст открывает шаг дорегистрации.
let onRegistrationIncomplete: (() => void) | null = null;
export function setRegistrationIncompleteHandler(handler: (() => void) | null) {
  onRegistrationIncomplete = handler;
}

export async function request<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new ApiError(NETWORK_MESSAGE, 0, {}, true);
  }

  // FormData уходит как есть: boundary в Content-Type браузер ставит сам.
  const isForm = typeof FormData !== 'undefined' && init.body instanceof FormData;
  const hasJson = init.body !== undefined && !isForm;

  let res: Response;
  try {
    res = await fetch(`/api/backend/${path.replace(/^\//, '')}`, {
      method: init.method ?? 'GET',
      headers: hasJson ? { 'Content-Type': 'application/json' } : undefined,
      body: isForm ? (init.body as FormData) : hasJson ? JSON.stringify(init.body) : undefined,
      credentials: 'same-origin',
    });
  } catch {
    throw new ApiError(NETWORK_MESSAGE, 0, {}, true);
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    if (res.status === 401) onUnauthorized?.();
    if (data?.error_code === REGISTRATION_INCOMPLETE) onRegistrationIncomplete?.();
    const message = data?.message || 'Что-то пошло не так. Попробуйте ещё раз.';
    throw new ApiError(message, res.status, data?.errors ?? {}, res.status === 502, data?.error_code);
  }

  return data as T;
}
