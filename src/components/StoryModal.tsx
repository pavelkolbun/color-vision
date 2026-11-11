'use client';

import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, ArrowRight } from 'lucide-react';

export const StoryModal: React.FC = () => {
  const { activeStory, setActiveStory, setActiveTab } = useApp();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!activeStory) {
      setProgress(0);
      return;
    }

    setProgress(0);
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setActiveStory(null);
          return 100;
        }
        return prev + 2;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [activeStory, setActiveStory]);

  if (!activeStory) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-md h-[80vh] max-h-[640px] bg-[#14161f] rounded-3xl overflow-hidden shadow-2xl border border-white/20 flex flex-col justify-between">
        {/* Story Background Image */}
        <div className="absolute inset-0 z-0">
          <img src={activeStory.image} alt={activeStory.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/60" />
        </div>

        {/* Progress bar and header */}
        <div className="relative z-10 p-4">
          <div className="w-full h-1 bg-white/30 rounded-full overflow-hidden mb-3">
            <div
              className="h-full bg-purple-500 transition-all duration-100 ease-linear rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img src="/assets/logo.png" alt="Color Vision of Life" className="h-6 w-auto object-contain brightness-0 invert" />
            </div>
            <button
              onClick={() => setActiveStory(null)}
              className="w-8 h-8 rounded-full bg-black/50 text-white hover:bg-black/80 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Story Content Bottom Card */}
        <div className="relative z-10 p-6 space-y-4">
          <h3 className="text-xl sm:text-2xl font-black font-display text-white leading-tight">
            {activeStory.title}
          </h3>
          <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed drop-shadow">
            {activeStory.text}
          </p>

          <button
            onClick={() => {
              if (activeStory.actionTab) {
                setActiveTab(activeStory.actionTab);
              }
              setActiveStory(null);
            }}
            className="w-full py-3.5 px-6 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm tracking-wide flex items-center justify-center gap-2 shadow-xl shadow-purple-600/30 transition-all cursor-pointer active:scale-95"
          >
            <span>{activeStory.actionText || 'Подробнее'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
