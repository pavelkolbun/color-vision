'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { usePersistentState } from '../hooks/usePersistentState';
import { setUnauthorizedHandler } from '../api/http';
import { logout as apiLogout } from '../api/auth';
import { getMe } from '../api/users';
import { getAllProducts, getProduct } from '../api/catalog';
import { pathToProductId, pathToTab, productPath, tabToPath } from '../lib/routes';
import {
  Product,
  Review,
  GenerationCode,
  NewsItem,
  NotificationItem,
  User,
  CartItem,
  Order,
  BroadcastCampaign,
  MosaicSize,
  SubframeOption,
  MosaicStyle,
  MosaicVariant,
} from '../types';
import {
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
  INITIAL_CODES,
  INITIAL_NEWS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_CAMPAIGNS,
} from '../data/mockData';

export type AppTab =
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
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  catalogStatus: 'idle' | 'loading' | 'ready' | 'error';
  catalogError: string | null;
  reloadCatalog: () => void;
  /** Статус загрузки карточки товара из URL (/product/[id]) */
  productStatus: 'loading' | 'ready' | 'not_found' | 'error';
  reloadProduct: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedSizeFilter: MosaicSize | 'all';
  setSelectedSizeFilter: (size: MosaicSize | 'all') => void;
  selectedSubframeFilter: SubframeOption | 'all';
  setSelectedSubframeFilter: (sf: SubframeOption | 'all') => void;
  selectedBrandFilter: string;
  setSelectedBrandFilter: (b: string) => void;
  selectedCollectionFilter: string;
  setSelectedCollectionFilter: (c: string) => void;
  sortBy: 'popular' | 'price_asc' | 'price_desc' | 'rating' | 'colors';
  setSortBy: (s: 'popular' | 'price_asc' | 'price_desc' | 'rating' | 'colors') => void;
  selectedProductModal: Product | null;
  setSelectedProductModal: (p: Product | null) => void;
  openProductPage: (p: Product) => void;
  resetFilters: () => void;

  // Cart & Checkout
  cart: CartItem[];
  addToCart: (product: Product, subframe?: SubframeOption, size?: MosaicSize, qty?: number) => void;
  removeFromCart: (productId: string, subframe: SubframeOption, size: MosaicSize) => void;
  updateCartQuantity: (productId: string, subframe: SubframeOption, size: MosaicSize, delta: number) => void;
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

  // Orders
  orders: Order[];

  // Reviews
  reviews: Review[];
  submitReview: (productId: string, rating: number, authorName: string, text: string) => void;
  approveReview: (id: string) => void;
  rejectReview: (id: string, reason: string) => void;
  deleteReview: (id: string) => void;

  // News
  news: NewsItem[];
  setNews: React.Dispatch<React.SetStateAction<NewsItem[]>>;
  selectedNewsArticle: NewsItem | null;
  setSelectedNewsArticle: (n: NewsItem | null) => void;

  // Notifications
  notifications: NotificationItem[];
  unreadNotificationsCount: number;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  campaigns: BroadcastCampaign[];
  sendBroadcastCampaign: (c: Omit<BroadcastCampaign, 'id' | 'sentDate' | 'status'>) => void;

  // Codes & Generator
  codes: GenerationCode[];
  validateCode: (code: string) => { valid: boolean; message: string; codeObj?: GenerationCode };
  consumeCodeGeneration: (code: string) => boolean;
  createCode: (size: MosaicSize, limit: number) => GenerationCode;

  // Admin Mode
  isAdminOpen: boolean;
  setIsAdminOpen: (open: boolean) => void;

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

