'use client';

import { useEffect, useRef, useState } from 'react';
import type { Product } from '../types';
import { toLoadError, type LoadError } from '../components/LoadErrorBox';

/**
 * Загружает список товаров (вкладки профиля: избранное, вишлист, лист ожидания), пока enabled.
 * Состав списка ведёт контекст (useServerIdList); здесь — только полные данные для отображения.
 */
export function useProductList(load: () => Promise<Product[]>, enabled: boolean) {
  const [items, setItems] = useState<Product[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState<LoadError | null>(null);
  const seq = useRef(0);

  const reload = () => {
    const s = ++seq.current;
    setStatus('loading');
    setError(null);
    load()
      .then((list) => {
        if (s !== seq.current) return;
        setItems(list);
        setStatus('ready');
      })
      .catch((e) => {
        if (s !== seq.current) return;
        setError(toLoadError(e));
        setStatus('error');
      });
  };

  useEffect(() => {
    if (enabled) reload();
    else seq.current++;
  }, [enabled]);

  return { items, status, error, reload };
}
