import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CatalogListView } from '../../components/CatalogListView';

export const metadata: Metadata = { title: 'Каталог' };

// Фильтры читаются из query-строки (useSearchParams) — до гидрации показываем скелетон сетки.
function CatalogFallback() {
  return (
    <div
      className="mx-auto grid max-w-7xl grid-cols-1 gap-5 px-4 pt-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-3"
      aria-busy="true"
    >
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-slate-200/70" />
      ))}
    </div>
  );
}

export default function CatalogPage() {
  return (
    <Suspense fallback={<CatalogFallback />}>
      <CatalogListView />
    </Suspense>
  );
}
