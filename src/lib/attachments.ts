// Разбор вложений из ответов API. Формат элемента в OpenAPI не описан (items: {}):
// принимаем и строку-URL, и объект с url/original_url/src/path.

export interface Attachment {
  url: string;
  name: string;
  isImage: boolean;
}

const IMAGE_EXT = /\.(jpe?g|png|gif|webp|heic|heif|avif|bmp)(\?|#|$)/i;

export function toAttachment(raw: unknown): Attachment | null {
  if (typeof raw === 'string') {
    return {
      url: raw,
      name: decodeURIComponent(raw.split('/').pop()?.split('?')[0] || 'Файл'),
      isImage: IMAGE_EXT.test(raw),
    };
  }
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  const url = [o.url, o.original_url, o.src, o.path].find((x) => typeof x === 'string') as string | undefined;
  if (!url) return null;
  const name = String(o.name ?? o.file_name ?? o.filename ?? url.split('/').pop() ?? 'Файл');
  const mime = String(o.mime ?? o.mime_type ?? o.type ?? '');
  return { url, name, isImage: mime.startsWith('image/') || IMAGE_EXT.test(name) || IMAGE_EXT.test(url) };
}

export const toAttachments = (raw: unknown[] | null | undefined): Attachment[] =>
  (raw ?? []).map(toAttachment).filter(Boolean);
