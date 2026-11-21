// Чат с поддержкой: /v1/users/me/support-chat. Realtime в API нет — новые сообщения забираются опросом.
import { request } from './http';
import { toAttachments, type Attachment } from '../lib/attachments';

export const SUPPORT_MESSAGE_MAX_LENGTH = 2000;
export const SUPPORT_MAX_ATTACHMENTS = 5;
export const SUPPORT_MAX_FILE_BYTES = 50 * 1024 * 1024;

interface SupportMessageResource {
  id: string | number;
  author: string;
  name: string;
  body: string | null;
  // Формат элемента в OpenAPI не описан (items: {}): разбираем и строку-URL, и объект.
  attachments: unknown[] | null;
  created_at: string | null;
}

interface SupportChatResource {
  status: string;
  created_at: string | null;
  messages: SupportMessageResource[];
  next_cursor: string | null;
}

interface SupportMessagesResponse {
  data: SupportMessageResource[];
  meta: { next_cursor: string | null };
}

export type SupportAttachment = Attachment;

/** Кто написал: user — текущий пользователь, bot — арт-бот, support — оператор. */
export type SupportAuthor = 'user' | 'bot' | 'support';

export interface SupportMessage {
  id: string;
  author: SupportAuthor;
  name: string;
  body: string;
  attachments: SupportAttachment[];
  /** ISO 8601 (UTC) */
  createdAt: string | null;
}

export interface SupportChat {
  status: string;
  messages: SupportMessage[];
  /** Курсор на более старые сообщения; null — история загружена целиком */
  nextCursor: string | null;
}

// Значения author в контракте не перечислены; всё, что не пользователь и не бот, считаем оператором.
function toAuthor(v: string): SupportAuthor {
  const a = String(v).toLowerCase();
  if (a === 'user' || a === 'client' || a === 'customer') return 'user';
  if (a === 'bot' || a === 'system') return 'bot';
  return 'support';
}

const toMessage = (r: SupportMessageResource): SupportMessage => ({
  id: String(r.id),
  author: toAuthor(r.author),
  name: r.name ?? '',
  body: r.body ?? '',
  attachments: toAttachments(r.attachments),
  createdAt: r.created_at,
});

const unwrap = <T>(res: T | { data: T }): T =>
  res && typeof res === 'object' && 'data' in res && !Array.isArray(res) ? (res as { data: T }).data : (res as T);

/** Чат с последними сообщениями. Используется и для первой загрузки, и для опроса. */
export async function getSupportChat(limit = 50): Promise<SupportChat> {
  const res = unwrap(
    await request<SupportChatResource | { data: SupportChatResource }>(`v1/users/me/support-chat?limit=${limit}`),
  );
  return {
    status: res.status,
    messages: (res.messages ?? []).map(toMessage),
    nextCursor: res.next_cursor ?? null,
  };
}

/** Более старые сообщения по курсору. */
export async function getSupportMessages(
  cursor: string,
  limit = 50,
): Promise<{ messages: SupportMessage[]; nextCursor: string | null }> {
  const res = await request<SupportMessagesResponse>(
    `v1/users/me/support-chat/messages?cursor=${encodeURIComponent(cursor)}&limit=${limit}`,
  );
  return { messages: (res.data ?? []).map(toMessage), nextCursor: res.meta?.next_cursor ?? null };
}

export async function sendSupportMessage(body: string, files: File[]): Promise<SupportMessage> {
  const form = new FormData();
  if (body.trim()) form.append('body', body.trim());
  files.forEach((f) => form.append('attachments[]', f));
  const res = await request<SupportMessageResource | { data: SupportMessageResource }>(
    'v1/users/me/support-chat/messages',
    {
      method: 'POST',
      body: form,
    },
  );
  return toMessage(unwrap(res));
}

// Форматы вложений — по ответу валидации бэкенда (в OpenAPI не описаны).
export const SUPPORT_ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'heic', 'heif', 'mp4', 'mov'] as const;
/** Значение для <input accept>: расширения надёжнее MIME (HEIC в браузерах часто без type). */
export const SUPPORT_ACCEPT = SUPPORT_ALLOWED_EXTENSIONS.map((e) => `.${e}`).join(',');

export const isAllowedSupportFile = (f: File) =>
  (SUPPORT_ALLOWED_EXTENSIONS as readonly string[]).includes(f.name.split('.').pop()?.toLowerCase() ?? '');
