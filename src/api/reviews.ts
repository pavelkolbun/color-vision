// Отзывы о товаре: /v1/products/{productId}/reviews (ТЗ 2.8).
import { ApiError, request } from './http';
import { toAttachments, type Attachment } from '../lib/attachments';

/** Опубликованный отзыв (ReviewResource). rating по контракту — строка. */
interface ReviewResource {
  id: string;
  rating: string | null;
  name: string | null;
  text: string | null;
  attachments: unknown[];
  created_at: string | null;
}

/** Собственный отзыв (SubmittedReviewResource): опубликованная редакция + черновик на модерации. */
interface SubmittedReviewResource {
  id: string;
  product_id: string;
  name: string | null;
  status: string | null;
  rating: string | null;
  text: string | null;
  attachments: unknown[];
  submitted_at: string | null;
  published_at: string | null;
  draft_rating: string | null;
  draft_text: string | null;
  draft_attachments: unknown[] | null;
  draft_submitted_at: string | null;
}

interface Paginated<T> {
  data: T[];
  meta: { current_page: number; last_page: number; total: number };
}

export interface ProductReview {
  id: string;
  authorName: string;
  rating: number;
  text: string;
  photos: Attachment[];
  createdAt: string | null;
}

export type MyReviewState = 'moderation' | 'published' | 'rejected';

export interface MyReview {
  id: string;
  /** Что сейчас видит пользователь в форме: черновик, если он есть, иначе текущая редакция. */
  rating: number;
  text: string;
  photos: Attachment[];
  state: MyReviewState;
  /** Опубликована предыдущая редакция, а правка ждёт модерации (ТЗ 2.8). */
  hasPublishedVersion: boolean;
}

export interface ReviewsPage {
  items: ProductReview[];
  page: number;
  lastPage: number;
  total: number;
}

export const REVIEW_TEXT_MAX = 5000;
/** Лимит продукта; бэкенд (StoreReviewRequest.attachments.maxItems) допускает до 6. */
export const REVIEW_PHOTOS_MAX = 5;
/** Лимит размера в контракте не указан — ограничиваем на клиенте, чтобы не гонять заведомо тяжёлые файлы. */
export const REVIEW_PHOTO_MAX_BYTES = 10 * 1024 * 1024;

const toRating = (v: string | number | null | undefined) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(5, Math.max(0, n)) : 0;
};

function toReview(r: ReviewResource): ProductReview {
  return {
    id: String(r.id),
    authorName: r.name?.trim() || 'Покупатель',
    rating: toRating(r.rating),
    text: r.text ?? '',
    photos: toAttachments(r.attachments).filter((a) => a.isImage),
    createdAt: r.created_at,
  };
}

// Значения status в контракте не перечислены — распознаём по ключевым словам,
// а при неизвестном значении опираемся на published_at.
function toState(r: SubmittedReviewResource): MyReviewState {
  const s = (r.status ?? '').toLowerCase();
  if (r.draft_submitted_at || /pending|moderat|review|draft/.test(s)) return 'moderation';
  if (/reject|declin/.test(s)) return 'rejected';
  if (/approv|publish/.test(s) || r.published_at) return 'published';
  return 'moderation';
}

function toMyReview(r: SubmittedReviewResource): MyReview {
  const hasDraft = r.draft_submitted_at != null || r.draft_text != null;
  return {
    id: String(r.id),
    rating: toRating(hasDraft ? (r.draft_rating ?? r.rating) : r.rating),
    text: (hasDraft ? (r.draft_text ?? r.text) : r.text) ?? '',
    photos: toAttachments(hasDraft ? (r.draft_attachments ?? r.attachments) : r.attachments).filter((a) => a.isImage),
    state: toState(r),
    hasPublishedVersion: r.published_at != null,
  };
}

type Wrapped = SubmittedReviewResource | { data: SubmittedReviewResource };
// Laravel-ресурс может прийти как в обёртке data, так и без неё.
const unwrap = (res: Wrapped) => toMyReview('data' in res ? res.data : res);

/** Одобренные отзывы товара, по 20 на страницу. */
export async function getProductReviews(productId: string, page = 1, limit = 20): Promise<ReviewsPage> {
  const res = await request<Paginated<ReviewResource>>(`v1/products/${productId}/reviews?page=${page}&limit=${limit}`);
  return {
    items: (res?.data ?? []).map(toReview),
    page: res?.meta?.current_page ?? page,
    lastPage: res?.meta?.last_page ?? page,
    total: res?.meta?.total ?? 0,
  };
}

/** Собственный отзыв или null, если его нет (бэкенд отвечает 404). */
export async function getMyReview(productId: string): Promise<MyReview | null> {
  try {
    const res = await request<Wrapped | null>(`v1/products/${productId}/reviews/me`);
    return res ? unwrap(res) : null;
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export interface ReviewInput {
  rating: number;
  text: string;
  photos: File[];
}

/** Отправить отзыв на модерацию. Имя бэкенд берёт из профиля. Изменить или удалить отзыв пользователь не может. */
export async function createReview(productId: string, { rating, text, photos }: ReviewInput): Promise<MyReview> {
  const form = new FormData();
  form.append('rating', String(rating));
  form.append('text', text.trim());
  photos.slice(0, REVIEW_PHOTOS_MAX).forEach((f) => form.append('attachments[]', f));
  return unwrap(await request<Wrapped>(`v1/products/${productId}/reviews`, { method: 'POST', body: form }));
}
