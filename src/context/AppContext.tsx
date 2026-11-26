'use client';

import type { StoryPreview } from '../api/stories';
import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { CircleAlert, CircleCheck, Info } from 'lucide-react';
import { usePersistentState } from '../hooks/usePersistentState';
import { ApiError, setRegistrationIncompleteHandler, setUnauthorizedHandler } from '../api/http';
import { logout as apiLogout } from '../api/auth';
import {
  getMe,
  needsRegistration,
  updateProfile as apiUpdateProfile,
  updateNotificationSettings as apiUpdateNotificationSettings,
  type NotificationSettings,
} from '../api/users';
import { getAllProducts, getProduct } from '../api/catalog';
import { getCartItems, removeCartItem, setCartQuantities } from '../api/cart';
import { addToWaitlist, getWaitlist, removeFromWaitlist } from '../api/waitlist';
import { addFavorite, getFavorites, removeFavorite } from '../api/favorites';
import { addToWishlist, getWishlist, removeFromWishlist } from '../api/wishlist';
import { useServerIdList } from '../hooks/useServerIdList';
import { num } from '../lib/apiValues';
import { pathToProductId, pathToTab, productPath, tabToPath } from '../lib/routes';
import { Product, User, CartItem, MosaicSize, SubframeOption } from '../types';
import {
  AppNotification,
  getMyNotifications,
  getUnreadNotificationsCount,
  markAllNotificationsRead,
  markNotificationRead,
} from '../api/notifications';

export type AppTab =
  | 'home'
  | 'catalog'
  | 'mosaic_studio'
  | 'ar_live'
  | 'news'
  | 'faq'
  | 'profile'
  | 'favorites'
  | 'wishlist'
  | 'orders'
  | 'gift_cards'
  | 'bonus_club'
  | 'brands'
  | 'loyalty'
  | 'product';

interface Toast {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface AppContextType {
  // Navigation
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  selectedCity: string;
  setSelectedCity: (city: string) => void;

  // Products & Filters
  products: Product[];
  catalogStatus: 'idle' | 'loading' | 'ready' | 'error';
  catalogError: string | null;
  reloadCatalog: () => void;
  /** Статус загрузки карточки товара из URL (/product/[id]) */
  productStatus: 'loading' | 'ready' | 'not_found' | 'error';
  reloadProduct: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedProductModal: Product | null;
  setSelectedProductModal: (p: Product | null) => void;
  openProductPage: (p: Product) => void;

  // Cart & Checkout
  cart: CartItem[];
  /** Статус серверной корзины (для гостя всегда 'ready') */
  cartStatus: 'loading' | 'ready' | 'error';
  cartError: unknown;
  reloadCart: () => void;
  addToCart: (product: Product, qty?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, delta: number) => void;
  /** Сколько штук позиции можно положить: лимит API и известный остаток склада. */
  getMaxQuantity: (productId: string) => number;
  /** Почему нельзя добавить ещё (упёрлись в остаток склада) — для постоянной подсказки у позиции. */
  getStockNotice: (productId: string) => string | null;
  /** Увеличение количества позиции ждёт ответа сервера. */
  isQuantityPending: (productId: string) => boolean;
  clearCart: () => void;
  cartTotalCount: number;
  cartTotalPrice: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;

  // Lists: Favorites, Wishlist, Waitlist
  favorites: string[];
  toggleFavorite: (productId: string) => void;
  isFavorite: (productId: string) => boolean;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  waitlist: string[];
  toggleWaitlist: (productId: string) => void;
  isWaitlisted: (productId: string) => boolean;

