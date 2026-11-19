'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, RefreshCw, WifiOff } from 'lucide-react';
import { getBrands, type Brand } from '../api/brands';
import { ApiError } from '../api/http';
import { catalogPath } from '../lib/catalogFilters';

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string; isNetwork: boolean }
  | { status: 'ready'; brands: Brand[] };

/** /brands — сетка брендов; клик ведёт в каталог с фильтром по бренду. */
export const BrandsSection: React.FC = () => {
  const [state, setState] = useState<LoadState>({ status: 'loading' });

  const load = useCallback(async () => {
    setState({ status: 'loading' });
    try {
      setState({ status: 'ready', brands: await getBrands() });
    } catch (e) {
      const isNetwork = e instanceof ApiError && e.isNetwork;
      const message = e instanceof Error ? e.message : 'Что-то пошло не так. Попробуйте ещё раз.';
      setState({ status: 'error', message, isNetwork });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="animate-in fade-in mx-auto w-full max-w-7xl space-y-6 px-4 py-8 pb-20 sm:px-6">
      <h1 className="font-display text-2xl font-black text-slate-900 sm:text-3xl">Бренды</h1>

      {state.status === 'loading' && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5" aria-busy="true">
          {Array.from({ length: 10 }, (_, i) => (
            <div key={i} className="aspect-square animate-pulse rounded-3xl bg-slate-100" />
          ))}
        </div>
      )}

      {state.status === 'error' && (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-slate-200 bg-white p-8 text-center">
          {state.isNetwork ? (
            <WifiOff className="h-8 w-8 text-slate-400" />
          ) : (
            <AlertCircle className="h-8 w-8 text-slate-400" />
          )}
          <p className="text-sm font-bold text-slate-900">
            {state.isNetwork ? 'Нет подключения к интернету' : 'Не удалось загрузить бренды'}
          </p>
          <p className="max-w-sm text-xs text-slate-500">{state.message}</p>
          <button
            onClick={load}
            className="flex h-btn cursor-pointer items-center gap-1.5 rounded-full bg-purple-600 px-5 text-xs font-bold text-white transition-colors hover:bg-purple-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Повторить</span>
          </button>
        </div>
      )}

      {state.status === 'ready' && state.brands.length === 0 && (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Бренды пока не добавлены.
        </div>
      )}

      {state.status === 'ready' && state.brands.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {state.brands.map((b) => (
            <Link
              key={b.id}
              href={catalogPath({ brand: b.name })}
              className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white transition-colors hover:border-purple-300"
            >
              <div className="flex aspect-square items-center justify-center bg-slate-50 p-4">
                {b.imageUrl ? (
                  <img
                    src={b.imageUrl}
                    alt={b.name}
                    loading="lazy"
                    className="h-full w-full object-contain transition-transform group-hover:scale-105"
                  />
                ) : (
                  // Картинки нет — плашка с первой буквой, чтобы сетка не разваливалась.
                  <span className="font-display text-4xl font-black text-purple-300">{b.name[0].toUpperCase()}</span>
                )}
              </div>
              <div className="truncate px-3 py-2.5 text-center text-sm font-bold text-slate-900 group-hover:text-purple-700">
                {b.name}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
