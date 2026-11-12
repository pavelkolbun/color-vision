'use client';

import React from 'react';
import { ChevronDown, Clock } from 'lucide-react';

const pad = (n: number) => String(n).padStart(2, '0');

/** Слоты «HH:mm» на сутки с шагом stepMinutes. */
export const timeSlots = (stepMinutes: number) =>
  Array.from({ length: (24 * 60) / stepMinutes }, (_, i) => {
    const m = i * stepMinutes;
    return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
  });

interface TimeSelectProps {
  /** «HH:mm» или пустая строка. */
  value: string;
  onChange: (value: string) => void;
  /** Слоты раньше этого времени («HH:mm») недоступны. */
  min?: string;
  stepMinutes?: number;
  required?: boolean;
  invalid?: boolean;
  'aria-label'?: string;
}

export const TimeSelect: React.FC<TimeSelectProps> = ({
  value,
  onChange,
  min,
  stepMinutes = 15,
  required,
  invalid,
  'aria-label': ariaLabel,
}) => (
  <div className="group relative">
    <Clock className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-purple-600 group-hover:text-purple-600" />
    <select
      value={value}
      required={required}
      onChange={(e) => onChange(e.target.value)}
      aria-label={ariaLabel}
      aria-invalid={invalid || undefined}
      className={`h-input w-full cursor-pointer appearance-none rounded-xl border bg-white pr-10 pl-11 input-text transition-colors outline-none focus:border-purple-600 ${
        invalid ? 'border-red-400' : 'border-input-border'
      } ${value ? 'text-slate-900' : 'text-placeholder'}`}
    >
      <option value="" disabled>
        Время
      </option>
      {timeSlots(stepMinutes).map((t) => (
        <option key={t} value={t} disabled={!!min && t < min} className="text-slate-900">
          {t}
        </option>
      ))}
    </select>
    <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-purple-600 group-hover:text-purple-600" />
  </div>
);
