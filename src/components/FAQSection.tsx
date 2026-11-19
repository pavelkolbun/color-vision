'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { getFaq, type FaqCategory } from '../api/faq';
import { ApiError } from '../api/http';
import { SUPPORT_LINKS } from '../lib/social';
import {
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Sparkles,
  MessageCircleQuestion,
  RefreshCw,
  WifiOff,
  AlertCircle,
} from 'lucide-react';

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string; isNetwork: boolean }
  | { status: 'ready'; categories: FaqCategory[] };

export const FAQSection: React.FC = () => {
  const { setActiveTab } = useApp();
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({});

  const load = useCallback(async () => {
    setState({ status: 'loading' });
    try {
      const categories = (await getFaq()).filter((cat) => cat.questions.length > 0);
      // По умолчанию раскрыт первый вопрос каждой категории.
      setOpenItems(Object.fromEntries(categories.map((cat) => [String(cat.questions[0].id), true])));
      setState({ status: 'ready', categories });
    } catch (e) {
      const isNetwork = e instanceof ApiError && e.isNetwork;
      const message = e instanceof Error ? e.message : 'Что-то пошло не так. Попробуйте ещё раз.';
      setState({ status: 'error', message, isNetwork });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleItem = (id: string) => {
    setOpenItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="animate-in fade-in mx-auto w-full max-w-4xl space-y-8 px-4 py-8 pb-20 sm:px-6">
      {/* Header */}
      <div className="mx-auto max-w-2xl space-y-2 text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-purple-200 bg-purple-50 px-3 py-1 text-xs font-semibold tracking-wider text-purple-700 uppercase">
          <HelpCircle className="h-3.5 w-3.5 text-purple-600" />
          <span>База знаний Color Vision of Life</span>
        </div>
        <h1 className="font-display text-2xl font-black text-slate-900 sm:text-4xl">Часто задаваемые вопросы</h1>
        <p className="text-xs text-slate-500 sm:text-sm">
          Все об алмазной мозаике, 8-значных кодах доступа, палитрах DMC и доставке
        </p>
      </div>

      {/* Categories & Accordions */}
      {state.status === 'loading' && (
        <div className="space-y-8" aria-busy="true" aria-label="Загрузка вопросов">
          {[0, 1].map((i) => (
            <div key={i} className="space-y-3">
              <div className="h-4 w-48 animate-pulse rounded-full bg-slate-200" />
              {[0, 1, 2].map((j) => (
                <div key={j} className="h-14 animate-pulse rounded-2xl bg-slate-100" />
              ))}
            </div>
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
            {state.isNetwork ? 'Нет подключения к интернету' : 'Не удалось загрузить вопросы'}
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

      {state.status === 'ready' && state.categories.length === 0 && (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Вопросов пока нет. Напишите нам — ответим лично.
        </div>
      )}

      {state.status === 'ready' && state.categories.length > 0 && (
        <div className="space-y-8">
          {state.categories.map((cat) => (
            <div key={cat.id} className="space-y-3">
              <h2 className="flex items-center gap-2 text-sm font-bold tracking-wider text-purple-800 uppercase sm:text-base">
                <span className="h-2 w-2 rounded-full bg-purple-600" />
                <span>{cat.name}</span>
              </h2>

              <div className="space-y-2.5">
                {cat.questions.map((item) => {
                  const id = String(item.id);
                  const isOpen = openItems[id];
                  return (
                    <div
                      key={id}
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-colors hover:border-purple-300"
                    >
                      <button
                        onClick={() => toggleItem(id)}
                        aria-expanded={!!isOpen}
                        className="flex w-full cursor-pointer items-center justify-between gap-4 p-4 text-left text-xs font-bold text-slate-900 transition-colors hover:text-purple-700 sm:p-5 sm:text-sm"
                      >
                        <span>{item.question}</span>
                        <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                          {isOpen ? (
                            <ChevronUp className="h-4 w-4 text-purple-600" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </div>
                      </button>

                      {isOpen && (
                        <div className="space-y-3 border-t border-slate-100 p-4 pt-0 text-xs leading-relaxed whitespace-pre-line text-slate-600 sm:p-5 sm:text-sm">
                          <p>{item.answer}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bottom CTA Box */}
      <div className="space-y-4 rounded-3xl border border-purple-100 bg-gradient-to-r from-purple-50 via-slate-50 to-indigo-50 p-6 text-center shadow-sm sm:p-8">
        <h3 className="text-base font-bold text-slate-900 sm:text-lg">Не нашли ответ на свой вопрос?</h3>
        <p className="mx-auto max-w-md text-xs text-slate-600">
          Наша служба заботы о клиентах ответит в течение 5 минут. Поможем подобрать идеальное фото и настроить палитру!
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => setActiveTab('mosaic_studio')}
            className="flex h-btn cursor-pointer items-center gap-1.5 rounded-full bg-purple-600 px-5 text-xs font-bold text-white shadow-md shadow-purple-600/20 transition-all hover:bg-purple-700"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Попробовать генератор</span>
          </button>
          <a
            href={SUPPORT_LINKS.telegram}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 shadow-xs transition-all hover:bg-slate-50"
          >
            <MessageCircleQuestion className="h-3.5 w-3.5 text-sky-500" />
            <span>Написать в Telegram</span>
          </a>
        </div>
      </div>
    </div>
  );
};
