import type { AppTab } from '../context/AppContext';

// Single source of truth for tab <-> URL mapping.
const TAB_PATHS: Record<Exclude<AppTab, 'product'>, string> = {
  home: '/',
  catalog: '/catalog',
  mosaic_studio: '/mosaic-studio',
  ar_live: '/ar',
  news: '/news',
  faq: '/faq',
  profile: '/profile',
  orders: '/profile/orders',
  favorites: '/profile/favorites',
  wishlist: '/profile/wishlist',
  loyalty: '/profile/loyalty',
  gift_cards: '/gift-cards',
  bonus_club: '/bonus-club',
  brands: '/brands',
};

export function productPath(productId: string) {
  return `/product/${encodeURIComponent(productId)}`;
}

// Оформление заказа — отдельные страницы, не вкладки. /checkout/result — для заказа без суммы к оплате
// (confirmation_url пустой); после оплаты картой пользователь возвращается в «Мои заказы» с внешней страницы.
export const CHECKOUT_PATH = '/checkout';

/** Страница результата оплаты. Без paymentId берётся последний платёж из sessionStorage. */
export function checkoutResultPath(paymentId?: string) {
  return paymentId ? `/checkout/result?payment_id=${encodeURIComponent(paymentId)}` : '/checkout/result';
}

// Подарочные карты: /gift-cards — разводящая страница, дальше покупка и активация.
export const GIFT_CARDS_BUY_PATH = '/gift-cards/buy';
export const GIFT_CARDS_ACTIVATE_PATH = '/gift-cards/activate';

/** Чужой вишлист по ссылке общего доступа. Вкладкой не является (pathToTab → home). */
export function sharedWishlistPath(token: string) {
  return `/wishlist/${encodeURIComponent(token)}`;
}

export function newsPath(newsId: string | number) {
  return `/news/${encodeURIComponent(String(newsId))}`;
}

// Бэкенд отдаёт в url уведомлений пути, которых у сайта нет (например, /delivery/{orderId}, /orders/{orderId}).
// Переводим их в разделы сайта; остальные пути возвращаем как есть.
export function notificationPathToSitePath(pathname: string): string {
  if (/^\/delivery\/[^/]+\/?$/.test(pathname)) return '/profile/deliveries';
  if (/^\/orders(\/[^/]+)?\/?$/.test(pathname)) return TAB_PATHS.orders;
  return pathname;
}

export function tabToPath(tab: AppTab, productId?: string): string {
  if (tab === 'product') return productId ? productPath(productId) : '/';
  return TAB_PATHS[tab];
}

export function pathToTab(pathname: string): AppTab {
  if (pathname.startsWith('/product/')) return 'product';
  if (pathname === '/catalog') return 'catalog';
  if (pathname === '/profile/orders') return 'orders';
  if (pathname === '/profile/favorites') return 'favorites';
  if (pathname === '/profile/wishlist') return 'wishlist';
  if (pathname === '/profile/loyalty') return 'loyalty';
  if (pathname.startsWith('/profile')) return 'profile';
  if (pathname.startsWith('/mosaic-studio')) return 'mosaic_studio';
  if (pathname === '/ar' || pathname.startsWith('/ar/')) return 'ar_live';
  if (pathname.startsWith('/news')) return 'news';
  if (pathname.startsWith('/faq')) return 'faq';
  if (pathname.startsWith('/gift-cards')) return 'gift_cards';
  if (pathname.startsWith('/bonus-club')) return 'bonus_club';
  if (pathname.startsWith('/brands')) return 'brands';
  return 'home';
}

export function pathToProductId(pathname: string): string | null {
  const match = pathname.match(/^\/product\/([^/]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

// Разделы профиля: /profile/<section>. Вкладка профиля определяется только URL —
// иначе повторный переход на тот же адрес (например, «Избранное» из шапки) не переключит вкладку.
export const PROFILE_SECTIONS = [
  'overview',
  'orders',
  'wishlist',
  'deliveries',
  'loyalty',
  'favorites',
  'waitlist',
  'support',
  'contacts',
  'settings',
] as const;

// Старые адреса разделов, которые слились с другими: «Документы и согласия» теперь внутри «Настроек».
const PROFILE_SECTION_ALIASES: Record<string, ProfileSection> = { legal: 'settings' };
export type ProfileSection = (typeof PROFILE_SECTIONS)[number];

export function profileSectionPath(section: ProfileSection): string {
  return section === 'overview' ? '/profile' : `/profile/${section}`;
}

export function pathToProfileSection(pathname: string): ProfileSection {
  const s = pathname.match(/^\/profile\/([^/]+)/)?.[1];
  if (s && PROFILE_SECTION_ALIASES[s]) return PROFILE_SECTION_ALIASES[s];
  return (PROFILE_SECTIONS as readonly string[]).includes(s ?? '') ? (s as ProfileSection) : 'overview';
}
