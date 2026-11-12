export type SocialNetwork = 'telegram' | 'vk' | 'ok' | 'instagram' | 'youtube';

/** Ссылки на соцсети магазина. Пока заглушки — заменить на реальные аккаунты. */
export const SOCIAL_LINKS: { id: SocialNetwork; label: string; href: string }[] = [
  { id: 'telegram', label: 'Telegram', href: 'https://t.me/' },
  { id: 'vk', label: 'ВКонтакте', href: 'https://vk.com/' },
  { id: 'ok', label: 'Одноклассники', href: 'https://ok.ru/' },
  { id: 'instagram', label: 'Instagram', href: 'https://instagram.com/' },
  { id: 'youtube', label: 'YouTube', href: 'https://youtube.com/' },
];
