// Числа и цены в интерфейсе — всегда в русской локали: toLocaleString() без локали зависит от браузера
// (в en-US — «1,041» и «903.6»).

/** Целое число с разделителем разрядов: 1 041. */
export const formatNumber = (n: number) => n.toLocaleString('ru-RU');

/** Цена в рублях: копейки показываем, только если они есть, и тогда двумя знаками — 1 041 ₽, 903,60 ₽. */
export function formatPrice(rub: number) {
  const digits = Number.isInteger(Math.round(rub * 100) / 100) ? 0 : 2;
  return `${rub.toLocaleString('ru-RU', { minimumFractionDigits: digits, maximumFractionDigits: digits })} ₽`;
}