  // User & Auth
  currentUser: User | null;
  isLoggedIn: boolean;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  /** Сессия есть, но регистрация не завершена — модалка открывается сразу на шаге дорегистрации. */
  isRegistrationIncomplete: boolean;
  /** 'unknown' — профиль ещё грузится; гостевой UI в этот момент не показываем. */
  authStatus: 'unknown' | 'guest' | 'authed';
  /** Принимает профиль, загруженный из API после verify/complete. */
  loginUser: (user: User) => void;
  logoutUser: () => void;
  isLogoutConfirmOpen: boolean;
  setIsLogoutConfirmOpen: (open: boolean) => void;
  /** Имя и email через PATCH /v1/users/me. Резолвится в true при успехе; ошибку показывает тостом. */
  saveProfile: (data: { name?: string; email?: string }) => Promise<boolean>;
  /** Сохраняет на бэкенде; UI меняется сразу, при ошибке откатывается. */
  updateNotificationSettings: (patch: Partial<NotificationSettings>) => void;
  /** Поля настроек уведомлений, по которым идёт запрос, — их переключатели блокируются. */
  pendingNotificationSettings: (keyof NotificationSettings)[];
  /** Перечитать профиль с бэкенда (баланс алмазиков после оплаты и т.п.). */
  refreshUser: () => void;
  /** Свежие баланс и число приглашённых из раздела «Алмазики» — чтобы шапка и обзор профиля не расходились с ним. */
  syncLoyalty: (data: Partial<Pick<User, 'bonusPoints' | 'invitedCount'>>) => void;
  deleteUserAccount: () => void;

  // Notifications
  notifications: AppNotification[];
  notificationsStatus: 'idle' | 'loading' | 'ready' | 'error';
  notificationsError: string | null;
  notificationsHasMore: boolean;
  isLoadingMoreNotifications: boolean;
  /** Перезагрузить первую страницу (открытие списка, «Повторить») */
  loadNotifications: () => void;
  loadMoreNotifications: () => void;
  unreadNotificationsCount: number;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;

  // Codes & Generator

  // Toast
  toasts: Toast[];
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;

  // Просмотрщик сторис: список из ленты и индекс открытой
  storyViewer: { stories: StoryPreview[]; index: number; onViewed?: (id: string) => void } | null;
  openStories: (stories: StoryPreview[], index: number, onViewed?: (id: string) => void) => void;
  closeStories: () => void;
}

function cartItemFromProduct(p: Product): Omit<CartItem, 'quantity'> {
  return {
    productId: p.id,
    name: p.name,
    image: p.images[0] ?? '',
    price: p.price,
    inStock: p.inStock,
    size: p.size,
    subframe: p.subframe,
  };
}

// Старый формат cvl_cart ({ product, selectedSize, … }) переводим в позиции; битые записи отбрасываем.
function normalizeGuestCart(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((i: any): CartItem | null =>
      i?.productId ? i : i?.product?.id ? { ...cartItemFromProduct(i.product), quantity: num(i.quantity) || 1 } : null,
    )
    .filter(Boolean);
}

const AppContext = createContext<AppContextType | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Navigation: the URL is the source of truth, setActiveTab navigates.
  const router = useRouter();
  const pathname = usePathname();
  const activeTab = pathToTab(pathname);
  // Next прокручивает к новому сегменту, только если его верх вне экрана; короткая страница
  // (лоадер, «Войдите») этот случай не ловит — при смене раздела прокручиваем наверх явно.
  const setActiveTab = (tab: AppTab) => {
    router.push(tabToPath(tab, selectedProductModal?.id));
    window.scrollTo({ top: 0 });
  };
  const [selectedCity, setSelectedCity] = usePersistentState<string>('cvl_city', 'Москва');

  // Products
  const [apiProducts, setApiProducts] = useState<Product[] | null>(null);
  const [productDetails, setProductDetails] = useState<Record<string, Product>>({});
  const [catalogStatus, setCatalogStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('loading');
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const products = apiProducts ?? [];

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const productIdFromUrl = pathToProductId(pathname);
  const selectedProductModal = productIdFromUrl
    ? (productDetails[productIdFromUrl] ?? products.find((p) => p.id === productIdFromUrl) ?? null)
    : null;
  const setSelectedProductModal = (product: Product | null) => router.push(product ? productPath(product.id) : '/');

  const openProductPage = (product: Product) => {
    router.push(productPath(product.id));
  };

  // Cart: гостевая — в localStorage, после входа источник истины — сервер (см. syncCart ниже).
  const [guestCart, setGuestCart] = usePersistentState<CartItem[]>('cvl_cart', []);
  const [serverCart, setServerCart] = useState<CartItem[]>([]);
  const [cartStatus, setCartStatus] = useState<'loading' | 'ready' | 'error'>('ready');
  const [cartError, setCartError] = useState<unknown>(null);
  const [isCartOpenRaw, setIsCartOpenRaw] = useState(false);

  // User
  // Сессия — httpOnly-cookie на BFF (src/app/api/backend). Клиент знает о ней только по ответу GET /users/me.
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authStatus, setAuthStatus] = useState<'unknown' | 'guest' | 'authed'>('unknown');
  const isLoggedIn = authStatus === 'authed' && currentUser !== null;

