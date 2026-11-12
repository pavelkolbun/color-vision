// Даты в интерфейсе — в таймзоне пользователя, на сервер уходят в UTC (ISO 8601).
// Вызывать только на клиенте (в эффектах/обработчиках): на сервере таймзона другая.

const pad = (n: number) => String(n).padStart(2, '0');

/** Локальная дата в формате `<input type="date">`: YYYY-MM-DD. */
export const toDateInputValue = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Локальная дата/время из инпутов → Date (парсится как локальное время). */
export const fromLocalInputs = (date: string, time: string) => new Date(`${date}T${time}`);

/** «21 октября 2026» */
export const formatLongDate = (d: Date) =>
  d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/\s*г\.$/, '');
