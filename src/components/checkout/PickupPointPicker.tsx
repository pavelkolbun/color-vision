'use client';

import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, ChevronRight, MapPin, Search, X } from 'lucide-react';
import { getCityPickupPoints, searchCities, type PickupPoint } from '../../api/delivery';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { LoadErrorBox, toLoadError, type LoadError } from '../LoadErrorBox';

const MIN_QUERY = 2;

type Status = 'idle' | 'loading' | 'ready' | 'error';

interface Props {
  selected: PickupPoint | null;
  /** Последний город пользователя (из прошлых заказов) — открываем сразу с ним */
  initialCity: string | null;
  onClose: () => void;
  onSave: (point: PickupPoint) => void;
}

/** Общий загрузчик для двух шагов: последний запрос побеждает, повтор — через reload. */
function useLoad<T>(key: string | null, load: (key: string) => Promise<T>, empty: T) {
  const [data, setData] = useState<T>(empty);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<LoadError | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!key) {
      setStatus('idle');
      setData(empty);
      return;
    }
    let cancelled = false;
    setStatus('loading');
    setError(null);
    load(key)
      .then((res) => {
        if (cancelled) return;
        setData(res);
        setStatus('ready');
      })
      .catch((e) => {
        if (cancelled) return;
        setError(toLoadError(e));
        setStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, [key, reloadKey]);

  return { data, status, error, reload: () => setReloadKey((k) => k + 1) };
}

const Skeleton = () => (
  <div className="space-y-2" aria-busy="true">
    {[0, 1, 2, 3].map((i) => (
      <div key={i} className="h-12 animate-pulse rounded-xl bg-slate-100" />
    ))}
  </div>
);

const Empty: React.FC<{ title: string; text: string }> = ({ title, text }) => (
  <div className="flex flex-col items-center gap-2 py-12 text-center">
    <MapPin className="h-14 w-14 text-purple-100" />
    <p className="text-base font-bold text-slate-900">{title}</p>
    <p className="max-w-xs text-sm text-slate-500">{text}</p>
  </div>
);

