import { useRouter, useSearchParams } from 'next/navigation';
import { type CatalogUrlFilters, catalogPath, parseCatalogFilters } from '../lib/catalogFilters';

/**
 * Фильтры /catalog из URL. Изменение — router.replace: смена фильтра не должна плодить записи в истории.
 * Требует <Suspense> выше по дереву (useSearchParams).
 */
export function useCatalogFilters() {
  const router = useRouter();
  const params = useSearchParams();
  const filters = parseCatalogFilters(params);

  const setFilters = (patch: Partial<CatalogUrlFilters>) =>
    router.replace(catalogPath({ ...filters, ...patch }), { scroll: false });
  const resetFilters = () => router.replace(catalogPath(), { scroll: false });

  return { filters, setFilters, resetFilters };
}
