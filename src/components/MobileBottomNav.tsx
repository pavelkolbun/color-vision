'use client';

import React from 'react';
import { useApp, AppTab } from '../context/AppContext';
import { Layers, Sparkles, Smartphone, Heart, User as UserIcon } from 'lucide-react';

export const MobileBottomNav: React.FC = () => {
  const { activeTab, setActiveTab, favorites, isLoggedIn, setIsAuthModalOpen } = useApp();

  const navItems: { tab: AppTab; label: string; icon: React.ReactNode; badge?: number; special?: boolean }[] = [
    { tab: 'catalog', label: 'Каталог', icon: <Layers className="w-5 h-5" /> },
    {
      tab: 'mosaic_studio',
      label: 'По фото',
      icon: <Sparkles className="w-5 h-5" />,
      special: true,
    },
    { tab: 'ar_live', label: 'Оживи!', icon: <Smartphone className="w-5 h-5" /> },
    { tab: 'favorites', label: 'Избранное', icon: <Heart className="w-5 h-5" />, badge: favorites.length },
    { tab: 'profile', label: 'Профиль', icon: <UserIcon className="w-5 h-5" /> },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-xl border-t border-slate-200 px-2 py-1.5 safe-area-pb shadow-lg">
      <div className="flex items-center justify-around">
        {navItems.map((item) => {
          const isActive = activeTab === item.tab;
          return (
            <button
              key={item.tab}
              onClick={() => {
                if ((item.tab === 'profile' || item.tab === 'favorites') && !isLoggedIn) {
                  setIsAuthModalOpen(true);
                  return;
                }
                setActiveTab(item.tab);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all relative ${
                item.special
                  ? isActive
                    ? 'text-purple-700'
                    : 'text-purple-600'
                  : isActive
                  ? 'text-purple-600'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {item.special ? (
                <div
                  className={`p-2 rounded-full mb-0.5 shadow-md transition-transform ${
                    isActive
                      ? 'bg-purple-600 text-white scale-110 shadow-purple-600/30 ring-2 ring-purple-300'
                      : 'bg-purple-100 text-purple-700 border border-purple-200'
                  }`}
                >
                  {item.icon}
                </div>
              ) : (
                <div className="relative mb-0.5">
                  {item.icon}
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="absolute -top-1 -right-2 bg-rose-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                      {item.badge}
                    </span>
                  )}
                </div>
              )}
              <span
                className={`text-[10px] tracking-tight ${
                  isActive ? 'font-bold text-purple-600' : 'font-medium text-slate-500'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
