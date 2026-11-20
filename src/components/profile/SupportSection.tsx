import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SOCIAL_ICON_PATHS } from '../SocialIcons';
import { SUPPORT_LINKS } from '../../lib/social';

// Чат поддержки в вебе — внешние мессенджеры: эндпоинты /support-chat есть, но веб-чата пока нет.
const CHANNELS = [
  { id: 'telegram', label: 'Telegram', href: SUPPORT_LINKS.telegram },
  { id: 'max', label: 'MAX', href: SUPPORT_LINKS.max },
] as const;

/** Профиль → «Связаться с поддержкой». */
export const SupportSection: React.FC = () => (
  <div className="max-w-2xl space-y-5 rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8">
    <div className="space-y-1">
      <h2 className="text-base font-bold text-slate-900">Связаться с поддержкой</h2>
      <p className="text-sm text-slate-600">
        Задайте вопрос о заказе, доставке, бонусах или монетках — менеджер ответит в мессенджере.
      </p>
    </div>
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {CHANNELS.map((c) => (
        <a
          key={c.id}
          href={c.href}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 transition-colors hover:border-purple-300 hover:bg-purple-50"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0 text-purple-700" fill="currentColor" aria-hidden="true">
            <path d={SOCIAL_ICON_PATHS[c.id]} fillRule={c.id === 'max' ? 'evenodd' : undefined} />
          </svg>
          <span className="flex-1 text-sm font-bold text-slate-900">Чат в {c.label}</span>
          <ArrowUpRight className="h-4 w-4 text-slate-400" />
        </a>
      ))}
    </div>
  </div>
);
