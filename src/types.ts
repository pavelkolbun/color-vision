/** Размер вида «30×40»; набор задаёт справочник бэкенда. */
export type MosaicSize = string;
export type SubframeOption = 'На подрамнике' | 'Без подрамника';
export type ItemStatus = 'Черновик' | 'Опубликован' | 'Скрыт' | 'Архивирован';
export type UserStatus = 'активен' | 'заблокирован';
export type OrderStatus = 'Оплачен' | 'В доставке' | 'Выполнен' | 'Отменен';
export type PaymentStatus = 'Оплачен' | 'Ожидает оплаты' | 'Ошибка';

export interface Product {
  id: string;
  name: string;
  article: string;
  size: MosaicSize;
  canvasSize: string; // e.g. "30 × 40 см"
  brand: string;
  /** Нет, если бэкенд не прислал frame_type — не утверждаем ни одно значение */
  subframe?: SubframeOption;
  collection: string;
  colorCount: number;
  description: string;
  images: string[];
  status: ItemStatus;
  inStock: boolean;
  price: number;
  oldPrice?: number;
  /** Скидка в процентах (целое); есть только вместе с oldPrice */
  discountPercent?: number;
  packageContents: string[];
  packageDimensions: {
    length: number;
    width: number;
    height: number;
    /** кг; 0 — нет данных */
    weight: number;
  };
  country: string;
  arVideoUrl?: string;
  arPosterUrl?: string;
  rating: number;
  reviewsCount: number;
  badges?: string[];
  crystalType?: string;
}

export interface User {
  id: string;
  phone: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  birthDate?: string;
  email?: string;
  registrationDate: string;
  lastActiveDate: string;
  status: UserStatus;
  blockReason?: string;
  consentGdpr: boolean;
  consentGdprDate: string;
  consentMarketing: boolean;
  consentMarketingDate?: string;
  /** Согласие на распространение ПДн (имени) в опубликованных отзывах. */
  consentReviews: boolean;
  pushEnabled: boolean;
  smsEnabled: boolean;
  inAppEnabled: boolean;
  usedCodes: string[];
  successfulGenerations: number;
  bonusPoints: number;
  /** Именные монетки — отдельная от алмазиков валюта; начисляет и списывает модератор. */
  coins: number;
  /** Остаток на активированных подарочных картах, в рублях. */
  giftCardBalance: number;
  loyaltyTier: 'Silver' | 'Gold' | 'Platinum';
  referralCode: string;
  invitedBy?: string;
  invitedCount: number;
  profileWidgetsConfig: string[];
}

/** Позиция корзины — конкретный товар; размер и подрамник — его характеристики, не выбор покупателя. */
export interface CartItem {
  productId: string;
  name: string;
  image: string;
  /** Цена за единицу, ₽ */
  price: number;
  inStock: boolean;
  quantity: number;
  /** Характеристики для подписи; серверная позиция их не содержит — дополняются из каталога, если товар загружен. */
  size?: string;
  subframe?: SubframeOption;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  date: string;
  items: CartItem[];
  totalAmount: number;
  discountAmount: number;
  usedBonusPoints: number;
  finalAmount: number;
  paymentMethod: 'СБП' | 'Банковская карта';
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  recipientName: string;
  recipientPhone: string;
  deliveryAddress: string;
  deliveryType: 'Курьер' | 'Пункт выдачи СДЭК' | 'Самовывоз';
  earnedBonusPoints: number;
}
