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
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-8 pb-20 space-y-8 animate-in fade-in">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 border border-purple-200 text-xs font-semibold text-purple-700 uppercase tracking-wider">
          <HelpCircle className="w-3.5 h-3.5 text-purple-600" />
          <span>База знаний Color Vision of Life</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black font-display text-slate-900">
          Часто задаваемые вопросы
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Все об алмазной мозаике, 8-значных кодах доступа, палитрах DMC и доставке
        </p>
      </div>

      {/* Categories & Accordions */}
      <div className="space-y-8">
        {faqs.map((cat) => (
          <div key={cat.id} className="space-y-3">
            <h2 className="text-sm sm:text-base font-bold text-purple-800 uppercase tracking-wider flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-purple-600" />
              <span>{cat.name}</span>
            </h2>

            <div className="space-y-2.5">
              {cat.items.map((item) => {
                const isOpen = openItems[item.id];
                return (
                  <div
                    key={item.id}
                    className="border border-slate-200 rounded-2xl overflow-hidden bg-white hover:border-purple-300 transition-colors shadow-xs"
                  >
                    <button
                      onClick={() => toggleItem(item.id)}
                      className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 text-xs sm:text-sm font-bold text-slate-900 hover:text-purple-700 transition-colors cursor-pointer"
                    >
                      <span>{item.question}</span>
                      <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0 text-slate-600">
                        {isOpen ? <ChevronUp className="w-4 h-4 text-purple-600" /> : <ChevronDown className="w-4 h-4" />}
                      </div>
                    </button>

                    {isOpen && (
                      <div className="p-4 sm:p-5 pt-0 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 space-y-3">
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
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-purple-50 via-slate-50 to-indigo-50 border border-purple-100 text-center space-y-4 shadow-sm">
        <h3 className="text-base sm:text-lg font-bold text-slate-900">Не нашли ответ на свой вопрос?</h3>
        <p className="text-xs text-slate-600 max-w-md mx-auto">
          Наша служба заботы о клиентах ответит в течение 5 минут. Поможем подобрать идеальное фото и настроить палитру!
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => setActiveTab('mosaic_studio')}
            className="px-5 py-2.5 rounded-full bg-purple-600 text-white font-bold text-xs hover:bg-purple-700 transition-all cursor-pointer flex items-center gap-1.5 shadow-md shadow-purple-600/20"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Попробовать генератор</span>
          </button>
          <a
            href="https://t.me/"
            target="_blank"
            rel="noreferrer"
            className="px-5 py-2.5 rounded-full bg-white text-slate-700 font-bold text-xs hover:bg-slate-50 transition-all border border-slate-200 flex items-center gap-1.5 shadow-xs"
          >
            <MessageCircleQuestion className="w-3.5 h-3.5 text-sky-500" />
            <span>Написать в Telegram</span>
          </a>
        </div>
      </div>
    </div>
  );
};
