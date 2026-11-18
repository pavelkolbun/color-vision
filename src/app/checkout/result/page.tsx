import type { Metadata } from 'next';
import { PaymentResultView } from '../../../components/checkout/PaymentResultView';

export const metadata: Metadata = { title: 'Оплата заказа', robots: { index: false } };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function PaymentResultPage({ searchParams }: Props) {
  const raw = (await searchParams).payment_id;
  return <PaymentResultView paymentId={(Array.isArray(raw) ? raw[0] : raw) ?? null} />;
}
