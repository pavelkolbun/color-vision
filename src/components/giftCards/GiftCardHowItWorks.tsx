import React from 'react';
import { GIFT_CARD_MIN_AMOUNT_LABEL } from '../../api/giftCards';

// Черновик текста — по логике API (покупка, доставка по SMS/email, активация кодом и CVC,
// списание баланса при оформлении заказа). Срок действия и возвраты — уточнить у заказчика.
const STEPS: { title: string; text: string }[] = [
  {
    title: 'Выберите номинал и получателя',
    text: `Карты доступны номиналом от ${GIFT_CARD_MIN_AMOUNT_LABEL}. Укажите телефон или email получателя и, если хотите, добавьте поздравление.`,
  },
  {
    title: 'Отправим карту в нужный момент',
    text: 'Сразу после оплаты или в выбранные дату и время получатель получит SMS или письмо со ссылкой на карту — там её номер и CVC-код.',
  },
  {
    title: 'Получатель активирует карту',
    text: 'В разделе «Подарочные карты» → «Активировать карту» нужно ввести номер и CVC-код. Сумма карты зачислится на баланс аккаунта. Каждую карту можно активировать только один раз.',
  },
  {
    title: 'Оплата заказа',
    text: 'При оформлении заказа включите оплату подарочной картой — сумма спишется с баланса. Если баланса не хватает, остаток можно доплатить картой.',
  },
];

/** Блок «Как работает подарочная карта» на разводящей странице. */
export const GiftCardHowItWorks: React.FC = () => (
  <section aria-labelledby="gift-how-title" className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6">
    <h2 id="gift-how-title" className="font-display text-lg font-black text-slate-900">
      Как работает подарочная карта
    </h2>
    <ol className="space-y-4">
      {STEPS.map((s, i) => (
        <li key={s.title} className="flex gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-purple-100 text-xs font-black text-purple-700">
            {i + 1}
          </span>
          <div className="space-y-0.5">
            <p className="text-sm font-bold text-slate-900">{s.title}</p>
            <p className="text-xs leading-relaxed text-slate-600">{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  </section>
);