const AppContext = createContext<AppContextType | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Navigation: the URL is the source of truth, setActiveTab navigates.
  const router = useRouter();
  const pathname = usePathname();
  const activeTab = pathToTab(pathname);
  const setActiveTab = (tab: AppTab) => router.push(tabToPath(tab, selectedProductModal?.id));
  const [selectedCity, setSelectedCity] = useState<string>('Москва');

  // Products
  // Моки остаются только для админ-панели; витрина — из API.
  const [, setProducts] = usePersistentState<Product[]>('cvl_products', INITIAL_PRODUCTS);
  const [apiProducts, setApiProducts] = useState<Product[] | null>(null);
  const [productDetails, setProductDetails] = useState<Record<string, Product>>({});
  const [catalogStatus, setCatalogStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('loading');
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const products = apiProducts ?? [];

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSizeFilter, setSelectedSizeFilter] = useState<MosaicSize | 'all'>('all');
  const [selectedSubframeFilter, setSelectedSubframeFilter] = useState<SubframeOption | 'all'>('all');
  const [selectedBrandFilter, setSelectedBrandFilter] = useState('all');
  const [selectedCollectionFilter, setSelectedCollectionFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'popular' | 'price_asc' | 'price_desc' | 'rating' | 'colors'>('popular');
  const productIdFromUrl = pathToProductId(pathname);
  const selectedProductModal = productIdFromUrl
    ? (productDetails[productIdFromUrl] ?? products.find((p) => p.id === productIdFromUrl) ?? null)
    : null;
  const setSelectedProductModal = (product: Product | null) => router.push(product ? productPath(product.id) : '/');

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedSizeFilter('all');
    setSelectedSubframeFilter('all');
    setSelectedBrandFilter('all');
    setSelectedCollectionFilter('all');
    setSortBy('popular');
  };

  const openProductPage = (product: Product) => {
    router.push(productPath(product.id));
  };

  // Cart
  const [cart, setCart] = usePersistentState<CartItem[]>('cvl_cart', []);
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

  // Orders
  const [orders, setOrders] = usePersistentState<Order[]>('cvl_orders', INITIAL_ORDERS);

  // Reviews
  const [reviews, setReviews] = usePersistentState<Review[]>('cvl_reviews', INITIAL_REVIEWS);

  // News
  const [news, setNews] = usePersistentState<NewsItem[]>('cvl_news', INITIAL_NEWS);
  const [selectedNewsArticle, setSelectedNewsArticle] = useState<NewsItem | null>(null);

  // Notifications
  const [notifications, setNotifications] = usePersistentState<NotificationItem[]>('cvl_notifs', INITIAL_NOTIFICATIONS);
  const [campaigns, setCampaigns] = usePersistentState<BroadcastCampaign[]>('cvl_campaigns', INITIAL_CAMPAIGNS);

  // Codes
  const [codes, setCodes] = usePersistentState<GenerationCode[]>('cvl_codes', INITIAL_CODES);

  // Admin & Modals
  const [isAdminOpen, setIsAdminOpen] = useState(false);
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
  const addToCart = (
    product: Product,
    subframe: SubframeOption = product.subframe,
    size: MosaicSize = product.size,
    qty: number = 1,
  ) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id && item.selectedSubframe === subframe && item.selectedSize === size,
      );
      if (existingIndex > -1) {
        const next = [...prev];
        next[existingIndex].quantity += qty;
        return next;
      }
      return [...prev, { product, quantity: qty, selectedSubframe: subframe, selectedSize: size }];
    });
    showToast(`«${product.name}» добавлен в корзину`);
  };

  const removeFromCart = (productId: string, subframe: SubframeOption, size: MosaicSize) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.product.id === productId && item.selectedSubframe === subframe && item.selectedSize === size),
      ),
    );
    showToast('Товар удален из корзины', 'info');
  };

  const updateCartQuantity = (productId: string, subframe: SubframeOption, size: MosaicSize, delta: number) => {
    setCart(
      (prev) =>
        prev
          .map((item) => {
            if (item.product.id === productId && item.selectedSubframe === subframe && item.selectedSize === size) {
              const newQty = item.quantity + delta;
              return newQty > 0 ? { ...item, quantity: newQty } : null;
            }
            return item;
          })
          .filter(Boolean) as CartItem[],
    );
  };

  const clearCart = () => setCart([]);

  const cartTotalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotalPrice = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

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
    setCart([]);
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
      items: cart.map((i) => ({
        product: i.product,
        quantity: i.quantity,
        price: i.product.price,
        subframe: i.selectedSubframe,
        size: i.selectedSize,
      })),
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

    setOrders((prev) => [newOrder, ...prev]);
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

  const approveReview = (id: string) => {
    setReviews((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status: 'одобрен', adminActionDate: new Date().toISOString(), adminName: 'Admin' } : r,
      ),
    );
    showToast('Отзыв опубликован');
  };

  const rejectReview = (id: string, reason: string) => {
    setReviews((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status: 'отклонен', rejectReason: reason, adminActionDate: new Date().toISOString() } : r,
      ),
    );
    showToast('Отзыв отклонен', 'info');
  };

  const deleteReview = (id: string) => {
    setReviews((prev) => prev.filter((r) => r.id !== id));
    showToast('Отзыв удален', 'info');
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

  const sendBroadcastCampaign = (c: Omit<BroadcastCampaign, 'id' | 'sentDate' | 'status'>) => {
    const newCamp: BroadcastCampaign = {
      ...c,
      id: `camp-${Date.now()}`,
      sentDate: new Date().toISOString().replace('T', ' ').slice(0, 16),
      status: 'отправлено',
    };
    setCampaigns((prev) => [newCamp, ...prev]);

    // Also push to in-app notifications if applicable
    if (c.channel === 'in-app' || c.channel === 'push') {
      const inApp: NotificationItem = {
        id: `notif-${Date.now()}`,
        title: c.title,
        message: c.message,
        channel: c.channel,
        date: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
        isRead: false,
      };
      setNotifications((prev) => [inApp, ...prev]);
    }
    showToast(`Рассылка «${c.name}» успешно отправлена (${c.recipientCount} получателей)`);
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

  const createCode = (size: MosaicSize, limit = 3): GenerationCode => {
    // Generate unique 8-digit number
    let newCodeStr = '';
    do {
      newCodeStr = Math.floor(10000000 + Math.random() * 90000000).toString();
    } while (codes.some((c) => c.code === newCodeStr));

    const newCode: GenerationCode = {
      code: newCodeStr,
      size,
      totalLimit: limit,
      remainingLimit: limit,
      status: 'active',
      usedByUsers: [],
      createdAt: new Date().toISOString().split('T')[0],
    };
    setCodes((prev) => [newCode, ...prev]);
    showToast(`Сгенерирован новый код: ${newCodeStr} (${size})`);
    return newCode;
  };

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        selectedCity,
        setSelectedCity,
        products,
        setProducts,
        catalogStatus,
        catalogError,
        reloadCatalog: loadCatalog,
        productStatus,
        reloadProduct: () => setProductReloadKey((k) => k + 1),
        searchQuery,
        setSearchQuery,
        selectedSizeFilter,
        setSelectedSizeFilter,
        selectedSubframeFilter,
        setSelectedSubframeFilter,
        selectedBrandFilter,
        setSelectedBrandFilter,
        selectedCollectionFilter,
        setSelectedCollectionFilter,
        sortBy,
        setSortBy,
        selectedProductModal,
        setSelectedProductModal,
        openProductPage,
        resetFilters,
        cart,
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
        orders,
        reviews,
        submitReview,
        approveReview,
        rejectReview,
        deleteReview,
        news,
        setNews,
        selectedNewsArticle,
        setSelectedNewsArticle,
        notifications,
        unreadNotificationsCount,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        campaigns,
        sendBroadcastCampaign,
        codes,
        validateCode,
        consumeCodeGeneration,
        createCode,
        isAdminOpen,
        setIsAdminOpen,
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
