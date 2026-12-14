'use client';

import { useState } from 'react';

import {
  attachDisputeEvidence,
  type DisputeDecisionView,
} from '@/modules/disputes/api';
import { getApiErrorMessage } from '@/shared/api/api-error';
import { disputeControllerSubmitAppeal } from '@/shared/api/generated/disputes/disputes';
import { useMutation } from '@tanstack/react-query';

export function useAppealDecision({
  orderId,
  decision,
  onSubmitted,
}: {
  orderId: string;
  decision: DisputeDecisionView;
  onSubmitted: () => Promise<void>;
}) {
  const [reason, setReason] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState('');

  const appealMutation = useMutation({
    mutationFn: async () => {
      const evidenceIds: string[] = [];
      for (const file of files) {
        const uploaded = await attachDisputeEvidence(orderId, file, ['ISSUE']);
        evidenceIds.push(uploaded.id);
      }
      return disputeControllerSubmitAppeal(decision.id, {
        reason: reason.trim(),
        evidenceIds,
      });
    },
    onSuccess: () => onSubmitted(),
    onError: (err) => setError(getApiErrorMessage(err)),
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!reason.trim()) return;
    setError('');
    appealMutation.mutate();
  };

  return {
    reason,
    setReason,
    setFiles,
    error,
    isPending: appealMutation.isPending,
    handleSubmit,
  };
}
