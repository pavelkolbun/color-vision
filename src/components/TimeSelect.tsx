'use client';

import React, { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

interface TimeSelectProps {
  /** «HH:mm» или пустая строка (пока время не введено полностью). */
  value: string;
  onChange: (value: string) => void;
  /** Время раньше этого («HH:mm») подсвечивается как ошибка. */
  min?: string;
  required?: boolean;
  invalid?: boolean;
  'aria-label'?: string;
}

/** Цифры → «ЧЧ:ММ» по мере ввода; часы не больше 23, минуты не больше 59. */
const applyMask = (raw: string) => {
  let d = raw.replace(/\D/g, '').slice(0, 4);
  // «3» в часах не может быть первой цифрой двузначного часа > 23 → считаем это «03».
  if (d.length >= 1 && Number(d[0]) > 2) d = `0${d}`.slice(0, 4);
  if (d.length >= 2 && Number(d.slice(0, 2)) > 23) d = `23${d.slice(2)}`;
  if (d.length >= 3 && Number(d[2]) > 5) d = `${d.slice(0, 2)}0${d[2]}`.slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}:${d.slice(2)}` : d;
};

/**
 * Обычное текстовое поле с маской «ЧЧ:ММ». Нативный type="time" отвергли: в нём нельзя
 * поставить курсор, он выглядит по-разному в браузерах и пользователи не понимают, как с ним работать.
 */
export const TimeSelect: React.FC<TimeSelectProps> = ({
  value,
  onChange,
  min,
  required,
  invalid,
  'aria-label': ariaLabel,
}) => {
  // Наружу уходит только полное время; недописанный текст живёт локально.
  const [text, setText] = useState(value);
  const [blurred, setBlurred] = useState(false);

  useEffect(() => {
    if (value) setText(value);
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // «:» маска ставит только перед третьей цифрой, поэтому backspace удаляет цифры без застревания на двоеточии.
    const masked = applyMask(e.target.value);
    setText(masked);
    onChange(masked.length === 5 ? masked : '');
  };

  const isIncomplete = text.length > 0 && text.length < 5;
  const isPast = !!min && text.length === 5 && text < min;
  const isInvalid = invalid || isPast || (blurred && isIncomplete);

  return (
    <div className="group relative">
      <Clock className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-slate-500 transition-colors group-hover:text-purple-600" />
      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder="ЧЧ:ММ"
        maxLength={5}
        value={text}
        onChange={handleChange}
        onFocus={() => setBlurred(false)}
        onBlur={() => setBlurred(true)}
        required={required}
        aria-label={ariaLabel}
        aria-invalid={isInvalid || undefined}
        className={`h-input w-full rounded-xl border bg-white pr-3 pl-11 input-text text-slate-900 transition-colors outline-none placeholder:text-placeholder hover:border-purple-600 focus:border-purple-600 ${
          isInvalid ? 'border-red-400' : 'border-input-border'
        }`}
      />
    </div>
  );
};
