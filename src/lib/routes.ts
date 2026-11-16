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
};

export function productPath(productId: string) {
  return `/product/${encodeURIComponent(productId)}`;
}

export function newsPath(newsId: string | number) {
  return `/news/${encodeURIComponent(String(newsId))}`;
}

export function pathToNewsId(pathname: string): string | null {
  const match = pathname.match(/^\/news\/([^/]+)/);
  return match ? decodeURIComponent(match[1]) : null;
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
  return 'home';
}

export function pathToProductId(pathname: string): string | null {
  const match = pathname.match(/^\/product\/([^/]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}
