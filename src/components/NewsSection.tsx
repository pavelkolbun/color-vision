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
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 pb-20 space-y-8 animate-in fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="text-xs font-semibold text-purple-600 uppercase tracking-wider flex items-center gap-1.5 mb-1">
            <Newspaper className="w-3.5 h-3.5" />
            <span>Журнал и события бренда</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black font-display text-slate-900">
            Новости Color Vision of Life
          </h1>
        </div>
        <div className="text-xs text-slate-500">
          Следите за новыми палитрами, акциями и релизами технологий
        </div>
      </div>

      {/* News Feed Grid */}
      {publishedNews.length === 0 ? (
        <div className="p-16 rounded-3xl bg-white border border-slate-200 text-center space-y-3 shadow-xs">
          <Newspaper className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">Новостей пока нет</h3>
          <p className="text-xs text-slate-500">Скоро здесь появятся интересные анонсы и мастер-классы.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {publishedNews.map((item) => (
            <article
              key={item.id}
              onClick={() => setSelectedNewsArticle(item)}
              className="group bg-white hover:bg-purple-50/20 rounded-3xl border border-slate-200/90 hover:border-purple-300 overflow-hidden transition-all duration-300 flex flex-col justify-between shadow-xs hover:shadow-xl cursor-pointer hover:-translate-y-1"
            >
              {/* Image banner */}
              {item.image && (
                <div className="relative aspect-[16/9] overflow-hidden bg-slate-100">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {item.isPinned && (
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-purple-600 text-white text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-md">
                      <Pin className="w-3 h-3 fill-current" />
                      Закреплено
                    </span>
                  )}
                </div>
              )}

              {/* Text content */}
              <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-purple-600" />
                      {item.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" />
                      {item.viewsTotal}
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-purple-600 transition-colors leading-snug line-clamp-2">
                    {item.title}
                  </h3>

                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                    {item.shortText}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-purple-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    <span>Читать полностью</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleShare(item);
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-purple-600 transition-colors"
                    title="Поделиться новостью"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Full Article Modal */}
      {selectedNewsArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 my-auto max-h-[90vh] overflow-y-auto text-slate-900">
            <button
              onClick={() => setSelectedNewsArticle(null)}
              className="absolute top-5 right-5 w-9 h-9 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center hover:bg-slate-200 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {selectedNewsArticle.image && (
              <div className="aspect-[16/9] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
                <img
                  src={selectedNewsArticle.image}
                  alt={selectedNewsArticle.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="space-y-2">
              <div className="flex items-center gap-3 text-xs text-slate-400">
                <span>{selectedNewsArticle.date}</span>
                <span>•</span>
                <span>{selectedNewsArticle.viewsTotal} просмотров</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900 leading-snug">
                {selectedNewsArticle.title}
              </h2>
            </div>

            <div className="text-xs sm:text-sm text-slate-600 leading-relaxed space-y-4">
              <p className="font-semibold text-slate-900">{selectedNewsArticle.shortText}</p>
              <p>{selectedNewsArticle.fullText}</p>
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
              <button
                onClick={() => handleShare(selectedNewsArticle)}
                className="px-4 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Share2 className="w-4 h-4 text-purple-600" />
                <span>Поделиться публикацией</span>
              </button>

              <button
                onClick={() => setSelectedNewsArticle(null)}
                className="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold hover:bg-purple-700 transition-colors cursor-pointer"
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
