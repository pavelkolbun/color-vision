import type { Metadata } from 'next';
import { ProductPage } from '../../../components/ProductPage';
import { INITIAL_PRODUCTS } from '../../../data/mockData';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = INITIAL_PRODUCTS.find((p) => p.id === id);
  if (!product) return { title: 'Товар' };
  return {
    title: product.name,
    description: product.description,
    openGraph: { title: product.name, description: product.description, images: product.images.slice(0, 1) },
  };
}

export default function ProductRoute() {
  return <ProductPage />;
}
