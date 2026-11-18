'use client';

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import Link from 'next/link';
import { LEGAL_PAGES } from '../lib/legalPages';
import { pathToProfileSection, productPath, profileSectionPath, type ProfileSection } from '../lib/routes';
import { usePathname, useRouter } from 'next/navigation';
import { formatLongDate } from '../lib/dateTime';
import { useMyOrders } from '../hooks/useMyOrders';
import type { OrderPreview, OrderStatusTone } from '../api/orders';
import { LoadErrorBox } from './LoadErrorBox';
import { PayOrderButton } from './checkout/PayOrderButton';
import { useProductList } from '../hooks/useProductList';
import { getFavorites } from '../api/favorites';
import { getWishlist } from '../api/wishlist';
import { getWaitlist } from '../api/waitlist';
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
  Lock,
  Loader2,
  ImageOff,
} from 'lucide-react';

const orderDate = (o: OrderPreview) => (o.createdAt ? formatLongDate(new Date(o.createdAt)) : '');

/** Загрузка / ошибка с повтором для вкладок-списков товаров. */
const ListState: React.FC<{ state: ReturnType<typeof useProductList> }> = ({ state }) =>
  state.status === 'error' && state.error ? (
    <LoadErrorBox error={state.error} title="Не удалось загрузить список" onRetry={state.reload} />
  ) : (
    <div className="flex justify-center rounded-3xl border border-slate-200 bg-white p-10">
      <Loader2 className="h-6 w-6 animate-spin text-purple-600" />
    </div>
  );

// Цвет статуса заказа: ожидание — янтарный, в пути — фиолетовый, успех — зелёный, отмена — серый.
const STATUS_TEXT: Record<OrderStatusTone, string> = {
  pending: 'text-amber-600',
  progress: 'text-purple-700',
  success: 'text-emerald-600',
  canceled: 'text-slate-400',
  attention: 'text-rose-600',
  neutral: 'text-slate-500',
};

const STATUS_BADGE: Record<OrderStatusTone, string> = {
  pending: 'bg-amber-100 text-amber-800',
  progress: 'bg-purple-100 text-purple-800',
  success: 'bg-emerald-100 text-emerald-800',
  canceled: 'bg-slate-100 text-slate-500',
  attention: 'bg-rose-100 text-rose-700',
  neutral: 'bg-slate-100 text-slate-600',
};

