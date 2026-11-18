'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ImageOff, Loader2, QrCode, Truck, X } from 'lucide-react';
import { getMyOrders, type OrderPreview, type OrderPreviewItem } from '../../api/orders';
import { LoadErrorBox, toLoadError, type LoadError } from '../LoadErrorBox';
import { productPath } from '../../lib/routes';
import { plural } from '../../lib/plural';

// Фильтра по статусу в API нет — берём одну страницу максимального размера и отбираем активные доставки
// на клиенте. Активные заказы — свежие, так что первых 100 хватает; при росте — просить у бэкенда фильтр.
const FETCH_LIMIT = 100;

type Stage = 'ready' | 'transit' | 'preparing';

// Коды delivery.status в контракте не перечислены — набор предположительный, с синонимами.
const READY_CODES = new Set(['ready', 'ready_for_pickup', 'arrived', 'awaiting_pickup', 'at_pickup_point']);
const DONE_CODES = new Set(['delivered', 'completed', 'received', 'returned', 'canceled', 'cancelled']);

function stageOf(o: OrderPreview): Stage | null {
  const d = o.delivery;
  if (!d || o.statusTone === 'canceled' || o.status === 'Выполнен' || o.status === 'Ожидает оплаты') return null;
  const code = d.status.toLowerCase();
  if (DONE_CODES.has(code)) return null;
  if (READY_CODES.has(code) || d.storageUntil) return 'ready';
  if (o.status === 'В доставке' || o.trackingNumber) return 'transit';
  return 'preparing';
}

interface DeliveryGroup {
  key: string;
  stage: Stage;
  storageUntil: string | null;
  city: string;
  address: string;
  timetable: string | null;
  pickupCodes: string[];
  trackingNumber: string | null;
  trackingUrl: string | null;
  items: OrderPreviewItem[];
}

const STAGE_ORDER: Stage[] = ['ready', 'transit', 'preparing'];

/** Группа = этап + пункт выдачи (+ срок хранения): так же, как в мобильном приложении. */
function groupDeliveries(orders: OrderPreview[]): DeliveryGroup[] {
  const groups = new Map<string, DeliveryGroup>();
  for (const o of orders) {
    const stage = stageOf(o);
    if (!stage) continue;
    const d = o.delivery!;
    const key = [stage, d.storageUntil ?? '', d.city, d.address].join('|');
    let g = groups.get(key);
    if (!g) {
      g = {
        key,
        stage,
        storageUntil: d.storageUntil,
        city: d.city,
        address: d.address,
        timetable: d.timetable,
        pickupCodes: [],
        trackingNumber: o.trackingNumber,
        trackingUrl: o.trackingUrl,
        items: [],
      };
      groups.set(key, g);
    }
    if (d.pickupCode) g.pickupCodes.push(d.pickupCode);
    g.items.push(...o.items);
  }
  return [...groups.values()].sort((a, b) => {
    const s = STAGE_ORDER.indexOf(a.stage) - STAGE_ORDER.indexOf(b.stage);
    return s || (a.storageUntil ?? '').localeCompare(b.storageUntil ?? '');
  });
}

function groupTitle(g: DeliveryGroup): string {
  if (g.stage === 'ready') {
    const d = g.storageUntil ? new Date(g.storageUntil) : null;
    return d && !isNaN(d.getTime())
      ? `Заберите до ${d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })}`
      : 'Готов к выдаче';
  }
  return g.stage === 'transit' ? 'В пути' : 'Готовится к отправке';
}

