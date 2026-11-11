import type { Metadata } from 'next';
import { PhotoMosaicStudio } from '../../components/PhotoMosaicStudio';

export const metadata: Metadata = { title: 'Мозаика по фото' };

export default function MosaicStudioPage() {
  return <PhotoMosaicStudio />;
}
