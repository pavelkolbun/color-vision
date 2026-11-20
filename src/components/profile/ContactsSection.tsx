import React from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { SOCIAL_ICON_PATHS } from '../SocialIcons';
import { CONTACTS, SOCIAL_LINKS } from '../../lib/social';

/** Профиль → «Контакты»: телефон, почта и соцсети магазина. */
export const ContactsSection: React.FC = () => (
  <div className="max-w-2xl space-y-6 rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8">
    <div className="space-y-1">
      <h2 className="text-base font-bold text-slate-900">Контакты</h2>
      <p className="text-sm text-slate-600">Пишите нам, следите за нами в соцсетях.</p>
    </div>

    <ul className="space-y-3 text-sm text-slate-900">
      <li className="flex items-center gap-3">
        <Phone className="h-4 w-4 text-purple-600" />
        <a
          href={`tel:${CONTACTS.phone.replace(/[^\d+]/g, '')}`}
          className="font-mono font-semibold hover:text-purple-700"
        >
          {CONTACTS.phone}
        </a>
      </li>
      <li className="flex items-center gap-3">
        <Mail className="h-4 w-4 text-purple-600" />
        <a href={`mailto:${CONTACTS.email}`} className="hover:text-purple-700">
          {CONTACTS.email}
        </a>
      </li>
      <li className="flex items-center gap-3">
        <MapPin className="h-4 w-4 text-purple-600" />
        <span>{CONTACTS.cities}</span>
      </li>
    </ul>

    <div className="space-y-3 border-t border-slate-100 pt-5">
      <h3 className="text-sm font-bold text-slate-900">Мы в соцсетях</h3>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {SOCIAL_LINKS.map((s) => (
          <a
            key={s.id}
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-800 transition-colors hover:border-purple-300 hover:bg-purple-50"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 shrink-0 text-purple-700"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d={SOCIAL_ICON_PATHS[s.id]} fillRule={s.id === 'max' ? 'evenodd' : undefined} />
            </svg>
            {s.label}
          </a>
        ))}
      </div>
    </div>
  </div>
);
