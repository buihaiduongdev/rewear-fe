'use client';

import { useSession } from 'next-auth/react';

import { CodReceiptWorkspace } from './CodReceiptWorkspace';

export function AdminCodReceiptsSection() {
  const { data: session, status } = useSession();
  const userId = session?.user.id;

  if (
    status !== 'authenticated' ||
    session?.error ||
    session?.user.role !== 'ADMIN' ||
    !userId
  ) {
    return null;
  }

  return <CodReceiptWorkspace key={userId} userId={userId} />;
}
