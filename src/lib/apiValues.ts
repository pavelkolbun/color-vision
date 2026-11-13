// Разбор значений из ответов бэкенда: Laravel отдаёт флаги и числа строками.

/** truthy всё, кроме явных «нет». */
export const flag = (v: unknown) => !!v && !['0', 'false', 'no', 'off', ''].includes(String(v).toLowerCase());

export const num = (v: unknown) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};
