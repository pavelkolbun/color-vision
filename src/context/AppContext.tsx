import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Product,
  Review,
  GenerationCode,
  NewsItem,
  NotificationItem,
  User,
  CartItem,
  Order,
  FAQCategory,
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
  INITIAL_USER,
  INITIAL_ORDERS,
  INITIAL_FAQS,
  INITIAL_CAMPAIGNS,
} from '../data/mockData';

export type AppTab = 'catalog' | 'mosaic_studio' | 'ar_live' | 'news' | 'faq' | 'profile' | 'favorites' | 'wishlist' | 'orders' | 'gift_cards' | 'product';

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
  loginUser: (
    phone: string,
    userDataOrName?: string | { name?: string; firstName?: string; lastName?: string; birthDate?: string },
    marketingConsent?: boolean
  ) => void;
  logoutUser: () => void;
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

  // FAQs
  faqs: FAQCategory[];
  setFaqs: React.Dispatch<React.SetStateAction<FAQCategory[]>>;

  // Gift Cards
  isGiftCardsOpen: boolean;
  setIsGiftCardsOpen: (open: boolean) => void;

  // Admin Mode
  isAdminOpen: boolean;
  setIsAdminOpen: (open: boolean) => void;

  // Toast
  toasts: Toast[];
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;

  // Interactive Stories Modal
  activeStory: { id: string; title: string; image: string; text: string; actionText?: string; actionTab?: AppTab } | null;
  setActiveStory: (story: { id: string; title: string; image: string; text: string; actionText?: string; actionTab?: AppTab } | null) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Navigation
  const [activeTab, setActiveTab] = useState<AppTab>('catalog');
  const [selectedCity, setSelectedCity] = useState<string>('Москва');

  // Products
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('cvl_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSizeFilter, setSelectedSizeFilter] = useState<MosaicSize | 'all'>('all');
  const [selectedSubframeFilter, setSelectedSubframeFilter] = useState<SubframeOption | 'all'>('all');
  const [selectedBrandFilter, setSelectedBrandFilter] = useState('all');
  const [selectedCollectionFilter, setSelectedCollectionFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'popular' | 'price_asc' | 'price_desc' | 'rating' | 'colors'>('popular');
  const [selectedProductModal, setSelectedProductModal] = useState<Product | null>(null);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedSizeFilter('all');
    setSelectedSubframeFilter('all');
    setSelectedBrandFilter('all');
    setSelectedCollectionFilter('all');
    setSortBy('popular');
  };

  const openProductPage = (product: Product) => {
    setSelectedProductModal(product);
    setActiveTab('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Cart
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('cvl_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Favorites, Wishlist, Waitlist
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('cvl_favorites');
    return saved ? JSON.parse(saved) : ['prod-1', 'prod-3'];
  });
  const [wishlist, setWishlist] = useState<string[]>(() => {
    const saved = localStorage.getItem('cvl_wishlist');
    return saved ? JSON.parse(saved) : ['prod-2', 'prod-4'];
  });
  const [waitlist, setWaitlist] = useState<string[]>(() => {
    const saved = localStorage.getItem('cvl_waitlist');
    return saved ? JSON.parse(saved) : ['prod-7'];
  });

  // User
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('cvl_user');
    return saved ? JSON.parse(saved) : INITIAL_USER;
  });
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('cvl_logged_in') !== 'false';
  });
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Orders
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('cvl_orders');
    return saved ? JSON.parse(saved) : INITIAL_ORDERS;
  });

  // Reviews
  const [reviews, setReviews] = useState<Review[]>(() => {
    const saved = localStorage.getItem('cvl_reviews');
    return saved ? JSON.parse(saved) : INITIAL_REVIEWS;
  });

  // News
  const [news, setNews] = useState<NewsItem[]>(() => {
    const saved = localStorage.getItem('cvl_news');
    return saved ? JSON.parse(saved) : INITIAL_NEWS;
  });
  const [selectedNewsArticle, setSelectedNewsArticle] = useState<NewsItem | null>(null);

  // Notifications
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const saved = localStorage.getItem('cvl_notifs');
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });
  const [campaigns, setCampaigns] = useState<BroadcastCampaign[]>(() => {
    const saved = localStorage.getItem('cvl_campaigns');
    return saved ? JSON.parse(saved) : INITIAL_CAMPAIGNS;
  });

  // Codes
  const [codes, setCodes] = useState<GenerationCode[]>(() => {
    const saved = localStorage.getItem('cvl_codes');
    return saved ? JSON.parse(saved) : INITIAL_CODES;
  });

  // FAQs
  const [faqs, setFaqs] = useState<FAQCategory[]>(() => {
    const saved = localStorage.getItem('cvl_faqs');
    return saved ? JSON.parse(saved) : INITIAL_FAQS;
  });

  // Admin & Modals
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isGiftCardsOpen, setIsGiftCardsOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [activeStory, setActiveStory] = useState<{ id: string; title: string; image: string; text: string; actionText?: string; actionTab?: AppTab } | null>(null);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('cvl_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('cvl_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('cvl_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('cvl_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('cvl_waitlist', JSON.stringify(waitlist));
  }, [waitlist]);

  useEffect(() => {
    localStorage.setItem('cvl_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('cvl_logged_in', isLoggedIn ? 'true' : 'false');
  }, [isLoggedIn]);

  useEffect(() => {
    localStorage.setItem('cvl_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('cvl_reviews', JSON.stringify(reviews));
  }, [reviews]);

  useEffect(() => {
    localStorage.setItem('cvl_news', JSON.stringify(news));
  }, [news]);

  useEffect(() => {
    localStorage.setItem('cvl_notifs', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('cvl_codes', JSON.stringify(codes));
  }, [codes]);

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
    qty: number = 1
  ) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id && item.selectedSubframe === subframe && item.selectedSize === size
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
        (item) => !(item.product.id === productId && item.selectedSubframe === subframe && item.selectedSize === size)
      )
    );
    showToast('Товар удален из корзины', 'info');
  };

  const updateCartQuantity = (productId: string, subframe: SubframeOption, size: MosaicSize, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId && item.selectedSubframe === subframe && item.selectedSize === size) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const clearCart = () => setCart([]);

  const cartTotalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotalPrice = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  // Favorites
  const toggleFavorite = (productId: string) => {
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
  const loginUser = (
    phone: string,
    userDataOrName?: string | { name?: string; firstName?: string; lastName?: string; birthDate?: string },
    marketingConsent = true
  ) => {
    let resolvedName = currentUser?.name || 'Пользователь CVL';
    let resolvedFirstName: string | undefined = currentUser?.firstName;
    let resolvedLastName: string | undefined = currentUser?.lastName;
    let resolvedBirthDate: string | undefined = currentUser?.birthDate;

    if (typeof userDataOrName === 'string') {
      if (userDataOrName.trim()) resolvedName = userDataOrName.trim();
    } else if (userDataOrName && typeof userDataOrName === 'object') {
      resolvedFirstName = userDataOrName.firstName?.trim();
      resolvedLastName = userDataOrName.lastName?.trim();
      resolvedBirthDate = userDataOrName.birthDate?.trim();
      if (resolvedFirstName || resolvedLastName) {
        resolvedName = [resolvedFirstName, resolvedLastName].filter(Boolean).join(' ');
      } else if (userDataOrName.name) {
        resolvedName = userDataOrName.name;
      }
    }

    const user: User = {
      id: currentUser ? currentUser.id : `CVL-USER-${Math.floor(1000 + Math.random() * 9000)}`,
      phone,
      name: resolvedName,
      firstName: resolvedFirstName,
      lastName: resolvedLastName,
      birthDate: resolvedBirthDate,
      email: currentUser?.email || 'user@colorvisionoflife.com',
      registrationDate: currentUser?.registrationDate || new Date().toISOString().split('T')[0],
      lastActiveDate: new Date().toISOString().split('T')[0],
      status: 'активен',
      consentGdpr: true,
      consentGdprDate: new Date().toISOString(),
      consentMarketing: marketingConsent,
      consentMarketingDate: marketingConsent ? new Date().toISOString() : undefined,
      pushEnabled: true,
      smsEnabled: true,
      inAppEnabled: true,
      usedCodes: currentUser?.usedCodes || [],
      successfulGenerations: currentUser?.successfulGenerations || 1,
      bonusPoints: currentUser?.bonusPoints ?? 500,
      loyaltyTier: currentUser?.loyaltyTier || 'Silver',
      referralCode: currentUser?.referralCode || `CVL-${phone.slice(-4)}`,
      invitedCount: currentUser?.invitedCount || 0,
      profileWidgetsConfig: ['orders', 'wishlist', 'favorites', 'loyalty', 'referral', 'settings'],
    };
    setCurrentUser(user);
    setIsLoggedIn(true);
    setIsAuthModalOpen(false);
    showToast(`Добро пожаловать, ${user.name}!`);
  };

  const logoutUser = () => {
    setIsLoggedIn(false);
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
    setIsLoggedIn(false);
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
        r.id === id
          ? { ...r, status: 'одобрен', adminActionDate: new Date().toISOString(), adminName: 'Admin' }
          : r
      )
    );
    showToast('Отзыв опубликован');
  };

  const rejectReview = (id: string, reason: string) => {
    setReviews((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, status: 'отклонен', rejectReason: reason, adminActionDate: new Date().toISOString() }
          : r
      )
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
      })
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
        isAuthModalOpen,
        setIsAuthModalOpen,
        loginUser,
        logoutUser,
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
        faqs,
        setFaqs,
        isGiftCardsOpen,
        setIsGiftCardsOpen,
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
      <div className="fixed bottom-20 md:bottom-6 right-4 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto px-4 py-3 rounded-2xl backdrop-blur-md shadow-xl border text-sm font-medium flex items-center gap-3 transition-all transform translate-y-0 ${
              toast.type === 'error'
                ? 'bg-rose-50 text-rose-800 border-rose-200'
                : toast.type === 'info'
                ? 'bg-sky-50 text-sky-800 border-sky-200'
                : 'bg-white/95 text-slate-900 border-purple-200 shadow-purple-500/10'
            }`}
          >
            <div
              className={`w-2 h-2 rounded-full ${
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
