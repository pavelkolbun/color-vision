'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '../context/AppContext';
import { getNews, type NewsPreview } from '../api/news';
import { LoadErrorBox as ErrorBox, toLoadError, type LoadError } from './LoadErrorBox';
import { formatNewsDate } from '../lib/news';
import { newsPath } from '../lib/routes';
import { Calendar, Share2, ArrowRight, Newspaper, Loader2 } from 'lucide-react';

const PAGE_SIZE = 12;

export const NewsSection: React.FC = () => {
  const { showToast } = useApp();
  const router = useRouter();

  // --- Лента ---
  const [items, setItems] = useState<NewsPreview[]>([]);
  const [page, setPage] = useState(0);
  const [lastPage, setLastPage] = useState(1);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState<LoadError | null>(null);

  const loadPage = useCallback(async (nextPage: number) => {
    setListLoading(true);
    setListError(null);
    try {
      const res = await getNews(nextPage, PAGE_SIZE);
      setItems((prev) => (nextPage === 1 ? res.data : [...prev, ...res.data]));
      setPage(res.meta.current_page);
      setLastPage(res.meta.last_page);
    } catch (e) {
      setListError(toLoadError(e));
    } finally {
      setListLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPage(1);
  }, [loadPage]);

  const openArticle = (n: NewsPreview) => router.push(newsPath(n.id));

  const handleShare = async (n: NewsPreview) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${newsPath(n.id)}`);
      showToast('Ссылка на новость скопирована!');
    } catch {
      showToast('Не удалось скопировать ссылку');
    }
  };

  const isFirstLoad = listLoading && items.length === 0;

  return (
    <div className="animate-in fade-in mx-auto w-full max-w-6xl space-y-8 px-4 py-8 pb-20 sm:px-6">
      {/* Header */}
      <h1 className="font-display text-2xl font-black text-slate-900 sm:text-4xl">Новости Color Vision of Life</h1>

      {isFirstLoad && (
        <div
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          aria-busy="true"
          aria-label="Загрузка новостей"
        >
          {[0, 1, 2].map((i) => (
            <div key={i} className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
              <div className="aspect-[16/9] animate-pulse bg-slate-100" />
              <div className="space-y-3 p-5">
                <div className="h-3 w-24 animate-pulse rounded-full bg-slate-200" />
                <div className="h-4 w-3/4 animate-pulse rounded-full bg-slate-200" />
                <div className="h-3 w-full animate-pulse rounded-full bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      )}

      {listError && items.length === 0 && (
        <ErrorBox error={listError} title="Не удалось загрузить новости" onRetry={() => loadPage(1)} />
      )}

      {!listLoading && !listError && items.length === 0 && (
        <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-16 text-center shadow-xs">
          <Newspaper className="mx-auto h-12 w-12 text-slate-400" />
          <h3 className="text-base font-bold text-slate-900">Новостей пока нет</h3>
          <p className="text-xs text-slate-500">Скоро здесь появятся интересные анонсы и мастер-классы.</p>
        </div>
      )}

      {items.length > 0 && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.id}
              onClick={() => openArticle(item)}
              className="group flex cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-purple-300 hover:bg-purple-50/20 hover:shadow-xl"
            >
              {item.cover_url && (
                <div className="relative aspect-[16/9] overflow-hidden bg-slate-100">
                  <img
                    src={item.cover_url}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
              )}

              <div className="flex flex-1 flex-col justify-between space-y-4 p-5 sm:p-6">
                <div className="space-y-2">
                  {item.published_at && (
                    <span className="flex items-center gap-1.5 text-[11px] text-slate-400">
                      <Calendar className="h-3.5 w-3.5 text-purple-600" />
                      {formatNewsDate(item.published_at)}
                    </span>
                  )}

                  <h3 className="line-clamp-2 text-base leading-snug font-bold text-slate-900 transition-colors group-hover:text-purple-600 sm:text-lg">
                    {item.title}
                  </h3>

                  <p className="line-clamp-3 text-xs leading-relaxed text-slate-600">{item.summary}</p>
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

      {/* Догрузка следующей страницы */}
      {items.length > 0 && listError && (
        <ErrorBox error={listError} title="Не удалось загрузить новости" onRetry={() => loadPage(page + 1)} />
      )}
      {items.length > 0 && !listError && page < lastPage && (
        <div className="flex justify-center">
          <button
            onClick={() => loadPage(page + 1)}
            disabled={listLoading}
            className="flex h-btn cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white px-6 text-xs font-bold text-slate-700 transition-colors hover:border-purple-300 hover:text-purple-700 disabled:cursor-default disabled:opacity-60"
          >
            {listLoading && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>Показать ещё</span>
          </button>
        </div>
      )}
    </div>
  );
};
