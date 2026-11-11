'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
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
} from 'lucide-react';

export const Header: React.FC = () => {
  const {
    setActiveTab,
    selectedCity,
    setSelectedCity,
    searchQuery,
    setSearchQuery,
    products,
    openProductPage,
    cartTotalCount,
    cartTotalPrice,
    setIsCartOpen,
    favorites,
    wishlist,
    currentUser,
    isLoggedIn,
    logoutUser,
    setIsAuthModalOpen,
    unreadNotificationsCount,
    notifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    setSelectedSizeFilter,
    setSelectedSubframeFilter,
    setSelectedCollectionFilter,
    setIsGiftCardsOpen,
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

  // Filtered search results
  const searchResults = searchQuery.trim()
    ? products
        .filter(
          (p) =>
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.article.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.collection.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.brand.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .slice(0, 6)
    : [];

  const handleSelectCategory = (collection?: string, size?: any, subframe?: any) => {
    if (collection) setSelectedCollectionFilter(collection);
    if (size) setSelectedSizeFilter(size);
    if (subframe) setSelectedSubframeFilter(subframe);
    setActiveTab('catalog');
    setIsCategoriesDropdownOpen(false);
    window.scrollTo({ top: 400, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-xl border-b border-slate-200 transition-colors shadow-xs">
      {/* Top micro-bar: city, delivery promo, phone & gift cards */}
      <div className="bg-[#f8f9fd] border-b border-slate-200/80 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-1.5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* City Selector */}
            <div className="relative">
              <button
                onClick={() => setIsCityDropdownOpen(!isCityDropdownOpen)}
                className="flex items-center gap-1.5 hover:text-purple-700 transition-colors cursor-pointer py-0.5"
              >
                <MapPin className="w-3.5 h-3.5 text-purple-600" />
                <span className="font-semibold text-slate-700">{selectedCity}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {isCityDropdownOpen && (
                <div className="absolute top-full left-0 mt-1.5 w-48 bg-white border border-slate-200 rounded-2xl shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                  <div className="px-3 py-1 text-[10px] uppercase font-bold tracking-wider text-slate-400">
                    Выберите город
                  </div>
                  {CITIES.map((city) => (
                    <button
                      key={city}
                      onClick={() => {
                        setSelectedCity(city);
                        setIsCityDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs hover:bg-purple-50 hover:text-purple-700 transition-colors flex items-center justify-between ${
                        selectedCity === city ? 'text-purple-700 font-bold bg-purple-50/60' : 'text-slate-700'
                      }`}
                    >
                      {city}
                      {selectedCity === city && <div className="w-1.5 h-1.5 rounded-full bg-purple-600" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="hidden md:flex items-center gap-2 text-slate-500">
              <span className="inline-block w-1 h-1 rounded-full bg-slate-300" />
              <span>Бесплатная доставка по РФ и РБ от 3 000 ₽</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsGiftCardsOpen(true)}
              className="flex items-center gap-1.5 text-xs text-slate-700 hover:text-purple-600 transition-colors cursor-pointer"
            >
              <Gift className="w-3.5 h-3.5 text-purple-600" />
              <span className="font-semibold">Подарочные карты</span>
            </button>
            <span className="hidden sm:inline text-slate-300">•</span>
            <span className="hidden sm:inline text-slate-600 font-medium">8 (800) 555-35-35</span>
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3 sm:gap-6">
        {/* Brand Logo with actual uploaded image */}
        <button
          onClick={() => {
            setActiveTab('catalog');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-2.5 text-left group cursor-pointer focus:outline-none flex-shrink-0"
          title="Color Vision of Life - Главная"
        >
          <img
            src="/assets/logo.png"
            alt="Color Vision of Life"
            className="h-10 sm:h-12 w-auto object-contain transition-transform group-hover:scale-105"
          />
        </button>

        {/* Catalog Dropdown Button */}
        <div ref={categoriesRef} className="relative flex-shrink-0">
          <button
            onClick={() => setIsCategoriesDropdownOpen(!isCategoriesDropdownOpen)}
            className={`flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-2xl font-bold text-xs sm:text-sm tracking-wide transition-all cursor-pointer border ${
              isCategoriesDropdownOpen
                ? 'bg-purple-700 text-white border-purple-700 shadow-md shadow-purple-500/20'
                : 'bg-purple-600 hover:bg-purple-700 text-white border-purple-600 shadow-sm'
            }`}
          >
            <Grid className="w-4 h-4 text-white" />
            <span>Каталог</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                isCategoriesDropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Categories Mega Dropdown Menu */}
          {isCategoriesDropdownOpen && (
            <div className="absolute top-full left-0 mt-2 w-72 sm:w-80 md:w-96 bg-white border border-slate-200 rounded-3xl shadow-2xl p-4 sm:p-5 z-50 animate-in fade-in slide-in-from-top-2 duration-150 space-y-4">
              {/* Highlight special links: Все категории, Мозаика по фото & AR Оживи! & Подарочные карты */}
              <div className="space-y-2 pb-3 border-b border-slate-100">
                <button
                  onClick={() => handleSelectCategory()}
                  className="w-full p-2.5 rounded-2xl bg-gradient-to-r from-purple-100/90 via-purple-50 to-white hover:from-purple-200/80 border border-purple-200 text-left transition-all cursor-pointer flex items-center justify-between group shadow-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-purple-600 text-white flex items-center justify-center font-bold shadow-md shadow-purple-500/20">
                      <Grid className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-black text-slate-900 group-hover:text-purple-700 transition-colors">
                        Все категории
                      </div>
                      <div className="text-[10px] text-slate-500">Посмотреть весь каталог картин</div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-purple-600 group-hover:translate-x-0.5 transition-transform" />
                </button>

                <button
                  onClick={() => {
                    setActiveTab('mosaic_studio');
                    setIsCategoriesDropdownOpen(false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="w-full p-2.5 rounded-2xl bg-gradient-to-r from-purple-50 via-purple-50/60 to-transparent hover:from-purple-100/80 border border-purple-200 text-left transition-all cursor-pointer flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-purple-600 text-white flex items-center justify-center font-bold shadow-md shadow-purple-500/20">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-black text-slate-900 group-hover:text-purple-700 transition-colors">
                        Мозаика по фото
                      </div>
                      <div className="text-[10px] text-slate-500">Генератор по любому вашему фото</div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-purple-600 text-white text-[9px] font-black uppercase">
                    ХИТ
                  </span>
                </button>

                <button
                  onClick={() => {
                    setActiveTab('ar_live');
                    setIsCategoriesDropdownOpen(false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="w-full p-2.5 rounded-2xl bg-sky-50 hover:bg-sky-100/80 border border-sky-200 text-left transition-all cursor-pointer flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-sky-500 text-white flex items-center justify-center font-bold shadow-md shadow-sky-500/20">
                      <Smartphone className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-black text-slate-900 group-hover:text-sky-700 transition-colors">
                        AR «Оживи!»
                      </div>
                      <div className="text-[10px] text-slate-500">Оживление картины через камеру</div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-sky-500 text-white text-[9px] font-black uppercase">
                    3D
                  </span>
                </button>

                <button
                  onClick={() => {
                    setIsGiftCardsOpen(true);
                    setIsCategoriesDropdownOpen(false);
                  }}
                  className="w-full p-2.5 rounded-2xl bg-amber-50 hover:bg-amber-100/80 border border-amber-200 text-left transition-all cursor-pointer flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold shadow-md shadow-amber-500/20">
                      <Gift className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-black text-slate-900 group-hover:text-amber-700 transition-colors">
                        Подарочные карты
                      </div>
                      <div className="text-[10px] text-slate-500">Электронные и пластиковые сертификаты</div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-amber-500 text-white text-[9px] font-black uppercase">
                    ПОДАРОК
                  </span>
                </button>
              </div>

              {/* Collections */}
              <div className="space-y-1">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2">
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
                    className="w-full px-3 py-1.5 rounded-xl hover:bg-purple-50 text-xs text-slate-700 hover:text-purple-700 transition-colors text-left flex items-center justify-between cursor-pointer font-medium"
                  >
                    <span>{c.name}</span>
                    <ArrowRight className="w-3 h-3 text-slate-400" />
                  </button>
                ))}
              </div>

              {/* Sizes */}
              <div className="space-y-1 pt-2 border-t border-slate-100">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2">
                  По размеру картины
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleSelectCategory(undefined, '30×40')}
                    className="p-2 rounded-xl bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-200 text-xs text-center font-bold text-slate-800 hover:text-purple-700 transition-colors cursor-pointer"
                  >
                    30 × 40 см
                  </button>
                  <button
                    onClick={() => handleSelectCategory(undefined, '40×50')}
                    className="p-2 rounded-xl bg-slate-50 hover:bg-purple-50 border border-slate-200 hover:border-purple-200 text-xs text-center font-bold text-slate-800 hover:text-purple-700 transition-colors cursor-pointer"
                  >
                    40 × 50 см
                  </button>
                </div>
              </div>

              {/* View all products button */}
              <div className="pt-2">
                <button
                  onClick={() => handleSelectCategory()}
                  className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-purple-50 hover:text-purple-700 text-slate-800 font-bold text-xs text-center transition-colors block cursor-pointer"
                >
                  Все картины каталога
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Longer Search Bar */}
        <div ref={searchContainerRef} className="relative flex-1 max-w-xl lg:max-w-3xl">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              placeholder="Поиск по названию, стилю, размеру (30×40, 40×50), артикулу..."
              className="w-full bg-[#f1f3f9] hover:bg-[#eaeef6] focus:bg-white text-slate-900 text-xs sm:text-sm pl-11 pr-10 py-2.5 sm:py-3 rounded-full border border-slate-200/90 focus:border-purple-600 focus:ring-3 focus:ring-purple-500/15 outline-none transition-all placeholder:text-slate-400 shadow-inner"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Autocomplete Dropdown */}
          {isSearchFocused && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-2xl shadow-2xl p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              {searchQuery.trim() ? (
                <div>
                  <div className="text-[11px] font-bold text-slate-400 px-2 pb-2 uppercase tracking-wider">
                    Результаты поиска ({searchResults.length})
                  </div>
                  {searchResults.length > 0 ? (
                    <div className="space-y-1.5">
                      {searchResults.map((p) => (
                        <div
                          key={p.id}
                          onClick={() => {
                            openProductPage(p);
                            setIsSearchFocused(false);
                          }}
                          className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-purple-50 transition-colors cursor-pointer group"
                        >
                          <img src={p.images[0]} alt={p.name} className="w-12 h-12 object-cover rounded-lg border border-slate-100" />
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-bold text-slate-800 group-hover:text-purple-700 truncate">{p.name}</div>
                            <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                              <span>{p.size}</span>
                              <span>•</span>
                              <span>{p.subframe}</span>
                              <span>•</span>
                              <span className="text-purple-600 font-bold font-mono">{p.price.toLocaleString()} ₽</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-6 text-center text-xs text-slate-500">
                      По запросу «{searchQuery}» ничего не найдено
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <div className="text-[11px] font-bold text-slate-400 px-2 pb-2 uppercase tracking-wider">Часто ищут</div>
                  <div className="flex flex-wrap gap-1.5 p-1">
                    {['По фото 40×50', 'Классик 30×40', 'Неоновый тигр', 'На подрамнике', 'Моне', 'Подарочные карты'].map(
                      (tag) => (
                        <button
                          key={tag}
                          onClick={() => {
                            if (tag === 'Подарочные карты') {
                              setIsGiftCardsOpen(true);
                            } else {
                              setSearchQuery(tag);
                              setActiveTab('catalog');
                            }
                            setIsSearchFocused(false);
                          }}
                          className="px-3 py-1 rounded-full bg-slate-100 hover:bg-purple-100 hover:text-purple-700 text-slate-700 text-xs font-medium transition-colors border border-slate-200 cursor-pointer"
                        >
                          {tag}
                        </button>
                      )
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Action Icons: Auth/Login, Notifications, Favorites, Cart */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
          {/* Notifications Dropdown */}
          <div ref={notifContainerRef} className="relative">
            <button
              onClick={() => {
                if (!isLoggedIn) {
                  setIsAuthModalOpen(true);
                  return;
                }
                setIsNotificationsOpen(!isNotificationsOpen);
              }}
              className="relative p-2.5 rounded-full hover:bg-slate-100 text-slate-700 hover:text-purple-700 transition-colors cursor-pointer"
              title="Уведомления"
              aria-label="Уведомления"
            >
              <Bell className="w-5 h-5" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-purple-600 text-white text-[10px] font-black rounded-full flex items-center justify-center">
                  {unreadNotificationsCount}
                </span>
              )}
            </button>

            {isNotificationsOpen && (
              <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-2xl p-4 z-50 animate-in fade-in duration-150">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-2">
                  <div className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <span>Уведомления</span>
                    {unreadNotificationsCount > 0 && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 font-extrabold">
                        {unreadNotificationsCount} новых
                      </span>
                    )}
                  </div>
                  {unreadNotificationsCount > 0 && (
                    <button
                      onClick={markAllNotificationsAsRead}
                      className="text-[11px] text-purple-600 hover:underline font-semibold cursor-pointer"
                    >
                      Прочитать все
                    </button>
                  )}
                </div>

                <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                  {notifications.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">Уведомлений пока нет</div>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => {
                          markNotificationAsRead(n.id);
                          if (n.targetScreen === 'orders') setActiveTab('orders');
                          if (n.targetScreen === 'mosaic_studio') setActiveTab('mosaic_studio');
                          if (n.targetScreen === 'profile') setActiveTab('profile');
                          setIsNotificationsOpen(false);
                        }}
                        className={`p-2.5 rounded-xl transition-colors cursor-pointer border ${
                          n.isRead ? 'bg-slate-50 border-transparent opacity-75' : 'bg-purple-50/70 border-purple-200'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="text-xs font-bold text-slate-900">{n.title}</div>
                          <span className="text-[9px] text-slate-400 whitespace-nowrap">{n.date}</span>
                        </div>
                        <div className="text-[11px] text-slate-600 mt-1 leading-relaxed">{n.message}</div>
                        <div className="mt-2 flex items-center justify-between">
                          <span className="text-[9px] px-2 py-0.5 rounded bg-white text-slate-500 border border-slate-200 font-mono uppercase">
                            {n.channel}
                          </span>
                          {!n.isRead && <span className="w-2 h-2 rounded-full bg-purple-600" />}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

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
            className="relative p-2.5 rounded-full hover:bg-slate-100 text-slate-700 hover:text-purple-700 transition-colors cursor-pointer"
            title="Избранное"
            aria-label="Избранное"
          >
            <Heart className="w-5 h-5" />
            {favorites.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-rose-500 text-white text-[10px] font-black rounded-full flex items-center justify-center">
                {favorites.length}
              </span>
            )}
          </button>

          {/* User Profile / Phone OTP Login Drawer Trigger (Icon only without text) */}
          <div ref={userMenuRef} className="relative">
            <button
              onClick={() => {
                if (isLoggedIn) {
                  setIsUserMenuOpen(!isUserMenuOpen);
                } else {
                  setIsAuthModalOpen(true);
                }
              }}
              className="relative p-2.5 rounded-full hover:bg-slate-100 text-slate-700 hover:text-purple-700 transition-colors cursor-pointer flex items-center justify-center"
              title={isLoggedIn ? (currentUser?.name || 'Мой аккаунт') : 'Вход / Регистрация'}
              aria-label={isLoggedIn ? (currentUser?.name || 'Мой аккаунт') : 'Вход / Регистрация'}
            >
              {isLoggedIn ? (
                <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-purple-600 via-indigo-600 to-sky-500 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                  {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : <UserIcon className="w-4 h-4" />}
                </div>
              ) : (
                <UserIcon className="w-5 h-5" />
              )}
            </button>

            {/* Account Quick Dropdown */}
            {isLoggedIn && isUserMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-slate-200 rounded-2xl shadow-2xl p-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150 space-y-2">
                <div className="p-2.5 rounded-xl bg-purple-50/70 border border-purple-100">
                  <div className="text-xs font-black text-slate-900 truncate">{currentUser?.name || 'Пользователь CVL'}</div>
                  <div className="text-[11px] text-slate-500 font-mono mt-0.5">{currentUser?.phone}</div>
                  <div className="text-[11px] text-purple-700 font-mono font-bold mt-1">
                    {currentUser?.bonusPoints.toLocaleString()} бонусов CVL Club
                  </div>
                </div>

                <div className="space-y-1">
                  <button
                    onClick={() => {
                      setActiveTab('profile');
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs text-slate-700 hover:bg-purple-50 hover:text-purple-700 transition-colors flex items-center gap-2 cursor-pointer font-medium"
                  >
                    <UserIcon className="w-4 h-4 text-purple-600" />
                    <span>Личный кабинет</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveTab('orders');
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs text-slate-700 hover:bg-purple-50 hover:text-purple-700 transition-colors flex items-center gap-2 cursor-pointer font-medium"
                  >
                    <ShoppingBag className="w-4 h-4 text-sky-600" />
                    <span>Мои заказы</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveTab('favorites');
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs text-slate-700 hover:bg-purple-50 hover:text-purple-700 transition-colors flex items-center gap-2 cursor-pointer font-medium"
                  >
                    <Heart className="w-4 h-4 text-rose-500" />
                    <span>Избранное ({favorites.length})</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveTab('wishlist');
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs text-slate-700 hover:bg-purple-50 hover:text-purple-700 transition-colors flex items-center gap-2 cursor-pointer font-medium"
                  >
                    <Bookmark className="w-4 h-4 text-purple-600" />
                    <span>Вишлист ({wishlist.length})</span>
                  </button>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <button
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      logoutUser();
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Выйти из аккаунта</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Cart Button (Icon only without text, opens auth if not logged in) */}
          <button
            onClick={() => {
              if (!isLoggedIn) {
                setIsAuthModalOpen(true);
                return;
              }
              setIsCartOpen(true);
            }}
            className="relative p-2.5 rounded-full hover:bg-slate-100 text-slate-700 hover:text-purple-700 transition-colors cursor-pointer"
            title="Корзина"
            aria-label="Корзина"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartTotalCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-purple-600 text-white text-[10px] font-black rounded-full flex items-center justify-center shadow-xs">
                {cartTotalCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
