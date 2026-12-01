'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { getStories, type StoryPreview } from '../api/stories';

const SKELETON_COUNT = 6;

export const StoriesBar: React.FC = () => {
  const { openStories, currentUser } = useApp();
  // null — загрузка; ошибка и пустой список скрывают ленту: это промо-блок, без него главная полноценна
  const [stories, setStories] = useState<StoryPreview[] | null>(null);

  const userId = currentUser?.id;
  // Перезапрашиваем при входе/выходе: is_viewed бэкенд считает по пользователю
  useEffect(() => {
    let cancelled = false;
    getStories()
      .then((list) => !cancelled && setStories(list))
      .catch(() => !cancelled && setStories([]));
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const markViewed = useCallback((id: string) => {
    setStories((prev) => prev?.map((s) => (s.id === id && !s.isViewed ? { ...s, isViewed: true } : s)) ?? prev);
  }, []);

  if (stories && stories.length === 0) return null;

  return (
    <div className="w-full border-b border-slate-200/80 bg-white py-5">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* w-max + mx-auto: центрируем, пока карточки влезают, и скроллим без обрезки левого края, когда нет */}
        <div className="no-scrollbar overflow-x-auto py-1">
          <div className="mx-auto flex w-max items-start gap-4 sm:gap-12">
            {stories
              ? stories.map((story, i) => (
                  <button
                    key={story.id}
                    onClick={() => openStories(stories, i, markViewed)}
                    className="group flex w-16 flex-shrink-0 cursor-pointer flex-col items-center gap-2 focus:outline-none sm:w-24"
                  >
                    <div
                      className={`relative aspect-[9/16] w-full overflow-hidden rounded-xl bg-slate-100 transition-transform group-hover:-translate-y-0.5 group-focus-visible:ring-2 group-focus-visible:ring-purple-500 group-active:scale-95 ${story.isViewed ? 'opacity-60' : ''}`}
                    >
                      <img
                        src={story.coverUrl}
                        alt=""
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <span
                      className={`line-clamp-2 text-center text-[10px] leading-snug group-hover:text-purple-700 sm:text-xs ${story.isViewed ? 'text-slate-400' : 'text-slate-800'}`}
                    >
                      {story.title}
                    </span>
                  </button>
                ))
              : Array.from({ length: SKELETON_COUNT }, (_, i) => (
                  <div
                    key={i}
                    className="flex w-16 flex-shrink-0 animate-pulse flex-col items-center gap-2 sm:w-24"
                    aria-hidden
                  >
                    <div className="aspect-[9/16] w-full rounded-xl bg-slate-200" />
                    <div className="h-3 w-12 rounded bg-slate-200" />
                  </div>
                ))}
          </div>
        </div>
      </div>
    </div>
  );
};
