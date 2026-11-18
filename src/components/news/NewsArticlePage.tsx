'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Calendar, Share2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getNewsArticle, type NewsArticle } from '../../api/news';
import { ApiError } from '../../api/http';
import { LoadErrorBox, toLoadError, type LoadError } from '../LoadErrorBox';
import { formatNewsDate } from '../../lib/news';
import { newsPath } from '../../lib/routes';

type Props = {
  id: string;
  /** Статья, отрендеренная на сервере. null — сервер не достучался до бэкенда, догружаем на клиенте. */
  initialArticle: NewsArticle | null;
};

export const NewsArticlePage: React.FC<Props> = ({ id, initialArticle }) => {
  const { showToast } = useApp();
  const [article, setArticle] = useState<NewsArticle | null>(initialArticle);
  const [error, setError] = useState<LoadError | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setArticle(await getNewsArticle(id));
    } catch (e) {
      setError(
        e instanceof ApiError && e.status === 404
          ? { message: 'Возможно, её сняли с публикации.', isNetwork: false }
          : toLoadError(e),
      );
    }
  }, [id]);

  useEffect(() => {
    if (!initialArticle) load();
  }, [initialArticle, load]);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${newsPath(id)}`);
      showToast('Ссылка на новость скопирована!');
    } catch {
      showToast('Не удалось скопировать ссылку');
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8 pb-20 sm:px-6">
      <Link
        href="/news"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-600 hover:text-purple-700 hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Все новости</span>
      </Link>

      {error && !article && <LoadErrorBox error={error} title="Не удалось открыть новость" onRetry={load} />}

      {!error && !article && (
        <div className="space-y-4" aria-busy="true" aria-label="Загрузка новости">
          <div className="aspect-[16/9] animate-pulse rounded-3xl bg-slate-100" />
          <div className="h-7 w-3/4 animate-pulse rounded-full bg-slate-200" />
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-3 animate-pulse rounded-full bg-slate-100" />
          ))}
        </div>
      )}

      {article && (
        <article className="space-y-6">
          {article.cover_url && (
            <div className="aspect-[16/9] overflow-hidden rounded-3xl border border-slate-200 bg-slate-100">
              <img src={article.cover_url} alt={article.title} className="h-full w-full object-cover" />
            </div>
          )}

          <header className="space-y-2">
            {article.published_at && (
              <time dateTime={article.published_at} className="flex items-center gap-1.5 text-xs text-slate-400">
                <Calendar className="h-3.5 w-3.5 text-purple-600" />
                {formatNewsDate(article.published_at)}
              </time>
            )}
            <h1 className="font-display text-2xl leading-snug font-bold text-slate-900 sm:text-3xl">{article.title}</h1>
          </header>

          {/* HTML приходит из админки бэкенда (доверенный источник); санитайзинг — на стороне бэкенда. */}
          <div
            className="space-y-4 text-sm leading-relaxed text-slate-600 sm:text-base [&_a]:text-purple-600 [&_a]:underline [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-slate-900 [&_h3]:font-bold [&_h3]:text-slate-900 [&_img]:rounded-2xl [&_li]:ml-5 [&_ol]:list-decimal [&_ul]:list-disc"
            dangerouslySetInnerHTML={{ __html: article.content_html }}
          />

          <div className="border-t border-slate-200 pt-4">
            <button
              onClick={handleShare}
              className="flex h-btn cursor-pointer items-center gap-2 rounded-xl bg-purple-50 px-4 text-xs font-bold text-purple-700 transition-colors hover:bg-purple-100"
            >
              <Share2 className="h-4 w-4 text-purple-600" />
              <span>Поделиться публикацией</span>
            </button>
          </div>
        </article>
      )}
    </div>
  );
};
