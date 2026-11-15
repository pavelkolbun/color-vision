import type { MosaicSize, Product, SubframeOption } from '../types';

// Надбавки за вариант исполнения. Бэкенд цен вариантов пока не отдаёт — считаем на клиенте.
const LARGER_SIZE_SURCHARGE = 700;
const NO_SUBFRAME_DISCOUNT = 300;

function variantDelta(product: Product, size: MosaicSize, subframe: SubframeOption) {
  let delta = 0;
  if (size === '40×50' && product.size === '30×40') delta += LARGER_SIZE_SURCHARGE;
  if (subframe === 'Без подрамника' && product.subframe === 'На подрамнике') delta -= NO_SUBFRAME_DISCOUNT;
  return delta;
}

/** Цена одной единицы товара в выбранном варианте, ₽. Единый источник для карточки товара и корзины. */
export function getVariantPrice(product: Product, size: MosaicSize, subframe: SubframeOption) {
  return Math.max(0, product.price + variantDelta(product, size, subframe));
}

/** Цена до скидки в выбранном варианте, ₽; undefined, если скидки нет. */
export function getVariantOldPrice(product: Product, size: MosaicSize, subframe: SubframeOption) {
  return product.oldPrice != null ? product.oldPrice + variantDelta(product, size, subframe) : undefined;
}
