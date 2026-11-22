'use client';

import React from 'react';
import { useApp } from '../context/AppContext';
import { STORIES } from '../data/stories';

export const StoriesBar: React.FC = () => {
  const { setActiveStory } = useApp();

  return (
    <div className="w-full border-b border-slate-200/80 bg-white py-5">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="no-scrollbar flex items-center justify-center gap-4 overflow-x-auto py-1 sm:gap-6">
          {STORIES.map((story) => (
            <button
              key={story.id}
              onClick={() => setActiveStory(story)}
              className="group flex flex-shrink-0 cursor-pointer flex-col items-center gap-2 transition-transform hover:scale-105 focus:outline-none active:scale-95"
            >
              {/* Story Ring Avatar with Hummingbird Gradient */}
              <div className="relative rounded-full bg-gradient-to-tr from-amber-400 via-purple-600 to-sky-400 p-0.5 shadow-sm transition-all group-hover:shadow-purple-500/25">
                <div className="relative h-16 w-16 overflow-hidden rounded-full border-2 border-white bg-slate-100 sm:h-20 sm:w-20">
                  <img
                    src={story.image}
                    alt={story.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-black/10 transition-colors group-hover:bg-transparent" />
                  <div className="absolute top-1 right-1 rounded-full bg-white/90 p-1 shadow-xs backdrop-blur-xs">
                    {story.icon}
                  </div>
                </div>
                {/* Badge */}
                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full border border-white bg-purple-700 px-2 py-0.5 text-[9px] font-black tracking-wider text-white uppercase shadow-xs">
                  {story.badge}
                </div>
              </div>
              <span className="max-w-[76px] truncate text-center text-[11px] font-medium text-slate-700 group-hover:text-purple-700 sm:max-w-[88px] sm:text-xs">
                {story.title}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
