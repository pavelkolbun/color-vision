export type MosaicSize = '30×40' | '40×50';
export type SubframeOption = 'На подрамнике' | 'Без подрамника';
export type MosaicStyle = 'ЧБ' | 'Винтаж' | 'Мультиколор' | 'Океан';
export type ItemStatus = 'Черновик' | 'Опубликован' | 'Скрыт' | 'Архивирован';
export type ReviewStatus = 'на модерации' | 'одобрен' | 'отклонен';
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

export interface Review {
  id: string;
  productId: string;
  productName: string;
  authorId: string;
  authorName: string;
  rating: number;
  text: string;
  date: string;
  status: ReviewStatus;
  rejectReason?: string;
}

export interface GenerationCode {
  code: string; // 8 digits
  size: MosaicSize;
  totalLimit: number;
  remainingLimit: number;
  status: 'active' | 'blocked' | 'exhausted';
  usedByUsers: string[];
  createdAt: string;
}

export interface MosaicColorSegment {
  name: string;
  hex: string;
  count: number;
  symbol: string;
  code: string;
}

export interface MosaicVariant {
  id: number;
  title: string;
  image: string;
  contrast: number;
  saturation: number;
  colorsCount: number;
  colorsBreakdown: MosaicColorSegment[];
  totalCrystals: number;
  difficulty: 'Легкий' | 'Средний' | 'Мастер';
}

export interface MosaicGenerationOperation {
  id: string;
  code: string;
  size: MosaicSize;
  style: MosaicStyle;
  originalImage: string;
  croppedImage: string;
  selectedVariantIndex: number;
  variants: MosaicVariant[];
  status: 'in_progress' | 'completed' | 'failed';
  progress: number;
  emailSentTo?: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId?: string;
  title: string;
  message: string;
  channel: 'push' | 'in-app' | 'SMS';
  date: string;
  isRead: boolean;
  targetScreen?: string;
  targetId?: string;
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
  pushEnabled: boolean;
  smsEnabled: boolean;
  inAppEnabled: boolean;
  usedCodes: string[];
  successfulGenerations: number;
  bonusPoints: number;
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
