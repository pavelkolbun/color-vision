'use client';

import React from 'react';
import { useApp, AppTab } from '../context/AppContext';
import { Layers, Sparkles, Smartphone, Heart, User as UserIcon } from 'lucide-react';

export const MobileBottomNav: React.FC = () => {
  const { activeTab, setActiveTab, favorites, isLoggedIn, setIsAuthModalOpen } = useApp();

  type NavItem = { tab: AppTab; label: string; icon: React.ReactNode; badge?: number; special?: boolean };
  const allNavItems: NavItem[] = [
    { tab: 'catalog', label: 'Каталог', icon: <Layers className="h-5 w-5" /> },
    {
      tab: 'mosaic_studio',
      label: 'По фото',
      icon: <Sparkles className="h-5 w-5" />,
      special: true,
    },
    { tab: 'ar_live', label: 'Оживи!', icon: <Smartphone className="h-5 w-5" /> },
    { tab: 'favorites', label: 'Избранное', icon: <Heart className="h-5 w-5" />, badge: favorites.length },
    { tab: 'profile', label: isLoggedIn ? 'Профиль' : 'Войти', icon: <UserIcon className="h-5 w-5" /> },
  ];
  const navItems = allNavItems.filter((item) => isLoggedIn || item.tab !== 'favorites');

  return (
    <div className="safe-area-pb fixed right-0 bottom-0 left-0 z-40 border-t border-slate-200 bg-white/95 px-2 py-1.5 shadow-lg backdrop-blur-xl md:hidden">
      <div className="flex items-center justify-around">
        {navItems.map((item) => {
          const isActive = activeTab === item.tab;
          return (
            <button
              key={item.tab}
              onClick={() => {
                if (item.tab === 'profile' && !isLoggedIn) {
                  setIsAuthModalOpen(true);
                  return;
                }
                setActiveTab(item.tab);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`relative flex flex-col items-center justify-center rounded-xl px-2.5 py-1 transition-all ${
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
                  className={`mb-0.5 rounded-full p-2 shadow-md transition-transform ${
                    isActive
                      ? 'scale-110 bg-purple-600 text-white ring-2 shadow-purple-600/30 ring-purple-300'
                      : 'border border-purple-200 bg-purple-100 text-purple-700'
                  }`}
                >
                  {item.icon}
                </div>
              ) : (
                <div className="relative mb-0.5">
                  {item.icon}
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="absolute -top-1 -right-2 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white shadow-xs">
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