const ItemCard: React.FC<{ item: OrderPreviewItem }> = ({ item }) => {
  const body = (
    <>
      <div className="aspect-[4/5] overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
        {item.imageUrl ? (
          <img src={item.imageUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <ImageOff className="h-6 w-6 text-slate-300" />
          </div>
        )}
      </div>
      <div className="mt-2 px-1">
        <div className="font-mono text-sm font-black text-slate-900">
          {item.price}
          {item.quantity > 1 && <span className="ml-1 text-xs font-bold text-slate-500">× {item.quantity}</span>}
        </div>
        <div className="truncate text-xs font-bold text-slate-900">{item.title}</div>
        {item.description && <div className="truncate text-xs text-slate-500">{item.description}</div>}
      </div>
    </>
  );
  const cls = 'w-36 shrink-0 snap-start sm:w-44';
  return item.productId ? (
    <Link href={productPath(item.productId)} className={`${cls} hover:opacity-90`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
};

const PickupCodeModal: React.FC<{ codes: string[]; onClose: () => void }> = ({ codes, onClose }) => (
  <div className="fixed inset-0 z-50 flex scroll-contained justify-center bg-slate-900/50 p-4" onClick={onClose}>
    <div
      className="my-auto w-full max-w-sm space-y-4 rounded-3xl bg-white p-6 text-center"
      onClick={(e) => e.stopPropagation()}
      role="dialog"
      aria-modal="true"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-slate-900">Код получения</h3>
        <button onClick={onClose} className="cursor-pointer text-slate-400 hover:text-slate-700" aria-label="Закрыть">
          <X className="h-5 w-5" />
        </button>
      </div>
      {codes.map((c) => (
        <div
          key={c}
          className="rounded-2xl bg-purple-50 py-4 font-mono text-2xl font-black tracking-widest text-purple-800"
        >
          {c}
        </div>
      ))}
      <p className="text-xs text-slate-500">Назовите или покажите код сотруднику пункта выдачи.</p>
    </div>
  </div>
);

export const DeliveriesSection: React.FC = () => {
  const [orders, setOrders] = useState<OrderPreview[] | null>(null);
  const [error, setError] = useState<LoadError | null>(null);
  const [codes, setCodes] = useState<string[] | null>(null);
  const seq = useRef(0);

  const load = useCallback(async () => {
    const s = ++seq.current;
    setError(null);
    setOrders(null);
    try {
      const res = await getMyOrders(1, FETCH_LIMIT);
      if (s === seq.current) setOrders(res.orders);
    } catch (e) {
      if (s === seq.current) setError(toLoadError(e));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (error) return <LoadErrorBox error={error} title="Не удалось загрузить доставки" onRetry={load} />;
  if (!orders)
    return (
      <div className="flex justify-center rounded-3xl border border-slate-200 bg-white p-10">
        <Loader2 className="h-6 w-6 animate-spin text-purple-600" />
      </div>
    );

  const groups = groupDeliveries(orders);
  if (groups.length === 0)
    return (
      <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-xs">
        <Truck className="mx-auto h-10 w-10 text-slate-300" />
        <div className="text-sm font-bold text-slate-900">Активных доставок нет</div>
        <p className="text-xs text-slate-500">Здесь появятся оплаченные заказы, пока они едут к вам.</p>
      </div>
    );

  return (
    <div className="space-y-4">
      {groups.map((g) => {
        const count = g.items.reduce((n, i) => n + i.quantity, 0);
        const address = [g.city, g.address].filter(Boolean).join(', ');
        return (
          <section
            key={g.key}
            className="space-y-4 rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <h2 className="font-display text-lg font-bold text-slate-900 sm:text-xl">{groupTitle(g)}</h2>
                <div className="text-xs text-slate-500">
                  {count} {plural(count, ['товар', 'товара', 'товаров'])}
                </div>
                {address && <div className="text-sm font-bold text-purple-700">{address}</div>}
                {g.timetable && <div className="text-xs text-slate-600">{g.timetable}</div>}
                {g.trackingNumber &&
                  (g.trackingUrl ? (
                    <a
                      href={g.trackingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block text-xs font-bold text-purple-700 hover:underline"
                    >
                      Трек-номер: {g.trackingNumber}
                    </a>
                  ) : (
                    <div className="text-xs font-bold text-slate-700">Трек-номер: {g.trackingNumber}</div>
                  ))}
              </div>
              {g.stage === 'ready' && g.pickupCodes.length > 0 && (
                <button
                  onClick={() => setCodes(g.pickupCodes)}
                  className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-2xl bg-purple-50 text-purple-700 transition-colors hover:bg-purple-100"
                  aria-label="Показать код получения"
                >
                  <QrCode className="h-6 w-6" />
                </button>
              )}
            </div>
            <div className="no-scrollbar -mx-5 flex snap-x gap-3 overflow-x-auto px-5 sm:-mx-6 sm:px-6">
              {g.items.map((item, i) => (
                <ItemCard key={i} item={item} />
              ))}
            </div>
          </section>
        );
      })}
      {codes && <PickupCodeModal codes={codes} onClose={() => setCodes(null)} />}
    </div>
  );
};
