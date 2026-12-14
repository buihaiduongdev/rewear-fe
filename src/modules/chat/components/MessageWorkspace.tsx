'use client';

import { useSession } from 'next-auth/react';

import type { MessageWorkspaceProps } from '../hooks/use-message-workspace';
import { AccountMessageWorkspace } from './AccountMessageWorkspace';

export function MessageWorkspace(props: MessageWorkspaceProps) {
  const { data: session, status } = useSession();
  return (
    <AccountMessageWorkspace
      key={`${status}:${session?.user.id ?? ''}:${session?.error ?? ''}`}
      {...props}
    />
  );
}
