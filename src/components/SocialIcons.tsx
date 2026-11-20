import React from 'react';
import { siTelegram, siTiktok, siVk, siYoutube } from 'simple-icons';
import { SOCIAL_LINKS, type SocialNetwork } from '../lib/social';

// Дзена и мессенджера MAX нет в simple-icons (siMax — это Cycling '74), поэтому
// упрощённые глифы в той же сетке 24×24: звезда Дзена и «облачко» MAX.
const DZEN_PATH =
  'M12 0C12.3 6.6 17.4 11.7 24 12 17.4 12.3 12.3 17.4 12 24 11.7 17.4 6.6 12.3 0 12 6.6 11.7 11.7 6.6 12 0Z';
const MAX_PATH =
  'M12 1C5.9 1 1 5.6 1 11.4c0 2.6 1 5 2.6 6.8L2.4 23l5.1-1.9c1.4.6 2.9.9 4.5.9 6.1 0 11-4.6 11-10.4S18.1 1 12 1Zm0 5.2a5.3 5.3 0 1 1 0 10.6 5.3 5.3 0 0 1 0-10.6Z';

export const SOCIAL_ICON_PATHS: Record<SocialNetwork, string> = {
  vk: siVk.path,
  telegram: siTelegram.path,
  max: MAX_PATH,
  youtube: siYoutube.path,
  tiktok: siTiktok.path,
  dzen: DZEN_PATH,
};

export const SocialIcons: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex items-center gap-2.5 ${className}`}>
    {SOCIAL_LINKS.map((s) => (
      <a
        key={s.id}
        href={s.href}
        target="_blank"
        rel="noreferrer"
        aria-label={s.label}
        title={s.label}
        className="text-slate-400 transition-colors hover:text-purple-600"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
          <path d={SOCIAL_ICON_PATHS[s.id]} fillRule={s.id === 'max' ? 'evenodd' : undefined} />
        </svg>
      </a>
    ))}
  </div>
);
