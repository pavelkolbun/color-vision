'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { getStories, type StoryPreview } from '../api/stories';

const SKELETON_COUNT = 5;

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
        <div className="no-scrollbar flex items-center justify-center gap-4 overflow-x-auto py-1 sm:gap-6">
          {stories
            ? stories.map((story, i) => (
                <button
                  key={story.id}
                  onClick={() => openStories(stories, i, markViewed)}
                  className="group flex flex-shrink-0 cursor-pointer flex-col items-center gap-2 transition-transform hover:scale-105 focus:outline-none active:scale-95"
                >
                  {/* Цветное кольцо — не просмотрена, серое — просмотрена */}
                  <div
                    className={`relative rounded-full p-0.5 ${
                      story.isViewed ? 'bg-slate-300' : 'bg-gradient-to-tr from-amber-400 via-purple-600 to-sky-400'
                    }`}
                  >
                    <div className="relative h-16 w-16 overflow-hidden rounded-full border-2 border-white bg-slate-100 sm:h-20 sm:w-20">
                      <img
                        src={story.coverUrl}
                        alt={story.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                      />
                    </div>
                  </div>
                  <span
                    className={`max-w-[76px] truncate text-center text-[11px] font-medium group-hover:text-purple-700 sm:max-w-[88px] sm:text-xs ${
                      story.isViewed ? 'text-slate-400' : 'text-slate-700'
                    }`}
                  >
                    {story.title}
                  </span>
                </button>
              ))
            : Array.from({ length: SKELETON_COUNT }, (_, i) => (
                <div key={i} className="flex flex-shrink-0 animate-pulse flex-col items-center gap-2" aria-hidden>
                  <div className="h-[68px] w-[68px] rounded-full bg-slate-200 sm:h-[84px] sm:w-[84px]" />
                  <div className="h-3 w-14 rounded bg-slate-200" />
                </div>
              ))}
        </div>
      </div>
    </div>
  );
};
