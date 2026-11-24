'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ImagePlus, Loader2, MessageSquarePlus, Star, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ApiError } from '../api/http';
import {
  createReview,
  getMyReview,
  getProductReviews,
  REVIEW_PHOTO_MAX_BYTES,
  REVIEW_PHOTOS_MAX,
  REVIEW_TEXT_MAX,
  type MyReview,
  type ProductReview,
} from '../api/reviews';
import { acceptReviewConsent } from '../api/users';
import { formatLongDate } from '../lib/dateTime';
import { LEGAL_PAGES } from '../lib/legalPages';
import { LoadErrorBox, toLoadError, type LoadError } from './LoadErrorBox';
import type { Attachment } from '../lib/attachments';
import type { Product } from '../types';

const Stars: React.FC<{ value: number; className?: string }> = ({ value, className = 'h-4 w-4' }) => (
  <div className="flex items-center text-amber-400">
    {[1, 2, 3, 4, 5].map((i) => (
      <Star key={i} className={`${className} ${i <= Math.round(value) ? 'fill-current' : 'text-slate-200'}`} />
    ))}
  </div>
);

const ReviewPhotos: React.FC<{ photos: Attachment[] }> = ({ photos }) =>
  photos.length > 0 ? (
    <div className="flex flex-wrap gap-2 pt-1">
      {photos.map((p, i) => (
        <a key={i} href={p.url} target="_blank" rel="noopener noreferrer" className="block">
          <img src={p.url} alt={`Фото ${i + 1}`} className="h-20 w-20 rounded-xl object-cover" />
        </a>
      ))}
    </div>
  ) : null;

const reviewDate = (iso: string | null) => (iso ? formatLongDate(new Date(iso)) : '');

const MY_STATE_LABEL: Record<MyReview['state'], { text: string; className: string }> = {
  moderation: { text: 'На модерации', className: 'bg-amber-50 text-amber-700' },
  published: { text: 'Опубликован', className: 'bg-emerald-50 text-emerald-700' },
  rejected: { text: 'Отклонён', className: 'bg-rose-50 text-rose-700' },
};

