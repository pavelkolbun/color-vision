/**
 * Путь внутри сайта для ссылки из CMS, или null, если ссылка внешняя/битая.
 * Относительные пути и ссылки на текущий origin открываем роутером, остальное — в новой вкладке.
 */
export function internalPath(url: string, origin: string): string | null {
  if (url.startsWith('/')) return url;
  try {
    const u = new URL(url);
    return u.origin === origin ? u.pathname + u.search + u.hash : null;
  } catch {
    return null;
  }
}
