'use client';

import React, { useEffect, useRef, useState } from 'react';
import { CloudUpload, ImageUp, RotateCcw, RotateCw, ZoomIn, ZoomOut } from 'lucide-react';
import {
  INITIAL_CROP,
  PHOTO_MAX_BYTES,
  PHOTO_MAX_SIDE,
  PHOTO_MIN_SIDE,
  PHOTO_TYPES,
  clampCrop,
  cropScale,
  exportSize,
  maxZoom,
  type Crop,
} from '../../lib/mosaicCrop';
import { BackButton, ErrorNote, PrimaryButton, StepShell, StepTitle } from './ui';

interface Photo {
  url: string;
  img: HTMLImageElement;
}

const ZOOM_STEP = 1.2;

/** Кадр в JPEG data URL с учётом зума, сдвига и поворота. */
function renderCrop(img: HTMLImageElement, aspect: number, crop: Crop): string {
  const { width, height, k } = exportSize(img.naturalWidth, img.naturalHeight, aspect, crop);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, width, height);
  ctx.translate(width / 2, height / 2);
  ctx.scale(k, k);
  ctx.translate(crop.offsetX, crop.offsetY);
  ctx.rotate((crop.rotation * Math.PI) / 180);
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
  return canvas.toDataURL('image/jpeg', 0.9);
}

