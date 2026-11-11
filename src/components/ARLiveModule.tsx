'use client';

import React from 'react';
import { useApp } from '../context/AppContext';
import { Sparkles, ScanLine, Download, PlayCircle } from 'lucide-react';
import { APP_STORE_URL, GOOGLE_PLAY_URL } from '../lib/appLinks';

const STEPS = [
  {
    icon: <Download className="h-5 w-5" />,
    title: 'Скачайте приложение',
    text: 'Color Vision of Life для iPhone или Android — бесплатно.',
  },
  {
    icon: <ScanLine className="h-5 w-5" />,
    title: 'Наведите камеру',
    text: 'Откройте раздел «Оживи!» и направьте смартфон на собранную картину.',
  },
  {
    icon: <PlayCircle className="h-5 w-5" />,
    title: 'Смотрите, как она оживает',
    text: 'Приложение распознает изображение и запустит видео прямо поверх полотна.',
  },
];

const AppleIcon = () => (
  <svg viewBox="0 0 24 24" className="h-7 w-7 fill-current" aria-hidden>
    <path d="M16.37 12.62c-.02-2.2 1.8-3.26 1.88-3.31-1.02-1.5-2.62-1.7-3.19-1.72-1.36-.14-2.65.8-3.34.8-.69 0-1.75-.78-2.88-.76-1.48.02-2.85.86-3.61 2.19-1.54 2.67-.39 6.62 1.11 8.79.73 1.06 1.6 2.25 2.75 2.2 1.1-.04 1.52-.71 2.85-.71 1.33 0 1.71.71 2.88.69 1.19-.02 1.94-1.08 2.66-2.14.84-1.23 1.19-2.42 1.21-2.48-.03-.01-2.31-.89-2.32-3.55ZM14.18 6.15c.61-.74 1.02-1.76.91-2.78-.88.04-1.94.59-2.57 1.32-.56.65-1.06 1.69-.93 2.69.98.08 1.98-.5 2.59-1.23Z" />
  </svg>
);

const GooglePlayIcon = () => (
  <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden>
    <path fill="#34d399" d="M3.6 2.3 13.8 12 3.6 21.7c-.37-.2-.6-.6-.6-1.07V3.37c0-.47.23-.87.6-1.07Z" />
    <path fill="#60a5fa" d="M17.1 8.8 13.8 12 3.6 2.3c.12-.07.26-.1.4-.1.16 0 .32.04.47.13L17.1 8.8Z" />
    <path fill="#f87171" d="M17.1 15.2 4.47 21.67c-.15.09-.31.13-.47.13-.14 0-.28-.03-.4-.1L13.8 12l3.3 3.2Z" />
    <path fill="#fbbf24" d="m20.4 10.6-3.3-1.8-3.3 3.2 3.3 3.2 3.3-1.8c.5-.27.8-.78.8-1.4 0-.62-.3-1.13-.8-1.4Z" />
  </svg>
);

interface StoreButtonProps {
  href: string | null;
  icon: React.ReactNode;
  caption: string;
  store: string;
}

const StoreButton: React.FC<StoreButtonProps> = ({ href, icon, caption, store }) => {
  const { showToast } = useApp();

  const handleClick = (e: React.MouseEvent) => {
    if (href) return;
    e.preventDefault();
    showToast(`Приложение скоро появится в ${store}`, 'info');
  };

  return (
    <a
      href={href ?? '#'}
      target={href ? '_blank' : undefined}
      rel={href ? 'noopener noreferrer' : undefined}
      onClick={handleClick}
      aria-label={`${caption} ${store}`}
      className="flex min-w-[200px] items-center gap-3 rounded-2xl bg-slate-900 px-5 py-3 text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-black hover:shadow-xl"
    >
      {icon}
      <span className="flex flex-col text-left leading-tight">
        <span className="text-[11px] text-slate-300">{caption}</span>
        <span className="text-lg font-bold">{store}</span>
      </span>
    </a>
  );
};

export const ARLiveModule: React.FC = () => {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-10 px-4 py-8 pb-20 sm:px-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-700 via-violet-600 to-fuchsia-500 p-6 text-white shadow-xl sm:p-10">
        <div className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="relative grid items-center gap-8 md:grid-cols-[1.4fr_1fr]">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wider uppercase backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Дополненная реальность</span>
            </div>
            <h1 className="font-display text-3xl font-black sm:text-4xl">«Оживи!» — в мобильном приложении</h1>
            <p className="text-sm leading-relaxed text-white/85 sm:text-base">
              Ваша алмазная картина может двигаться: волны накатывают, звёзды мерцают, огонь в камине танцует. Для
              распознавания картины нужна камера смартфона и AR-технологии, поэтому функция работает только в приложении
              Color Vision of Life для iOS и Android.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <StoreButton href={APP_STORE_URL} icon={<AppleIcon />} caption="Загрузите в" store="App Store" />
              <StoreButton href={GOOGLE_PLAY_URL} icon={<GooglePlayIcon />} caption="Доступно в" store="Google Play" />
            </div>
          </div>

          {/* Phone illustration */}
          <div className="hidden justify-center md:flex">
            <div className="relative flex h-80 w-44 flex-col items-center justify-center gap-3 rounded-[2.5rem] border-4 border-white/30 bg-slate-950/40 shadow-2xl backdrop-blur">
              <div className="absolute top-3 h-1.5 w-14 rounded-full bg-white/30" />
              <div className="relative flex h-28 w-28 items-center justify-center rounded-2xl border-2 border-white/60">
                <ScanLine className="h-10 w-10 animate-pulse" />
              </div>
              <span className="text-xs font-semibold text-white/80">Наведите на картину</span>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="space-y-5">
        <h2 className="text-center font-display text-xl font-black text-slate-900 sm:text-2xl">Как это работает</h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                  {step.icon}
                </span>
                <span className="text-xs font-bold text-slate-400">Шаг {i + 1}</span>
              </div>
              <h3 className="text-base font-bold text-slate-900">{step.title}</h3>
              <p className="text-sm leading-relaxed text-slate-600">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
};
