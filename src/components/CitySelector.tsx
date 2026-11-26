'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Loader2, MapPin, RefreshCw, Search, WifiOff } from 'lucide-react';
import { searchCities } from '../api/delivery';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { toLoadError, type LoadError } from './LoadErrorBox';

const MIN_QUERY = 2;

// Справочника популярных городов в API нет, а поиск без строки ничего не вернёт —
// поэтому до ввода показываем короткий список крупных городов, где точно есть доставка.
const POPULAR_CITIES = ['Москва', 'Санкт-Петербург', 'Минск', 'Екатеринбург', 'Казань', 'Новосибирск'];

type Status = 'idle' | 'loading' | 'ready' | 'error';

interface Props {
  value: string;
  onChange: (city: string) => void;
}

export const CitySelector: React.FC<Props> = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const debounced = useDebouncedValue(query.trim(), 350);
  const [cities, setCities] = useState<string[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<LoadError | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const searching = debounced.length >= MIN_QUERY;

  useEffect(() => {
    if (!isOpen || !searching) {
      setStatus('idle');
      return;
    }
    let cancelled = false;
    setStatus('loading');
    setError(null);
    searchCities(debounced)
      .then((res) => {
        if (cancelled) return;
        setCities(res.slice(0, 20));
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
  }, [debounced, searching, isOpen, reloadKey]);

  useEffect(() => {
    if (!isOpen) return;
    inputRef.current?.focus();
    const onMouseDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [isOpen]);

  const close = () => {
    setIsOpen(false);
    setQuery('');
  };

  const pick = (city: string) => {
    onChange(city);
    close();
  };

  const list = searching ? cities : POPULAR_CITIES;
  // Пока печатают (debounce ещё не сработал) — тоже показываем загрузку, а не старый результат.
  const pending = query.trim().length >= MIN_QUERY && (status === 'loading' || debounced !== query.trim());

  return (
    <div ref={rootRef} className="relative">
      <button
        onClick={() => (isOpen ? close() : setIsOpen(true))}
        className="flex cursor-pointer items-center gap-1.5 py-0.5 transition-colors hover:text-purple-700"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <MapPin className="h-3.5 w-3.5 text-purple-600" />
        <span className="font-semibold text-slate-700">{value}</span>
        <ChevronDown className="h-3 w-3 text-slate-400" />
      </button>

      {isOpen && (
        <div className="animate-in fade-in slide-in-from-top-1 absolute top-full left-0 z-50 mt-1.5 w-64 rounded-2xl border border-slate-200 bg-white py-2 shadow-xl duration-150">
          <div className="px-3 pb-2">
            <div className="flex h-9 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 focus-within:border-purple-400">
              <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Найти город"
                className="w-full bg-transparent text-xs text-slate-900 outline-none placeholder:text-slate-400"
              />
              {pending && <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-purple-600" />}
            </div>
          </div>

          {!searching && (
            <div className="px-3 py-1 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              Популярные города
            </div>
          )}

          {searching && status === 'error' && error ? (
            <div className="flex flex-col items-center gap-2 px-3 py-4 text-center">
              {error.isNetwork && <WifiOff className="h-5 w-5 text-slate-400" />}
              <p className="text-xs text-slate-500">
                {error.isNetwork ? 'Нет подключения к интернету' : 'Не удалось загрузить города'}
              </p>
              <button
                onClick={() => setReloadKey((k) => k + 1)}
                className="flex cursor-pointer items-center gap-1 text-xs font-bold text-purple-700 hover:text-purple-800"
              >
                <RefreshCw className="h-3 w-3" />
                Повторить
              </button>
            </div>
          ) : searching && status === 'ready' && !pending && list.length === 0 ? (
            <p className="px-3 py-4 text-center text-xs text-slate-500">Город не найден — сюда пока нет доставки</p>
          ) : (
            <ul role="listbox" className={`max-h-64 overflow-y-auto ${pending ? 'opacity-50' : ''}`}>
              {list.map((city) => (
                <li key={city}>
                  <button
                    role="option"
                    aria-selected={value === city}
                    onClick={() => pick(city)}
                    className={`flex h-btn w-full cursor-pointer items-center justify-between px-3 text-left text-xs transition-colors hover:bg-purple-50 hover:text-purple-700 ${
                      value === city ? 'bg-purple-50/60 font-bold text-purple-700' : 'text-slate-700'
                    }`}
                  >
                    {city}
                    {value === city && <div className="h-1.5 w-1.5 rounded-full bg-purple-600" />}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};
