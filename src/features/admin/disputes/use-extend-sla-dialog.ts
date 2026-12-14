'use client';

import { useState } from 'react';

import type { DisputeIssueView } from '@/modules/disputes/api';
import { getApiErrorMessage } from '@/shared/api/api-error';
import { disputeControllerExtend } from '@/shared/api/generated/disputes/disputes';
import { useMutation } from '@tanstack/react-query';

export function useExtendSlaDialog({
  issue,
  onDone,
}: {
  issue: DisputeIssueView;
  onDone: () => Promise<void>;
}) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const mutation = useMutation({
    mutationFn: () =>
      disputeControllerExtend(issue.id, { reason: reason.trim() }),
    onSuccess: () => void onDone(),
    onError: (err) => setError(getApiErrorMessage(err)),
  });

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!reason.trim()) return;
    setError('');
    mutation.mutate();
  }

  return {
    reason,
    setReason,
    error,
    mutation,
    handleSubmit,
  };
}
