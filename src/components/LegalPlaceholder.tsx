import Link from 'next/link';
import { FileText } from 'lucide-react';

export function LegalPlaceholder({ title }: { title: string }) {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-16 pb-24 text-center sm:px-6">
      <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-50 text-purple-600">
        <FileText className="h-7 w-7" />
      </div>
      <h1 className="font-display text-2xl font-black text-slate-900 sm:text-3xl">{title}</h1>
      <p className="mt-4 text-sm text-slate-500">
        Текст документа готовится и будет опубликован на этой странице позже.
      </p>
      <Link
        href="/"
        className="mt-8 inline-block rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-purple-700"
      >
        Вернуться в каталог
      </Link>
    </div>
  );
}
