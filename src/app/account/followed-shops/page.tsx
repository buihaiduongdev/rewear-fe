import type { Metadata } from 'next';

import { FollowedShopsPage } from '@/features/account/components/FollowedShopsPage';

export const metadata: Metadata = { title: 'Followed shops | RE.WEAR' };

export default function Page() {
  return <FollowedShopsPage />;
}