export const PhotoStep: React.FC<{
  /** Ширина / высота мозаики */
  aspect: number;
  onBack: () => void;
  onSubmit: (image: string) => void;
  busy: boolean;
  error: string | null;
}> = ({ aspect, onBack, onSubmit, busy, error }) => {
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [crop, setCrop] = useState<Crop>(INITIAL_CROP);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [frameWidth, setFrameWidth] = useState(0);
  const frameRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; zoom: number } | null>(null);

  const frameHeight = frameWidth / aspect;
  const iw = photo?.img.naturalWidth ?? 1;
  const ih = photo?.img.naturalHeight ?? 1;
  const clamp = (c: Crop) => (frameWidth ? clampCrop(iw, ih, frameWidth, frameHeight, c) : c);
  const update = (fn: (c: Crop) => Crop) => setCrop((c) => clamp(fn(c)));

  // Рамка тянется по ширине экрана — размер нужен для расчёта масштаба.
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setFrameWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [photo]);

  // При смене ширины рамки (поворот экрана, ресайз) кадр может выйти за край — поджимаем.
  useEffect(() => {
    if (photo && frameWidth)
      setCrop((c) => clampCrop(photo.img.naturalWidth, photo.img.naturalHeight, frameWidth, frameWidth / aspect, c));
  }, [photo, frameWidth, aspect]);

  useEffect(() => () => void (photo && URL.revokeObjectURL(photo.url)), [photo]);

  // Колесо мыши — нативный слушатель: в React onWheel пассивный и не даёт отменить прокрутку страницы.
  const wheelRef = useRef<(e: WheelEvent) => void>(null);
  wheelRef.current = (e) => {
    e.preventDefault();
    update((c) => ({ ...c, zoom: c.zoom * Math.exp(-e.deltaY * 0.002) }));
  };
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => wheelRef.current?.(e);
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [photo]);

  const loadFile = (file: File | undefined) => {
    if (!file) return;
    if (!PHOTO_TYPES.includes(file.type)) {
      setPhotoError('К сожалению, данный формат не поддерживается, загрузите изображение в другом формате');
      return;
    }
    if (file.size > PHOTO_MAX_BYTES) {
      setPhotoError('К сожалению, размер фото превышает 15 МБ, загрузите изображение в меньшем размере');
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const short = Math.min(img.naturalWidth, img.naturalHeight);
      const long = Math.max(img.naturalWidth, img.naturalHeight);
      const fail = (msg: string) => {
        URL.revokeObjectURL(url);
        setPhotoError(msg);
      };
      if (short < PHOTO_MIN_SIDE)
        return fail('Разрешение изображения слишком низкое. Выберите фотографию большего размера.');
      if (long > PHOTO_MAX_SIDE)
        return fail('Разрешение изображения слишком большое. Выберите другое фото или уменьшите его размер.');
      setPhotoError(null);
      setCrop(INITIAL_CROP);
      setPhoto({ url, img });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setPhotoError('Не удалось открыть изображение. Выберите другой файл.');
    };
    img.src = url;
  };

  const onPointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), zoom: crop.zoom };
    }
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()];
      const { dist, zoom } = pinch.current;
      update((c) => ({ ...c, zoom: (zoom * Math.hypot(a.x - b.x, a.y - b.y)) / dist }));
    } else if (pointers.current.size === 1) {
      update((c) => {
        const s = cropScale(iw, ih, frameWidth, frameHeight, c);
        return { ...c, offsetX: c.offsetX + (e.clientX - prev.x) / s, offsetY: c.offsetY + (e.clientY - prev.y) / s };
      });
    }
  };
  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
  };

  const rotate = (delta: number) =>
    update((c) => ({ ...c, rotation: (c.rotation + delta + 360) % 360, offsetX: 0, offsetY: 0 }));

  const submit = () => {
    if (!photo) return;
    try {
      onSubmit(renderCrop(photo.img, aspect, crop));
    } catch {
      setPhotoError('Не удалось открыть изображение. Выберите другой файл.');
    }
  };

  const s = photo && frameWidth ? cropScale(iw, ih, frameWidth, frameHeight, crop) : 0;
  const zoomMax = photo && frameWidth ? maxZoom(iw, ih, frameWidth, frameHeight, crop.rotation) : 1;

  const tools = [
    { label: 'Загрузить другое фото', icon: ImageUp, onClick: () => fileRef.current?.click() },
    {
      label: 'Приблизить',
      icon: ZoomIn,
      onClick: () => update((c) => ({ ...c, zoom: c.zoom * ZOOM_STEP })),
      disabled: crop.zoom >= zoomMax,
    },
    {
      label: 'Отдалить',
      icon: ZoomOut,
      onClick: () => update((c) => ({ ...c, zoom: c.zoom / ZOOM_STEP })),
      disabled: crop.zoom <= 1,
    },
    { label: 'Повернуть против часовой стрелки', icon: RotateCcw, onClick: () => rotate(-90) },
    { label: 'Повернуть по часовой стрелке', icon: RotateCw, onClick: () => rotate(90) },
  ];

  return (
    <StepShell
      step={4}
      onBack={onBack}
      footer={
        <>
          <BackButton onClick={onBack} disabled={busy} />
          <PrimaryButton onClick={submit} disabled={!photo} busy={busy}>
            Продолжить
          </PrimaryButton>
        </>
      }
    >
      <StepTitle title="Загрузите фото" subtitle="Поддерживаются JPEG, PNG, JPG до 15 МБ" />
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png"
        className="hidden"
        onChange={(e) => {
          loadFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {photo ? (
        <>
          <div
            ref={frameRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            className="relative mx-auto w-full max-w-md cursor-grab touch-none overflow-hidden rounded-2xl bg-slate-900 select-none active:cursor-grabbing"
            style={{ aspectRatio: aspect }}
          >
            {s > 0 && (
              <img
                src={photo.url}
                alt="Загруженное фото"
                draggable={false}
                className="pointer-events-none absolute top-1/2 left-1/2 max-w-none"
                style={{
                  width: iw * s,
                  height: ih * s,
                  transform: `translate(-50%, -50%) translate(${crop.offsetX * s}px, ${crop.offsetY * s}px) rotate(${crop.rotation}deg)`,
                }}
              />
            )}
            {/* Сетка 3×3 — область, которая пойдёт в инструкцию */}
            <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
              {Array.from({ length: 9 }, (_, i) => (
                <span key={i} className="border-[0.5px] border-white/70" />
              ))}
            </div>
          </div>
          <div className="mt-4 flex justify-center gap-3">
            {tools.map(({ label, icon: Icon, onClick, disabled }) => (
              <button
                key={label}
                onClick={onClick}
                disabled={disabled || busy}
                aria-label={label}
                title={label}
                className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-purple-700 transition-colors hover:bg-purple-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Icon className="h-5 w-5" />
              </button>
            ))}
          </div>
        </>
      ) : (
        <button
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            loadFile(e.dataTransfer.files?.[0]);
          }}
          className="mx-auto flex w-full max-w-md cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-500 transition-colors hover:border-purple-400 hover:bg-purple-50/50"
          style={{ aspectRatio: aspect }}
        >
          <CloudUpload className="h-14 w-14 text-purple-500" />
          <span>Нажмите, чтобы загрузить фото</span>
        </button>
      )}
      <ErrorNote message={photoError ?? error} />
    </StepShell>
  );
};
