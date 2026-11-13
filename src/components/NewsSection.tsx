'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useApp } from '../context/AppContext';
import { getNews, getNewsArticle, type NewsArticle, type NewsPreview } from '../api/news';
import { ApiError } from '../api/http';
import { formatNewsDate } from '../lib/news';
import { newsPath, pathToNewsId } from '../lib/routes';
import { Calendar, Share2, ArrowRight, X, Newspaper, RefreshCw, WifiOff, AlertCircle, Loader2 } from 'lucide-react';

const PAGE_SIZE = 12;

type LoadError = { message: string; isNetwork: boolean };

function toLoadError(e: unknown): LoadError {
  return {
    message: e instanceof Error ? e.message : 'Что-то пошло не так. Попробуйте ещё раз.',
    isNetwork: e instanceof ApiError && e.isNetwork,
  };
}

const ErrorBox: React.FC<{ error: LoadError; title: string; onRetry: () => void }> = ({ error, title, onRetry }) => (
  <div className="flex flex-col items-center gap-3 rounded-3xl border border-slate-200 bg-white p-8 text-center">
    {error.isNetwork ? (
      <WifiOff className="h-8 w-8 text-slate-400" />
    ) : (
      <AlertCircle className="h-8 w-8 text-slate-400" />
    )}
    <p className="text-sm font-bold text-slate-900">{error.isNetwork ? 'Нет подключения к интернету' : title}</p>
    <p className="max-w-sm text-xs text-slate-500">{error.message}</p>
    <button
      onClick={onRetry}
      className="flex h-btn cursor-pointer items-center gap-1.5 rounded-full bg-purple-600 px-5 text-xs font-bold text-white transition-colors hover:bg-purple-700"
    >
      <RefreshCw className="h-3.5 w-3.5" />
      <span>Повторить</span>
    </button>
  </div>
);

