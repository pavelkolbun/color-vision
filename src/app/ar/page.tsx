import type { Metadata } from 'next';
import { ARLiveModule } from '../../components/ARLiveModule';

export const metadata: Metadata = { title: 'Оживи!' };

export default function ARPage() {
  return <ARLiveModule />;
}
