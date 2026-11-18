'use client';

import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

export interface GiftGreeting {
  recipientName: string;
  greetingMessage: string;
  senderName: string;
}

interface Props {
  open: boolean;
  initial: GiftGreeting;
  onSave: (greeting: GiftGreeting) => void;
  onClose: () => void;
}

const inputClass =
  'input-text w-full rounded-xl border border-input-border bg-white px-3.5 text-slate-900 transition-colors outline-none focus:border-purple-600';

export const GiftGreetingModal: React.FC<Props> = ({ open, initial, onSave, onClose }) => {
  const [draft, setDraft] = useState<GiftGreeting>(initial);

  // Черновик заново берётся из сохранённых значений при каждом открытии,
  // поэтому закрытие крестиком изменения отбрасывает.
  useEffect(() => {
    if (open) setDraft(initial);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const set = (key: keyof GiftGreeting) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setDraft((d) => ({ ...d, [key]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft);
  };

  return (
    <div
      className="animate-in fade-in fixed inset-0 z-50 flex scroll-contained justify-center bg-black/60 p-3 backdrop-blur-sm duration-150 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gift-greeting-title"
    >
      <form
        onSubmit={handleSubmit}
        className="relative my-auto w-full max-w-md space-y-4 rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl sm:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть"
          className="absolute top-5 right-5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-800"
        >
          <X className="h-4 w-4" />
        </button>

        <h2 id="gift-greeting-title" className="pr-10 font-display text-lg font-black">
          Добавить поздравление
        </h2>

        <div>
          <input
            type="text"
            value={draft.recipientName}
            onChange={set('recipientName')}
            placeholder="Имя получателя"
            aria-label="Имя получателя"
            className={`${inputClass} h-input`}
          />
        </div>

        <div>
          <textarea
            rows={4}
            value={draft.greetingMessage}
            onChange={set('greetingMessage')}
            placeholder="Текст поздравления"
            aria-label="Текст поздравления"
            className={`${inputClass} resize-none py-2.5`}
          />
        </div>

        <div>
          <input
            type="text"
            value={draft.senderName}
            onChange={set('senderName')}
            placeholder="Имя отправителя"
            aria-label="Имя отправителя"
            className={`${inputClass} h-input`}
          />
        </div>

        <button
          type="submit"
          className="h-btn w-full cursor-pointer rounded-btn bg-purple-600 px-6 text-xs font-extrabold tracking-wide text-white shadow-xl shadow-purple-600/25 transition-all hover:bg-purple-700 sm:text-sm"
        >
          Сохранить изменения
        </button>
      </form>
    </div>
  );
};
