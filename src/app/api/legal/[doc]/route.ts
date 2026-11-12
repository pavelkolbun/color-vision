// Отдаёт файл юридического документа со своего origin. Бэкенд ставит X-Frame-Options: SAMEORIGIN
// и не отдаёт CORS, поэтому pdf.js в браузере не может скачать файл напрямую.
// Проксируем только документы из справочника — это не открытый прокси на произвольный URL.
import { getLegalLinks } from '../../../../api/legal';
import { LEGAL_PAGES, type LegalPageKey } from '../../../../lib/legalPages';

const DAY = 60 * 60 * 24;

export async function GET(_request: Request, { params }: { params: Promise<{ doc: string }> }) {
  const { doc } = await params;
  if (!Object.hasOwn(LEGAL_PAGES, doc)) return new Response('Not found', { status: 404 });
  const page = LEGAL_PAGES[doc as LegalPageKey];

  let upstream: Response;
  try {
    const url = (await getLegalLinks())[page.field];
    if (!url) return new Response('Not found', { status: 404 });
    upstream = await fetch(url, { next: { revalidate: DAY } });
  } catch {
    return new Response('Bad gateway', { status: 502 });
  }
  if (!upstream.ok) return new Response('Bad gateway', { status: 502 });

  return new Response(upstream.body, {
    headers: {
      'Content-Type': upstream.headers.get('content-type') ?? 'application/octet-stream',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