export const UserProfileModal: React.FC = () => {
  const {
    currentUser,
    isLoggedIn,
    setIsAuthModalOpen,
    updateUserProfile,
    deleteUserAccount,
    setIsLogoutConfirmOpen,
    favorites,
    wishlist,
    waitlist,
    openProductPage,
    addToCart,
    toggleFavorite,
    toggleWishlist,
    toggleWaitlist,
    showToast,
  } = useApp();

  // Вкладка — из URL (/profile/<section>), переключение — навигацией.
  const pathname = usePathname();
  const router = useRouter();
  const activeProfileTab = pathToProfileSection(pathname);
  const setActiveProfileTab = (section: ProfileSection) => router.push(profileSectionPath(section));

  const myOrders = useMyOrders(isLoggedIn && !!currentUser);
  const { orders } = myOrders;
  const ordersCount = myOrders.total === null ? '…' : String(myOrders.total);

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

  // Вкладки грузят полные данные своего списка при открытии; состав (и мгновенное удаление) — из контекста.
  // Хуки — до раннего return для гостя: их число не должно меняться между рендерами.
  const authed = isLoggedIn && !!currentUser;
  const favoritesData = useProductList(getFavorites, authed && activeProfileTab === 'favorites');
  const wishlistData = useProductList(getWishlist, authed && activeProfileTab === 'wishlist');
  const waitlistData = useProductList(getWaitlist, authed && activeProfileTab === 'waitlist');

  if (!isLoggedIn || !currentUser) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-20 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-100 text-purple-700">
          <Lock className="h-6 w-6" />
        </div>
        <h1 className="font-display text-lg font-bold text-slate-900">Войдите в аккаунт</h1>
        <p className="mt-2 text-sm text-slate-500">
          Профиль, заказы, избранное и вишлист доступны после входа по номеру телефона.
        </p>
        <button
          onClick={() => setIsAuthModalOpen(true)}
          className="mt-6 h-btn cursor-pointer rounded-2xl bg-purple-600 px-6 text-sm font-bold text-white shadow-lg shadow-purple-500/25 transition-colors hover:bg-purple-700"
        >
          Войти или зарегистрироваться
        </button>
      </div>
    );
  }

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

  const favoriteProducts = favoritesData.items.filter((p) => favorites.includes(p.id));
  const wishlistProducts = wishlistData.items.filter((p) => wishlist.includes(p.id));
  const waitlistProducts = waitlistData.items.filter((p) => waitlist.includes(p.id));

  return (
    <div className="animate-in fade-in mx-auto w-full max-w-6xl space-y-8 px-4 py-8 pb-24 sm:px-6">
      {/* Profile Top Bar Card */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8">
        <div className="pointer-events-none absolute top-0 right-0 -mt-16 -mr-16 h-64 w-64 rounded-full bg-purple-500/10 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="font-display text-xl font-black text-slate-900 sm:text-2xl">
                  {currentUser.name || 'Пользователь CVL'}
                </h1>
                <span className="rounded-full border border-emerald-200 bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                  {currentUser.status}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                <span className="font-mono font-semibold text-slate-900">{currentUser.phone}</span>
                {currentUser.birthDate && (
                  <>
                    <span>•</span>
                    <span className="flex items-center gap-1 text-slate-700">
                      <Calendar className="h-3.5 w-3.5 text-purple-600" />
                      <span>{currentUser.birthDate}</span>
                    </span>
                  </>
                )}
                <span>•</span>
                <span>{currentUser.email}</span>
              </div>
            </div>
          </div>

          {/* Quick Loyalty Tier Pill & Actions */}
          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-purple-200 bg-purple-50/80 px-4 py-2.5 text-right">
              <div className="text-[10px] font-bold tracking-wider text-slate-500 uppercase">Баланс CVL Club</div>
              <div className="flex items-center justify-end gap-1.5 font-mono text-lg font-black text-purple-700">
                <Coins className="h-4 w-4 text-purple-600" />
                <span>{currentUser.bonusPoints.toLocaleString()} баллов</span>
              </div>
            </div>

            <button
              onClick={() => setIsEditing(!isEditing)}
              className="h-btn cursor-pointer rounded-btn bg-slate-100 px-4 text-xs font-extrabold whitespace-nowrap text-slate-700 transition-colors hover:bg-slate-200 sm:text-sm"
            >
              {isEditing ? 'Отмена' : 'Редактировать'}
            </button>

            <button
              onClick={() => setIsLogoutConfirmOpen(true)}
              className="flex h-btn cursor-pointer items-center gap-2 rounded-btn bg-purple-600 px-4 text-xs font-extrabold whitespace-nowrap text-white transition-colors hover:bg-purple-700 sm:text-sm"
              title="Выйти из учетной записи"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              <span>Выйти из аккаунта</span>
            </button>
          </div>
        </div>

        {/* Profile Edit Inline Form */}
        {isEditing && (
          <form
            onSubmit={handleSaveProfile}
            className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-100 pt-6 sm:grid-cols-3"
          >
            <div>
              <label className="mb-1 block text-[11px] text-slate-500">Имя</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="h-input w-full rounded-xl border border-input-border bg-white px-3 input-text text-slate-900 outline-none focus:border-purple-600"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-500">Email</label>
              <input
                type="email"
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                className="h-input w-full rounded-xl border border-input-border bg-white px-3 input-text text-slate-900 outline-none focus:border-purple-600"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="h-btn w-full cursor-pointer rounded-xl bg-purple-600 px-4 text-xs font-bold text-white shadow-xs transition-all hover:bg-purple-700"
              >
                Сохранить данные
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Profile Section Tabs */}
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-2">
        {[
          { id: 'overview', label: 'Главная', icon: <UserIcon className="h-4 w-4" /> },
          { id: 'orders', label: `Мои заказы (${ordersCount})`, icon: <ShoppingBag className="h-4 w-4" /> },
          { id: 'favorites', label: `Избранное (${favorites.length})`, icon: <Heart className="h-4 w-4" /> },
          { id: 'wishlist', label: `Вишлист (${wishlist.length})`, icon: <Bookmark className="h-4 w-4" /> },
          { id: 'waitlist', label: `Лист ожидания (${waitlist.length})`, icon: <Bell className="h-4 w-4" /> },
          { id: 'loyalty', label: 'Лояльность & Рефералы', icon: <Gift className="h-4 w-4" /> },
          { id: 'settings', label: 'Уведомления и безопасность', icon: <Settings className="h-4 w-4" /> },
          { id: 'legal', label: 'Документы и согласия', icon: <Shield className="h-4 w-4" /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveProfileTab(tab.id as ProfileSection)}
            className={`flex h-btn cursor-pointer items-center gap-2 rounded-2xl border px-4 text-xs font-bold whitespace-nowrap transition-all ${
              activeProfileTab === tab.id
                ? 'border-purple-600 bg-purple-600 text-white shadow-sm'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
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

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {/* Widget 1: Recent Orders */}
            <div className="flex flex-col justify-between space-y-4 rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs">
              <div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <span className="flex items-center gap-2 text-xs font-bold tracking-wider text-slate-900 uppercase">
                    <ShoppingBag className="h-4 w-4 text-purple-600" />
                    Последние заказы
                  </span>
                  <button
                    onClick={() => setActiveProfileTab('orders')}
                    className="text-[11px] font-bold text-purple-600 hover:underline"
                  >
                    Все ({ordersCount})
                  </button>
                </div>

                <div className="mt-3 space-y-2">
                  {orders.slice(0, 2).map((ord) => (
                    <div
                      key={ord.id}
                      className="space-y-1 rounded-xl border border-slate-200/60 bg-slate-50 p-3 text-xs"
                    >
                      <div className="flex justify-between font-bold text-slate-900">
                        <span>Заказ #{ord.id}</span>
                        <span className="font-mono text-purple-700">{ord.totalPrice}</span>
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-500">
                        <span>{orderDate(ord)}</span>
                        <span className={`font-medium ${STATUS_TEXT[ord.statusTone]}`}>{ord.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setActiveProfileTab('orders')}
                className="h-btn w-full cursor-pointer rounded-xl bg-slate-100 text-xs font-bold text-slate-800 transition-colors hover:bg-slate-200"
              >
                Подробнее о заказах
              </button>
            </div>

            {/* Widget 2: Wishlist & Share */}
            <div className="flex flex-col justify-between space-y-4 rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs">
              <div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <span className="flex items-center gap-2 text-xs font-bold tracking-wider text-slate-900 uppercase">
                    <Bookmark className="h-4 w-4 text-purple-600" />
                    Мой Вишлист
                  </span>
                  <span className="font-mono text-xs text-slate-500">{wishlist.length} товаров</span>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-slate-600">
                  Поделитесь списком желаний с друзьями или близкими, чтобы они знали, какую картину вам подарить!
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setIsShareWishlistOpen(true)}
                  className="flex h-btn flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-purple-600 px-3 text-xs font-bold text-white shadow-xs transition-colors hover:bg-purple-700"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Поделиться</span>
                </button>
                <button
                  onClick={() => setActiveProfileTab('wishlist')}
                  className="h-btn cursor-pointer rounded-xl bg-slate-100 px-3 text-xs font-bold text-slate-800 hover:bg-slate-200"
                >
                  Открыть
                </button>
              </div>
            </div>

            {/* Widget 3: Loyalty & Bonuses */}
            <div className="flex flex-col justify-between space-y-4 rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs">
              <div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <span className="flex items-center gap-2 text-xs font-bold tracking-wider text-slate-900 uppercase">
                    <Gift className="h-4 w-4 text-amber-500" />
                    Клуб лояльности
                  </span>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                    {currentUser.loyaltyTier}
                  </span>
                </div>

                <div className="mt-3 space-y-2">
                  <div className="font-mono text-2xl font-black text-purple-700">
                    {currentUser.bonusPoints.toLocaleString()} <span className="text-xs text-slate-500">баллов</span>
                  </div>
                  <div className="text-xs text-slate-600">
                    Кэшбэк 10% с каждой покупки. Приглашено друзей: {currentUser.invitedCount}.
                  </div>
                </div>
              </div>

              <button
                onClick={() => setActiveProfileTab('loyalty')}
                className="h-btn w-full cursor-pointer rounded-xl border border-purple-200 bg-purple-50 text-xs font-bold text-purple-700 transition-colors hover:bg-purple-100"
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
          {orders.length === 0 && myOrders.loading ? (
            <div className="flex justify-center rounded-3xl border border-slate-200 bg-white p-10">
              <Loader2 className="h-6 w-6 animate-spin text-purple-600" />
            </div>
          ) : orders.length === 0 && myOrders.error ? (
            <LoadErrorBox error={myOrders.error} title="Не удалось загрузить заказы" onRetry={myOrders.loadMore} />
          ) : orders.length === 0 ? (
            <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-xs">
              <ShoppingBag className="mx-auto h-10 w-10 text-slate-300" />
              <div className="text-sm font-bold text-slate-900">Вы еще не оформляли заказы</div>
              <p className="text-xs text-slate-500">Все ваши покупки будут сохраняться здесь.</p>
            </div>
          ) : (
            <>
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  className="space-y-4 rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-2 border-b border-slate-100 pb-3 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-black text-slate-900">Заказ #{ord.id}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${STATUS_BADGE[ord.statusTone]}`}
                        >
                          {ord.status}
                        </span>
                      </div>
                      {ord.createdAt && (
                        <div className="mt-0.5 text-xs text-slate-500">Дата оформления: {orderDate(ord)}</div>
                      )}
                    </div>
                    <div className="text-left sm:text-right">
                      <div className="font-mono text-base font-black text-purple-700">{ord.totalPrice}</div>
                      {ord.paymentMethod && <div className="text-[11px] text-slate-500">{ord.paymentMethod}</div>}
                    </div>
                  </div>

                  {/* Items in order */}
                  <div className="space-y-2">
                    {ord.items.map((item, i) => {
                      const content = (
                        <>
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl}
                              alt=""
                              className="h-10 w-10 rounded-lg border border-slate-200 object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50">
                              <ImageOff className="h-4 w-4 text-slate-300" />
                            </div>
                          )}
                          <div>
                            <div className="font-bold text-slate-900">{item.title}</div>
                            <div className="text-[10px] text-slate-500">{item.quantity} шт.</div>
                          </div>
                        </>
                      );
                      return (
                        <div key={i} className="flex items-center justify-between gap-3 py-1 text-xs">
                          {item.productId ? (
                            <Link
                              href={productPath(item.productId)}
                              className="flex items-center gap-3 hover:underline"
                            >
                              {content}
                            </Link>
                          ) : (
                            <div className="flex items-center gap-3">{content}</div>
                          )}
                          <div className="font-mono font-bold whitespace-nowrap text-slate-900">{item.totalPrice}</div>
                        </div>
                      );
                    })}
                  </div>

                  {(ord.deliveryAddress || ord.trackingNumber) && (
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2 text-xs text-slate-500">
                      {ord.deliveryAddress && <div>Доставка: {ord.deliveryAddress}</div>}
                      {ord.trackingNumber &&
                        (ord.trackingUrl ? (
                          <a
                            href={ord.trackingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-bold text-purple-700 hover:underline"
                          >
                            Трек-номер: {ord.trackingNumber}
                          </a>
                        ) : (
                          <div className="font-bold text-slate-700">Трек-номер: {ord.trackingNumber}</div>
                        ))}
                    </div>
                  )}

                  {ord.canBePaid && (
                    <div className="flex justify-end border-t border-slate-100 pt-3">
                      <PayOrderButton orderId={ord.id} />
                    </div>
                  )}
                </div>
              ))}

              {myOrders.error && (
                <LoadErrorBox error={myOrders.error} title="Не удалось загрузить заказы" onRetry={myOrders.loadMore} />
              )}
              {myOrders.hasMore && !myOrders.error && (
                <div className="flex justify-center">
                  <button
                    onClick={myOrders.loadMore}
                    disabled={myOrders.loading}
                    className="flex h-btn cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white px-6 text-xs font-bold text-slate-700 transition-colors hover:border-purple-300 hover:text-purple-700 disabled:cursor-default disabled:opacity-60"
                  >
                    {myOrders.loading && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>Показать ещё</span>
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ================= TAB: FAVORITES ================= */}
      {activeProfileTab === 'favorites' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Избранные картины</h2>
            <span className="font-mono text-xs text-slate-500">{favoriteProducts.length} товаров</span>
          </div>

          {favoritesData.status !== 'ready' ? (
            <ListState state={favoritesData} />
          ) : favoriteProducts.length === 0 ? (
            <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-xs">
              <Heart className="mx-auto h-10 w-10 text-slate-300" />
              <div className="text-sm font-bold text-slate-900">В избранном пока нет товаров</div>
              <p className="text-xs text-slate-500">Сохраняйте понравившиеся наборы, нажимая на сердечко.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {favoriteProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col justify-between space-y-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs"
                >
                  <div onClick={() => openProductPage(p)} className="group flex cursor-pointer items-center gap-3">
                    <img
                      src={p.images[0]}
                      alt=""
                      className="h-16 w-16 rounded-xl border border-slate-200 object-cover transition-transform group-hover:scale-105"
                    />
                    <div className="min-w-0">
                      <h4 className="truncate text-xs font-bold text-slate-900 transition-colors group-hover:text-purple-700">
                        {p.name}
                      </h4>
                      <div className="text-[10px] text-slate-500">
                        {p.size} • {p.colorCount} цветов
                      </div>
                      {p.price > 0 && (
                        <div className="mt-1 font-mono text-xs font-black text-purple-700">
                          {p.price.toLocaleString()} ₽
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => addToCart(p)}
                      className="h-btn flex-1 cursor-pointer rounded-xl bg-purple-600 text-xs font-bold text-white shadow-xs hover:bg-purple-700"
                    >
                      В корзину
                    </button>
                    <button
                      onClick={() => toggleFavorite(p.id)}
                      className="cursor-pointer rounded-xl bg-slate-100 p-2 text-slate-500 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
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
              className="flex h-btn cursor-pointer items-center gap-1.5 rounded-xl bg-purple-600 px-4 text-xs font-bold text-white shadow-xs transition-colors hover:bg-purple-700"
            >
              <Share2 className="h-4 w-4" />
              <span>Поделиться вишлистом</span>
            </button>
          </div>

          {wishlistData.status !== 'ready' ? (
            <ListState state={wishlistData} />
          ) : wishlistProducts.length === 0 ? (
            <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-xs">
              <Bookmark className="mx-auto h-10 w-10 text-slate-300" />
              <div className="text-sm font-bold text-slate-900">В вишлисте пока нет товаров</div>
              <p className="text-xs text-slate-500">Добавляйте наборы в вишлист значком флажка в карточке товара.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {wishlistProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col justify-between space-y-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs"
                >
                  <div onClick={() => openProductPage(p)} className="group flex cursor-pointer items-center gap-3">
                    <img
                      src={p.images[0]}
                      alt=""
                      className="h-16 w-16 rounded-xl border border-slate-200 object-cover transition-transform group-hover:scale-105"
                    />
                    <div className="min-w-0">
                      <h4 className="truncate text-xs font-bold text-slate-900 transition-colors group-hover:text-purple-700">
                        {p.name}
                      </h4>
                      <div className="text-[10px] text-slate-500">
                        {p.size} • {p.colorCount} цветов
                      </div>
                      {p.price > 0 && (
                        <div className="mt-1 font-mono text-xs font-black text-purple-700">
                          {p.price.toLocaleString()} ₽
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => addToCart(p)}
                      className="h-btn flex-1 cursor-pointer rounded-xl bg-purple-600 text-xs font-bold text-white shadow-xs hover:bg-purple-700"
                    >
                      В корзину
                    </button>
                    <button
                      onClick={() => toggleWishlist(p.id)}
                      className="cursor-pointer rounded-xl bg-slate-100 p-2 text-slate-500 hover:text-purple-700"
                    >
                      <Trash2 className="h-4 w-4" />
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
            <p className="text-xs text-slate-500">
              Мы пришлем push или SMS-уведомление сразу, как товар появится на складе
            </p>
          </div>

          {waitlistData.status !== 'ready' ? (
            <ListState state={waitlistData} />
          ) : waitlistProducts.length === 0 ? (
            <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-xs">
              <Bell className="mx-auto h-10 w-10 text-slate-300" />
              <div className="text-sm font-bold text-slate-900">Лист ожидания пуст</div>
              <p className="text-xs text-slate-500">
                Здесь отображаются товары, которых сейчас нет в наличии, если вы подписались на поступление.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {waitlistProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={p.images[0]}
                      alt=""
                      className="h-16 w-16 rounded-xl border border-slate-200 object-cover"
                    />
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">{p.name}</h4>
                      <div className="text-[10px] font-semibold text-rose-500">Нет в наличии</div>
                    </div>
                  </div>
                  <button
                    onClick={() => toggleWaitlist(p.id)}
                    className="cursor-pointer rounded-xl bg-slate-100 p-2 text-slate-500 hover:text-rose-600"
                    title="Удалить из листа ожидания"
                  >
                    <Trash2 className="h-4 w-4" />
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
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Loyalty club card */}
            <div className="space-y-4 rounded-3xl border border-purple-200 bg-gradient-to-br from-purple-50 via-indigo-50/50 to-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-wider text-purple-700 uppercase">Программа лояльности</span>
                <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-800">
                  Уровень {currentUser.loyaltyTier}
                </span>
              </div>

              <div className="space-y-1">
                <div className="font-mono text-3xl font-black text-purple-700">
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
                  <span className="font-mono font-bold text-slate-900">1 550 / 3 000 ₽</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600" />
                </div>
              </div>
            </div>

            {/* Referral program */}
            <div className="flex flex-col justify-between space-y-4 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm">
              <div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="flex items-center gap-2 text-xs font-bold tracking-wider text-slate-900 uppercase">
                    <Users className="h-4 w-4 text-purple-600" />
                    Реферальная программа
                  </span>
                  <span className="font-mono text-xs font-bold text-slate-500">
                    Приглашено: {currentUser.invitedCount}
                  </span>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  Поделитесь промокодом с друзьями. Они получат скидку 500 ₽ на первый заказ, а вам зачислится 500
                  бонусных баллов!
                </p>
              </div>

              {/* Promo code copy bar */}
              <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-3">
                <div>
                  <div className="text-[10px] font-bold text-slate-500 uppercase">Ваш промокод:</div>
                  <div className="font-mono text-sm font-black text-purple-700">{currentUser.referralCode}</div>
                </div>
                <button
                  onClick={handleCopyReferral}
                  className="flex h-btn cursor-pointer items-center gap-1.5 rounded-xl bg-purple-600 px-3.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-purple-700"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Копировать</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB: SETTINGS & NOTIFICATIONS ================= */}
      {activeProfileTab === 'settings' && (
        <div className="max-w-2xl space-y-6 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-base font-bold text-slate-900">Настройки уведомлений</h2>

          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-slate-50 p-3.5">
              <div>
                <div className="text-xs font-bold text-slate-900">Push-уведомления</div>
                <div className="text-[11px] text-slate-500">Статусы генерации мозаики и поступление товаров</div>
              </div>
              <input
                type="checkbox"
                checked={currentUser.pushEnabled}
                onChange={(e) => updateUserProfile({ pushEnabled: e.target.checked })}
                className="h-4 w-4 cursor-pointer accent-purple-600"
              />
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-slate-50 p-3.5">
              <div>
                <div className="text-xs font-bold text-slate-900">SMS-сообщения</div>
                <div className="text-[11px] text-slate-500">Уведомления о доставке заказа и код авторизации</div>
              </div>
              <input
                type="checkbox"
                checked={currentUser.smsEnabled}
                onChange={(e) => updateUserProfile({ smsEnabled: e.target.checked })}
                className="h-4 w-4 cursor-pointer accent-purple-600"
              />
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-slate-50 p-3.5">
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
                className="h-4 w-4 cursor-pointer accent-purple-600"
              />
            </div>
          </div>

          {/* Change phone button */}
          <div className="flex items-center justify-between border-t border-slate-100 pt-4">
            <div>
              <div className="text-xs font-bold text-slate-900">Основной номер телефона</div>
              <div className="font-mono text-xs text-slate-500">{currentUser.phone}</div>
            </div>
            <button
              onClick={() => setIsChangingPhone(true)}
              className="h-btn cursor-pointer rounded-xl bg-slate-100 px-3.5 text-xs font-bold text-slate-800 transition-colors hover:bg-slate-200"
            >
              Сменить номер
            </button>
          </div>

          {/* Account Actions */}
          <div className="flex items-center justify-between border-t border-slate-100 pt-6">
            <button
              onClick={() => setIsLogoutConfirmOpen(true)}
              className="flex h-btn cursor-pointer items-center gap-2 rounded-btn bg-purple-600 px-4 text-xs font-extrabold whitespace-nowrap text-white transition-colors hover:bg-purple-700 sm:text-sm"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              <span>Выйти из аккаунта</span>
            </button>

            <button
              onClick={() => setIsDeleteModalOpen(true)}
              className="cursor-pointer text-xs font-bold text-rose-500 transition-colors hover:text-rose-700"
            >
              Удалить аккаунт
            </button>
          </div>
        </div>
      )}

      {/* ================= TAB: LEGAL DOCUMENTS ================= */}
      {activeProfileTab === 'legal' && (
        <div className="max-w-3xl space-y-6 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-slate-900">Правовая информация и согласия</h2>
            <p className="text-xs text-slate-500">Юридически значимые действия, зафиксированные для учетной записи</p>
          </div>

          <div className="space-y-3">
            <div className="space-y-2 rounded-2xl border border-slate-200/80 bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">Согласие на обработку персональных данных</span>
                <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                  Принято
                </span>
              </div>
              <div className="text-[11px] text-slate-500">
                Дата и время фиксации: {currentUser.consentGdprDate} • Редакция: v2.1
              </div>
              <a
                href={LEGAL_PAGES.personalData.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-[11px] font-semibold text-purple-600 underline hover:text-purple-700"
              >
                Открыть документ
              </a>
            </div>

            <div className="space-y-2 rounded-2xl border border-slate-200/80 bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">Пользовательское соглашение</span>
                <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                  Принято
                </span>
              </div>
              <div className="text-[11px] text-slate-500">
                Дата принятия: {currentUser.registrationDate} • Редакция: v1.4
              </div>
              <a
                href={LEGAL_PAGES.terms.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-[11px] font-semibold text-purple-600 underline hover:text-purple-700"
              >
                Открыть документ
              </a>
            </div>

            <div className="space-y-2 rounded-2xl border border-slate-200/80 bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">Маркетинговые коммуникации</span>
                <span
                  className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                    currentUser.consentMarketing ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {currentUser.consentMarketing ? 'Предоставлено' : 'Отозвано'}
                </span>
              </div>
              <div className="text-[11px] text-slate-500">
                Статус согласия на получение рекламных и информационных сообщений.
              </div>
              <a
                href={LEGAL_PAGES.marketingConsent.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-[11px] font-semibold text-purple-600 underline hover:text-purple-700"
              >
                Открыть документ
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Share Wishlist Modal */}
      {isShareWishlistOpen && (
        <div className="animate-in fade-in fixed inset-0 z-60 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs duration-150">
          <div className="w-full max-w-md space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Share2 className="h-4 w-4 text-purple-600" />
                Поделиться вишлистом
              </h3>
              <button
                onClick={() => setIsShareWishlistOpen(false)}
                className="cursor-pointer text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs leading-relaxed text-slate-600">
              Любой человек с этой ссылкой сможет увидеть желаемые вами наборы алмазной мозаики и оформить подарок:
            </p>

            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
              <span className="max-w-[240px] truncate font-mono text-slate-700">
                https://colorvisionoflife.com/wishlist/{currentUser.id}
              </span>
              <button
                onClick={handleCopyWishlistLink}
                className="cursor-pointer rounded-lg bg-purple-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-purple-700"
              >
                Копировать
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Change Phone Modal */}
      {isChangingPhone && (
        <div className="animate-in fade-in fixed inset-0 z-60 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs duration-150">
          <div className="w-full max-w-md space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-base font-bold text-slate-900">Смена номера телефона</h3>
              <button
                onClick={() => setIsChangingPhone(false)}
                className="cursor-pointer text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {!phoneOtpSent ? (
              <form onSubmit={handleSendPhoneOtp} className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Новый номер телефона</label>
                  <input
                    type="tel"
                    required
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="+7 (999) 000-00-00"
                    className="h-input w-full rounded-xl border border-input-border bg-white px-3.5 input-text text-slate-900 outline-none focus:border-purple-600"
                  />
                </div>
                <button
                  type="submit"
                  className="h-btn w-full cursor-pointer rounded-xl bg-purple-600 text-xs font-bold text-white shadow-xs hover:bg-purple-700"
                >
                  Отправить код подтверждения (OTP)
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Введите 5-значный код из SMS
                  </label>
                  <input
                    type="text"
                    maxLength={5}
                    value={phoneOtp}
                    onChange={(e) => setPhoneOtp(e.target.value)}
                    placeholder="12345"
                    className="h-input w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-center font-mono text-lg font-bold tracking-[0.3em] text-slate-900 outline-none focus:border-purple-600"
                  />
                </div>
                <button
                  onClick={handleConfirmNewPhone}
                  className="h-btn w-full cursor-pointer rounded-xl bg-purple-600 text-xs font-bold text-white shadow-xs hover:bg-purple-700"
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
        <div className="animate-in fade-in fixed inset-0 z-60 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs duration-150">
          <div className="w-full max-w-md space-y-4 rounded-3xl border border-rose-300 bg-white p-6 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-600">
              <AlertTriangle className="h-6 w-6 flex-shrink-0" />
              <h3 className="text-base font-bold text-slate-900">Удаление учетной записи</h3>
            </div>

            <p className="text-xs leading-relaxed text-slate-600">
              Внимание! Удаление учетной записи приведет к безвозвратной утрате накопленных бонусных баллов (
              {currentUser.bonusPoints} баллов), истории генераций, избранного и списков желаний.
            </p>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Для подтверждения введите код из SMS (тест: 12345):
              </label>
              <input
                type="text"
                maxLength={5}
                value={deleteOtp}
                onChange={(e) => setDeleteOtp(e.target.value)}
                placeholder="12345"
                className="h-input w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-center font-mono font-bold tracking-[0.3em] text-slate-900 outline-none focus:border-rose-500"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setIsDeleteModalOpen(false)}
                className="h-btn flex-1 cursor-pointer rounded-xl bg-slate-100 text-xs font-bold text-slate-700"
              >
                Отмена
              </button>
              <button
                onClick={handleDeleteAccountConfirm}
                className="h-btn flex-1 cursor-pointer rounded-xl bg-rose-600 text-xs font-bold text-white hover:bg-rose-700"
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
