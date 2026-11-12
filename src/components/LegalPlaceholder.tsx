import Link from 'next/link';
import { FileText, RotateCw } from 'lucide-react';
import type { LegalPage } from '../lib/legalPages';

const MESSAGES = {
  error: 'Не удалось загрузить документ. Проверьте подключение и попробуйте ещё раз.',
  empty: 'Текст документа готовится и будет опубликован на этой странице позже.',
};

export function LegalPlaceholder({ page, reason }: { page: LegalPage; reason: keyof typeof MESSAGES }) {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-16 pb-24 text-center sm:px-6">
      <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-50 text-purple-600">
        <FileText className="h-7 w-7" />
      </div>
      <h1 className="font-display text-2xl font-black text-slate-900 sm:text-3xl">{page.title}</h1>
      <p className="mt-4 text-sm text-slate-500">{MESSAGES[reason]}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {reason === 'error' && (
          // Обычная ссылка, а не Link: нужен полный запрос страницы заново, без клиентского кеша роутера.
          <a
            href={page.href}
            className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-purple-700"
          >
            <RotateCw className="h-4 w-4" />
            Повторить
          </a>
        )}
        <Link
          href="/"
          className={
            reason === 'error'
              ? 'inline-block rounded-xl bg-slate-100 px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-200'
              : 'inline-block rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-purple-700'
          }
        >
          Вернуться в каталог
        </Link>
      </div>
    </div>
  );
}
