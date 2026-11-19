import type { Metadata } from 'next';
import { fetchProduct } from '../../../api/catalog.server';
import { ProductPage } from '../../../components/ProductPage';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = await fetchProduct(id);
  if (!product) return { title: 'Товар' };
  const description = product.description.slice(0, 200) || undefined;
  return {
    title: product.name,
    description,
    openGraph: { title: product.name, description, images: product.images.slice(0, 1) },
  };
}

export default function ProductRoute() {
  return <ProductPage />;
}
