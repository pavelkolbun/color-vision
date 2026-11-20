/** Фирменная иконка именной монетки. Размер задаётся через className. */
export const CoinIcon: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src="/assets/coin.svg" alt="" aria-hidden="true" className={`inline-block shrink-0 ${className}`} />
);
