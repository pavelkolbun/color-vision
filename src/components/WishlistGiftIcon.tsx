import React from 'react';

/**
 * Иконка вишлиста — залитый подарок, как в мобильном приложении.
 * Своя, т.к. lucide `Gift` только контурный. Цвет — currentColor.
 * Лента — просвет между половинками крышки и коробки; бант — две петли с отверстиями (evenodd).
 */
export const WishlistGiftIcon: React.FC<{ className?: string }> = ({ className = 'h-5 w-5' }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" className={`shrink-0 ${className}`}>
    {/* Бант */}
    <path
      fillRule="evenodd"
      d="M11.2 7.6C10.4 5.2 8.6 3.4 7.1 4.1 5.6 4.8 6.3 7 8.4 7.6ZM9.6 6.4C8.9 5.6 8.1 5.3 7.9 5.7 7.7 6.1 8.4 6.5 9.6 6.4Z"
    />
    <path
      fillRule="evenodd"
      d="M12.8 7.6C13.6 5.2 15.4 3.4 16.9 4.1 18.4 4.8 17.7 7 15.6 7.6ZM14.4 6.4C15.1 5.6 15.9 5.3 16.1 5.7 16.3 6.1 15.6 6.5 14.4 6.4Z"
    />
    {/* Крышка */}
    <rect x="3" y="8" width="8.25" height="4" rx="1.2" />
    <rect x="12.75" y="8" width="8.25" height="4" rx="1.2" />
    {/* Коробка */}
    <path d="M4.5 13h6.75v8H6.5a2 2 0 0 1-2-2Z" />
    <path d="M12.75 13h6.75v6a2 2 0 0 1-2 2h-4.75Z" />
  </svg>
);
