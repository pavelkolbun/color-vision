'use client';

import React from 'react';
import { useApp } from '../context/AppContext';
import { Sparkles, Phone, Mail, MapPin, Heart, ShieldCheck, Gift } from 'lucide-react';

export const Footer: React.FC = () => {
  const { setActiveTab, setIsGiftCardsOpen } = useApp();

  return (
    <footer className="w-full bg-white border-t border-slate-200 text-slate-600 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Col 1: Brand */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/assets/logo.png"
                alt="Color Vision of Life"
                className="h-10 w-auto object-contain"
              />
            </div>

            <p className="text-xs text-slate-600 max-w-sm leading-relaxed">
              Инновационные наборы алмазной мозаики и генератор по любой фотографии. Создавайте шедевры своими руками, оживляйте картины через AR и проводите незабываемые вечера с близкими.
            </p>

            <div className="flex items-center gap-3 pt-2">
              <span className="text-[11px] text-slate-500">Принимаем к оплате:</span>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[10px] text-slate-800 font-semibold">
                  СБП
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[10px] text-slate-800 font-semibold">
                  МИР
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[10px] text-slate-800 font-semibold">
                  VISA / MC
                </span>
              </div>
            </div>
          </div>

          {/* Col 2: Navigation */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Каталог и студия</h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => setActiveTab('catalog')}
                  className="hover:text-purple-600 transition-colors cursor-pointer"
                >
                  Все картины
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('mosaic_studio')}
                  className="hover:text-purple-700 text-purple-600 font-semibold transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                  <span>Мозаика по фото</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('ar_live')}
                  className="hover:text-purple-600 transition-colors cursor-pointer"
                >
                  AR-модуль «Оживи!»
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('catalog')}
                  className="hover:text-purple-600 transition-colors cursor-pointer"
                >
                  Формат 40×50 Grand Deluxe
                </button>
              </li>
              <li>
                <button
                  onClick={() => setIsGiftCardsOpen(true)}
                  className="hover:text-purple-700 text-slate-700 font-semibold transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Gift className="w-3.5 h-3.5 text-purple-600" />
                  <span>Подарочные карты</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Customer Care */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Покупателям</h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => setActiveTab('faq')}
                  className="hover:text-purple-600 transition-colors cursor-pointer"
                >
                  Часто задаваемые вопросы (FAQ)
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('news')}
                  className="hover:text-purple-600 transition-colors cursor-pointer"
                >
                  Новости и мастер-классы
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('profile')}
                  className="hover:text-purple-600 transition-colors cursor-pointer"
                >
                  Бонусный клуб и рефералы
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('profile')}
                  className="hover:text-purple-600 transition-colors cursor-pointer"
                >
                  Отслеживание заказа
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Contacts & Legal */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Контакты и забота</h4>
            <ul className="space-y-2 text-[11px]">
              <li className="flex items-center gap-2 text-slate-900 font-semibold">
                <Phone className="w-3.5 h-3.5 text-purple-600" />
                <span className="font-mono">8 (800) 555-35-35</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span>care@colorvisionoflife.com</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>Москва • Минск • СПб</span>
              </li>
            </ul>

            <div className="pt-2">
              <a
                href="https://t.me/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 font-medium transition-colors border border-purple-200 text-[11px]"
              >
                <span>Чат поддержки в Telegram</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom copyright & legal disclaimer */}
        <div className="pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <div>
            © {new Date().getFullYear()} Color Vision of Life (CVL). Все права защищены.
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={() => setActiveTab('profile')}
              className="hover:text-purple-600 transition-colors cursor-pointer"
            >
              Политика конфиденциальности
            </button>
            <span>•</span>
            <button
              onClick={() => setActiveTab('profile')}
              className="hover:text-purple-600 transition-colors cursor-pointer"
            >
              Пользовательское соглашение
            </button>
            <span>•</span>
            <button
              onClick={() => setActiveTab('profile')}
              className="hover:text-purple-600 transition-colors cursor-pointer"
            >
              152-ФЗ О персональных данных
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
