// Серверный компонент: показывает документ из /v1/legal прямо на странице.
// PDF рендерим через pdf.js; прочие форматы (DOCX) браузер не покажет — отдаём редиректом на скачивание.
import { redirect } from 'next/navigation';
import { Download } from 'lucide-react';
import { getLegalLinks } from '../api/legal';
import { LEGAL_PAGES, legalFileUrl, type LegalPageKey } from '../lib/legalPages';
import { LegalPlaceholder } from './LegalPlaceholder';
import { LegalPdfViewerLazy } from './LegalPdfViewerLazy';

export async function LegalDocumentPage({ pageKey }: { pageKey: LegalPageKey }) {
  const page = LEGAL_PAGES[pageKey];
  let url: string | undefined;
  try {
    url = (await getLegalLinks())[page.field] || undefined;
  } catch {
    return <LegalPlaceholder page={page} reason="error" />;
  }
  if (!url) return <LegalPlaceholder page={page} reason="empty" />;
  // redirect бросает исключение — вызываем вне try.
  if (!/\.pdf($|\?)/i.test(url)) redirect(url);

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 pb-24 sm:px-6 sm:py-12">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="font-display text-2xl font-black text-slate-900 sm:text-3xl">{page.title}</h1>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-200"
        >
          <Download className="h-4 w-4" />
          Скачать PDF
        </a>
      </div>
      <LegalPdfViewerLazy file={legalFileUrl(pageKey)} />
    </div>
  );
}
