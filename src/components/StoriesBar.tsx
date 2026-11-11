'use client';

import React from 'react';
import { useApp } from '../context/AppContext';
import { Sparkles, Play, Gift, Award, Palette } from 'lucide-react';

interface StoryItem {
  id: string;
  title: string;
  image: string;
  badge: string;
  icon: React.ReactNode;
  text: string;
  actionText: string;
  actionTab: 'catalog' | 'mosaic_studio' | 'ar_live' | 'profile';
}

const STORIES: StoryItem[] = [
  {
    id: 'story-1',
    title: 'Мозаика по фото',
    badge: 'NEW',
    image: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=600&q=80',
    icon: <Sparkles className="w-4 h-4 text-purple-600" />,
    text: 'Загрузите любой снимок в наш генератор! Алгоритм рассчитывает 12 вариантов сборки и формирует пошаговую инструкцию со схемой кристаллов.',
    actionText: 'Открыть генератор',
    actionTab: 'mosaic_studio',
  },
  {
    id: 'story-2',
    title: 'AR «Оживи!»',
    badge: '3D',
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&q=80',
    icon: <Play className="w-4 h-4 text-sky-500" />,
    text: 'Наведите камеру смартфона на готовую собранную мозаику — технология распознает картину и включит анимированное видео прямо поверх холста.',
    actionText: 'Запустить AR',
    actionTab: 'ar_live',
  },
  {
    id: 'story-3',
    title: 'Бонусный клуб',
    badge: 'x2',
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=600&q=80',
    icon: <Gift className="w-4 h-4 text-amber-500" />,
    text: 'Получайте до 10% кэшбэка бонусами с каждого заказа. Оплачивайте баллами до 30% стоимости картин.',
    actionText: 'Мой профиль и баллы',
    actionTab: 'profile',
  },
  {
    id: 'story-4',
    title: 'Формат 40×50',
    badge: 'ХИТ',
    image: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=600&q=80',
    icon: <Award className="w-4 h-4 text-purple-600" />,
    text: 'Максимальная детализация: 48 оттенков акриловых страз 5D с алмазной огранкой и подрамник из натуральной сибирской сосны.',
    actionText: 'В каталог 40×50',
    actionTab: 'catalog',
  },
  {
    id: 'story-5',
    title: 'Новые палитры',
    badge: 'STYLE',
    image: 'https://images.unsplash.com/photo-1549887534-1541e9326642?w=600&q=80',
    icon: <Palette className="w-4 h-4 text-emerald-500" />,
    text: 'Попробуйте новые стили генерации: глубокий «Океан», теплый «Винтаж», насыщенный «Мультиколор» и классический «ЧБ».',
    actionText: 'Примерить стили',
    actionTab: 'mosaic_studio',
  },
];

export const StoriesBar: React.FC = () => {
  const { setActiveStory } = useApp();

  return (
    <div className="w-full py-5 border-b border-slate-200/80 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-center gap-4 sm:gap-6 overflow-x-auto no-scrollbar py-1">
          {STORIES.map((story) => (
            <button
              key={story.id}
              onClick={() => setActiveStory(story)}
              className="group flex flex-col items-center gap-2 flex-shrink-0 cursor-pointer focus:outline-none transition-transform hover:scale-105 active:scale-95"
            >
              {/* Story Ring Avatar with Hummingbird Gradient */}
              <div className="relative p-0.5 rounded-full bg-gradient-to-tr from-amber-400 via-purple-600 to-sky-400 shadow-sm group-hover:shadow-purple-500/25 transition-all">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden bg-slate-100 border-2 border-white relative">
                  <img
                    src={story.image}
                    alt={story.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
                  <div className="absolute top-1 right-1 bg-white/90 backdrop-blur-xs p-1 rounded-full shadow-xs">
                    {story.icon}
                  </div>
                </div>
                {/* Badge */}
                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-purple-700 text-white px-2 py-0.5 rounded-full border border-white text-[9px] font-black uppercase tracking-wider shadow-xs">
                  {story.badge}
                </div>
              </div>
              <span className="text-[11px] sm:text-xs font-medium text-slate-700 group-hover:text-purple-700 text-center max-w-[76px] sm:max-w-[88px] truncate">
                {story.title}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
