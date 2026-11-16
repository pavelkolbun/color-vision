'use client';

import { useEffect, useRef, useState } from 'react';

interface Options {
  /** Список есть только у вошедшего пользователя; иначе — пустой. */
  enabled: boolean;
  load: () => Promise<string[]>;
  add: (id: string) => Promise<void>;
  remove: (id: string) => Promise<void>;
  /** Вызывается после ответа сервера (added) или при ошибке (error). */
  onAdded?: () => void;
  onRemoved?: () => void;
  onError?: (e: unknown) => void;
}

/**
 * Серверный набор id товаров (избранное, вишлист, лист ожидания) с оптимистичным переключением.
 * - загружается при enabled, очищается при его снятии; ответы прошлой сессии отбрасываются;
 * - toggle меняет состояние сразу и откатывает при ошибке;
 * - пока запрос по id не завершён, повторный toggle игнорируется (иначе гонка PUT/DELETE).
 */
export function useServerIdList({ enabled, load, add, remove, onAdded, onRemoved, onError }: Options) {
  const [ids, setIds] = useState<string[]>([]);
  const seq = useRef(0);
  const pending = useRef(new Set<string>());

  const reload = () => {
    const s = ++seq.current;
    if (!enabled) {
      setIds([]);
      return;
    }
    // Ошибку загрузки не показываем: кнопки останутся в состоянии «не добавлено», PUT идемпотентен.
    load()
      .then((list) => s === seq.current && setIds(list))
      .catch(() => {});
  };

  useEffect(reload, [enabled]);

  const set = (id: string, on: boolean) =>
    setIds((prev) => (on ? [...prev.filter((x) => x !== id), id] : prev.filter((x) => x !== id)));

  const toggle = (id: string) => {
    if (pending.current.has(id)) return;
    const exists = ids.includes(id);
    set(id, !exists);
    pending.current.add(id);
    const s = seq.current;
    (exists ? remove(id) : add(id))
      .then(() => (exists ? onRemoved?.() : onAdded?.()))
      .catch((e) => {
        if (s !== seq.current) return; // сессия сменилась — список уже перезагружен
        set(id, exists);
        onError?.(e);
      })
      .finally(() => pending.current.delete(id));
  };

  return { ids, has: (id: string) => ids.includes(id), toggle, clear: () => setIds([]) };
}