export const ProductReviews: React.FC<{ product: Product }> = ({ product }) => {
  const { isLoggedIn, currentUser, refreshUser, setIsAuthModalOpen, showToast } = useApp();
  const productId = product.id;

  const [items, setItems] = useState<ProductReview[]>([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error' | 'auth'>('loading');
  const [error, setError] = useState<LoadError | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);

  const [myReview, setMyReview] = useState<MyReview | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [textError, setTextError] = useState('');
  const [photos, setPhotos] = useState<File[]>([]);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const photoPreviews = useMemo(() => photos.map((f) => URL.createObjectURL(f)), [photos]);
  useEffect(() => () => photoPreviews.forEach((u) => URL.revokeObjectURL(u)), [photoPreviews]);
  // Согласие хранится в профиле (review_publication_consent_accepted); без него бэкенд отклоняет отзыв.
  const hasConsent = !!currentUser?.consentReviews;
  const [consentChecked, setConsentChecked] = useState(false);

  const loadFirstPage = useCallback(async () => {
    setStatus('loading');
    setError(null);
    try {
      const res = await getProductReviews(productId, 1);
      setItems(res.items);
      setPage(res.page);
      setLastPage(res.lastPage);
      setTotal(res.total);
      setStatus('ready');
    } catch (e) {
      // В контракте у списка глобальная bearer-схема: если бэкенд закрыл его для гостя — просим войти.
      if (e instanceof ApiError && e.status === 401) {
        setStatus('auth');
        return;
      }
      setError(toLoadError(e));
      setStatus('error');
    }
  }, [productId]);

  // Перезапрос при входе/выходе: ответ мог зависеть от сессии.
  useEffect(() => {
    loadFirstPage();
  }, [loadFirstPage, isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn) {
      setMyReview(null);
      return;
    }
    let cancelled = false;
    getMyReview(productId)
      .then((r) => !cancelled && setMyReview(r))
      // Свой отзыв — дополнительный блок; его ошибка не должна ломать список.
      .catch(() => !cancelled && setMyReview(null));
    return () => {
      cancelled = true;
    };
  }, [productId, isLoggedIn]);

  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const res = await getProductReviews(productId, page + 1);
      setItems((prev) => [...prev, ...res.items.filter((r) => !prev.some((p) => p.id === r.id))]);
      setPage(res.page);
      setLastPage(res.lastPage);
      setTotal(res.total);
    } catch (e) {
      showToast(toLoadError(e).message, 'error');
    } finally {
      setLoadingMore(false);
    }
  };

  const openForm = () => {
    if (!isLoggedIn) {
      setIsAuthModalOpen(true);
      return;
    }
    setRating(5);
    setText('');
    setPhotos([]);
    setFormError('');
    setTextError('');
    setConsentChecked(false);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || (!hasConsent && !consentChecked)) return;
    if (!text.trim()) {
      setTextError('Поле «Текст отзыва» обязательно для заполнения');
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      if (!hasConsent) {
        await acceptReviewConsent();
        refreshUser();
      }
      setMyReview(await createReview(productId, { rating, text, photos }));
      setIsModalOpen(false);
      showToast('Отзыв отправлен на модерацию и появится после проверки');
    } catch (err) {
      setFormError(err instanceof ApiError ? err.firstError() : 'Не удалось отправить отзыв. Попробуйте ещё раз.');
    } finally {
      setSubmitting(false);
    }
  };

  const addPhotos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = '';
    const images = picked.filter((f) => f.type.startsWith('image/'));
    const fit = images.filter((f) => f.size <= REVIEW_PHOTO_MAX_BYTES);
    const free = REVIEW_PHOTOS_MAX - photos.length;
    if (images.length < picked.length) setFormError('Можно прикрепить только изображения');
    else if (fit.length < images.length)
      setFormError(`Фото больше ${REVIEW_PHOTO_MAX_BYTES / 1024 / 1024} МБ не прикреплены`);
    else if (fit.length > free) setFormError(`Можно прикрепить не больше ${REVIEW_PHOTOS_MAX} фото`);
    else setFormError('');
    setPhotos((prev) => [...prev, ...fit].slice(0, REVIEW_PHOTOS_MAX));
  };

  const shownTotal = status === 'ready' ? total : product.reviewsCount;

  return (
    <div id="reviews" className="mt-16 max-w-4xl space-y-6 border-t border-slate-200 pt-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-black text-slate-900 sm:text-2xl">
            Отзывы покупателей ({shownTotal})
          </h2>
          <p className="text-xs text-slate-500">Только реальные впечатления тех, кто собрал эту картину</p>
        </div>

        {/* Один активный отзыв на товар (ТЗ 2.8); изменить или удалить отправленный нельзя. */}
        {!myReview && (
          <button
            onClick={openForm}
            className="flex h-btn cursor-pointer items-center gap-2 rounded-xl border border-purple-200 bg-purple-50 px-5 text-xs font-bold text-purple-700 transition-colors hover:bg-purple-100"
          >
            <MessageSquarePlus className="h-4 w-4 text-purple-600" />
            <span>Оставить свой отзыв</span>
          </button>
        )}
      </div>

      {/* Rating Summary Card */}
      {product.reviewsCount > 0 && (
        <div className="flex items-center gap-5 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs">
          <div className="font-mono text-4xl font-black text-purple-700 sm:text-5xl">{product.rating.toFixed(1)}</div>
          <div className="space-y-1">
            <Stars value={product.rating} />
            <div className="text-xs text-slate-500">{product.reviewsCount} оценок</div>
          </div>
        </div>
      )}

      {/* My review */}
      {myReview && (
        <div className="space-y-3 rounded-2xl border border-purple-200 bg-purple-50/50 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-900">Ваш отзыв</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${MY_STATE_LABEL[myReview.state].className}`}
              >
                {MY_STATE_LABEL[myReview.state].text}
              </span>
            </div>
            <Stars value={myReview.rating} className="h-3.5 w-3.5" />
          </div>
          <p className="text-xs leading-relaxed whitespace-pre-line text-slate-700">{myReview.text}</p>
          <ReviewPhotos photos={myReview.photos} />
          {myReview.state === 'rejected' && (
            <p className="text-[11px] text-slate-500">Отзыв не прошёл модерацию и не будет опубликован.</p>
          )}
        </div>
      )}

      {/* Reviews List */}
      <div className="space-y-4">
        {status === 'loading' && (
          <div className="flex justify-center rounded-2xl border border-slate-200 bg-white p-8">
            <Loader2 className="h-5 w-5 animate-spin text-purple-600" />
          </div>
        )}

        {status === 'error' && error && (
          <LoadErrorBox error={error} title="Не удалось загрузить отзывы" onRetry={loadFirstPage} />
        )}

        {status === 'auth' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500 shadow-xs">
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="cursor-pointer font-bold text-purple-700 hover:underline"
            >
              Войдите
            </button>
            , чтобы читать отзывы покупателей
          </div>
        )}

        {status === 'ready' && items.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500 shadow-xs">
            Пока никто не оставил отзыв. Будьте первыми!
          </div>
        )}

        {status === 'ready' &&
          items.map((rev) => (
            <div key={rev.id} className="space-y-2 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 text-xs font-bold text-white shadow-xs">
                    {rev.authorName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">{rev.authorName}</div>
                    <div className="text-[10px] text-slate-400">{reviewDate(rev.createdAt)}</div>
                  </div>
                </div>
                <Stars value={rev.rating} className="h-3.5 w-3.5" />
              </div>
              <p className="pt-1 text-xs leading-relaxed whitespace-pre-line text-slate-700">{rev.text}</p>
              <ReviewPhotos photos={rev.photos} />
            </div>
          ))}

        {status === 'ready' && page < lastPage && (
          <button
            onClick={loadMore}
            disabled={loadingMore}
            className="flex h-btn w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
          >
            {loadingMore && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>Показать ещё</span>
          </button>
        )}
      </div>

      {/* Review Submission Modal Dialog */}
      {isModalOpen && (
        <div
          className="animate-in fade-in fixed inset-0 z-60 flex scroll-contained justify-center bg-black/60 p-4 backdrop-blur-xs duration-150"
          role="dialog"
          aria-modal="true"
        >
          <div className="my-auto w-full max-w-md space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-base font-bold text-slate-900">Оставить отзыв о картине</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="cursor-pointer text-slate-400 hover:text-slate-700"
                aria-label="Закрыть"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Ваша оценка</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`${star} из 5`}
                      className="cursor-pointer p-1 transition-transform hover:scale-110"
                    >
                      <Star
                        className={`h-6 w-6 ${star <= rating ? 'fill-current text-amber-500' : 'text-slate-300'}`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="review-text" className="mb-1 block text-xs font-semibold text-slate-700">
                  Текст отзыва <span className="text-rose-600">*</span>
                </label>
                <textarea
                  id="review-text"
                  aria-required
                  aria-invalid={!!textError}
                  aria-describedby={textError ? 'review-text-error' : undefined}
                  rows={4}
                  maxLength={REVIEW_TEXT_MAX}
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value);
                    if (textError) setTextError('');
                  }}
                  placeholder="Поделитесь впечатлениями о качестве кристаллов, клеевого слоя и результате сборки..."
                  className="w-full resize-none rounded-xl border border-input-border bg-white p-3 input-text text-slate-900 outline-none focus:border-purple-600 aria-invalid:border-rose-500"
                />
                {textError && (
                  <p id="review-text-error" className="mt-1 text-xs text-rose-600">
                    {textError}
                  </p>
                )}
                <p className="mt-1 text-[10px] text-slate-400">Имя возьмём из вашего профиля.</p>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Фото <span className="font-normal text-slate-400">— до {REVIEW_PHOTOS_MAX}, необязательно</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {photoPreviews.map((url, i) => (
                    <div key={url} className="relative h-16 w-16">
                      <img src={url} alt={`Фото ${i + 1}`} className="h-full w-full rounded-xl object-cover" />
                      <button
                        type="button"
                        onClick={() => setPhotos((prev) => prev.filter((_, idx) => idx !== i))}
                        aria-label="Убрать фото"
                        className="absolute -top-1.5 -right-1.5 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-slate-900 text-white hover:bg-slate-700"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                  {photos.length < REVIEW_PHOTOS_MAX && (
                    <button
                      type="button"
                      onClick={() => photoInputRef.current?.click()}
                      aria-label="Добавить фото"
                      className="flex h-16 w-16 cursor-pointer items-center justify-center rounded-xl border border-dashed border-slate-300 text-slate-400 transition-colors hover:border-purple-400 hover:text-purple-600"
                    >
                      <ImagePlus className="h-5 w-5" />
                    </button>
                  )}
                </div>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={addPhotos}
                  className="hidden"
                />
              </div>

              {!hasConsent && (
                <label className="flex cursor-pointer items-start gap-2 text-[11px] leading-snug text-slate-600">
                  <input
                    type="checkbox"
                    required
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-purple-600"
                  />
                  <span>
                    Даю{' '}
                    <a
                      href={LEGAL_PAGES.reviewConsent.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-purple-700 underline hover:text-purple-800"
                    >
                      согласие на распространение персональных данных
                    </a>{' '}
                    — моё имя будет показано рядом с отзывом
                  </span>
                </label>
              )}

              {formError && <p className="text-xs text-rose-600">{formError}</p>}

              <button
                type="submit"
                disabled={submitting || (!hasConsent && !consentChecked)}
                className="flex h-btn w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-purple-600 text-xs font-extrabold text-white transition-all hover:bg-purple-700 disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Отправить отзыв</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
