'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  User as UserIcon,
  Shield,
  Gift,
  Heart,
  Bookmark,
  ShoppingBag,
  Bell,
  Share2,
  Trash2,
  Calendar,
  Coins,
  Copy,
  Users,
  Settings,
  AlertTriangle,
  X,
  LogOut,
} from 'lucide-react';

export const UserProfileModal: React.FC = () => {
  const {
    currentUser,
    updateUserProfile,
    deleteUserAccount,
    logoutUser,
    orders,
    favorites,
    wishlist,
    waitlist,
    products,
    openProductPage,
    addToCart,
    toggleFavorite,
    toggleWishlist,
    toggleWaitlist,
    showToast,
    activeTab,
  } = useApp();

  // /profile/orders, /profile/favorites and /profile/wishlist open the matching section.
  const sectionFromUrl = activeTab === 'orders' || activeTab === 'favorites' || activeTab === 'wishlist' ? activeTab : 'overview';
  const [activeProfileTab, setActiveProfileTab] = useState<
    'overview' | 'orders' | 'favorites' | 'wishlist' | 'waitlist' | 'loyalty' | 'settings' | 'legal'
  >(sectionFromUrl);
  useEffect(() => {
    setActiveProfileTab(sectionFromUrl);
  }, [sectionFromUrl]);

  // Edit profile form
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(currentUser?.name || '');
  const [editEmail, setEditEmail] = useState(currentUser?.email || '');

  // Change phone state
  const [isChangingPhone, setIsChangingPhone] = useState(false);
  const [newPhone, setNewPhone] = useState('');
  const [phoneOtp, setPhoneOtp] = useState('');
  const [phoneOtpSent, setPhoneOtpSent] = useState(false);

  // Delete account confirmation
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteOtp, setDeleteOtp] = useState('');

  // Share Wishlist modal
  const [isShareWishlistOpen, setIsShareWishlistOpen] = useState(false);

  if (!currentUser) return null;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({ name: editName, email: editEmail });
    setIsEditing(false);
  };

  const handleSendPhoneOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPhone.trim()) return;
    setPhoneOtpSent(true);
    showToast('Код подтверждения отправлен на новый номер (тест: 12345)');
  };

  const handleConfirmNewPhone = () => {
    if (phoneOtp.length !== 5 && phoneOtp !== '12345') {
      showToast('Неверный код подтверждения (используйте 12345)', 'error');
      return;
    }
    updateUserProfile({ phone: newPhone });
    setIsChangingPhone(false);
    setPhoneOtpSent(false);
    setPhoneOtp('');
    setNewPhone('');
    showToast('Номер телефона успешно изменен!');
  };

  const handleDeleteAccountConfirm = () => {
    if (deleteOtp.length !== 5 && deleteOtp !== '12345') {
      showToast('Введите верный OTP код (12345) для подтверждения удаления', 'error');
      return;
    }
    deleteUserAccount();
    setIsDeleteModalOpen(false);
  };

  const handleCopyWishlistLink = () => {
    const link = `https://colorvisionoflife.com/wishlist/${currentUser.id}`;
    navigator.clipboard.writeText(link);
    showToast('Ссылка на вишлист скопирована в буфер обмена!');
  };

  const handleCopyReferral = () => {
    const link = `https://colorvisionoflife.com/?ref=${currentUser.referralCode}`;
    navigator.clipboard.writeText(link);
    showToast('Реферальная ссылка скопирована!');
  };

  const favoriteProducts = products.filter((p) => favorites.includes(p.id));
  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));
  const waitlistProducts = products.filter((p) => waitlist.includes(p.id));

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 pb-24 space-y-8 animate-in fade-in">
      {/* Profile Top Bar Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-sky-500 text-white flex items-center justify-center font-black text-2xl sm:text-3xl shadow-md">
              {currentUser.name ? currentUser.name.charAt(0) : 'U'}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black font-display text-slate-900">
                  {currentUser.name || 'Пользователь CVL'}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
                  {currentUser.status}
                </span>
              </div>
              <div className="text-xs text-slate-500 flex flex-wrap items-center gap-3">
                <span className="font-mono text-slate-900 font-semibold">{currentUser.phone}</span>
                {currentUser.birthDate && (
                  <>
                    <span>•</span>
                    <span className="flex items-center gap-1 text-slate-700">
                      <Calendar className="w-3.5 h-3.5 text-purple-600" />
                      <span>{currentUser.birthDate}</span>
                    </span>
                  </>
                )}
                <span>•</span>
                <span>{currentUser.email}</span>
                <span>•</span>
                <span className="text-[11px] font-mono text-slate-400">ID: {currentUser.id}</span>
              </div>
            </div>
          </div>

          {/* Quick Loyalty Tier Pill & Actions */}
          <div className="flex items-center gap-3">
            <div className="px-4 py-2.5 rounded-2xl bg-purple-50/80 border border-purple-200 text-right">
              <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Баланс CVL Club</div>
              <div className="text-lg font-black font-mono text-purple-700 flex items-center gap-1.5 justify-end">
                <Coins className="w-4 h-4 text-purple-600" />
                <span>{currentUser.bonusPoints.toLocaleString()} баллов</span>
              </div>
            </div>

            <button
              onClick={() => setIsEditing(!isEditing)}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
            >
              {isEditing ? 'Отмена' : 'Редактировать'}
            </button>

            <button
              onClick={logoutUser}
              className="px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-xs"
              title="Выйти из учетной записи"
            >
              <LogOut className="w-4 h-4" />
              <span>Выйти из аккаунта</span>
            </button>
          </div>
        </div>

        {/* Profile Edit Inline Form */}
        {isEditing && (
          <form onSubmit={handleSaveProfile} className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-[11px] text-slate-500 block mb-1">Имя</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full py-2 px-3 rounded-xl bg-slate-50 text-slate-900 border border-slate-200 text-xs focus:border-purple-600 outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-500 block mb-1">Email</label>
              <input
                type="email"
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                className="w-full py-2 px-3 rounded-xl bg-slate-50 text-slate-900 border border-slate-200 text-xs focus:border-purple-600 outline-none"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full py-2 px-4 rounded-xl bg-purple-600 text-white font-bold text-xs hover:bg-purple-700 transition-all cursor-pointer shadow-xs"
              >
                Сохранить данные
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Profile Section Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
        {[
          { id: 'overview', label: 'Главная', icon: <UserIcon className="w-4 h-4" /> },
          { id: 'orders', label: `Мои заказы (${orders.length})`, icon: <ShoppingBag className="w-4 h-4" /> },
          { id: 'favorites', label: `Избранное (${favorites.length})`, icon: <Heart className="w-4 h-4" /> },
          { id: 'wishlist', label: `Вишлист (${wishlist.length})`, icon: <Bookmark className="w-4 h-4" /> },
          { id: 'waitlist', label: `Лист ожидания (${waitlist.length})`, icon: <Bell className="w-4 h-4" /> },
          { id: 'loyalty', label: 'Лояльность & Рефералы', icon: <Gift className="w-4 h-4" /> },
          { id: 'settings', label: 'Уведомления и безопасность', icon: <Settings className="w-4 h-4" /> },
          { id: 'legal', label: 'Документы и согласия', icon: <Shield className="w-4 h-4" /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveProfileTab(tab.id as any)}
            className={`px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer border ${
              activeProfileTab === tab.id
                ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* ================= TAB: OVERVIEW ================= */}
      {activeProfileTab === 'overview' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Персональная панель пользователя</h2>
            <div className="text-xs text-slate-500">Блоки личного кабинета</div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* Widget 1: Recent Orders */}
            <div className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-xs space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-purple-600" />
                    Последние заказы
                  </span>
                  <button
                    onClick={() => setActiveProfileTab('orders')}
                    className="text-[11px] text-purple-600 hover:underline font-bold"
                  >
                    Все ({orders.length})
                  </button>
                </div>

                <div className="mt-3 space-y-2">
                  {orders.slice(0, 2).map((ord) => (
                    <div key={ord.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/60 text-xs space-y-1">
                      <div className="flex justify-between font-bold text-slate-900">
                        <span>Заказ #{ord.orderNumber}</span>
                        <span className="text-purple-700 font-mono">{ord.finalAmount.toLocaleString()} ₽</span>
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-500">
                        <span>{ord.date}</span>
                        <span className="text-emerald-600 font-medium">{ord.orderStatus}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setActiveProfileTab('orders')}
                className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors cursor-pointer"
              >
                Подробнее о заказах
              </button>
            </div>

            {/* Widget 2: Wishlist & Share */}
            <div className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-xs space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                    <Bookmark className="w-4 h-4 text-purple-600" />
                    Мой Вишлист
                  </span>
                  <span className="text-xs text-slate-500 font-mono">{wishlist.length} товаров</span>
                </div>

                <p className="text-xs text-slate-600 mt-3 leading-relaxed">
                  Поделитесь списком желаний с друзьями или близкими, чтобы они знали, какую картину вам подарить!
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setIsShareWishlistOpen(true)}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Поделиться</span>
                </button>
                <button
                  onClick={() => setActiveProfileTab('wishlist')}
                  className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs cursor-pointer"
                >
                  Открыть
                </button>
              </div>
            </div>

            {/* Widget 3: Loyalty & Bonuses */}
            <div className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-xs space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                    <Gift className="w-4 h-4 text-amber-500" />
                    Клуб лояльности
                  </span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">
                    {currentUser.loyaltyTier}
                  </span>
                </div>

                <div className="mt-3 space-y-2">
                  <div className="text-2xl font-black font-mono text-purple-700">
                    {currentUser.bonusPoints.toLocaleString()} <span className="text-xs text-slate-500">баллов</span>
                  </div>
                  <div className="text-xs text-slate-600">
                    Кэшбэк 10% с каждой покупки. Приглашено друзей: {currentUser.invitedCount}.
                  </div>
                </div>
              </div>

              <button
                onClick={() => setActiveProfileTab('loyalty')}
                className="w-full py-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 font-bold text-xs transition-colors cursor-pointer"
              >
                Реферальная программа и баллы
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB: ORDERS ================= */}
      {activeProfileTab === 'orders' && (
        <div className="space-y-4">
          <h2 className="text-base font-bold text-slate-900">История заказов</h2>
          {orders.length === 0 ? (
            <div className="p-10 rounded-3xl bg-white border border-slate-200 text-center space-y-3 shadow-xs">
              <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" />
              <div className="text-sm font-bold text-slate-900">Вы еще не оформляли заказы</div>
              <p className="text-xs text-slate-500">Все ваши покупки будут сохраняться здесь.</p>
            </div>
          ) : (
            orders.map((ord) => (
              <div key={ord.id} className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/90 space-y-4 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-black font-mono text-slate-900">Заказ #{ord.orderNumber}</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                        {ord.orderStatus}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">Дата оформления: {ord.date}</div>
                  </div>
                  <div className="text-left sm:text-right">
                    <div className="text-base font-black font-mono text-purple-700">
                      {ord.finalAmount.toLocaleString()} ₽
                    </div>
                    <div className="text-[11px] text-slate-500">{ord.paymentMethod}</div>
                  </div>
                </div>

                {/* Items in order */}
                <div className="space-y-2">
                  {ord.items.map((item, i) => (
                    <div key={i} className="flex items-center justify-between text-xs py-1">
                      <div className="flex items-center gap-3">
                        <img src={item.product.images[0]} alt="" className="w-10 h-10 object-cover rounded-lg border border-slate-200" />
                        <div>
                          <div className="font-bold text-slate-900">{item.product.name}</div>
                          <div className="text-[10px] text-slate-500">
                            {item.size} см • {item.subframe} • {item.quantity} шт.
                          </div>
                        </div>
                      </div>
                      <div className="font-mono text-slate-900 font-bold">{(item.price * item.quantity).toLocaleString()} ₽</div>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <div>Доставка: {ord.deliveryAddress} ({ord.deliveryType})</div>
                  <div className="text-purple-700 font-mono font-bold">+{ord.earnedBonusPoints} бонусов начислено</div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ================= TAB: FAVORITES ================= */}
      {activeProfileTab === 'favorites' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Избранные картины</h2>
            <span className="text-xs text-slate-500 font-mono">{favoriteProducts.length} товаров</span>
          </div>

          {favoriteProducts.length === 0 ? (
            <div className="p-12 rounded-3xl bg-white border border-slate-200 text-center space-y-3 shadow-xs">
              <Heart className="w-10 h-10 text-slate-300 mx-auto" />
              <div className="text-sm font-bold text-slate-900">В избранном пока нет товаров</div>
              <p className="text-xs text-slate-500">Сохраняйте понравившиеся наборы, нажимая на сердечко.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {favoriteProducts.map((p) => (
                <div key={p.id} className="p-4 rounded-2xl bg-white border border-slate-200/90 space-y-3 flex flex-col justify-between shadow-xs">
                  <div
                    onClick={() => openProductPage(p)}
                    className="flex items-center gap-3 cursor-pointer group"
                  >
                    <img src={p.images[0]} alt="" className="w-16 h-16 object-cover rounded-xl group-hover:scale-105 transition-transform border border-slate-200" />
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-slate-900 truncate group-hover:text-purple-700 transition-colors">{p.name}</h4>
                      <div className="text-[10px] text-slate-500">{p.size} • {p.colorCount} цветов</div>
                      <div className="text-xs font-black font-mono text-purple-700 mt-1">{p.price.toLocaleString()} ₽</div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => addToCart(p)}
                      className="flex-1 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-xs cursor-pointer"
                    >
                      В корзину
                    </button>
                    <button
                      onClick={() => toggleFavorite(p.id)}
                      className="p-2 rounded-xl bg-slate-100 text-slate-500 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB: WISHLIST ================= */}
      {activeProfileTab === 'wishlist' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Список желаний (Вишлист)</h2>
              <p className="text-xs text-slate-500">Сформируйте список подарков и отправьте ссылку друзьям</p>
            </div>
            <button
              onClick={() => setIsShareWishlistOpen(true)}
              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <Share2 className="w-4 h-4" />
              <span>Поделиться вишлистом</span>
            </button>
          </div>

          {wishlistProducts.length === 0 ? (
            <div className="p-12 rounded-3xl bg-white border border-slate-200 text-center space-y-3 shadow-xs">
              <Bookmark className="w-10 h-10 text-slate-300 mx-auto" />
              <div className="text-sm font-bold text-slate-900">В вишлисте пока нет товаров</div>
              <p className="text-xs text-slate-500">Добавляйте наборы в вишлист значком флажка в карточке товара.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {wishlistProducts.map((p) => (
                <div key={p.id} className="p-4 rounded-2xl bg-white border border-slate-200/90 space-y-3 flex flex-col justify-between shadow-xs">
                  <div
                    onClick={() => openProductPage(p)}
                    className="flex items-center gap-3 cursor-pointer group"
                  >
                    <img src={p.images[0]} alt="" className="w-16 h-16 object-cover rounded-xl group-hover:scale-105 transition-transform border border-slate-200" />
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-slate-900 truncate group-hover:text-purple-700 transition-colors">{p.name}</h4>
                      <div className="text-[10px] text-slate-500">{p.size} • {p.colorCount} цветов</div>
                      <div className="text-xs font-black font-mono text-purple-700 mt-1">{p.price.toLocaleString()} ₽</div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => addToCart(p)}
                      className="flex-1 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-xs cursor-pointer"
                    >
                      В корзину
                    </button>
                    <button
                      onClick={() => toggleWishlist(p.id)}
                      className="p-2 rounded-xl bg-slate-100 text-slate-500 hover:text-purple-700 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB: WAITLIST ================= */}
      {activeProfileTab === 'waitlist' && (
        <div className="space-y-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Лист ожидания</h2>
            <p className="text-xs text-slate-500">Мы пришлем push или SMS-уведомление сразу, как товар появится на складе</p>
          </div>

          {waitlistProducts.length === 0 ? (
            <div className="p-12 rounded-3xl bg-white border border-slate-200 text-center space-y-3 shadow-xs">
              <Bell className="w-10 h-10 text-slate-300 mx-auto" />
              <div className="text-sm font-bold text-slate-900">Лист ожидания пуст</div>
              <p className="text-xs text-slate-500">Здесь отображаются товары, которых сейчас нет в наличии, если вы подписались на поступление.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {waitlistProducts.map((p) => (
                <div key={p.id} className="p-4 rounded-2xl bg-white border border-slate-200 flex items-center justify-between gap-4 shadow-xs">
                  <div className="flex items-center gap-3">
                    <img src={p.images[0]} alt="" className="w-16 h-16 object-cover rounded-xl border border-slate-200" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">{p.name}</h4>
                      <div className="text-[10px] text-rose-500 font-semibold">Нет в наличии</div>
                    </div>
                  </div>
                  <button
                    onClick={() => toggleWaitlist(p.id)}
                    className="p-2 rounded-xl bg-slate-100 text-slate-500 hover:text-rose-600 cursor-pointer"
                    title="Удалить из листа ожидания"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB: LOYALTY & REFERRALS ================= */}
      {activeProfileTab === 'loyalty' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Loyalty club card */}
            <div className="p-6 rounded-3xl bg-gradient-to-br from-purple-50 via-indigo-50/50 to-white border border-purple-200 space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-purple-700">Программа лояльности</span>
                <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-800 font-bold text-xs">
                  Уровень {currentUser.loyaltyTier}
                </span>
              </div>

              <div className="space-y-1">
                <div className="text-3xl font-black font-mono text-purple-700">
                  {currentUser.bonusPoints.toLocaleString()} <span className="text-sm text-slate-500">баллов</span>
                </div>
                <div className="text-xs text-slate-600">
                  1 балл = 1 рубль. Оплачивайте до 30% стоимости любого набора.
                </div>
              </div>

              {/* Progress bar to Platinum */}
              <div className="space-y-1.5 pt-2">
                <div className="flex justify-between text-xs text-slate-500">
                  <span>До Platinum уровня:</span>
                  <span className="text-slate-900 font-mono font-bold">1 550 / 3 000 ₽</span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-purple-600 to-indigo-600 w-1/2 rounded-full" />
                </div>
              </div>
            </div>

            {/* Referral program */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                    <Users className="w-4 h-4 text-purple-600" />
                    Реферальная программа
                  </span>
                  <span className="text-xs text-slate-500 font-mono font-bold">Приглашено: {currentUser.invitedCount}</span>
                </div>

                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  Поделитесь промокодом с друзьями. Они получат скидку 500 ₽ на первый заказ, а вам зачислится 500 бонусных баллов!
                </p>
              </div>

              {/* Promo code copy bar */}
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-slate-500 uppercase font-bold">Ваш промокод:</div>
                  <div className="text-sm font-mono font-black text-purple-700">{currentUser.referralCode}</div>
                </div>
                <button
                  onClick={handleCopyReferral}
                  className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Копировать</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB: SETTINGS & NOTIFICATIONS ================= */}
      {activeProfileTab === 'settings' && (
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-6 max-w-2xl">
          <h2 className="text-base font-bold text-slate-900">Настройки уведомлений</h2>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div>
                <div className="text-xs font-bold text-slate-900">Push-уведомления</div>
                <div className="text-[11px] text-slate-500">Статусы генерации мозаики и поступление товаров</div>
              </div>
              <input
                type="checkbox"
                checked={currentUser.pushEnabled}
                onChange={(e) => updateUserProfile({ pushEnabled: e.target.checked })}
                className="w-4 h-4 accent-purple-600 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div>
                <div className="text-xs font-bold text-slate-900">SMS-сообщения</div>
                <div className="text-[11px] text-slate-500">Уведомления о доставке заказа и код авторизации</div>
              </div>
              <input
                type="checkbox"
                checked={currentUser.smsEnabled}
                onChange={(e) => updateUserProfile({ smsEnabled: e.target.checked })}
                className="w-4 h-4 accent-purple-600 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div>
                <div className="text-xs font-bold text-slate-900">Рекламные и маркетинговые рассылки</div>
                <div className="text-[11px] text-slate-500">Акции, скидки и новые палитры кристаллов</div>
              </div>
              <input
                type="checkbox"
                checked={currentUser.consentMarketing}
                onChange={(e) =>
                  updateUserProfile({
                    consentMarketing: e.target.checked,
                    consentMarketingDate: e.target.checked ? new Date().toISOString() : undefined,
                  })
                }
                className="w-4 h-4 accent-purple-600 cursor-pointer"
              />
            </div>
          </div>

          {/* Change phone button */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-slate-900">Основной номер телефона</div>
              <div className="text-xs font-mono text-slate-500">{currentUser.phone}</div>
            </div>
            <button
              onClick={() => setIsChangingPhone(true)}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
            >
              Сменить номер
            </button>
          </div>

          {/* Account Actions */}
          <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
            <button
              onClick={logoutUser}
              className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-xs"
            >
              <LogOut className="w-4 h-4" />
              <span>Выйти из аккаунта</span>
            </button>

            <button
              onClick={() => setIsDeleteModalOpen(true)}
              className="text-xs font-bold text-rose-500 hover:text-rose-700 transition-colors cursor-pointer"
            >
              Удалить аккаунт
            </button>
          </div>
        </div>
      )}

      {/* ================= TAB: LEGAL DOCUMENTS ================= */}
      {activeProfileTab === 'legal' && (
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-6 max-w-3xl">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-slate-900">Правовая информация и согласия</h2>
            <p className="text-xs text-slate-500">Юридически значимые действия, зафиксированные для учетной записи</p>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">Согласие на обработку персональных данных</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                  Принято
                </span>
              </div>
              <div className="text-[11px] text-slate-500">
                Дата и время фиксации: {currentUser.consentGdprDate} • Редакция: v2.1
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">Пользовательское соглашение</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                  Принято
                </span>
              </div>
              <div className="text-[11px] text-slate-500">
                Дата принятия: {currentUser.registrationDate} • Редакция: v1.4
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">Маркетинговые коммуникации</span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                    currentUser.consentMarketing
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {currentUser.consentMarketing ? 'Предоставлено' : 'Отозвано'}
                </span>
              </div>
              <div className="text-[11px] text-slate-500">
                Статус согласия на получение рекламных и информационных сообщений.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Share Wishlist Modal */}
      {isShareWishlistOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Share2 className="w-4 h-4 text-purple-600" />
                Поделиться вишлистом
              </h3>
              <button onClick={() => setIsShareWishlistOpen(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Любой человек с этой ссылкой сможет увидеть желаемые вами наборы алмазной мозаики и оформить подарок:
            </p>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
              <span className="font-mono text-slate-700 truncate max-w-[240px]">
                https://colorvisionoflife.com/wishlist/{currentUser.id}
              </span>
              <button
                onClick={handleCopyWishlistLink}
                className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs cursor-pointer shadow-xs"
              >
                Копировать
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Change Phone Modal */}
      {isChangingPhone && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Смена номера телефона</h3>
              <button onClick={() => setIsChangingPhone(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {!phoneOtpSent ? (
              <form onSubmit={handleSendPhoneOtp} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Новый номер телефона</label>
                  <input
                    type="tel"
                    required
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="+7 (999) 000-00-00"
                    className="w-full py-2.5 px-3.5 rounded-xl bg-slate-50 text-slate-900 border border-slate-200 text-xs focus:border-purple-600 outline-none font-mono"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-xs cursor-pointer"
                >
                  Отправить код подтверждения (OTP)
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Введите 5-значный код из SMS
                  </label>
                  <input
                    type="text"
                    maxLength={5}
                    value={phoneOtp}
                    onChange={(e) => setPhoneOtp(e.target.value)}
                    placeholder="12345"
                    className="w-full text-center tracking-[0.3em] font-mono font-bold text-lg py-2.5 px-3.5 rounded-xl bg-slate-50 text-slate-900 border border-slate-200 focus:border-purple-600 outline-none"
                  />
                </div>
                <button
                  onClick={handleConfirmNewPhone}
                  className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-xs cursor-pointer"
                >
                  Подтвердить смену номера
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Delete Account Safety Confirmation Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-white border border-rose-300 rounded-3xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-600">
              <AlertTriangle className="w-6 h-6 flex-shrink-0" />
              <h3 className="text-base font-bold text-slate-900">Удаление учетной записи</h3>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Внимание! Удаление учетной записи приведет к безвозвратной утрате накопленных бонусных баллов ({currentUser.bonusPoints} баллов), истории генераций, избранного и списков желаний.
            </p>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Для подтверждения введите код из SMS (тест: 12345):
              </label>
              <input
                type="text"
                maxLength={5}
                value={deleteOtp}
                onChange={(e) => setDeleteOtp(e.target.value)}
                placeholder="12345"
                className="w-full text-center tracking-[0.3em] font-mono font-bold py-2.5 px-3 rounded-xl bg-slate-50 text-slate-900 border border-slate-200 focus:border-rose-500 outline-none"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setIsDeleteModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs cursor-pointer"
              >
                Отмена
              </button>
              <button
                onClick={handleDeleteAccountConfirm}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs cursor-pointer"
              >
                Удалить навсегда
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
