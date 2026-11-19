'use client';

import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const LogoutConfirmModal: React.FC = () => {
  const { isLogoutConfirmOpen, setIsLogoutConfirmOpen, logoutUser } = useApp();
  const close = () => setIsLogoutConfirmOpen(false);

  useEffect(() => {
    if (!isLogoutConfirmOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setIsLogoutConfirmOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isLogoutConfirmOpen, setIsLogoutConfirmOpen]);

  if (!isLogoutConfirmOpen) return null;

  return (
    <div
      className="animate-in fade-in fixed inset-0 z-60 flex scroll-contained justify-center bg-black/60 p-3 backdrop-blur-sm duration-150 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-confirm-title"
      aria-describedby="logout-confirm-text"
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className="relative my-auto w-full max-w-md space-y-4 rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={close}
          aria-label="Закрыть"
          className="absolute top-5 right-5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-800"
        >
          <X className="h-4 w-4" />
        </button>

        <h2 id="logout-confirm-title" className="px-10 text-center font-display text-lg font-black">
          Выйти из аккаунта?
        </h2>

        <p id="logout-confirm-text" className="text-center text-sm leading-relaxed text-slate-600">
          Вы уверены, что хотите выйти? Все несохранённые изменения будут потеряны.
        </p>

        <div className="flex gap-2 pt-2">
          <button
            type="button"
            onClick={close}
            autoFocus
            className="h-btn flex-1 cursor-pointer rounded-btn bg-slate-100 px-4 text-xs font-extrabold text-slate-700 transition-colors hover:bg-slate-200 sm:text-sm"
          >
            Отмена
          </button>
          <button
            type="button"
            onClick={logoutUser}
            className="h-btn flex-1 cursor-pointer rounded-btn bg-purple-600 px-4 text-xs font-extrabold text-white transition-colors hover:bg-purple-700 sm:text-sm"
          >
            Выйти
          </button>
        </div>
      </div>
    </div>
  );
};