/** «Выберите пункт выдачи»: сначала город, затем пункт в нём, «Сохранить». */
export const PickupPointPicker: React.FC<Props> = ({ selected, initialCity, onClose, onSave }) => {
  const [step, setStep] = useState<'points' | 'city'>('points');
  const [city, setCity] = useState<string | null>(selected?.city || initialCity || null);
  const [chosen, setChosen] = useState<PickupPoint | null>(selected);

  // Шаг «город»
  const [query, setQuery] = useState('');
  const debounced = useDebouncedValue(query.trim(), 350);
  const cities = useLoad(debounced.length >= MIN_QUERY ? debounced : null, searchCities, [] as string[]);

  // Шаг «пункты»
  const [pointQuery, setPointQuery] = useState('');
  const points = useLoad(city, (c) => getCityPickupPoints(c), [] as PickupPoint[]);
  // Фильтр по уже загруженному списку города: список не перезагружается и не мигает при вводе.
  // Каждое слово запроса должно встретиться в адресе или названии («пушк 12» → «ул. Пушкинская, 12а»).
  const words = pointQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const visiblePoints = words.length
    ? points.data.filter((p) => {
        const text = `${p.address} ${p.name}`.toLowerCase();
        return words.every((w) => text.includes(w));
      })
    : points.data;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (step === 'city') setStep('points');
      else onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, onClose]);

  const pickCity = (c: string) => {
    if (c !== city) {
      setChosen(null);
      setPointQuery('');
    }
    setCity(c);
    setStep('points');
    setQuery('');
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true">
      <div onClick={onClose} className="absolute inset-0 bg-black/50" />
      <div className="relative flex h-[85vh] w-full flex-col rounded-t-3xl bg-white sm:h-[640px] sm:max-w-lg sm:rounded-3xl">
        <div className="flex items-center gap-2 p-5 pb-3">
          {step === 'city' ? (
            <button
              onClick={() => setStep('points')}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
              aria-label="Назад к пунктам выдачи"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          ) : (
            <span className="w-8" />
          )}
          <h2 className="flex-1 text-center text-base font-bold text-slate-900">
            {step === 'city' ? 'Выберите город' : 'Выберите пункт выдачи'}
          </h2>
          <button
            onClick={onClose}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-400 hover:bg-slate-100"
            aria-label="Закрыть"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {step === 'points' ? (
          <>
            <div className="px-5">
              <button
                onClick={() => setStep('city')}
                className="flex h-btn w-full cursor-pointer items-center justify-center gap-1 rounded-btn bg-purple-50 px-4 text-sm font-bold text-purple-700 transition-colors hover:bg-purple-100"
              >
                <span className="truncate">{city ?? 'Выбрать город'}</span>
                <ChevronRight className="h-4 w-4 flex-shrink-0" />
              </button>
              {city && (
                <label className="mt-3 flex h-input items-center gap-2 rounded-2xl border border-input-border px-4 focus-within:border-purple-600">
                  <Search className="h-4 w-4 flex-shrink-0 text-slate-400" />
                  <input
                    value={pointQuery}
                    onChange={(e) => setPointQuery(e.target.value)}
                    placeholder="Улица или название пункта"
                    className="w-full bg-transparent input-text text-slate-900 outline-none placeholder:text-placeholder"
                    aria-label={`Поиск пункта выдачи в городе ${city}`}
                  />
                  {pointQuery && (
                    <button
                      onClick={() => setPointQuery('')}
                      className="cursor-pointer text-slate-400 hover:text-slate-600"
                      aria-label="Очистить поиск"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </label>
              )}
            </div>

            <div className="flex-1 scroll-contained px-5 py-3">
              {!city ? (
                <Empty title="Ничего не найдено" text="Выберите город, чтобы найти доступные пункты выдачи" />
              ) : points.status === 'error' ? (
                <LoadErrorBox error={points.error} title="Не удалось загрузить пункты выдачи" onRetry={points.reload} />
              ) : points.status !== 'ready' ? (
                <Skeleton />
              ) : visiblePoints.length === 0 ? (
                <Empty
                  title="Ничего не найдено"
                  text={
                    words.length
                      ? 'По этому запросу пунктов нет — измените запрос или очистите поиск'
                      : 'В этом городе пока нет пунктов выдачи — выберите другой город'
                  }
                />
              ) : (
                <ul className="divide-y divide-slate-100">
                  {visiblePoints.map((p) => {
                    const active = chosen?.id === p.id;
                    return (
                      <li key={p.id}>
                        <button
                          onClick={() => setChosen(p)}
                          className="flex w-full cursor-pointer items-start gap-3 py-3 text-left"
                          aria-pressed={active}
                        >
                          <span
                            className={`mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-2 ${
                              active ? 'border-purple-600 bg-purple-600 text-white' : 'border-slate-300'
                            }`}
                          >
                            {active && <Check className="h-3 w-3" strokeWidth={3} />}
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm text-slate-900">{p.address || p.name}</span>
                            {(p.name || p.timetable) && (
                              <span className="block text-xs text-slate-500">
                                {[p.address ? p.name : null, p.timetable].filter(Boolean).join(' · ')}
                              </span>
                            )}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="p-5 pt-3">
              <button
                onClick={() => chosen && onSave(chosen)}
                disabled={!chosen}
                className="h-btn w-full cursor-pointer rounded-btn bg-purple-700 text-sm font-bold text-white transition-colors hover:bg-purple-800 disabled:cursor-not-allowed disabled:bg-purple-200"
              >
                Сохранить
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="px-5">
              <label className="flex h-input items-center gap-2 rounded-2xl bg-purple-50 px-4">
                <Search className="h-4 w-4 flex-shrink-0 text-purple-700" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Название города"
                  className="w-full bg-transparent input-text text-slate-900 outline-none placeholder:text-placeholder"
                  aria-label="Название города"
                />
              </label>
            </div>
            <div className="flex-1 scroll-contained px-5 py-3">
              {debounced.length < MIN_QUERY ? (
                <Empty title="Введите название города" text="Покажем города, где есть пункты выдачи" />
              ) : cities.status === 'error' ? (
                <LoadErrorBox error={cities.error} title="Не удалось загрузить города" onRetry={cities.reload} />
              ) : cities.status !== 'ready' ? (
                <Skeleton />
              ) : cities.data.length === 0 ? (
                <Empty
                  title="Ничего не найдено"
                  text="В этом городе нет пунктов выдачи или название введено с ошибкой"
                />
              ) : (
                <ul className="divide-y divide-slate-100">
                  {cities.data.map((c) => (
                    <li key={c}>
                      <button
                        onClick={() => pickCity(c)}
                        className="flex w-full cursor-pointer items-center justify-between py-3 text-left text-sm text-slate-900"
                      >
                        <span>{c}</span>
                        {c === city ? (
                          <Check className="h-4 w-4 text-purple-700" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-slate-300" />
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
