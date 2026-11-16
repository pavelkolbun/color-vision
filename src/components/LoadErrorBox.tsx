'use client';

import React from 'react';
import { AlertCircle, RefreshCw, WifiOff } from 'lucide-react';
import { ApiError } from '../api/http';

export type LoadError = { message: string; isNetwork: boolean };

export function toLoadError(e: unknown): LoadError {
  return {
    message: e instanceof Error ? e.message : 'Что-то пошло не так. Попробуйте ещё раз.',
    isNetwork: e instanceof ApiError && e.isNetwork,
  };
}

/** Состояния «ошибка» / «нет сети» с кнопкой повтора. */
export const LoadErrorBox: React.FC<{ error: LoadError; title: string; onRetry: () => void }> = ({
  error,
  title,
  onRetry,
}) => (
  <div className="flex flex-col items-center gap-3 rounded-3xl border border-slate-200 bg-white p-8 text-center">
    {error.isNetwork ? (
      <WifiOff className="h-8 w-8 text-slate-400" />
    ) : (
      <AlertCircle className="h-8 w-8 text-slate-400" />
    )}
    <p className="text-sm font-bold text-slate-900">{error.isNetwork ? 'Нет подключения к интернету' : title}</p>
    <p className="max-w-sm text-xs text-slate-500">{error.message}</p>
    <button
      onClick={onRetry}
      className="flex h-btn cursor-pointer items-center gap-1.5 rounded-full bg-purple-600 px-5 text-xs font-bold text-white transition-colors hover:bg-purple-700"
    >
      <RefreshCw className="h-3.5 w-3.5" />
      <span>Повторить</span>
    </button>
  </div>
);
