'use client';

import React from 'react';
import { Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';

/**
 * Заглушка для гостя на страницах, доступных только после входа.
 * После входа URL не меняется, поэтому страница сама перерисуется с данными — отдельный редирект не нужен.
 */
export const LoginPrompt: React.FC<{ description: string }> = ({ description }) => {
  const { setIsAuthModalOpen } = useApp();
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-20 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-100 text-purple-700">
        <Lock className="h-6 w-6" />
      </div>
      <h1 className="font-display text-lg font-bold text-slate-900">Войдите в аккаунт</h1>
      <p className="mt-2 text-sm text-slate-500">{description}</p>
      <button
        onClick={() => setIsAuthModalOpen(true)}
        className="mt-6 h-btn cursor-pointer rounded-2xl bg-purple-600 px-6 text-sm font-bold text-white shadow-lg shadow-purple-500/25 transition-colors hover:bg-purple-700"
      >
        Войти или зарегистрироваться
      </button>
    </div>
  );
};
