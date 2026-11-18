// Геометрия кадрирования фото под формат мозаики. Все смещения — в пикселях исходника (после поворота),
// поэтому не зависят от размера рамки на экране.

export const PHOTO_MIN_SIDE = 800;
export const PHOTO_MAX_SIDE = 12000;
export const PHOTO_MAX_BYTES = 15 * 1024 * 1024;
export const PHOTO_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];
/** Длинная сторона отправляемого кадра: больше алгоритму не нужно, а base64 в JSON растёт на треть. */
const EXPORT_MAX_SIDE = 3000;

export interface Crop {
  zoom: number;
  /** 0 | 90 | 180 | 270 */
  rotation: number;
  /** Смещение центра изображения от центра рамки */
  offsetX: number;
  offsetY: number;
}

export const INITIAL_CROP: Crop = { zoom: 1, rotation: 0, offsetX: 0, offsetY: 0 };

const rotatedSize = (iw: number, ih: number, rotation: number) =>
  rotation % 180 === 0 ? { w: iw, h: ih } : { w: ih, h: iw };

/** Масштаб «экранные px на px исходника»: при zoom = 1 изображение заполняет рамку (cover). */
export function cropScale(iw: number, ih: number, fw: number, fh: number, crop: Crop) {
  const { w, h } = rotatedSize(iw, ih, crop.rotation);
  return Math.max(fw / w, fh / h) * crop.zoom;
}

/** Максимальный зум, при котором короткая сторона кадра не меньше PHOTO_MIN_SIDE px исходника. */
export function maxZoom(iw: number, ih: number, fw: number, fh: number, rotation: number) {
  const base = cropScale(iw, ih, fw, fh, { ...INITIAL_CROP, rotation });
  return Math.max(1, Math.min(4, Math.min(fw, fh) / (PHOTO_MIN_SIDE * base)));
}

/** Не даёт сдвинуть изображение так, чтобы в рамке появились пустые края. */
export function clampCrop(iw: number, ih: number, fw: number, fh: number, crop: Crop): Crop {
  const zoom = Math.min(Math.max(crop.zoom, 1), maxZoom(iw, ih, fw, fh, crop.rotation));
  const s = cropScale(iw, ih, fw, fh, { ...crop, zoom });
  const { w, h } = rotatedSize(iw, ih, crop.rotation);
  const limX = Math.max(0, (w - fw / s) / 2);
  const limY = Math.max(0, (h - fh / s) / 2);
  return {
    ...crop,
    zoom,
    offsetX: Math.min(limX, Math.max(-limX, crop.offsetX)),
    offsetY: Math.min(limY, Math.max(-limY, crop.offsetY)),
  };
}

/** Размер кадра на выходе (px исходника, с ограничением EXPORT_MAX_SIDE) и коэффициент уменьшения. */
export function exportSize(iw: number, ih: number, aspect: number, crop: Crop) {
  // Рамка условная: 1000 по ширине — масштаб сокращается, важна только пропорция.
  const fw = 1000;
  const fh = fw / aspect;
  const s = cropScale(iw, ih, fw, fh, crop);
  const w = fw / s;
  const h = fh / s;
  const k = Math.min(1, EXPORT_MAX_SIDE / Math.max(w, h));
  return { width: Math.round(w * k), height: Math.round(h * k), k };
}
