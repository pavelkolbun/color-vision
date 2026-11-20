/** Иконки разделов из мобильного приложения (public/assets/app-icons). */
export type AppIconName = 'box' | 'coin' | 'headphones-customer-support' | 'settings' | 'star' | 'user';

/**
 * В SVG цвет зашит (#C0B4C8), поэтому рисуем через CSS-маску: форма — из файла, цвет — currentColor.
 * Так иконка белеет на активной вкладке и красится классом text-* как обычный текст.
 */
export const AppIcon: React.FC<{ name: AppIconName; className?: string }> = ({ name, className = 'h-4 w-4' }) => (
  <span
    aria-hidden="true"
    className={`block shrink-0 bg-current ${className}`}
    style={{
      maskImage: `url(/assets/app-icons/${name}.svg)`,
      maskSize: 'contain',
      maskRepeat: 'no-repeat',
      maskPosition: 'center',
    }}
  />
);
