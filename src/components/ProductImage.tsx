'use client';

import React, { useState } from 'react';
import { ImageOff } from 'lucide-react';

type Props = Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> & { src?: string | null };

/** Картинка товара со стандартной заглушкой, если адреса нет или файл не загрузился (ТЗ 2.3). */
export const ProductImage: React.FC<Props> = ({ src, alt, className, onClick, ...rest }) => {
  // Ошибку помним для конкретного src: при смене фото в галерее заглушка сбрасывается.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return (
      <div
        role="img"
        aria-label={alt}
        onClick={onClick as React.MouseEventHandler<HTMLDivElement>}
        className={`flex items-center justify-center bg-slate-100 text-slate-300 ${className ?? ''}`}
      >
        <ImageOff className="h-1/4 max-h-12 w-1/4 max-w-12" />
      </div>
    );
  }

  return (
    <img src={src} alt={alt} className={className} onClick={onClick} onError={() => setFailedSrc(src)} {...rest} />
  );
};
