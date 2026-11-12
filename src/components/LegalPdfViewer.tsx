'use client';

// Грузить только через LegalPdfViewerLazy: pdf.js обращается к браузерным API (DOMMatrix) при импорте и ломает SSR.

import { useEffect, useRef, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { AlertCircle, Loader2, RotateCw } from 'lucide-react';
import 'react-pdf/dist/Page/TextLayer.css';

pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();

function LegalPdfLoading() {
  return (
    <div className="flex items-center justify-center gap-2 py-24 text-sm text-slate-500">
      <Loader2 className="h-5 w-5 animate-spin text-purple-600" />
      Загружаем документ…
    </div>
  );
}

export function LegalPdfViewer({ file }: { file: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number>();
  const [numPages, setNumPages] = useState(0);
  // Смена ключа пересоздаёт Document — так делаем повтор после ошибки.
  const [attempt, setAttempt] = useState(0);

  // Страницы рендерятся в ширину контейнера: на телефоне без горизонтального скролла.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="w-full">
      {width && (
        <Document
          key={attempt}
          file={file}
          onLoadSuccess={({ numPages }) => setNumPages(numPages)}
          loading={<LegalPdfLoading />}
          error={
            <div className="flex flex-col items-center gap-4 py-24 text-center text-sm text-slate-500">
              <AlertCircle className="h-7 w-7 text-rose-500" />
              Не удалось загрузить документ. Проверьте подключение и попробуйте ещё раз.
              <button
                type="button"
                onClick={() => setAttempt((a) => a + 1)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-purple-700"
              >
                <RotateCw className="h-4 w-4" />
                Повторить
              </button>
            </div>
          }
          className="space-y-4"
        >
          {Array.from({ length: numPages }, (_, i) => (
            <Page
              key={i}
              pageNumber={i + 1}
              width={width}
              // Текстовый слой — чтобы текст можно было выделять и искать; аннотации (ссылки) не нужны.
              renderAnnotationLayer={false}
              loading={null}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </Document>
      )}
    </div>
  );
}
