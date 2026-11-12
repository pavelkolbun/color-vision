'use client';

// ssr: false допустим только в клиентском компоненте, поэтому отдельная обёртка.
// Заодно pdf.js (~1 МБ) попадает в отдельный чанк и грузится только на юридических страницах.
import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';

export const LegalPdfViewerLazy = dynamic(() => import('./LegalPdfViewer').then((m) => m.LegalPdfViewer), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center gap-2 py-24 text-sm text-slate-500">
      <Loader2 className="h-5 w-5 animate-spin text-purple-600" />
      Загружаем документ…
    </div>
  ),
});