export const NewsSection: React.FC = () => {
  const { showToast, authStatus, setIsAuthModalOpen } = useApp();
  // Бэкенд отдаёт новости только авторизованным (401 для гостя).
  const isAuthed = authStatus === 'authed';
  const router = useRouter();
  const articleId = pathToNewsId(usePathname());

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
    if (isAuthed) loadPage(1);
  }, [isAuthed, loadPage]);

  // --- Статья (открывается по /news/{id}) ---
  const [article, setArticle] = useState<NewsArticle | null>(null);
  const [articleError, setArticleError] = useState<LoadError | null>(null);

  const loadArticle = useCallback(async (id: string) => {
    setArticle(null);
    setArticleError(null);
    try {
      setArticle(await getNewsArticle(id));
    } catch (e) {
      setArticleError(
        e instanceof ApiError && e.status === 404
          ? { message: 'Возможно, её сняли с публикации.', isNetwork: false }
          : toLoadError(e),
      );
    }
  }, []);

  useEffect(() => {
    if (articleId && isAuthed) loadArticle(articleId);
  }, [articleId, isAuthed, loadArticle]);

  // Пока грузится полный текст, показываем то, что уже есть из ленты.
  const preview = articleId ? items.find((n) => String(n.id) === articleId) : undefined;
  const shown: NewsPreview | undefined = article && String(article.id) === articleId ? article : preview;

  const openArticle = (n: NewsPreview) => router.push(newsPath(n.id), { scroll: false });
  const closeArticle = () => router.push('/news', { scroll: false });

  useEffect(() => {
    if (!articleId) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && router.push('/news', { scroll: false });
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [articleId, router]);

  const handleShare = async (n: NewsPreview) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${newsPath(n.id)}`);
      showToast('Ссылка на новость скопирована!');
    } catch {
      showToast('Не удалось скопировать ссылку');
    }
  };

  const isFirstLoad = (authStatus === 'unknown' || listLoading) && items.length === 0;
  const isGuest = authStatus === 'guest';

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

      {isGuest && (
        <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-xs">
          <Newspaper className="mx-auto h-12 w-12 text-slate-400" />
          <h3 className="text-base font-bold text-slate-900">Новости доступны после входа</h3>
          <p className="text-xs text-slate-500">Войдите по номеру телефона, чтобы читать анонсы и мастер-классы.</p>
          <button
            onClick={() => setIsAuthModalOpen(true)}
            className="mx-auto h-btn cursor-pointer rounded-full bg-purple-600 px-6 text-xs font-bold text-white transition-colors hover:bg-purple-700"
          >
            Войти
          </button>
        </div>
      )}

      {!isGuest && isFirstLoad && (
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

      {!isGuest && listError && items.length === 0 && (
        <ErrorBox error={listError} title="Не удалось загрузить новости" onRetry={() => loadPage(1)} />
      )}

      {isAuthed && !listLoading && !listError && items.length === 0 && (
        <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-16 text-center shadow-xs">
          <Newspaper className="mx-auto h-12 w-12 text-slate-400" />
          <h3 className="text-base font-bold text-slate-900">Новостей пока нет</h3>
          <p className="text-xs text-slate-500">Скоро здесь появятся интересные анонсы и мастер-классы.</p>
        </div>
      )}

      {isAuthed && items.length > 0 && (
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
      {isAuthed && items.length > 0 && listError && (
        <ErrorBox error={listError} title="Не удалось загрузить новости" onRetry={() => loadPage(page + 1)} />
      )}
      {isAuthed && items.length > 0 && !listError && page < lastPage && (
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

      {/* Full Article Modal */}
      {articleId && !isGuest && (
        <div
          onClick={closeArticle}
          className="animate-in fade-in fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm duration-200"
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="relative my-auto max-h-[90vh] w-full max-w-2xl space-y-6 overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl sm:p-8"
          >
            <button
              onClick={closeArticle}
              aria-label="Закрыть"
              className="absolute top-5 right-5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-colors hover:bg-slate-200 hover:text-slate-900"
            >
              <X className="h-5 w-5" />
            </button>

            {articleError && !article ? (
              <div className="pt-8">
                <ErrorBox
                  error={articleError}
                  title="Не удалось открыть новость"
                  onRetry={() => loadArticle(articleId)}
                />
              </div>
            ) : (
              <>
                {shown?.cover_url && (
                  <div className="aspect-[16/9] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                    <img src={shown.cover_url} alt={shown.title} className="h-full w-full object-cover" />
                  </div>
                )}

                <div className="space-y-2 pr-10">
                  {shown?.published_at && (
                    <div className="text-xs text-slate-400">{formatNewsDate(shown.published_at)}</div>
                  )}
                  {shown ? (
                    <h2 className="font-display text-xl leading-snug font-bold text-slate-900 sm:text-2xl">
                      {shown.title}
                    </h2>
                  ) : (
                    <div className="h-6 w-3/4 animate-pulse rounded-full bg-slate-200" />
                  )}
                </div>

                {article ? (
                  // HTML приходит из админки бэкенда (доверенный источник); санитайзинг — на стороне бэкенда.
                  <div
                    className="space-y-4 text-xs leading-relaxed text-slate-600 sm:text-sm [&_a]:text-purple-600 [&_a]:underline [&_h2]:text-base [&_h2]:font-bold [&_h2]:text-slate-900 [&_h3]:font-bold [&_h3]:text-slate-900 [&_img]:rounded-2xl [&_li]:ml-5 [&_ol]:list-decimal [&_ul]:list-disc"
                    dangerouslySetInnerHTML={{ __html: article.content_html }}
                  />
                ) : (
                  <div className="space-y-2" aria-busy="true" aria-label="Загрузка новости">
                    {shown && <p className="text-xs font-semibold text-slate-900 sm:text-sm">{shown.summary}</p>}
                    {[0, 1, 2, 3].map((i) => (
                      <div key={i} className="h-3 animate-pulse rounded-full bg-slate-100" />
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between border-t border-slate-200 pt-4">
                  <button
                    onClick={() => shown && handleShare(shown)}
                    disabled={!shown}
                    className="flex h-btn cursor-pointer items-center gap-2 rounded-xl bg-purple-50 px-4 text-xs font-bold text-purple-700 transition-colors hover:bg-purple-100 disabled:opacity-60"
                  >
                    <Share2 className="h-4 w-4 text-purple-600" />
                    <span>Поделиться публикацией</span>
                  </button>

                  <button
                    onClick={closeArticle}
                    className="h-btn cursor-pointer rounded-xl bg-purple-600 px-4 text-xs font-bold text-white transition-colors hover:bg-purple-700"
                  >
                    Закрыть
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
