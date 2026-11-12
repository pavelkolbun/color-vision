'use client';

import React, { useState } from 'react';
import { ArrowRight, ChevronDown, HelpCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const HOME_FAQ_LIMIT = 5;

export const HomeFaqBlock: React.FC = () => {
  const { faqs, setActiveTab } = useApp();
  const [openId, setOpenId] = useState<string | null>(null);

  const items = faqs.flatMap((cat) => cat.items).slice(0, HOME_FAQ_LIMIT);

  if (items.length === 0) return null;

  return (
    <section className="w-full py-8">
      <div className="mx-auto max-w-7xl space-y-4 px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-purple-600 uppercase">
              <HelpCircle className="h-4 w-4" />
              <span>База знаний</span>
            </div>
            <h2 className="font-display text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
              Часто задаваемые вопросы
            </h2>
          </div>
          <button
            onClick={() => setActiveTab('faq')}
            className="flex cursor-pointer items-center gap-1 self-end text-xs font-bold text-purple-600 hover:text-purple-700 hover:underline sm:self-auto"
          >
            <span>Все вопросы</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="space-y-2.5">
          {items.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition-colors hover:border-purple-300"
              >
                <button
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 p-4 text-left text-xs font-bold text-slate-900 transition-colors hover:text-purple-700 sm:p-5 sm:text-sm"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 flex-shrink-0 transition-transform ${isOpen ? 'rotate-180 text-purple-600' : 'text-slate-500'}`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-slate-100 p-4 text-xs leading-relaxed text-slate-600 sm:p-5 sm:text-sm">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
