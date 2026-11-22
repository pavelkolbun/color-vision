'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '../context/AppContext';
import { STORIES } from '../data/stories';
import { X, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

export const StoryModal: React.FC = () => {
  const { activeStory, setActiveStory, setActiveTab } = useApp();
  const router = useRouter();

  const storyId = activeStory?.id;
  // Прогресс привязан к id истории: при переключении сразу 0, без «хвоста» от предыдущей
  const [timer, setTimer] = useState<{ id?: string; value: number }>({ value: 0 });
  const progress = timer.id === storyId ? timer.value : 0;

  // Таймер просмотра: заново для каждой истории
  useEffect(() => {
    if (!storyId) return;

    const interval = setInterval(() => {
      setTimer((prev) => ({ id: storyId, value: prev.id === storyId ? Math.min(prev.value + 2, 100) : 2 }));
    }, 100);

    return () => clearInterval(interval);
  }, [storyId]);

  const index = STORIES.findIndex((s) => s.id === storyId);
  const hasPrev = index > 0;

  // Следующая история; после последней (или если история не из списка) — закрываем
  const goNext = useCallback(() => {
    setActiveStory((index >= 0 && STORIES[index + 1]) || null);
  }, [index, setActiveStory]);

  const goPrev = useCallback(() => {
    if (index > 0) setActiveStory(STORIES[index - 1]);
  }, [index, setActiveStory]);

  // Таймер истёк — переходим дальше
  useEffect(() => {
    if (progress >= 100 && storyId) goNext();
  }, [progress, storyId, goNext]);

  // Стрелки клавиатуры и Esc
  useEffect(() => {
    if (!storyId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') goNext();
      else if (e.key === 'ArrowLeft') goPrev();
      else if (e.key === 'Escape') setActiveStory(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [storyId, goNext, goPrev, setActiveStory]);

  if (!activeStory) return null;

  return (
    <div
      className="animate-in fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md duration-200"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative flex h-[80vh] max-h-[640px] w-full max-w-md flex-col justify-between overflow-hidden rounded-3xl border border-white/20 bg-[#14161f] shadow-2xl">
        {/* Story Background Image */}
        <div className="absolute inset-0 z-0">
          <img src={activeStory.image} alt={activeStory.title} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/60" />
        </div>

        {/* Навигация по историям */}
        {hasPrev && (
          <button
            onClick={goPrev}
            aria-label="Предыдущая история"
            className="absolute top-1/2 left-3 z-20 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-xs transition-colors hover:bg-black/70"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}
        <button
          onClick={goNext}
          aria-label={STORIES[index + 1] ? 'Следующая история' : 'Закрыть истории'}
          className="absolute top-1/2 right-3 z-20 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-xs transition-colors hover:bg-black/70"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* Progress bar and header */}
        <div className="relative z-10 p-4">
          <div className="mb-3 h-1 w-full overflow-hidden rounded-full bg-white/30">
            <div
              className="h-full rounded-full bg-purple-500 transition-all duration-100 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img
                src="/assets/logo/logo-on-dark.svg"
                alt="Color Vision of Life"
                className="h-6 w-auto object-contain"
              />
            </div>
            <button
              onClick={() => setActiveStory(null)}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/80"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Story Content Bottom Card */}
        <div className="relative z-10 space-y-4 p-6">
          <h3 className="font-display text-xl leading-tight font-black text-white sm:text-2xl">{activeStory.title}</h3>
          <p className="text-xs leading-relaxed text-neutral-200 drop-shadow sm:text-sm">{activeStory.text}</p>

          <button
            onClick={() => {
              if (activeStory.actionHref) {
                router.push(activeStory.actionHref);
              } else if (activeStory.actionTab) {
                setActiveTab(activeStory.actionTab);
              }
              setActiveStory(null);
            }}
            className="flex h-btn w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-purple-600 px-6 text-sm font-bold tracking-wide text-white shadow-xl shadow-purple-600/30 transition-all hover:bg-purple-700 active:scale-95"
          >
            <span>{activeStory.actionText || 'Подробнее'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
