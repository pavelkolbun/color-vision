'use client';

import { useSearchSuggestions } from '../hooks/useCatalogSearch';
import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '../context/AppContext';
import { catalogPath } from '../lib/catalogFilters';
import type { MosaicSize } from '../types';
import { SocialIcons } from './SocialIcons';
import {
  Search,
  Heart,
  Bookmark,
  ShoppingBag,
  User as UserIcon,
  Bell,
  Sparkles,
  Smartphone,
  ChevronDown,
  X,
  MapPin,
  Gift,
  Grid,
  ArrowRight,
  LogOut,
  Loader2,
} from 'lucide-react';

// Вызывается только на клиенте (список рендерится после открытия), поэтому таймзона пользователя.
const formatNotificationDate = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
    : '';

export const Header: React.FC = () => {
  const {
    setActiveTab,
    selectedCity,
    setSelectedCity,
    searchQuery,
    setSearchQuery,
    openProductPage,
    cartTotalCount,
    cartTotalPrice,
    setIsCartOpen,
    favorites,
    wishlist,
    currentUser,
    isLoggedIn,
    setIsLogoutConfirmOpen,
    setIsAuthModalOpen,
    unreadNotificationsCount,
    notifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    notificationsStatus,
    notificationsError,
    notificationsHasMore,
    isLoadingMoreNotifications,
    loadNotifications,
    loadMoreNotifications,
  } = useApp();

  const [isCityDropdownOpen, setIsCityDropdownOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isCategoriesDropdownOpen, setIsCategoriesDropdownOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const notifContainerRef = useRef<HTMLDivElement>(null);
  const categoriesRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const CITIES = ['Москва', 'Минск', 'Санкт-Петербург', 'Екатеринбург', 'Казань', 'Новосибирск', 'Нижний Новгород'];

  // Close menus on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setIsSearchFocused(false);
      }
      if (notifContainerRef.current && !notifContainerRef.current.contains(e.target as Node)) {
        setIsNotificationsOpen(false);
      }
      if (categoriesRef.current && !categoriesRef.current.contains(e.target as Node)) {
        setIsCategoriesDropdownOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Подсказки ищет бэкенд, как и выдача каталога.
  const router = useRouter();

  // url уведомления: путь сайта или абсолютная ссылка. Свой домен — через роутер, чужой — в новой вкладке.
  const openNotificationUrl = (url: string | null) => {
    if (!url) return;
    let target: URL;
    try {
      target = new URL(url, window.location.origin);
    } catch {
      return;
    }
    if (target.origin === window.location.origin) router.push(target.pathname + target.search + target.hash);
    else if (target.protocol === 'http:' || target.protocol === 'https:')
      window.open(target.href, '_blank', 'noopener');
  };
  const suggestions = useSearchSuggestions(searchQuery);
  const searchResults = suggestions.items;

  // Каждый пункт меню — ссылка на /catalog с нужными фильтрами; без аргументов — весь каталог.
  const handleSelectCategory = (collection?: string, size?: MosaicSize) => {
    router.push(catalogPath({ collection, size }));
    setIsCategoriesDropdownOpen(false);
  };

  const submitSearch = (query: string) => {
    router.push(catalogPath({ q: query }));
    setIsSearchFocused(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 shadow-xs backdrop-blur-xl transition-colors">
      {/* Top micro-bar: city, delivery promo, phone & gift cards */}
      <div className="border-b border-slate-200/80 bg-[#f8f9fd] text-xs text-slate-500">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 sm:px-6">
          <div className="flex items-center gap-4">
            {/* City Selector */}
            <div className="relative">
              <button
                onClick={() => setIsCityDropdownOpen(!isCityDropdownOpen)}
                className="flex cursor-pointer items-center gap-1.5 py-0.5 transition-colors hover:text-purple-700"
              >
                <MapPin className="h-3.5 w-3.5 text-purple-600" />
                <span className="font-semibold text-slate-700">{selectedCity}</span>
                <ChevronDown className="h-3 w-3 text-slate-400" />
              </button>

              {isCityDropdownOpen && (
                <div className="animate-in fade-in slide-in-from-top-1 absolute top-full left-0 z-50 mt-1.5 w-48 rounded-2xl border border-slate-200 bg-white py-2 shadow-xl duration-150">
                  <div className="px-3 py-1 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    Выберите город
                  </div>
                  {CITIES.map((city) => (
                    <button
                      key={city}
                      onClick={() => {
                        setSelectedCity(city);
                        setIsCityDropdownOpen(false);
                      }}
                      className={`flex h-btn w-full items-center justify-between px-3 text-left text-xs transition-colors hover:bg-purple-50 hover:text-purple-700 ${
                        selectedCity === city ? 'bg-purple-50/60 font-bold text-purple-700' : 'text-slate-700'
                      }`}
                    >
                      {city}
                      {selectedCity === city && <div className="h-1.5 w-1.5 rounded-full bg-purple-600" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="hidden items-center gap-2 text-slate-500 md:flex">
              <span className="inline-block h-1 w-1 rounded-full bg-slate-300" />
              <span>Бесплатная доставка по РФ и РБ от 3 000 ₽</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <SocialIcons />
            <span className="hidden text-slate-300 sm:inline">•</span>
            <span className="hidden font-medium text-slate-600 sm:inline">8 (800) 555-35-35</span>
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:gap-6 sm:px-6">
        {/* Brand Logo with actual uploaded image */}
        <button
          onClick={() => {
            setActiveTab('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="group flex flex-shrink-0 cursor-pointer items-center gap-2.5 text-left focus:outline-none"
          title="Color Vision of Life - Главная"
        >
          <img
            src="/assets/logo.png"
            alt="Color Vision of Life"
            className="h-10 w-auto object-contain transition-transform group-hover:scale-105 sm:h-12"
          />
        </button>

        {/* Catalog Dropdown Button */}
        <div ref={categoriesRef} className="relative flex-shrink-0">
          <button
            onClick={() => setIsCategoriesDropdownOpen(!isCategoriesDropdownOpen)}
            className={`flex h-btn cursor-pointer items-center gap-2 rounded-2xl border px-3.5 text-xs font-bold tracking-wide transition-all sm:px-4 sm:text-sm ${
              isCategoriesDropdownOpen
                ? 'border-purple-700 bg-purple-700 text-white shadow-md shadow-purple-500/20'
                : 'border-purple-600 bg-purple-600 text-white shadow-sm hover:bg-purple-700'
            }`}
          >
            <Grid className="h-4 w-4 text-white" />
            <span>Каталог</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                isCategoriesDropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Categories Mega Dropdown Menu */}
          {isCategoriesDropdownOpen && (
            <div className="animate-in fade-in slide-in-from-top-2 absolute top-full left-0 z-50 mt-2 w-72 space-y-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-2xl duration-150 sm:w-80 sm:p-5 md:w-96">
              {/* Highlight special links: Все категории, Мозаика по фото & AR Оживи! & Подарочные карты */}
              <div className="space-y-2 border-b border-slate-100 pb-3">
                <button
                  onClick={() => handleSelectCategory()}
                  className="group flex w-full cursor-pointer items-center justify-between rounded-2xl border border-purple-200 bg-gradient-to-r from-purple-100/90 via-purple-50 to-white p-2.5 text-left shadow-xs transition-all hover:from-purple-200/80"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-600 font-bold text-white shadow-md shadow-purple-500/20">
                      <Grid className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs font-black text-slate-900 transition-colors group-hover:text-purple-700">
                        Все категории
                      </div>
                      <div className="text-[10px] text-slate-500">Посмотреть весь каталог картин</div>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-purple-600 transition-transform group-hover:translate-x-0.5" />
                </button>

                <button
                  onClick={() => {
                    setActiveTab('mosaic_studio');
                    setIsCategoriesDropdownOpen(false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="group flex w-full cursor-pointer items-center justify-between rounded-2xl border border-purple-200 bg-gradient-to-r from-purple-50 via-purple-50/60 to-transparent p-2.5 text-left transition-all hover:from-purple-100/80"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-600 font-bold text-white shadow-md shadow-purple-500/20">
                      <Sparkles className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs font-black text-slate-900 transition-colors group-hover:text-purple-700">
                        Мозаика по фото
                      </div>
                      <div className="text-[10px] text-slate-500">Генератор по любому вашему фото</div>
                    </div>
                  </div>
                  <span className="rounded-full bg-purple-600 px-2 py-0.5 text-[9px] font-black text-white uppercase">
                    ХИТ
                  </span>
                </button>

                <button
                  onClick={() => {
                    setActiveTab('ar_live');
                    setIsCategoriesDropdownOpen(false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="group flex w-full cursor-pointer items-center justify-between rounded-2xl border border-sky-200 bg-sky-50 p-2.5 text-left transition-all hover:bg-sky-100/80"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-500 font-bold text-white shadow-md shadow-sky-500/20">
                      <Smartphone className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs font-black text-slate-900 transition-colors group-hover:text-sky-700">
                        AR «Оживи!»
                      </div>
                      <div className="text-[10px] text-slate-500">Оживление картины через камеру</div>
                    </div>
                  </div>
                  <span className="rounded-full bg-sky-500 px-2 py-0.5 text-[9px] font-black text-white uppercase">
                    3D
                  </span>
                </button>

                <button
                  onClick={() => {
                    setActiveTab('gift_cards');
                    setIsCategoriesDropdownOpen(false);
                  }}
                  className="group flex w-full cursor-pointer items-center justify-between rounded-2xl border border-amber-200 bg-amber-50 p-2.5 text-left transition-all hover:bg-amber-100/80"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500 font-bold text-white shadow-md shadow-amber-500/20">
                      <Gift className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs font-black text-slate-900 transition-colors group-hover:text-amber-700">
                        Подарочные карты
                      </div>
                      <div className="text-[10px] text-slate-500">Электронные и пластиковые сертификаты</div>
                    </div>
                  </div>
                  <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[9px] font-black text-white uppercase">
                    ПОДАРОК
                  </span>
                </button>
              </div>

              {/* Collections */}
              <div className="space-y-1">
                <div className="px-2 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  Коллекции картин
                </div>
                {[
                  { name: 'DIY Портреты (по фото)', col: 'DIY Портреты' },
                  { name: 'Премиум 40×50 (48 оттенков)', col: 'Премиум' },
                  { name: 'Шедевры искусства', col: 'Искусство' },
                  { name: 'Животные и природа', col: 'Животные' },
                  { name: 'Классика и пейзажи', col: 'Классика' },
                ].map((c) => (
                  <button
                    key={c.col}
                    onClick={() => handleSelectCategory(c.col)}
                    className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-1.5 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-purple-50 hover:text-purple-700"
                  >
                    <span>{c.name}</span>
                    <ArrowRight className="h-3 w-3 text-slate-400" />
                  </button>
                ))}
              </div>

              {/* Sizes */}
              <div className="space-y-1 border-t border-slate-100 pt-2">
                <div className="px-2 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  По размеру картины
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleSelectCategory(undefined, '30×40')}
                    className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 p-2 text-center text-xs font-bold text-slate-800 transition-colors hover:border-purple-200 hover:bg-purple-50 hover:text-purple-700"
                  >
                    30 × 40 см
                  </button>
                  <button
                    onClick={() => handleSelectCategory(undefined, '40×50')}
                    className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 p-2 text-center text-xs font-bold text-slate-800 transition-colors hover:border-purple-200 hover:bg-purple-50 hover:text-purple-700"
                  >
                    40 × 50 см
                  </button>
                </div>
              </div>

              {/* View all products button */}
              <div className="pt-2">
                <button
                  onClick={() => handleSelectCategory()}
                  className="block h-btn w-full cursor-pointer rounded-xl bg-slate-100 text-center text-xs font-bold text-slate-800 transition-colors hover:bg-purple-50 hover:text-purple-700"
                >
                  Все картины каталога
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Longer Search Bar */}
        <div ref={searchContainerRef} className="relative max-w-xl flex-1 lg:max-w-3xl">
          <div className="relative">
            <Search className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && searchQuery.trim()) submitSearch(searchQuery);
              }}
              placeholder="Поиск по названию, стилю, размеру (30×40, 40×50), артикулу..."
              className="w-full rounded-full border border-slate-200/90 bg-[#f1f3f9] py-2.5 pr-10 pl-11 text-xs text-slate-900 shadow-inner transition-all outline-none placeholder:text-slate-400 hover:bg-[#eaeef6] focus:border-purple-600 focus:bg-white focus:ring-3 focus:ring-purple-500/15 sm:py-3 sm:text-sm"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute top-1/2 right-3.5 -translate-y-1/2 cursor-pointer p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Autocomplete Dropdown */}
          {isSearchFocused && (
            <div className="animate-in fade-in slide-in-from-top-2 absolute top-full right-0 left-0 z-50 mt-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl duration-150">
              {searchQuery.trim() ? (
                <div>
                  <div className="px-2 pb-2 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                    {suggestions.status === 'loading' ? 'Ищем…' : `Результаты поиска (${searchResults.length})`}
                  </div>
                  {suggestions.status === 'loading' ? (
                    <div className="space-y-1.5" aria-busy="true">
                      {Array.from({ length: 3 }, (_, i) => (
                        <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-100" />
                      ))}
                    </div>
                  ) : suggestions.status === 'error' ? (
                    <div className="py-6 text-center text-xs text-slate-500">
                      Не удалось выполнить поиск. Попробуйте ещё раз.
                    </div>
                  ) : searchResults.length > 0 ? (
                    <div className="space-y-1.5">
                      {searchResults.map((p) => (
                        <div
                          key={p.id}
                          onClick={() => {
                            openProductPage(p);
                            setIsSearchFocused(false);
                          }}
                          className="group flex cursor-pointer items-center gap-3 rounded-xl p-2.5 transition-colors hover:bg-purple-50"
                        >
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            className="h-12 w-12 rounded-lg border border-slate-100 object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-xs font-bold text-slate-800 group-hover:text-purple-700">
                              {p.name}
                            </div>
                            <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500">
                              {[p.size, p.subframe].filter(Boolean).map((v) => (
                                <span key={v}>{v} •</span>
                              ))}
                              <span className="font-mono font-bold text-purple-600">{p.price.toLocaleString()} ₽</span>
                            </div>
                          </div>
                        </div>
                      ))}
                      <button
                        onClick={() => submitSearch(searchQuery)}
                        className="h-btn w-full cursor-pointer rounded-xl bg-slate-100 text-xs font-bold text-slate-800 transition-colors hover:bg-purple-50 hover:text-purple-700"
                      >
                        Все результаты в каталоге
                      </button>
                    </div>
                  ) : (
                    <div className="py-6 text-center text-xs text-slate-500">
                      По запросу «{searchQuery}» ничего не найдено
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <div className="px-2 pb-2 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                    Часто ищут
                  </div>
                  <div className="flex flex-wrap gap-1.5 p-1">
                    {[
                      'По фото 40×50',
                      'Классик 30×40',
                      'Неоновый тигр',
                      'На подрамнике',
                      'Моне',
                      'Подарочные карты',
                    ].map((tag) => (
                      <button
                        key={tag}
                        onClick={() => {
                          if (tag === 'Подарочные карты') {
                            setActiveTab('gift_cards');
                          } else {
                            setSearchQuery(tag);
                            submitSearch(tag);
                          }
                          setIsSearchFocused(false);
                        }}
                        className="cursor-pointer rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-purple-100 hover:text-purple-700"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Action Icons. A guest sees favorites (leads to sign-in), the cart and the sign-in button;
            notifications and the account menu are for signed-in users. */}
        <div className="flex flex-shrink-0 items-center gap-1.5 sm:gap-2.5">
          {isLoggedIn && (
            <>
              {/* Notifications Dropdown */}
              <div ref={notifContainerRef} className="relative">
                <button
                  onClick={() => {
                    if (!isNotificationsOpen) loadNotifications();
                    setIsNotificationsOpen(!isNotificationsOpen);
                  }}
                  className="relative cursor-pointer rounded-full p-2.5 text-slate-700 transition-colors hover:bg-slate-100 hover:text-purple-700"
                  title="Уведомления"
                  aria-label="Уведомления"
                >
                  <Bell className="h-5 w-5" />
                  {unreadNotificationsCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-purple-600 text-[10px] font-black text-white">
                      {unreadNotificationsCount > 99 ? '99+' : unreadNotificationsCount}
                    </span>
                  )}
                </button>

                {isNotificationsOpen && (
                  <div className="animate-in fade-in absolute top-full right-0 z-50 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl duration-150 sm:w-96">
                    <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                        <span>Уведомления</span>
                        {unreadNotificationsCount > 0 && (
                          <span className="rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-extrabold text-purple-700">
                            {unreadNotificationsCount} новых
                          </span>
                        )}
                      </div>
                      {unreadNotificationsCount > 0 && (
                        <button
                          onClick={markAllNotificationsAsRead}
                          className="cursor-pointer text-[11px] font-semibold text-purple-600 hover:underline"
                        >
                          Прочитать все
                        </button>
                      )}
                    </div>

                    <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                      {notificationsStatus === 'loading' && notifications.length === 0 ? (
                        <div className="flex justify-center py-8">
                          <Loader2 className="h-5 w-5 animate-spin text-purple-600" />
                        </div>
                      ) : notificationsStatus === 'error' ? (
                        <div className="py-6 text-center">
                          <div className="text-xs text-slate-500">{notificationsError}</div>
                          <button
                            onClick={loadNotifications}
                            className="mt-3 cursor-pointer text-xs font-semibold text-purple-600 hover:underline"
                          >
                            Повторить
                          </button>
                        </div>
                      ) : notifications.length === 0 ? (
                        <div className="py-8 text-center text-xs text-slate-400">Уведомлений пока нет</div>
                      ) : (
                        <>
                          {notifications.map((n) => (
                            <div
                              key={n.id}
                              onClick={() => {
                                markNotificationAsRead(n.id);
                                setIsNotificationsOpen(false);
                                openNotificationUrl(n.url);
                              }}
                              className={`cursor-pointer rounded-xl border p-2.5 transition-colors ${
                                n.isRead
                                  ? 'border-transparent bg-slate-50 opacity-75'
                                  : 'border-purple-200 bg-purple-50/70'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="text-xs font-bold text-slate-900">{n.title}</div>
                                <div className="flex shrink-0 items-center gap-1.5">
                                  <span className="text-[9px] whitespace-nowrap text-slate-400">
                                    {formatNotificationDate(n.sentAt)}
                                  </span>
                                  {!n.isRead && <span className="h-2 w-2 rounded-full bg-purple-600" />}
                                </div>
                              </div>
                              <div className="mt-1 text-[11px] leading-relaxed text-slate-600">{n.body}</div>
                              {n.imageUrl && (
                                <img src={n.imageUrl} alt="" className="mt-2 max-h-32 w-full rounded-lg object-cover" />
                              )}
                            </div>
                          ))}
                          {notificationsHasMore && (
                            <button
                              onClick={loadMoreNotifications}
                              disabled={isLoadingMoreNotifications}
                              className="flex w-full cursor-pointer justify-center py-2 text-xs font-semibold text-purple-600 hover:underline disabled:cursor-default"
                            >
                              {isLoadingMoreNotifications ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                'Показать ещё'
                              )}
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Favorites */}
          <button
            onClick={() => {
              if (!isLoggedIn) {
                setIsAuthModalOpen(true);
                return;
              }
              setActiveTab('favorites');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="relative cursor-pointer rounded-full p-2.5 text-slate-700 transition-colors hover:bg-slate-100 hover:text-purple-700"
            title="Избранное"
            aria-label="Избранное"
          >
            <Heart className="h-5 w-5" />
            {isLoggedIn && favorites.length > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-black text-white">
                {favorites.length}
              </span>
            )}
          </button>

          {/* User Profile / Phone OTP Login Drawer Trigger (Icon only without text) */}
          {isLoggedIn && (
            <div ref={userMenuRef} className="relative">
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="relative flex cursor-pointer items-center justify-center rounded-full p-2.5 text-slate-700 transition-colors hover:bg-slate-100 hover:text-purple-700"
                title={currentUser?.name || 'Мой аккаунт'}
                aria-label={currentUser?.name || 'Мой аккаунт'}
              >
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-tr from-purple-600 via-indigo-600 to-sky-500 text-xs font-bold text-white shadow-xs">
                  {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : <UserIcon className="h-4 w-4" />}
                </div>
              </button>

              {/* Account Quick Dropdown */}
              {isUserMenuOpen && (
                <div className="animate-in fade-in slide-in-from-top-2 absolute top-full right-0 z-50 mt-2 w-64 space-y-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl duration-150">
                  <div className="rounded-xl border border-purple-100 bg-purple-50/70 p-2.5">
                    <div className="truncate text-xs font-black text-slate-900">
                      {currentUser?.name || 'Пользователь CVL'}
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] text-slate-500">{currentUser?.phone}</div>
                    <div className="mt-1 font-mono text-[11px] font-bold text-purple-700">
                      {currentUser?.bonusPoints.toLocaleString()} бонусов CVL Club
                    </div>
                  </div>

                  <div className="space-y-1">
                    <button
                      onClick={() => {
                        setActiveTab('profile');
                        setIsUserMenuOpen(false);
                      }}
                      className="flex h-btn w-full cursor-pointer items-center gap-2 rounded-xl px-3 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-purple-50 hover:text-purple-700"
                    >
                      <UserIcon className="h-4 w-4 text-purple-600" />
                      <span>Личный кабинет</span>
                    </button>

                    <button
                      onClick={() => {
                        setActiveTab('orders');
                        setIsUserMenuOpen(false);
                      }}
                      className="flex h-btn w-full cursor-pointer items-center gap-2 rounded-xl px-3 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-purple-50 hover:text-purple-700"
                    >
                      <ShoppingBag className="h-4 w-4 text-sky-600" />
                      <span>Мои заказы</span>
                    </button>

                    <button
                      onClick={() => {
                        setActiveTab('favorites');
                        setIsUserMenuOpen(false);
                      }}
                      className="flex h-btn w-full cursor-pointer items-center gap-2 rounded-xl px-3 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-purple-50 hover:text-purple-700"
                    >
                      <Heart className="h-4 w-4 text-rose-500" />
                      <span>Избранное ({favorites.length})</span>
                    </button>

                    <button
                      onClick={() => {
                        setActiveTab('wishlist');
                        setIsUserMenuOpen(false);
                      }}
                      className="flex h-btn w-full cursor-pointer items-center gap-2 rounded-xl px-3 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-purple-50 hover:text-purple-700"
                    >
                      <Bookmark className="h-4 w-4 text-purple-600" />
                      <span>Вишлист ({wishlist.length})</span>
                    </button>
                  </div>

                  <div className="border-t border-slate-100 pt-2">
                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        setIsLogoutConfirmOpen(true);
                      }}
                      className="flex h-btn w-full cursor-pointer items-center justify-center gap-2 rounded-btn bg-purple-600 px-3 text-xs font-extrabold whitespace-nowrap text-white transition-colors hover:bg-purple-700 sm:text-sm"
                    >
                      <LogOut className="h-4 w-4 shrink-0" />
                      <span>Выйти из аккаунта</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {!isLoggedIn && (
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="relative cursor-pointer rounded-full p-2.5 text-slate-700 transition-colors hover:bg-slate-100 hover:text-purple-700"
              title="Вход / Регистрация"
              aria-label="Вход / Регистрация"
            >
              <UserIcon className="h-5 w-5" />
            </button>
          )}

          {/* Cart Button */}
          <button
            onClick={() => setIsCartOpen(true)}
            className="relative cursor-pointer rounded-full p-2.5 text-slate-700 transition-colors hover:bg-slate-100 hover:text-purple-700"
            title="Корзина"
            aria-label="Корзина"
          >
            <ShoppingBag className="h-5 w-5" />
            {cartTotalCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-purple-600 text-[10px] font-black text-white shadow-xs">
                {cartTotalCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
