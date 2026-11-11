import type { Metadata } from 'next';
import { UserProfileModal } from '../../../components/UserProfileModal';

export const metadata: Metadata = { title: 'Профиль' };

export default function ProfilePage() {
  return <UserProfileModal />;
}