  useEffect(() => {
    // Любой 401 (блокировка, смена номера, удаление аккаунта на другом устройстве) — сессии больше нет.
    setUnauthorizedHandler(() => {
      setCurrentUser(null);
      setAuthStatus('guest');
    });
    // Бэкенд отвечает registration_incomplete, пока не заполнены имя, дата рождения и email.
    // Такого пользователя не пускаем дальше, а сразу ведём на дорегистрацию.
    setRegistrationIncompleteHandler(() => {
      setCurrentUser(null);
      setAuthStatus('guest');
      setIsRegistrationIncomplete(true);
      setIsAuthModalOpen(true);
    });
    getMe()
      .then((u) => {
        if (needsRegistration(u)) {
          setAuthStatus('guest');
          setIsRegistrationIncomplete(true);
          setIsAuthModalOpen(true);
          return;
        }
        setCurrentUser(u);
        setAuthStatus('authed');
      })
      .catch(() => setAuthStatus('guest'));
    return () => {
      setUnauthorizedHandler(null);
      setRegistrationIncompleteHandler(null);
    };
  }, []);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isRegistrationIncomplete, setIsRegistrationIncomplete] = useState(false);

  // Каталог из API. Список отдаёт превью; полную карточку (фото, комплект, рейтинг) догружаем при открытии.
  const loadCatalog = () => {
    setCatalogStatus('loading');
    setCatalogError(null);
    getAllProducts()
      .then((items) => {
        setApiProducts(items);
        setCatalogStatus('ready');
      })
      .catch((e) => {
        setCatalogError(e?.message ?? 'Не удалось загрузить каталог.');
        setCatalogStatus('error');
      });
  };
  // Каталог открыт и гостю. Ждём, пока станет известен статус сессии, и перезагружаем при входе/выходе:
  // в ответе есть персональные поля (is_favorite, is_in_cart, …).
  useEffect(() => {
    if (authStatus === 'unknown') return;
    setProductDetails({});
    loadCatalog();
  }, [authStatus]);
  // Полная карточка товара из URL. Статус нужен странице, чтобы отличать «грузится» от «нет такого товара».
  const [productStatus, setProductStatus] = useState<'loading' | 'ready' | 'not_found' | 'error'>('loading');
  const [productReloadKey, setProductReloadKey] = useState(0);
  useEffect(() => {
    if (!productIdFromUrl) return;
    if (productDetails[productIdFromUrl]) return setProductStatus('ready');
    setProductStatus('loading');
    if (authStatus === 'unknown') return; // персональные поля зависят от сессии — ждём её
    let cancelled = false;
    getProduct(productIdFromUrl)
      .then((p) => {
        if (cancelled) return;
        setProductDetails((d) => ({ ...d, [productIdFromUrl]: p }));
        setProductStatus('ready');
      })
      .catch((e) => !cancelled && setProductStatus(e?.status === 404 ? 'not_found' : 'error'));
    return () => {
      cancelled = true;
    };
  }, [authStatus, productIdFromUrl, productReloadKey]);

  // Favorites, wishlist, waitlist and notifications are available to signed-in users only (ТЗ 2.9, 2.10).
  // The cart is open to guests (deviation from ТЗ 4.1, agreed); only checkout requires sign-in.
  // Returns false and opens the sign-in drawer for a guest.
  const requireAuth = () => {
    if (isLoggedIn) return true;
    setIsAuthModalOpen(true);
    return false;
  };
  const isCartOpen = isCartOpenRaw;
  const setIsCartOpen = setIsCartOpenRaw;

  // Notifications — из API, только для вошедших.
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [notificationsStatus, setNotificationsStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [notificationsError, setNotificationsError] = useState<string | null>(null);
  const [notificationsPage, setNotificationsPage] = useState(1);
  const [notificationsHasMore, setNotificationsHasMore] = useState(false);
  const [isLoadingMoreNotifications, setIsLoadingMoreNotifications] = useState(false);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(0);
  // Отбрасываем ответы устаревших запросов (выход из аккаунта, повторная загрузка).
  const notificationsReqId = useRef(0);

  // Codes

  // Modals
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [storyViewer, setStoryViewer] = useState<{
    stories: StoryPreview[];
    index: number;
    onViewed?: (id: string) => void;
  } | null>(null);
  const openStories = (stories: StoryPreview[], index: number, onViewed?: (id: string) => void) =>
    setStoryViewer({ stories, index, onViewed });
  const closeStories = () => setStoryViewer(null);

  // Toast helper
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  // Cart operations
  const isServerCart = authStatus === 'authed';
  const guestCartRef = useRef(guestCart);
  guestCartRef.current = guestCart;

  const normalizedGuestCart = normalizeGuestCart(guestCart);

  // Серверная позиция не содержит характеристик — дополняем из каталога, если товар загружен.
  const cart = (isServerCart ? serverCart : normalizedGuestCart).map((item) => {
    const p = productDetails[item.productId] ?? products.find((x) => x.id === item.productId);
    return p ? { ...item, size: item.size || p.size, subframe: item.subframe ?? p.subframe } : item;
  });

  const syncSeq = useRef(0);
  // Загрузка серверной корзины; если есть гостевая — сначала сливаем её одним PATCH.
  // Правило слияния: количества складываются, так не теряется то, что пользователь положил
  // с другого устройства. Остаток склада сервер применяет сам (урезает количество).
  const syncCart = async () => {
    const seq = ++syncSeq.current;
    setCartStatus('loading');
    setCartError(null);
    try {
      let items = await getCartItems();
      const guest = normalizeGuestCart(guestCartRef.current);
      if (guest.length) {
        const onServer = new Map(items.map((i) => [i.productId, i.quantity]));
        const merged = guest.map((g) => ({
          productId: g.productId,
          quantity: (onServer.get(g.productId) ?? 0) + g.quantity,
        }));
        await setCartQuantities(merged);
        setGuestCart([]);
        items = await getCartItems();
        const actual = new Map(items.map((i) => [i.productId, i.quantity]));
        const capped = merged.filter((m) => (actual.get(m.productId) ?? 0) < m.quantity);
        if (capped.length) {
          setStockLimits((prev) => ({
            ...prev,
            ...Object.fromEntries(capped.map((m) => [m.productId, actual.get(m.productId) ?? 0])),
          }));
          showToast('Количество некоторых товаров ограничено остатком на складе', 'info');
        }
      }
      if (seq !== syncSeq.current) return;
      setServerCart(items);
      setCartStatus('ready');
    } catch (e) {
      if (seq !== syncSeq.current) return;
      // Гостевая корзина остаётся в localStorage — повтор (reloadCart) снова попробует её перенести.
      setCartError(e);
      setCartStatus('error');
    }
  };

  useEffect(() => {
    if (authStatus === 'authed') {
      syncCart();
    } else {
      syncSeq.current++;
      setServerCart([]);
      setCartStatus('ready');
      setCartError(null);
    }
  }, [authStatus]);

  // PATCH задаёт количество, поэтому частые «+/−» схлопываем: на позицию уходит последнее значение.
  const pendingQuantity = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  // Количество, которое ждёт подтверждения сервера: увеличение показываем только после ответа.
  const pendingTarget = useRef(new Map<string, number>());
  // Остатка склада в API нет — узнаём его, когда сервер урезает количество, и дальше не даём превысить.
  const [stockLimits, setStockLimits] = useState<Record<string, number>>({});
  // Позиции, чьё увеличение ещё не подтверждено, — для индикатора на кнопке «+».
  const [pendingIncrease, setPendingIncrease] = useState<Record<string, true>>({});
  const setIncreasePending = (productId: string, pending: boolean) =>
    setPendingIncrease((prev) => {
      if (!!prev[productId] === pending) return prev;
      const next = { ...prev };
      if (pending) next[productId] = true;
      else delete next[productId];
      return next;
    });
  const isQuantityPending = (productId: string) => !!pendingIncrease[productId];
  const getMaxQuantity = (productId: string) => stockLimits[productId] ?? Infinity;
  const getStockNotice = (productId: string) => {
    const max = stockLimits[productId];
    if (max === undefined) return null;
    const quantity = cart.find((i) => i.productId === productId)?.quantity ?? 0;
    if (quantity < max) return null;
    return max > 0 ? `На складе доступно только ${max} шт.` : 'Товар закончился на складе';
  };

  const failCartSync = (e: unknown) => {
    // 422 (например, на складе меньше, чем запрошено): у Laravel message — сводка с «(and N more errors)»,
    // смысловой текст лежит в errors — берём первое сообщение поля.
    const message = e instanceof ApiError ? e.firstError() : e instanceof Error ? e.message : '';
    showToast(message || 'Не удалось обновить корзину', 'error');
    pendingTarget.current.clear();
    setPendingIncrease({});
    syncCart(); // откат к состоянию сервера
  };
  const pushQuantity = (productId: string, quantity: number, successToast?: string) => {
    const timers = pendingQuantity.current;
    pendingTarget.current.set(productId, quantity);
    // Индикатор — пока целевое количество больше показанного (после «+ +−» может оказаться равным).
    setIncreasePending(productId, quantity > (cart.find((i) => i.productId === productId)?.quantity ?? 0));
    clearTimeout(timers.get(productId));
    timers.set(
      productId,
      setTimeout(async () => {
        timers.delete(productId);
        try {
          await setCartQuantities([{ productId, quantity }]);
          // Сервер может молча урезать количество до остатка — сверяем с фактическим состоянием корзины.
          const items = await getCartItems();
          // Пока шёл запрос, пользователь снова нажал «+/−» — применит следующий ответ.
          if (timers.has(productId)) return;
          pendingTarget.current.delete(productId);
          setIncreasePending(productId, false);
          const actual = items.find((i) => i.productId === productId)?.quantity ?? 0;
          if (actual < quantity) {
            // Причину показывает постоянная подсказка у позиции (getStockNotice), не тост.
            setStockLimits((prev) => ({ ...prev, [productId]: actual }));
          } else if (successToast) {
            showToast(successToast);
          }
          setServerCart(items);
        } catch (e) {
          failCartSync(e);
        }
      }, 300),
    );
  };

  const setLocalCart = (update: (prev: CartItem[]) => CartItem[]) =>
    isServerCart ? setServerCart(update) : setGuestCart((prev) => update(normalizeGuestCart(prev)));
  const setItemQuantity = (productId: string, quantity: number) =>
    setLocalCart((prev) => prev.map((i) => (i.productId === productId ? { ...i, quantity } : i)));

  /** Количество с учётом ещё не подтверждённых сервером нажатий. */
  const intendedQuantity = (productId: string) =>
    pendingTarget.current.get(productId) ?? cart.find((i) => i.productId === productId)?.quantity ?? 0;

  const addToCart = (product: Product, qty: number = 1) => {
    const current = intendedQuantity(product.id);
    const max = getMaxQuantity(product.id);
    const quantity = Math.min(max, current + qty);
    if (quantity <= current) return; // причина — в подсказке у позиции
    const capped = quantity < current + qty;
    const doneToast = capped
      ? `«${product.name}»: в корзине максимум ${max} шт.`
      : `«${product.name}» добавлен в корзину`;
    const inCart = cart.some((i) => i.productId === product.id);
    if (!inCart) {
      // Новую позицию показываем сразу: товар в наличии, хотя бы 1 шт. есть.
      setLocalCart((prev) => [...prev, { ...cartItemFromProduct(product), quantity }]);
    } else if (!isServerCart) {
      setItemQuantity(product.id, quantity);
    }
    if (isServerCart) {
      // Увеличение существующей позиции — только после ответа сервера, иначе при нехватке
      // остатка число «прыгает» туда и обратно.
      pushQuantity(product.id, quantity, inCart ? doneToast : undefined);
      if (inCart) return;
    }
    showToast(doneToast);
  };

  const removeFromCart = (productId: string) => {
    setLocalCart((prev) => prev.filter((i) => i.productId !== productId));
    if (isServerCart) {
      clearTimeout(pendingQuantity.current.get(productId));
      pendingQuantity.current.delete(productId);
      pendingTarget.current.delete(productId);
      setIncreasePending(productId, false);
      removeCartItem(productId).catch(failCartSync);
    }
    showToast('Товар удален из корзины', 'info');
  };

  const updateCartQuantity = (productId: string, delta: number) => {
    const item = cart.find((i) => i.productId === productId);
    if (!item) return;
    const current = intendedQuantity(productId);
    const quantity = Math.min(getMaxQuantity(productId), current + delta);
    if (quantity <= 0) return removeFromCart(productId);
    if (quantity === current) return;
    // Уменьшение безопасно показать сразу; увеличение на сервере ждёт подтверждения.
    if (!isServerCart || quantity < item.quantity) setItemQuantity(productId, quantity);
    if (isServerCart) pushQuantity(productId, quantity);
  };

  // Только локально: оформление пока мок, серверную корзину очистит настоящий checkout.
  const clearCart = () => setLocalCart(() => []);

  const cartTotalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Избранное, вишлист, лист ожидания — серверные списки, только для вошедших (ТЗ 2.9, 2.10).
  const toIds = (ps: Product[]) => ps.map((p) => p.id);
  const listError = (fallback: string) => (e: unknown) =>
    showToast(e instanceof Error && e.message ? e.message : fallback, 'error');
  const favoritesList = useServerIdList({
    enabled: authStatus === 'authed',
    load: () => getFavorites().then(toIds),
    add: addFavorite,
    remove: removeFavorite,
    onAdded: () => showToast('Добавлено в избранное'),
    onRemoved: () => showToast('Удалено из избранного', 'info'),
    onError: listError('Не удалось обновить избранное'),
  });
  const wishlistList = useServerIdList({
    enabled: authStatus === 'authed',
    load: () => getWishlist().then(toIds),
    add: addToWishlist,
    remove: removeFromWishlist,
    onAdded: () => showToast('Добавлено в вишлист'),
    onRemoved: () => showToast('Удалено из вишлиста', 'info'),
    onError: listError('Не удалось обновить вишлист'),
  });
  const waitlistList = useServerIdList({
    enabled: authStatus === 'authed',
    load: () => getWaitlist().then(toIds),
    add: addToWaitlist,
    remove: removeFromWaitlist,
    onAdded: () => showToast('Вы добавлены в лист ожидания! Мы уведомим вас о поступлении'),
    onRemoved: () => showToast('Удалено из листа ожидания', 'info'),
    onError: listError('Не удалось обновить лист ожидания'),
  });
  const withAuth = (toggle: (id: string) => void) => (productId: string) => requireAuth() && toggle(productId);

  const favorites = favoritesList.ids;
  const toggleFavorite = withAuth(favoritesList.toggle);
  const isFavorite = favoritesList.has;
  const wishlist = wishlistList.ids;
  const toggleWishlist = withAuth(wishlistList.toggle);
  const isWishlisted = wishlistList.has;
  const waitlist = waitlistList.ids;
  const toggleWaitlist = withAuth(waitlistList.toggle);
  const isWaitlisted = waitlistList.has;

  // Auth
  const loginUser = (user: User) => {
    setCurrentUser(user);
    setAuthStatus('authed');
    setIsRegistrationIncomplete(false);
    setIsAuthModalOpen(false);
    showToast(`Добро пожаловать, ${user.name}!`);
  };

  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);

  const logoutUser = () => {
    setIsLogoutConfirmOpen(false);
    // Локальную сессию завершаем сразу; BFF удалит cookie даже при ошибке бэкенда.
    apiLogout().catch(() => {});
    setCurrentUser(null);
    setAuthStatus('guest');
    setIsCartOpenRaw(false);
    // Выход с шага дорегистрации: модалка там не закрывается сама.
    setIsRegistrationIncomplete(false);
    setIsAuthModalOpen(false);
    if (activeTab === 'profile' || activeTab === 'favorites' || activeTab === 'wishlist' || activeTab === 'orders') {
      router.push('/');
    }
    showToast('Вы вышли из учетной записи', 'info');
  };

  const saveProfile = async (data: { name?: string; email?: string }) => {
    try {
      const u = await apiUpdateProfile({ nickname: data.name?.trim(), email: data.email });
      setCurrentUser((cur) => (cur ? { ...cur, name: u.name, email: u.email } : cur));
      showToast('Изменения сохранены');
      return true;
    } catch (e) {
      showToast(e?.message || 'Не удалось сохранить профиль', 'error');
      return false;
    }
  };

  const [pendingNotificationSettings, setPendingNotificationSettings] = useState<(keyof NotificationSettings)[]>([]);

  const updateNotificationSettings = (patch: Partial<NotificationSettings>) => {
    if (!currentUser) return;
    const keys = Object.keys(patch) as (keyof NotificationSettings)[];
    const previous = Object.fromEntries(keys.map((k) => [k, currentUser[k]])) as Partial<NotificationSettings>;
    setCurrentUser((u) => (u ? { ...u, ...patch } : u));
    setPendingNotificationSettings((p) => [...p, ...keys]);
    apiUpdateNotificationSettings(patch)
      .then((u) => {
        // Берём из ответа только эти поля: остальное (баланс и т.п.) могло обновиться параллельно.
        setCurrentUser((cur) => (cur ? { ...cur, ...Object.fromEntries(keys.map((k) => [k, u[k]])) } : cur));
        showToast('Изменения сохранены');
      })
      .catch((e) => {
        setCurrentUser((cur) => (cur ? { ...cur, ...previous } : cur));
        showToast(e?.message || 'Не удалось сохранить настройки', 'error');
      })
      .finally(() => setPendingNotificationSettings((p) => p.filter((k) => !keys.includes(k))));
  };

  // Вызывается после успешного POST /users/me/deletion/verify: cookie сессии BFF уже удалил.
  const deleteUserAccount = () => {
    setCurrentUser(null);
    setAuthStatus('guest');
    setGuestCart([]);
    setIsCartOpenRaw(false);
    router.push('/');
    showToast('Учетная запись успешно удалена', 'info');
  };

  const refreshUser = () => {
    if (authStatus !== 'authed') return;
    getMe()
      .then(setCurrentUser)
      .catch(() => {});
  };

  const syncLoyalty = (data: Partial<Pick<User, 'bonusPoints' | 'invitedCount'>>) =>
    setCurrentUser((u) =>
      u && Object.entries(data).some(([k, v]) => u[k as keyof User] !== v) ? { ...u, ...data } : u,
    );

  // Notifications
  const NOTIFICATIONS_LIMIT = 20;

  const refreshUnreadCount = () => {
    getUnreadNotificationsCount()
      .then(setUnreadNotificationsCount)
      .catch(() => {}); // счётчик второстепенен: при ошибке оставляем прежнее значение
  };

  const loadNotifications = () => {
    const reqId = ++notificationsReqId.current;
    setNotificationsStatus('loading');
    setNotificationsError(null);
    getMyNotifications(1, NOTIFICATIONS_LIMIT)
      .then((res) => {
        if (reqId !== notificationsReqId.current) return;
        setNotifications(res.notifications);
        setNotificationsHasMore(res.hasMore);
        setNotificationsPage(1);
        setNotificationsStatus('ready');
      })
      .catch((e) => {
        if (reqId !== notificationsReqId.current) return;
        setNotificationsError(e?.message ?? 'Не удалось загрузить уведомления.');
        setNotificationsStatus('error');
      });
    refreshUnreadCount();
  };

  const loadMoreNotifications = () => {
    if (!notificationsHasMore || isLoadingMoreNotifications) return;
    const reqId = notificationsReqId.current;
    const next = notificationsPage + 1;
    setIsLoadingMoreNotifications(true);
    getMyNotifications(next, NOTIFICATIONS_LIMIT)
      .then((res) => {
        if (reqId !== notificationsReqId.current) return;
        // Пока листали, могли прийти новые — страницы сдвигаются; убираем дубли по id.
        setNotifications((prev) => {
          const seen = new Set(prev.map((n) => n.id));
          return [...prev, ...res.notifications.filter((n) => !seen.has(n.id))];
        });
        setNotificationsHasMore(res.hasMore);
        setNotificationsPage(next);
      })
      .catch(
        (e) =>
          reqId === notificationsReqId.current && showToast(e?.message ?? 'Не удалось загрузить уведомления', 'error'),
      )
      .finally(() => reqId === notificationsReqId.current && setIsLoadingMoreNotifications(false));
  };

  // Счётчик — при входе и при возврате на вкладку; список грузится при открытии (см. Header).
  useEffect(() => {
    notificationsReqId.current++;
    setNotifications([]);
    setNotificationsStatus('idle');
    setNotificationsHasMore(false);
    setIsLoadingMoreNotifications(false);
    setUnreadNotificationsCount(0);
    if (!isLoggedIn) return;
    refreshUnreadCount();
    const onVisible = () => document.visibilityState === 'visible' && refreshUnreadCount();
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [isLoggedIn]);

  // Отметка оптимистичная: при ошибке откатываем и показываем тост.
  const markNotificationAsRead = (id: string) => {
    const target = notifications.find((n) => n.id === id);
    if (!target || target.isRead) return;
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    setUnreadNotificationsCount((c) => Math.max(0, c - 1));
    markNotificationRead(id).catch(() => {
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: false } : n)));
      setUnreadNotificationsCount((c) => c + 1);
    });
  };

  const markAllNotificationsAsRead = () => {
    const prevList = notifications;
    const prevCount = unreadNotificationsCount;
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadNotificationsCount(0);
    markAllNotificationsRead()
      .then(() => showToast('Все уведомления прочитаны'))
      .catch((e) => {
        setNotifications(prevList);
        setUnreadNotificationsCount(prevCount);
        showToast(e?.message ?? 'Не удалось отметить уведомления', 'error');
      });
  };

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        selectedCity,
        setSelectedCity,
        products,
        catalogStatus,
        catalogError,
        reloadCatalog: loadCatalog,
        productStatus,
        reloadProduct: () => setProductReloadKey((k) => k + 1),
        searchQuery,
        setSearchQuery,
        selectedProductModal,
        setSelectedProductModal,
        openProductPage,
        cart,
        cartStatus,
        cartError,
        reloadCart: syncCart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        getMaxQuantity,
        getStockNotice,
        isQuantityPending,
        clearCart,
        cartTotalCount,
        cartTotalPrice,
        isCartOpen,
        setIsCartOpen,
        favorites,
        toggleFavorite,
        isFavorite,
        wishlist,
        toggleWishlist,
        isWishlisted,
        waitlist,
        toggleWaitlist,
        isWaitlisted,
        currentUser,
        isLoggedIn,
        authStatus,
        isAuthModalOpen,
        setIsAuthModalOpen,
        isRegistrationIncomplete,
        loginUser,
        logoutUser,
        isLogoutConfirmOpen,
        setIsLogoutConfirmOpen,
        saveProfile,
        updateNotificationSettings,
        pendingNotificationSettings,
        refreshUser,
        syncLoyalty,
        deleteUserAccount,
        notifications,
        notificationsStatus,
        notificationsError,
        notificationsHasMore,
        isLoadingMoreNotifications,
        loadNotifications,
        loadMoreNotifications,
        unreadNotificationsCount,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        toasts,
        showToast,
        storyViewer,
        openStories,
        closeStories,
      }}
    >
      {children}

      {/* Floating Toasts container */}
      <div className="pointer-events-none fixed right-4 bottom-20 z-50 flex max-w-sm flex-col gap-2 md:bottom-6">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex translate-y-0 transform items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-medium shadow-xl backdrop-blur-md transition-all ${
              toast.type === 'error'
                ? 'border-rose-200 bg-rose-50 text-rose-800'
                : toast.type === 'info'
                  ? 'border-sky-200 bg-sky-50 text-sky-800'
                  : 'border-purple-200 bg-white/95 text-slate-900 shadow-purple-500/10'
            }`}
          >
            {toast.type === 'error' ? (
              <CircleAlert aria-hidden className="h-5 w-5 shrink-0 text-rose-500" />
            ) : toast.type === 'info' ? (
              <Info aria-hidden className="h-5 w-5 shrink-0 text-sky-500" />
            ) : (
              <CircleCheck aria-hidden className="h-5 w-5 shrink-0 text-purple-600" />
            )}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
