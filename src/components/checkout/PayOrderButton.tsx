'use client';

import React, { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CreditCard } from 'lucide-react';
import { retryPayment } from '../../api/checkout';
import { goToPayment, newIdempotencyKey } from './payment';

/** «Оплатить» для неоплаченного заказа: новый платёж по тому же заказу (ТЗ 4.2, повтор оплаты). */
export const PayOrderButton: React.FC<{ orderId: string }> = ({ orderId }) => {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const key = useRef<string | null>(null);

  const pay = async () => {
    setBusy(true);
    setError(null);
    key.current ??= newIdempotencyKey(); // повтор после сбоя сети — тем же ключом
    try {
      goToPayment(await retryPayment(orderId, key.current), router.push);
    } catch (e) {
      setBusy(false);
      setError(e instanceof Error ? e.message : 'Не удалось создать платёж. Попробуйте ещё раз.');
    }
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        onClick={pay}
        disabled={busy}
        className="flex h-btn cursor-pointer items-center gap-1.5 rounded-btn bg-accent px-5 text-xs font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
      >
        <CreditCard className="h-4 w-4" />
        {busy ? 'Переходим к оплате…' : 'Оплатить'}
      </button>
      {error && (
        <p className="text-[11px] text-rose-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
};
