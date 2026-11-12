'use client';

import React from 'react';
import { ArrowRight, Calendar, Newspaper, Pin } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { NewsItem } from '../../types';

const HOME_NEWS_LIMIT = 3;

export const HomeNewsBlock: React.FC = () => {
  const { news, setActiveTab, setSelectedNewsArticle } = useApp();

  const latestNews = news
    .filter((n) => n.status === 'опубликована')
    .sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    })
    .slice(0, HOME_NEWS_LIMIT);

  if (latestNews.length === 0) return null;

  // The article modal lives in NewsSection, so open it on the news page.
  const openArticle = (item: NewsItem) => {
    setSelectedNewsArticle(item);
    setActiveTab('news');
  };

  return (
    <section className="w-full border-b border-slate-200/70 py-8">
      <div className="mx-auto max-w-7xl space-y-4 px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-purple-600 uppercase">
              <Newspaper className="h-4 w-4" />
              <span>Журнал и события бренда</span>
            </div>
            <h2 className="font-display text-xl font-black tracking-tight text-slate-900 sm:text-2xl">Новости</h2>
          </div>
          <button
            onClick={() => setActiveTab('news')}
            className="flex cursor-pointer items-center gap-1 self-end text-xs font-bold text-purple-600 hover:text-purple-700 hover:underline sm:self-auto"
          >
            <span>Все новости</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {latestNews.map((item) => (
            <article
              key={item.id}
              onClick={() => openArticle(item)}
              className="group flex cursor-pointer flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-purple-300"
            >
              {item.image && (
                <div className="relative aspect-[16/9] overflow-hidden bg-slate-100">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {item.isPinned && (
                    <span className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-purple-600 px-2.5 py-1 text-[10px] font-black tracking-wider text-white uppercase">
                      <Pin className="h-3 w-3 fill-current" />
                      Закреплено
                    </span>
                  )}
                </div>
              )}
              <div className="flex flex-1 flex-col space-y-2 p-5">
                <span className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Calendar className="h-3.5 w-3.5 text-purple-600" />
                  {item.date}
                </span>
                <h3 className="line-clamp-2 text-base leading-snug font-bold text-slate-900 transition-colors group-hover:text-purple-600">
                  {item.title}
                </h3>
                <p className="line-clamp-2 text-xs leading-relaxed text-slate-600">{item.shortText}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
