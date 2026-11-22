import React from 'react';
import { catalogPath } from '../lib/catalogFilters';
import { Sparkles, Play, Gift, Award, Palette } from 'lucide-react';

export interface StoryItem {
  id: string;
  title: string;
  image: string;
  badge: string;
  icon: React.ReactNode;
  text: string;
  actionText: string;
  actionTab: 'catalog' | 'mosaic_studio' | 'ar_live' | 'profile';
  /** Точный URL перехода (например, каталог с фильтром); приоритетнее actionTab */
  actionHref?: string;
}

export const STORIES: StoryItem[] = [
  {
    id: 'story-1',
    title: 'Мозаика по фото',
    badge: 'NEW',
    image: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=600&q=80',
    icon: <Sparkles className="h-4 w-4 text-purple-600" />,
    text: 'Загрузите любой снимок в наш генератор! Алгоритм рассчитывает 12 вариантов сборки и формирует пошаговую инструкцию со схемой кристаллов.',
    actionText: 'Открыть генератор',
    actionTab: 'mosaic_studio',
  },
  {
    id: 'story-2',
    title: 'AR «Оживи!»',
    badge: '3D',
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&q=80',
    icon: <Play className="h-4 w-4 text-sky-500" />,
    text: 'Наведите камеру смартфона на готовую собранную мозаику — технология распознает картину и включит анимированное видео прямо поверх холста.',
    actionText: 'Запустить AR',
    actionTab: 'ar_live',
  },
  {
    id: 'story-3',
    title: 'Бонусный клуб',
    badge: 'x2',
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=600&q=80',
    icon: <Gift className="h-4 w-4 text-amber-500" />,
    text: 'Получайте до 10% кэшбэка бонусами с каждого заказа. Оплачивайте баллами до 30% стоимости картин.',
    actionText: 'Мой профиль и баллы',
    actionTab: 'profile',
  },
  {
    id: 'story-4',
    title: 'Формат 40×50',
    badge: 'ХИТ',
    image: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=600&q=80',
    icon: <Award className="h-4 w-4 text-purple-600" />,
    text: 'Максимальная детализация: 48 оттенков акриловых страз 5D с алмазной огранкой и подрамник из натуральной сибирской сосны.',
    actionText: 'В каталог 40×50',
    actionTab: 'catalog',
    actionHref: catalogPath({ size: '40×50' }),
  },
  {
    id: 'story-5',
    title: 'Новые палитры',
    badge: 'STYLE',
    image: 'https://images.unsplash.com/photo-1549887534-1541e9326642?w=600&q=80',
    icon: <Palette className="h-4 w-4 text-emerald-500" />,
    text: 'Попробуйте новые стили генерации: глубокий «Океан», теплый «Винтаж», насыщенный «Мультиколор» и классический «ЧБ».',
    actionText: 'Примерить стили',
    actionTab: 'mosaic_studio',
  },
];
