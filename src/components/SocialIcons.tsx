import React from 'react';
import { siInstagram, siOdnoklassniki, siTelegram, siVk, siYoutube } from 'simple-icons';
import { SOCIAL_LINKS, type SocialNetwork } from '../lib/social';

const PATHS: Record<SocialNetwork, string> = {
  telegram: siTelegram.path,
  vk: siVk.path,
  ok: siOdnoklassniki.path,
  instagram: siInstagram.path,
  youtube: siYoutube.path,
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
          <path d={PATHS[s.id]} />
        </svg>
      </a>
    ))}
  </div>
);
