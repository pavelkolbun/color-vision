'use client';

import React from 'react';
import { useApp } from '../context/AppContext';
import { Sparkles, Phone, Mail, MapPin, Heart, ShieldCheck, Gift } from 'lucide-react';

export const Footer: React.FC = () => {
  const { setActiveTab, setIsGiftCardsOpen } = useApp();

  return (
    <footer className="w-full border-t border-slate-200 bg-white text-xs text-slate-600">
      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-5">
          {/* Col 1: Brand */}
          <div className="space-y-4 lg:col-span-2">
            <div className="flex items-center gap-3">
              <img src="/assets/logo.png" alt="Color Vision of Life" className="h-10 w-auto object-contain" />
            </div>

            <p className="max-w-sm text-xs leading-relaxed text-slate-600">
              Инновационные наборы алмазной мозаики и генератор по любой фотографии. Создавайте шедевры своими руками,
              оживляйте картины через AR и проводите незабываемые вечера с близкими.
            </p>

            <div className="flex items-center gap-3 pt-2">
              <span className="text-[11px] text-slate-500">Принимаем к оплате:</span>
              <div className="flex items-center gap-2">
                <span className="rounded border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-800">
                  СБП
                </span>
                <span className="rounded border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-800">
                  МИР
                </span>
                <span className="rounded border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-800">
                  VISA / MC
                </span>
              </div>
            </div>
          </div>

          {/* Col 2: Navigation */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold tracking-wider text-slate-900 uppercase">Каталог и студия</h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => setActiveTab('catalog')}
                  className="cursor-pointer transition-colors hover:text-purple-600"
                >
                  Все картины
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('mosaic_studio')}
                  className="flex cursor-pointer items-center gap-1.5 font-semibold text-purple-600 transition-colors hover:text-purple-700"
                >
                  <Sparkles className="h-3.5 w-3.5 text-purple-600" />
                  <span>Мозаика по фото</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('ar_live')}
                  className="cursor-pointer transition-colors hover:text-purple-600"
                >
                  AR-модуль «Оживи!»
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('catalog')}
                  className="cursor-pointer transition-colors hover:text-purple-600"
                >
                  Формат 40×50 Grand Deluxe
                </button>
              </li>
              <li>
                <button
                  onClick={() => setIsGiftCardsOpen(true)}
                  className="flex cursor-pointer items-center gap-1.5 font-semibold text-slate-700 transition-colors hover:text-purple-700"
                >
                  <Gift className="h-3.5 w-3.5 text-purple-600" />
                  <span>Подарочные карты</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Customer Care */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold tracking-wider text-slate-900 uppercase">Покупателям</h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => setActiveTab('faq')}
                  className="cursor-pointer transition-colors hover:text-purple-600"
                >
                  Часто задаваемые вопросы (FAQ)
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('news')}
                  className="cursor-pointer transition-colors hover:text-purple-600"
                >
                  Новости и мастер-классы
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('profile')}
                  className="cursor-pointer transition-colors hover:text-purple-600"
                >
                  Бонусный клуб и рефералы
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('profile')}
                  className="cursor-pointer transition-colors hover:text-purple-600"
                >
                  Отслеживание заказа
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Contacts & Legal */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold tracking-wider text-slate-900 uppercase">Контакты и забота</h4>
            <ul className="space-y-2 text-[11px]">
              <li className="flex items-center gap-2 font-semibold text-slate-900">
                <Phone className="h-3.5 w-3.5 text-purple-600" />
                <span className="font-mono">8 (800) 555-35-35</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                <span>care@colorvisionoflife.com</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                <span>Москва • Минск • СПб</span>
              </li>
            </ul>

            <div className="pt-2">
              <a
                href="https://t.me/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-purple-200 bg-purple-50 px-3 py-1.5 text-[11px] font-medium text-purple-700 transition-colors hover:bg-purple-100"
              >
                <span>Чат поддержки в Telegram</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom copyright & legal disclaimer */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-8 text-[11px] text-slate-500 sm:flex-row">
          <div>© {new Date().getFullYear()} Color Vision of Life (CVL). Все права защищены.</div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={() => setActiveTab('profile')}
              className="cursor-pointer transition-colors hover:text-purple-600"
            >
              Политика конфиденциальности
            </button>
            <span>•</span>
            <button
              onClick={() => setActiveTab('profile')}
              className="cursor-pointer transition-colors hover:text-purple-600"
            >
              Пользовательское соглашение
            </button>
            <span>•</span>
            <button
              onClick={() => setActiveTab('profile')}
              className="cursor-pointer transition-colors hover:text-purple-600"
            >
              152-ФЗ О персональных данных
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
