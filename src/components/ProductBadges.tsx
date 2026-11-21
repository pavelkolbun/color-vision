import React from 'react';

// Скидка: «-30%» или «−30%» (бэкенд отдаёт типографский минус).
const isDiscount = (badge: string) => /^[-−]\d/.test(badge);

// Бэйджи поверх фото товара, как в мобильном приложении: стопка в левом нижнем углу,
// пилюли прижаты к краю изображения (скруглена только правая сторона). Скидка — сверху.
export const ProductBadges: React.FC<{ badges?: string[]; size?: 'sm' | 'md'; className?: string }> = ({
  badges,
  size = 'sm',
  className = '',
}) => {
  if (!badges?.length) return null;
  const sorted = [...badges.filter(isDiscount), ...badges.filter((b) => !isDiscount(b))];

  return (
    <div className={`pointer-events-none absolute left-0 z-10 flex flex-col items-start ${className}`}>
      {sorted.map((badge) => (
        <span
          key={badge}
          className={`rounded-r-full font-bold ${
            size === 'md' ? 'py-1.5 pr-4 pl-3 text-base' : 'py-1 pr-3 pl-2 text-xs'
          } ${
            isDiscount(badge)
              ? 'bg-white text-rose-500'
              : badge === 'Нет в наличии'
                ? 'bg-slate-200 text-slate-700'
                : 'bg-purple-700 text-white'
          }`}
        >
          {badge}
        </span>
      ))}
    </div>
  );
};
