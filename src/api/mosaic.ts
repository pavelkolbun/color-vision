// «Мозаика по фото»: /v1/mosaics/*. Справочники открытые, генерации — только для авторизованных.
// Ответы бэкенда уже в camelCase, но значения нормализуем: previewUrls в контракте — произвольный объект,
// а перечня status/step в контракте нет.
import { num } from '../lib/apiValues';
import { request } from './http';

interface MosaicSizeResource {
  id: number;
  title: string;
  widthCm: number;
  heightCm: number;
}

interface MosaicColorSchemeResource {
  id: number;
  title: string;
  imageUrl: string | null;
}

interface MosaicGenerationResource {
  id: string;
  status: string;
  step: string | null;
  code: {
    id: number;
    value: string;
    size: MosaicSizeResource;
    isActive: boolean;
    isExhausted: boolean;
    remainingGenerations: number;
  };
  colorScheme: MosaicColorSchemeResource | null;
  previewUrls: Record<string, unknown> | unknown[] | null;
  selectedImageUrl: string | null;
  email: string | null;
  pdfUrl: string | null;
  deliveryStatus: string | null;
  deliverySentAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  completedAt: string | null;
}

export interface MosaicColorScheme {
  id: number;
  title: string;
  imageUrl: string | null;
}

export interface MosaicGeneration {
  id: string;
  status: string;
  step: string | null;
  code: string;
  size: { title: string; widthCm: number; heightCm: number };
  remainingGenerations: number;
  colorSchemeId: number | null;
  /** Варианты в порядке ключей previewUrls */
  variants: string[];
  selectedImageUrl: string | null;
  email: string | null;
  pdfUrl: string | null;
  deliveryStatus: string | null;
  updatedAt: string | null;
  completedAt: string | null;
}

// previewUrls: { "1": url, ... } или массив; элемент — строка либо объект с url.
function toVariants(raw: MosaicGenerationResource['previewUrls']): string[] {
  if (!raw) return [];
  const entries = Array.isArray(raw)
    ? raw.map((v, i) => [String(i), v] as const)
    : Object.entries(raw).sort(([a], [b]) => num(a) - num(b) || a.localeCompare(b));
  return entries
    .map(([, v]) => (typeof v === 'string' ? v : ((v as { url?: string } | null)?.url ?? '')))
    .filter(Boolean);
}

const toGeneration = (r: MosaicGenerationResource): MosaicGeneration => ({
  id: String(r.id),
  status: r.status ?? '',
  step: r.step,
  code: r.code?.value ?? '',
  size: {
    title: r.code?.size?.title ?? '',
    widthCm: num(r.code?.size?.widthCm) || 30,
    heightCm: num(r.code?.size?.heightCm) || 40,
  },
  remainingGenerations: num(r.code?.remainingGenerations),
  colorSchemeId: r.colorScheme?.id ?? null,
  variants: toVariants(r.previewUrls),
  selectedImageUrl: r.selectedImageUrl || null,
  email: r.email || null,
  pdfUrl: r.pdfUrl || null,
  deliveryStatus: r.deliveryStatus || null,
  updatedAt: r.updatedAt,
  completedAt: r.completedAt,
});

/**
 * Фаза генерации по данным ресурса. Кодов status в контракте нет, поэтому опираемся на заполненность полей,
 * а status используем только для «ошибка» / «идёт обработка» (по корню слова, на случай другого написания).
 */
export type MosaicPhase =
  | 'draft'
  | 'variants_pending'
  | 'variants_failed'
  | 'variants_ready'
  | 'instruction_pending'
  | 'instruction_failed'
  | 'instruction_ready'
  | 'finished';

// Наблюдаемые статусы: created → variants_processing → variants_ready → … → completed (PDF готов, completedAt
// проставлен ещё до /finish). Статус после /finish пока не видели — считаем, что он отличается от completed.
const FAILED_RE = /fail|error/i;
const PENDING_RE = /pend|process|queue|generat|running|progress/i;
const FINISHED_RE = /finish|closed|archiv/i;

export function mosaicPhase(g: MosaicGeneration): MosaicPhase {
  if (FINISHED_RE.test(g.status)) return 'finished';
  const failed = FAILED_RE.test(g.status);
  if (g.pdfUrl) return 'instruction_ready';
  if (g.email) return failed ? 'instruction_failed' : 'instruction_pending';
  if (g.variants.length) return 'variants_ready';
  if (failed) return 'variants_failed';
  if (PENDING_RE.test(g.status)) return 'variants_pending';
  return 'draft';
}

export const isDeliveryFailed = (g: MosaicGeneration) => FAILED_RE.test(g.deliveryStatus ?? '');

export async function fetchColorSchemes(): Promise<MosaicColorScheme[]> {
  const data = await request<MosaicColorSchemeResource[]>('/v1/mosaics/color-schemes');
  return (data ?? []).map((r) => ({ id: r.id, title: r.title, imageUrl: r.imageUrl || null }));
}

/** Текущая или последняя генерация; null — генераций ещё не было (204). */
export async function fetchCurrentGeneration(): Promise<MosaicGeneration | null> {
  const data = await request<MosaicGenerationResource | null>('/v1/mosaics/generations/current');
  return data?.id ? toGeneration(data) : null;
}

export async function fetchGeneration(id: string): Promise<MosaicGeneration> {
  return toGeneration(await request<MosaicGenerationResource>(`/v1/mosaics/generations/${id}`));
}

/** Проверка кода набора и старт генерации. Ошибки кода — 422 с сообщением в errors.code. */
export async function startGeneration(code: string): Promise<MosaicGeneration> {
  return toGeneration(
    await request<MosaicGenerationResource>('/v1/mosaics/generations', { method: 'POST', body: { code } }),
  );
}

const mutate = async (id: string, path: string, method: 'POST' | 'PATCH', body?: unknown) =>
  toGeneration(await request<MosaicGenerationResource>(`/v1/mosaics/generations/${id}/${path}`, { method, body }));

/** Шаги интерфейса, которые сохраняем на бэкенде для восстановления сценария. */
export type MosaicStep = 'style' | 'tips' | 'photo' | 'variants' | 'email' | 'done';

export const saveStep = (id: string, step: MosaicStep) => mutate(id, 'step', 'PATCH', { step });
export const saveColorScheme = (id: string, colorSchemeId: number) =>
  mutate(id, 'color-scheme', 'PATCH', { colorSchemeId });
/** image — data URL (JPEG) уже кадрированной области. */
export const generateVariants = (id: string, image: string) => mutate(id, 'variants', 'POST', { image });
export const retryVariants = (id: string) => mutate(id, 'variants/retry', 'POST');
export const saveSelectedVariant = (id: string, selectedImageUrl: string) =>
  mutate(id, 'selected-variant', 'PATCH', { selectedImageUrl });
export const generateInstruction = (id: string, email: string) => mutate(id, 'instruction', 'POST', { email });
export const retryInstruction = (id: string) => mutate(id, 'instruction/retry', 'POST');
export const finishGeneration = (id: string) => mutate(id, 'finish', 'POST');
