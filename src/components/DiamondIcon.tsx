/** Фирменная иконка алмазика (баланс, начисления, списания). Размер задаётся через className. */
export const DiamondIcon: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src="/assets/diamond.svg" alt="" aria-hidden="true" className={`inline-block shrink-0 ${className}`} />
);
