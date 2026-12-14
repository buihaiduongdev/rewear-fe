'use client';

import { useSession } from 'next-auth/react';

import { FollowedShopsContent } from './FollowedShopsContent';

export function FollowedShopsPage() {
  const { data: session, status } = useSession();
  const enabled = status === 'authenticated' && !session?.error;
  // Remount pagination and mutation state whenever the authenticated account changes.
  return (
    <FollowedShopsContent
      key={session?.user.id ?? status}
      userId={session?.user.id}
      enabled={enabled}
      loadingSession={status === 'loading'}
    />
  );
}
