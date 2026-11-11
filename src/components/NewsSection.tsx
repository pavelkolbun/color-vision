'use client';

import React from 'react';
import { useApp } from '../context/AppContext';
import { NewsItem } from '../types';
import { Calendar, Eye, Pin, Share2, ArrowRight, X, Newspaper, Sparkles } from 'lucide-react';

export const NewsSection: React.FC = () => {
  const { news, selectedNewsArticle, setSelectedNewsArticle, showToast } = useApp();

  const publishedNews = news
    .filter((n) => n.status === 'опубликована')
    .sort((a, b) => {
      // Pinned news first
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });

  const handleShare = (n: NewsItem) => {
    const url = `https://colorvisionoflife.com/news/${n.id}`;
    navigator.clipboard.writeText(url);
    showToast('Ссылка на новость скопирована!');
  };

  return (
    <div className="animate-in fade-in mx-auto w-full max-w-6xl space-y-8 px-4 py-8 pb-20 sm:px-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-purple-600 uppercase">
            <Newspaper className="h-3.5 w-3.5" />
            <span>Журнал и события бренда</span>
          </div>
          <h1 className="font-display text-2xl font-black text-slate-900 sm:text-4xl">Новости Color Vision of Life</h1>
        </div>
        <div className="text-xs text-slate-500">Следите за новыми палитрами, акциями и релизами технологий</div>
      </div>

      {/* News Feed Grid */}
      {publishedNews.length === 0 ? (
        <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-16 text-center shadow-xs">
          <Newspaper className="mx-auto h-12 w-12 text-slate-400" />
          <h3 className="text-base font-bold text-slate-900">Новостей пока нет</h3>
          <p className="text-xs text-slate-500">Скоро здесь появятся интересные анонсы и мастер-классы.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {publishedNews.map((item) => (
            <article
              key={item.id}
              onClick={() => setSelectedNewsArticle(item)}
              className="group flex cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-purple-300 hover:bg-purple-50/20 hover:shadow-xl"
            >
              {/* Image banner */}
              {item.image && (
                <div className="relative aspect-[16/9] overflow-hidden bg-slate-100">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {item.isPinned && (
                    <span className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-purple-600 px-2.5 py-1 text-[10px] font-black tracking-wider text-white uppercase shadow-md">
                      <Pin className="h-3 w-3 fill-current" />
                      Закреплено
                    </span>
                  )}
                </div>
              )}

              {/* Text content */}
              <div className="flex flex-1 flex-col justify-between space-y-4 p-5 sm:p-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-purple-600" />
                      {item.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="h-3.5 w-3.5" />
                      {item.viewsTotal}
                    </span>
                  </div>

                  <h3 className="line-clamp-2 text-base leading-snug font-bold text-slate-900 transition-colors group-hover:text-purple-600 sm:text-lg">
                    {item.title}
                  </h3>

                  <p className="line-clamp-3 text-xs leading-relaxed text-slate-600">{item.shortText}</p>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="flex items-center gap-1 text-xs font-bold text-purple-600 transition-transform group-hover:translate-x-1">
                    <span>Читать полностью</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleShare(item);
                    }}
                    className="rounded-lg p-1.5 text-slate-400 transition-colors hover:text-purple-600"
                    title="Поделиться новостью"
                  >
                    <Share2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Full Article Modal */}
      {selectedNewsArticle && (
        <div className="animate-in fade-in fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm duration-200">
          <div className="relative my-auto max-h-[90vh] w-full max-w-2xl space-y-6 overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl sm:p-8">
            <button
              onClick={() => setSelectedNewsArticle(null)}
              className="absolute top-5 right-5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-colors hover:bg-slate-200 hover:text-slate-900"
            >
              <X className="h-5 w-5" />
            </button>

            {selectedNewsArticle.image && (
              <div className="aspect-[16/9] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                <img
                  src={selectedNewsArticle.image}
                  alt={selectedNewsArticle.title}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <div className="space-y-2">
              <div className="flex items-center gap-3 text-xs text-slate-400">
                <span>{selectedNewsArticle.date}</span>
                <span>•</span>
                <span>{selectedNewsArticle.viewsTotal} просмотров</span>
              </div>
              <h2 className="font-display text-xl leading-snug font-bold text-slate-900 sm:text-2xl">
                {selectedNewsArticle.title}
              </h2>
            </div>

            <div className="space-y-4 text-xs leading-relaxed text-slate-600 sm:text-sm">
              <p className="font-semibold text-slate-900">{selectedNewsArticle.shortText}</p>
              <p>{selectedNewsArticle.fullText}</p>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 pt-4">
              <button
                onClick={() => handleShare(selectedNewsArticle)}
                className="flex h-btn cursor-pointer items-center gap-2 rounded-xl bg-purple-50 px-4 text-xs font-bold text-purple-700 transition-colors hover:bg-purple-100"
              >
                <Share2 className="h-4 w-4 text-purple-600" />
                <span>Поделиться публикацией</span>
              </button>

              <button
                onClick={() => setSelectedNewsArticle(null)}
                className="h-btn cursor-pointer rounded-xl bg-purple-600 px-4 text-xs font-bold text-white transition-colors hover:bg-purple-700"
              >
                Закрыть
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
