'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '../context/AppContext';
import { getStory, type Story } from '../api/stories';
import { ApiError } from '../api/http';
import { X, ArrowRight, ChevronLeft, ChevronRight, Loader2, RotateCw } from 'lucide-react';

const TICK_MS = 50;

type Loaded = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ok'; story: Story };

/** Ссылка на свой сайт — через роутер, чужая — в новой вкладке. */
function openAction(url: string, push: (href: string) => void) {
  if (url.startsWith('/')) return push(url);
  try {
    const u = new URL(url);
    if (u.origin === window.location.origin) return push(u.pathname + u.search + u.hash);
  } catch {
    return;
  }
  window.open(url, '_blank', 'noopener,noreferrer');
}

export const StoryModal: React.FC = () => {
  const { storyViewer, closeStories } = useApp();
  const router = useRouter();

  const stories = storyViewer?.stories ?? [];
  const onViewed = storyViewer?.onViewed;
  const [storyIndex, setStoryIndex] = useState(0);
  const [slideIndex, setSlideIndex] = useState(0);
  // Прогресс текущего слайда 0..1, привязан к ключу слайда, чтобы при переключении не было «хвоста»
  const [progress, setProgress] = useState<{ key: string; value: number }>({ key: '', value: 0 });
  const [paused, setPaused] = useState(false);
  const [loaded, setLoaded] = useState<Record<string, Loaded>>({});
  const [reloadKey, setReloadKey] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Закрытие — сбрасываем прогресс: иначе досмотренный слайд при повторном открытии сразу «закончится».
  // Сбрасывать именно здесь, а не при открытии: на открытии автопереход успел бы сработать со старым value.
  // Открытие — встаём на выбранную сторис.
  useEffect(() => {
    if (!storyViewer) {
      setProgress({ key: '', value: 0 });
      return;
    }
    setStoryIndex(storyViewer.index);
    setSlideIndex(0);
    setPaused(false);
  }, [storyViewer]);

  const preview = stories[storyIndex];
  const storyId = preview?.id;
  const entry = storyId ? loaded[storyId] : undefined;
  const story = entry?.status === 'ok' ? entry.story : null;
  const slide = story?.slides[slideIndex];
  const slideKey = slide ? `${storyId}:${slide.id}` : '';
  const value = progress.key === slideKey ? progress.value : 0;

  // Загрузка слайдов текущей сторис (кешируются на время сессии просмотра)
  useEffect(() => {
    if (!storyId || loaded[storyId]?.status === 'ok') return;
    let cancelled = false;
    setLoaded((prev) => ({ ...prev, [storyId]: { status: 'loading' } }));
    getStory(storyId)
      .then((s) => {
        if (cancelled) return;
        setLoaded((prev) => ({ ...prev, [storyId]: { status: 'ok', story: s } }));
        onViewed?.(storyId);
      })
      .catch((e) => {
        if (cancelled) return;
        const message =
          e instanceof ApiError && e.status === 404
            ? 'Эта история больше недоступна'
            : e instanceof ApiError
              ? e.message
              : 'Не удалось загрузить историю';
        setLoaded((prev) => ({ ...prev, [storyId]: { status: 'error', message } }));
      });
    return () => {
      cancelled = true;
    };
    // loaded намеренно не в зависимостях: иначе запрос перезапускается от собственного setLoaded
  }, [storyId, reloadKey, onViewed]);

  const goToStory = useCallback(
    (i: number) => {
      if (i < 0) return;
      if (i >= stories.length) return closeStories();
      setStoryIndex(i);
      setSlideIndex(0);
    },
    [stories.length, closeStories],
  );

  const next = useCallback(() => {
    if (story && slideIndex < story.slides.length - 1) setSlideIndex(slideIndex + 1);
    else goToStory(storyIndex + 1);
  }, [story, slideIndex, storyIndex, goToStory]);

  const prev = useCallback(() => {
    if (slideIndex > 0) setSlideIndex(slideIndex - 1);
    else if (storyIndex > 0) goToStory(storyIndex - 1);
  }, [slideIndex, storyIndex, goToStory]);

  // Сторис без слайдов — пропускаем
  useEffect(() => {
    if (story && story.slides.length === 0) goToStory(storyIndex + 1);
  }, [story, storyIndex, goToStory]);

  // Таймер картинки; для видео прогресс идёт от самого плеера (onTimeUpdate)
  useEffect(() => {
    if (!slide || slide.mediaType !== 'image' || paused) return;
    const step = TICK_MS / slide.durationMs;
    const id = setInterval(() => {
      setProgress((p) => ({ key: slideKey, value: Math.min((p.key === slideKey ? p.value : 0) + step, 1) }));
    }, TICK_MS);
    return () => clearInterval(id);
  }, [slide, slideKey, paused]);

  useEffect(() => {
    if (slideKey && value >= 1) next();
  }, [value, slideKey, next]);

  // Пауза/воспроизведение видео вслед за удержанием
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (paused) v.pause();
    else v.play().catch(() => {});
  }, [paused, slideKey]);

  // Клавиатура
  useEffect(() => {
    if (!storyViewer) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'Escape') closeStories();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [storyViewer, next, prev, closeStories]);

  if (!storyViewer || !preview) return null;

  const hasPrev = slideIndex > 0 || storyIndex > 0;
  // Последний слайд последней сторис — листать некуда, закрытие только крестиком/таймером
  const hasNext = (!!story && slideIndex < story.slides.length - 1) || storyIndex < stories.length - 1;
  const segments = story?.slides.length || 1;
  const hasText = !!(slide?.title || slide?.body || (slide?.buttonText && slide.actionUrl));

  return (
    <div
      className="animate-in fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md duration-200"
      role="dialog"
      aria-modal="true"
      aria-label={preview.title}
    >
      <div className="relative flex h-[80vh] max-h-[640px] w-full max-w-md flex-col justify-between overflow-hidden rounded-3xl border border-white/20 bg-slate-950 shadow-2xl">
        {/* Медиа слайда; до загрузки — обложка сторис */}
        <div
          className="absolute inset-0 z-0 select-none"
          onPointerDown={() => setPaused(true)}
          onPointerUp={() => setPaused(false)}
          onPointerLeave={() => setPaused(false)}
        >
          {slide?.mediaType === 'video' ? (
            <video
              key={slideKey}
              ref={videoRef}
              src={slide.mediaUrl}
              className="h-full w-full object-cover"
              autoPlay
              playsInline
              muted
              onTimeUpdate={(e) => {
                const v = e.currentTarget;
                if (v.duration) setProgress({ key: slideKey, value: v.currentTime / v.duration });
              }}
              onEnded={next}
              onError={next}
            />
          ) : (
            <img
              key={slideKey || preview.id}
              src={slide?.mediaUrl ?? preview.coverUrl}
              alt={slide?.title ?? preview.title}
              draggable={false}
              className="h-full w-full object-cover"
            />
          )}
          <div
            className={`absolute inset-0 bg-gradient-to-b from-black/50 via-transparent ${hasText ? 'to-black/80' : 'to-transparent'}`}
          />
        </div>

        {hasPrev && (
          <button
            onClick={prev}
            aria-label="Назад"
            className="absolute top-1/2 left-3 z-20 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-xs transition-colors hover:bg-black/70"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}
        {hasNext && (
          <button
            onClick={next}
            aria-label="Дальше"
            className="absolute top-1/2 right-3 z-20 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-xs transition-colors hover:bg-black/70"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        )}

        {/* Прогресс по слайдам и шапка */}
        <div className="relative z-10 p-4">
          <div className="mb-3 flex gap-1">
            {Array.from({ length: segments }, (_, i) => (
              <div key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-white/30">
                <div
                  className="h-full rounded-full bg-white"
                  style={{ width: `${i < slideIndex ? 100 : i === slideIndex ? value * 100 : 0}%` }}
                />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <img
                src={preview.coverUrl}
                alt=""
                className="h-8 w-8 shrink-0 rounded-full border border-white/40 object-cover"
              />
              <span className="truncate text-sm font-semibold text-white drop-shadow">{preview.title}</span>
            </div>
            <button
              onClick={closeStories}
              aria-label="Закрыть"
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/80"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Загрузка / ошибка */}
        {entry?.status !== 'ok' && (
          <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center text-white">
            {entry?.status === 'error' ? (
              <>
                <p className="text-sm">{entry.message}</p>
                <button
                  onClick={() => setReloadKey((k) => k + 1)}
                  className="flex h-btn cursor-pointer items-center gap-2 rounded-2xl bg-white/15 px-5 text-sm font-semibold backdrop-blur-xs transition-colors hover:bg-white/25"
                >
                  <RotateCw className="h-4 w-4" />
                  Повторить
                </button>
              </>
            ) : (
              <Loader2 className="h-8 w-8 animate-spin" aria-label="Загрузка" />
            )}
          </div>
        )}

        {/* Текст и кнопка слайда — только если заданы */}
        {slide && hasText && (
          <div className="relative z-10 space-y-3 p-6">
            {slide.title && (
              <h3 className="font-display text-xl leading-tight font-black text-white sm:text-2xl">{slide.title}</h3>
            )}
            {slide.body && (
              <p className="text-xs leading-relaxed whitespace-pre-line text-neutral-200 drop-shadow sm:text-sm">
                {slide.body}
              </p>
            )}
            {slide.buttonText && slide.actionUrl && (
              <button
                onClick={() => {
                  openAction(slide.actionUrl!, router.push);
                  closeStories();
                }}
                className="flex h-btn w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-purple-600 px-6 text-sm font-bold tracking-wide text-white transition-all hover:bg-purple-700 active:scale-95"
              >
                <span>{slide.buttonText}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
