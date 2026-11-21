import type { LegalLinks } from '../api/legal';

// Юридические документы: отдельные страницы со встроенным файлом из /v1/legal, не разделы-вкладки приложения.
// Ссылаться на документы в UI только через href отсюда: так URL файла меняется на бэкенде без релиза фронта.
export interface LegalPage {
  href: string;
  title: string;
  /** Поле ответа /v1/legal со ссылкой на документ */
  field: keyof LegalLinks;
  /** Показывать в футере */
  inFooter: boolean;
}

export const LEGAL_PAGES = {
  privacy: {
    href: '/privacy',
    title: 'Политика обработки персональных данных',
    field: 'privacy_policy_url',
    inFooter: true,
  },
  terms: {
    href: '/terms',
    title: 'Пользовательское соглашение',
    field: 'user_agreement_url',
    inFooter: true,
  },
  personalData: {
    href: '/personal-data',
    title: 'Согласие на обработку персональных данных',
    field: 'personal_data_processing_consent_url',
    inFooter: true,
  },
  marketingConsent: {
    href: '/marketing-consent',
    title: 'Согласие на получение рекламных сообщений',
    field: 'marketing_messages_consent_url',
    inFooter: false,
  },
  reviewConsent: {
    href: '/review-consent',
    title: 'Согласие на распространение персональных данных в отзывах',
    field: 'review_publication_consent_url',
    inFooter: false,
  },
} satisfies Record<string, LegalPage>;

export type LegalPageKey = keyof typeof LEGAL_PAGES;

/** Файл документа со своего origin (см. src/app/api/legal/[doc]/route.ts) — для встраивания в страницу. */
export function legalFileUrl(key: LegalPageKey): string {
  return `/api/legal/${key}`;
}

export const FOOTER_LEGAL_PAGES: LegalPage[] = Object.values(LEGAL_PAGES).filter((p) => p.inFooter);
