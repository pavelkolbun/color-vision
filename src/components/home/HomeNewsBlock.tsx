'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Calendar, Newspaper } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getNews, type NewsPreview } from '../../api/news';
import { formatNewsDate } from '../../lib/news';
import { newsPath } from '../../lib/routes';

const HOME_NEWS_LIMIT = 3;

export const HomeNewsBlock: React.FC = () => {
  const { setActiveTab, authStatus } = useApp();
  const router = useRouter();
  // null — ещё грузится; при ошибке блок просто не показываем: это тизер, а не основной контент.
  const [latestNews, setLatestNews] = useState<NewsPreview[] | null>(null);

  // Бэкенд отдаёт новости только авторизованным — гостю блок не показываем.
  useEffect(() => {
    if (authStatus !== 'authed') {
      setLatestNews(null);
      return;
    }
    let cancelled = false;
    getNews(1, HOME_NEWS_LIMIT)
      .then((res) => !cancelled && setLatestNews(res.data))
      .catch(() => !cancelled && setLatestNews([]));
    return () => {
      cancelled = true;
    };
  }, [authStatus]);

  if (!latestNews || latestNews.length === 0) return null;

  const openArticle = (item: NewsPreview) => router.push(newsPath(item.id));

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
              {item.cover_url && (
                <div className="relative aspect-[16/9] overflow-hidden bg-slate-100">
                  <img
                    src={item.cover_url}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
              )}
              <div className="flex flex-1 flex-col space-y-2 p-5">
                {item.published_at && (
                  <span className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <Calendar className="h-3.5 w-3.5 text-purple-600" />
                    {formatNewsDate(item.published_at)}
                  </span>
                )}
                <h3 className="line-clamp-2 text-base leading-snug font-bold text-slate-900 transition-colors group-hover:text-purple-600">
                  {item.title}
                </h3>
                <p className="line-clamp-2 text-xs leading-relaxed text-slate-600">{item.summary}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
