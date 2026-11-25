'use client';

import React, { useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { formatPrice } from '../../lib/format';

/** Остаток на активированных подарочных картах. Только для авторизованных и при ненулевом остатке; иначе — ничего. */
export const GiftCardBalance: React.FC = () => {
  const { authStatus, currentUser, refreshUser } = useApp();
  const authed = authStatus === 'authed';

  // Баланс мог измениться в другой вкладке или после заказа — берём свежий gift_card_balance из профиля.
  useEffect(() => {
    if (authed) refreshUser();
  }, [authed]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!authed || !currentUser?.giftCardBalance) return null;

  return (
    <p className="-mt-4 text-sm text-slate-600">
      Баланс: <span className="font-bold text-slate-900">{formatPrice(currentUser.giftCardBalance)}</span>
    </p>
  );
};
