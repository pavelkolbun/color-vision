'use client';

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { HelpCircle, ChevronDown, ChevronUp, Sparkles, MessageCircleQuestion } from 'lucide-react';

export const FAQSection: React.FC = () => {
  const { faqs, setActiveTab } = useApp();
  const [openItems, setOpenItems] = useState<{ [key: string]: boolean }>({
    'faq-1': true,
    'faq-4': true,
  });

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
      <div className="space-y-8">
        {faqs.map((cat) => (
          <div key={cat.id} className="space-y-3">
            <h2 className="flex items-center gap-2 text-sm font-bold tracking-wider text-purple-800 uppercase sm:text-base">
              <span className="h-2 w-2 rounded-full bg-purple-600" />
              <span>{cat.name}</span>
            </h2>

            <div className="space-y-2.5">
              {cat.items.map((item) => {
                const isOpen = openItems[item.id];
                return (
                  <div
                    key={item.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-colors hover:border-purple-300"
                  >
                    <button
                      onClick={() => toggleItem(item.id)}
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
                      <div className="space-y-3 border-t border-slate-100 p-4 pt-0 text-xs leading-relaxed text-slate-600 sm:p-5 sm:text-sm">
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

      {/* Bottom CTA Box */}
      <div className="space-y-4 rounded-3xl border border-purple-100 bg-gradient-to-r from-purple-50 via-slate-50 to-indigo-50 p-6 text-center shadow-sm sm:p-8">
        <h3 className="text-base font-bold text-slate-900 sm:text-lg">Не нашли ответ на свой вопрос?</h3>
        <p className="mx-auto max-w-md text-xs text-slate-600">
          Наша служба заботы о клиентах ответит в течение 5 минут. Поможем подобрать идеальное фото и настроить палитру!
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => setActiveTab('mosaic_studio')}
            className="flex cursor-pointer items-center gap-1.5 rounded-full bg-purple-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-purple-600/20 transition-all hover:bg-purple-700"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Попробовать генератор</span>
          </button>
          <a
            href="https://t.me/"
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
