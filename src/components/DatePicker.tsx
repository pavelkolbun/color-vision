'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { DayPicker, type Matcher } from 'react-day-picker';
import { ru } from 'react-day-picker/locale';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatLongDate, fromDateInputValue, toDateInputValue } from '../lib/dateTime';

interface DatePickerProps {
  /** Локальная дата YYYY-MM-DD или пустая строка. */
  value: string;
  onChange: (value: string) => void;
  /** Самая ранняя доступная дата (локальная). */
  min?: Date;
  placeholder?: string;
  invalid?: boolean;
  'aria-label'?: string;
}

export const DatePicker: React.FC<DatePickerProps> = ({
  value,
  onChange,
  min,
  placeholder = 'Выберите дату',
  invalid,
  'aria-label': ariaLabel,
}) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const selected = value ? fromDateInputValue(value) : undefined;

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const disabled: Matcher[] = min ? [{ before: min }] : [];

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={ariaLabel}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-invalid={invalid || undefined}
        className={`group flex h-input w-full cursor-pointer items-center justify-between gap-2 rounded-xl border bg-white px-3.5 text-left input-text transition-colors outline-none focus:border-purple-600 ${
          invalid ? 'border-red-400' : open ? 'border-purple-600' : 'border-input-border'
        }`}
      >
        <span className={selected ? 'text-slate-900' : 'text-placeholder'}>
          {selected ? formatLongDate(selected) : placeholder}
        </span>
        <CalendarDays
          className={`h-5 w-5 shrink-0 transition-colors group-hover:text-purple-600 ${open ? 'text-purple-600' : 'text-slate-500'}`}
        />
      </button>

      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label="Выбор даты"
          className="absolute top-full left-0 z-30 mt-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl"
        >
          <DayPicker
            mode="single"
            locale={ru}
            autoFocus
            selected={selected}
            defaultMonth={selected ?? min}
            startMonth={min}
            disabled={disabled}
            onSelect={(d) => {
              if (!d) return;
              onChange(toDateInputValue(d));
              setOpen(false);
              triggerRef.current?.focus();
            }}
            components={{
              Chevron: ({ orientation }) =>
                orientation === 'left' ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />,
            }}
            classNames={{
              root: 'relative text-sm text-slate-900',
              months: 'relative',
              month_caption: 'flex h-9 items-center px-2 font-bold capitalize',
              nav: 'absolute top-0 right-0 z-10 flex gap-1',
              button_previous:
                'flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent',
              button_next:
                'flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent',
              month_grid: 'mt-1 border-collapse',
              weekdays: '',
              weekday: 'h-8 w-10 text-xs font-medium text-slate-400 capitalize',
              week: '',
              day: 'p-0.5 text-center',
              day_button:
                'h-9 w-9 cursor-pointer rounded-lg transition-colors outline-none hover:bg-purple-50 focus-visible:ring-2 focus-visible:ring-purple-600 disabled:cursor-default disabled:hover:bg-transparent',
              selected:
                '[&>button]:bg-purple-600 [&>button]:font-bold [&>button]:text-white [&>button]:hover:bg-purple-600',
              today: 'font-bold text-purple-700',
              disabled: 'text-slate-300',
              outside: 'text-slate-300',
            }}
          />
        </div>
      )}
    </div>
  );
};
