import React from 'react';
import { SOCIAL_ICON_PATHS } from '../SocialIcons';
import { SUPPORT_LINKS } from '../../lib/social';
import { SupportChat } from './SupportChat';

const CHANNELS = [
  { id: 'telegram', label: 'Telegram', href: SUPPORT_LINKS.telegram },
  { id: 'max', label: 'MAX', href: SUPPORT_LINKS.max },
] as const;

/** Профиль → «Связаться с поддержкой»: веб-чат, мессенджеры — запасной канал. */
export const SupportSection: React.FC = () => (
  <div className="max-w-2xl space-y-3">
    <h2 className="text-base font-bold text-slate-900">Чат с поддержкой</h2>
    <SupportChat />
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-1 text-xs text-slate-500">
      <span>Также можно написать нам:</span>
      {CHANNELS.map((c) => (
        <a
          key={c.id}
          href={c.href}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 font-bold text-purple-700 hover:text-purple-900"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
            <path d={SOCIAL_ICON_PATHS[c.id]} fillRule={c.id === 'max' ? 'evenodd' : undefined} />
          </svg>
          {c.label}
        </a>
      ))}
    </div>
  </div>
);
