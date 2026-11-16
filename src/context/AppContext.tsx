'use client';

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { usePersistentState } from '../hooks/usePersistentState';
import { setUnauthorizedHandler } from '../api/http';
import { logout as apiLogout } from '../api/auth';
import { getMe } from '../api/users';
import { getAllProducts, getProduct } from '../api/catalog';
import { CART_MAX_QUANTITY, getCartItems, removeCartItem, setCartQuantities } from '../api/cart';
import { num } from '../lib/apiValues';
import { pathToProductId, pathToTab, productPath, tabToPath } from '../lib/routes';
import {
  Product,
  Review,
  GenerationCode,
  NotificationItem,
  User,
  CartItem,
  Order,
  MosaicSize,
  SubframeOption,
  MosaicStyle,
  MosaicVariant,
} from '../types';
import { INITIAL_REVIEWS, INITIAL_CODES, INITIAL_NOTIFICATIONS } from '../data/mockData';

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
  clearCart: () => void;
  cartTotalCount: number;
  cartTotalPrice: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  placeOrder: (orderData: Partial<Order>) => Order;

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
  /** 'unknown' — профиль ещё грузится; гостевой UI в этот момент не показываем. */
  authStatus: 'unknown' | 'guest' | 'authed';
  /** Принимает профиль, загруженный из API после verify/complete. */
  loginUser: (user: User) => void;
  logoutUser: () => void;
  isLogoutConfirmOpen: boolean;
  setIsLogoutConfirmOpen: (open: boolean) => void;
  updateUserProfile: (data: Partial<User>) => void;
  deleteUserAccount: () => void;

  // Reviews
  reviews: Review[];
  submitReview: (productId: string, rating: number, authorName: string, text: string) => void;

  // Notifications
  notifications: NotificationItem[];
  unreadNotificationsCount: number;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;

  // Codes & Generator
  codes: GenerationCode[];
  validateCode: (code: string) => { valid: boolean; message: string; codeObj?: GenerationCode };
  consumeCodeGeneration: (code: string) => boolean;

  // Toast
  toasts: Toast[];
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;

  // Interactive Stories Modal
  activeStory: {
    id: string;
    title: string;
    image: string;
    text: string;
    actionText?: string;
    actionTab?: AppTab;
  } | null;
  setActiveStory: (
    story: { id: string; title: string; image: string; text: string; actionText?: string; actionTab?: AppTab } | null,
  ) => void;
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
  const setActiveTab = (tab: AppTab) => router.push(tabToPath(tab, selectedProductModal?.id));
  const [selectedCity, setSelectedCity] = useState<string>('Москва');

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

  // Favorites, Wishlist, Waitlist
  const [favorites, setFavorites] = usePersistentState<string[]>('cvl_favorites', ['prod-1', 'prod-3']);
  const [wishlist, setWishlist] = usePersistentState<string[]>('cvl_wishlist', ['prod-2', 'prod-4']);
  const [waitlist, setWaitlist] = usePersistentState<string[]>('cvl_waitlist', ['prod-7']);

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
    getMe()
      .then((u) => {
        setCurrentUser(u);
        setAuthStatus('authed');
      })
      .catch(() => setAuthStatus('guest'));
    return () => setUnauthorizedHandler(null);
  }, []);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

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

  // Reviews
  const [reviews, setReviews] = usePersistentState<Review[]>('cvl_reviews', INITIAL_REVIEWS);

  // Notifications
  const [notifications, setNotifications] = usePersistentState<NotificationItem[]>('cvl_notifs', INITIAL_NOTIFICATIONS);

  // Codes
  const [codes, setCodes] = usePersistentState<GenerationCode[]>('cvl_codes', INITIAL_CODES);

  // Modals
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [activeStory, setActiveStory] = useState<{
    id: string;
    title: string;
    image: string;
    text: string;
    actionText?: string;
    actionTab?: AppTab;
  } | null>(null);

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
  // Правило слияния: количества складываются (с ограничением 10), так не теряется то,
  // что пользователь положил с другого устройства.
  const syncCart = async () => {
    const seq = ++syncSeq.current;
    setCartStatus('loading');
    setCartError(null);
    try {
      let items = await getCartItems();
      const guest = normalizeGuestCart(guestCartRef.current);
      if (guest.length) {
        const onServer = new Map(items.map((i) => [i.productId, i.quantity]));
        const merged = guest.map((g) => {
          const total = (onServer.get(g.productId) ?? 0) + g.quantity;
          return {
            productId: g.productId,
            quantity: Math.min(CART_MAX_QUANTITY, total),
            capped: total > CART_MAX_QUANTITY,
          };
        });
        await setCartQuantities(merged);
        setGuestCart([]);
        items = await getCartItems();
        if (merged.some((m) => m.capped)) {
          showToast(`Количество некоторых товаров ограничено ${CART_MAX_QUANTITY} шт.`, 'info');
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
  const failCartSync = (e: unknown) => {
    showToast(e instanceof Error ? e.message : 'Не удалось обновить корзину', 'error');
    syncCart(); // откат оптимистичного изменения к состоянию сервера
  };
  const pushQuantity = (productId: string, quantity: number) => {
    const timers = pendingQuantity.current;
    clearTimeout(timers.get(productId));
    timers.set(
      productId,
      setTimeout(() => {
        timers.delete(productId);
        setCartQuantities([{ productId, quantity }]).catch(failCartSync);
      }, 300),
    );
  };

  const setLocalCart = (update: (prev: CartItem[]) => CartItem[]) =>
    isServerCart ? setServerCart(update) : setGuestCart((prev) => update(normalizeGuestCart(prev)));

  const addToCart = (product: Product, qty: number = 1) => {
    const current = cart.find((i) => i.productId === product.id)?.quantity ?? 0;
    const quantity = Math.min(CART_MAX_QUANTITY, current + qty);
    if (quantity === current) {
      showToast(`Можно добавить не больше ${CART_MAX_QUANTITY} шт. одного товара`, 'info');
      return;
    }
    setLocalCart((prev) =>
      current > 0
        ? prev.map((i) => (i.productId === product.id ? { ...i, quantity } : i))
        : [...prev, { ...cartItemFromProduct(product), quantity }],
    );
    if (isServerCart) pushQuantity(product.id, quantity);
    showToast(
      quantity < current + qty
        ? `«${product.name}»: в корзине максимум ${CART_MAX_QUANTITY} шт.`
        : `«${product.name}» добавлен в корзину`,
    );
  };

  const removeFromCart = (productId: string) => {
    setLocalCart((prev) => prev.filter((i) => i.productId !== productId));
    if (isServerCart) {
      clearTimeout(pendingQuantity.current.get(productId));
      pendingQuantity.current.delete(productId);
      removeCartItem(productId).catch(failCartSync);
    }
    showToast('Товар удален из корзины', 'info');
  };

  const updateCartQuantity = (productId: string, delta: number) => {
    const item = cart.find((i) => i.productId === productId);
    if (!item) return;
    const quantity = Math.min(CART_MAX_QUANTITY, item.quantity + delta);
    if (quantity <= 0) return removeFromCart(productId);
    if (quantity === item.quantity) return;
    setLocalCart((prev) => prev.map((i) => (i.productId === productId ? { ...i, quantity } : i)));
    if (isServerCart) pushQuantity(productId, quantity);
  };

  // Только локально: оформление пока мок, серверную корзину очистит настоящий checkout.
  const clearCart = () => setLocalCart(() => []);

  const cartTotalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Favorites
  const toggleFavorite = (productId: string) => {
    if (!requireAuth()) return;
    setFavorites((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        showToast('Удалено из избранного', 'info');
        return prev.filter((id) => id !== productId);
      } else {
        showToast('Добавлено в избранное ❤️');
        return [...prev, productId];
      }
    });
  };

  const isFavorite = (productId: string) => favorites.includes(productId);

  // Wishlist
  const toggleWishlist = (productId: string) => {
    if (!requireAuth()) return;
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        showToast('Удалено из вишлиста', 'info');
        return prev.filter((id) => id !== productId);
      } else {
        showToast('Добавлено в вишлист ✨');
        return [...prev, productId];
      }
    });
  };

  const isWishlisted = (productId: string) => wishlist.includes(productId);

  // Waitlist
  const toggleWaitlist = (productId: string) => {
    if (!requireAuth()) return;
    setWaitlist((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        showToast('Удалено из листа ожидания', 'info');
        return prev.filter((id) => id !== productId);
      } else {
        showToast('Вы добавлены в лист ожидания! Мы уведомим вас о поступлении 🔔');
        return [...prev, productId];
      }
    });
  };

  const isWaitlisted = (productId: string) => waitlist.includes(productId);

  // Auth
  const loginUser = (user: User) => {
    setCurrentUser(user);
    setAuthStatus('authed');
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
    if (activeTab === 'profile' || activeTab === 'favorites' || activeTab === 'wishlist' || activeTab === 'orders') {
      router.push('/');
    }
    showToast('Вы вышли из учетной записи', 'info');
  };

  const updateUserProfile = (data: Partial<User>) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...data };
    setCurrentUser(updated);
    showToast('Изменения сохранены');
  };

  const deleteUserAccount = () => {
    setCurrentUser(null);
    setAuthStatus('guest');
    setFavorites([]);
    setWishlist([]);
    setWaitlist([]);
    setGuestCart([]);
    showToast('Учетная запись успешно удалена', 'info');
  };

  // Place Order
  const placeOrder = (orderData: Partial<Order>): Order => {
    const orderNumber = `CVL-${Math.floor(10000 + Math.random() * 90000)}`;
    const earned = Math.round((orderData.finalAmount || 0) * 0.1);

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      userId: currentUser?.id || 'guest',
      date: new Date().toISOString().split('T')[0],
      items: cart,
      totalAmount: orderData.totalAmount || cartTotalPrice,
      discountAmount: orderData.discountAmount || 0,
      usedBonusPoints: orderData.usedBonusPoints || 0,
      finalAmount: orderData.finalAmount || cartTotalPrice,
      paymentMethod: orderData.paymentMethod || 'СБП',
      paymentStatus: 'Оплачен',
      orderStatus: 'Оплачен',
      recipientName: orderData.recipientName || currentUser?.name || 'Покупатель',
      recipientPhone: orderData.recipientPhone || currentUser?.phone || '+7 (999) 000-00-00',
      deliveryAddress: orderData.deliveryAddress || 'Самовывоз из шоурума',
      deliveryType: orderData.deliveryType || 'Пункт выдачи СДЭК',
      earnedBonusPoints: earned,
    };

    // Оформление заказа пока мок: в «Мои заказы» (API) такой заказ не попадает.
    clearCart();

    // Award bonus points and deduct used points
    if (currentUser) {
      const netPoints = (currentUser.bonusPoints || 0) - (orderData.usedBonusPoints || 0) + earned;
      updateUserProfile({ bonusPoints: Math.max(0, netPoints) });
    }

    // Add notification
    const orderNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      userId: currentUser?.id,
      title: `Заказ #${orderNumber} оформлен!`,
      message: `Спасибо за покупку! Начислено +${earned} бонусов CVL Club. Мы готовим ваш набор к отправке.`,
      channel: 'in-app',
      date: new Date().toLocaleString('ru-RU', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' }),
      isRead: false,
      targetScreen: 'orders',
    };
    setNotifications((prev) => [orderNotif, ...prev]);

    return newOrder;
  };

  // Reviews
  const submitReview = (productId: string, rating: number, authorName: string, text: string) => {
    const product = products.find((p) => p.id === productId);
    const newReview: Review = {
      id: `rev-${Date.now()}`,
      productId,
      productName: product?.name || 'Алмазная мозаика',
      authorId: currentUser?.id || 'usr-anon',
      authorName,
      rating,
      text,
      date: new Date().toISOString().split('T')[0],
      status: 'на модерации',
    };
    setReviews((prev) => [newReview, ...prev]);
    showToast('Отзыв отправлен на модерацию и появится после проверки');
  };

  // Notifications
  const unreadNotificationsCount = notifications.filter((n) => !n.isRead).length;

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    showToast('Все уведомления прочитаны');
  };

  // Codes validation
  const validateCode = (code: string) => {
    const cleaned = code.replace(/\D/g, '');
    if (cleaned.length !== 8) {
      return { valid: false, message: 'Код должен содержать ровно 8 цифр' };
    }
    const found = codes.find((c) => c.code === cleaned);
    if (!found) {
      return { valid: false, message: 'Введенный код не найден' };
    }
    if (found.status === 'blocked') {
      return { valid: false, message: 'Данный код заблокирован администратором' };
    }
    if (found.status === 'exhausted' || found.remainingLimit <= 0) {
      return {
        valid: false,
        message: 'К сожалению, вы достигли максимального количества генераций инструкций для данного кода',
      };
    }
    return { valid: true, message: `Код действителен! Формат картины: ${found.size}`, codeObj: found };
  };

  const consumeCodeGeneration = (code: string) => {
    const cleaned = code.replace(/\D/g, '');
    let success = false;
    setCodes((prev) =>
      prev.map((c) => {
        if (c.code === cleaned && c.remainingLimit > 0) {
          success = true;
          const newRemaining = c.remainingLimit - 1;
          return {
            ...c,
            remainingLimit: newRemaining,
            status: newRemaining === 0 ? 'exhausted' : 'active',
            usedByUsers: currentUser ? Array.from(new Set([...c.usedByUsers, currentUser.id])) : c.usedByUsers,
          };
        }
        return c;
      }),
    );
    if (success && currentUser) {
      updateUserProfile({
        successfulGenerations: (currentUser.successfulGenerations || 0) + 1,
        usedCodes: Array.from(new Set([...(currentUser.usedCodes || []), cleaned])),
      });
    }
    return success;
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
        clearCart,
        cartTotalCount,
        cartTotalPrice,
        isCartOpen,
        setIsCartOpen,
        placeOrder,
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
        loginUser,
        logoutUser,
        isLogoutConfirmOpen,
        setIsLogoutConfirmOpen,
        updateUserProfile,
        deleteUserAccount,
        reviews,
        submitReview,
        notifications,
        unreadNotificationsCount,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        codes,
        validateCode,
        consumeCodeGeneration,
        toasts,
        showToast,
        activeStory,
        setActiveStory,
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
            <div
              className={`h-2 w-2 rounded-full ${
                toast.type === 'error' ? 'bg-rose-500' : toast.type === 'info' ? 'bg-sky-500' : 'bg-purple-600'
              }`}
            />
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
