'use client';

import { useCallback, useEffect, useState } from 'react';
import { getMyOrders, type OrderPreview } from '../api/orders';
import { toLoadError, type LoadError } from '../components/LoadErrorBox';

const PAGE_SIZE = 20;

/** Постраничная загрузка заказов. enabled=false — пользователь не авторизован, запрос не шлём. */
export function useMyOrders(enabled: boolean) {
  const [orders, setOrders] = useState<OrderPreview[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState<number | null>(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<LoadError | null>(null);

  const loadPage = useCallback(async (nextPage: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getMyOrders(nextPage, PAGE_SIZE);
      setOrders((prev) => (nextPage === 1 ? res.orders : [...prev, ...res.orders]));
      setPage(nextPage);
      setHasMore(res.hasMore);
      setTotal(res.total);
    } catch (e) {
      setError(toLoadError(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (enabled) loadPage(1);
    else {
      setOrders([]);
      setPage(0);
      setHasMore(false);
      setTotal(null);
    }
  }, [enabled, loadPage]);

  return {
    orders,
    loading,
    error,
    hasMore,
    total,
    /** Следующая страница; после ошибки — повтор той же (page не сдвигается). */
    loadMore: () => loadPage(page + 1),
  };
}
