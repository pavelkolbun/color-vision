export type SocialNetwork = 'vk' | 'telegram' | 'max' | 'youtube' | 'tiktok' | 'dzen';

/** Официальные каналы магазина — показываются иконками в шапке. */
export const SOCIAL_LINKS: { id: SocialNetwork; label: string; href: string }[] = [
  { id: 'vk', label: 'ВКонтакте', href: 'https://vk.com/club223538810' },
  { id: 'telegram', label: 'Telegram-канал', href: 'https://t.me/cvlmozaika' },
  { id: 'max', label: 'Мы в MAX', href: 'https://max.ru/id366600753878_biz' },
  { id: 'youtube', label: 'YouTube', href: 'https://youtube.com/@cvl.natalya' },
  { id: 'tiktok', label: 'TikTok', href: 'https://www.tiktok.com/@cvl.natalya' },
  { id: 'dzen', label: 'Дзен', href: 'https://dzen.ru/id/66b76fb7230585671773a69e' },
];

/** Контакты магазина — футер и раздел «Контакты» в профиле. */
export const CONTACTS = {
  phone: '8 (800) 555-35-35',
  email: 'care@colorvisionoflife.com',
  cities: 'Москва • Минск • СПб',
} as const;

/** Чаты онлайн-поддержки. */
export const SUPPORT_LINKS = {
  telegram: 'https://t.me/cvl_chat',
  max: 'https://max.ru/u/f9LHodD0cOJKMbUZ4Q4jWm0xCx00KalBO07-jEDHzJT9XNn7s9sJGrNU-JA',
} as const;
