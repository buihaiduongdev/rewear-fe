'use client';

import { useState } from 'react';

import {
  type DisputeDecisionOutcome,
  type DisputeDecisionView,
  type DisputeIssueView,
  type DisputeResponsibility,
} from '@/modules/disputes/api';
import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  disputeControllerConcludeAppeal,
  disputeControllerDecide,
} from '@/shared/api/generated/disputes/disputes';
import { useMutation } from '@tanstack/react-query';

export interface DisputeRulingTarget {
  issue: DisputeIssueView;
  mode: 'INITIAL' | 'APPEAL';
  decision?: DisputeDecisionView;
}

export function useDisputeDecisionDialog({
  target,
  onDone,
}: {
  target: DisputeRulingTarget;
  onDone: () => Promise<void>;
}) {
  const [outcome, setOutcome] = useState<DisputeDecisionOutcome>(
    target.decision?.outcome ?? 'UPHOLD_CLAIM',
  );
  const [responsibility, setResponsibility] = useState<DisputeResponsibility>(
    target.decision?.responsibility ?? 'SELLER',
  );
  const [refundAmount, setRefundAmount] = useState(
    target.decision?.refundAmount ? String(target.decision.refundAmount) : '',
  );
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const mutation = useMutation({
    mutationFn: () => {
      const payload = {
        outcome,
        responsibility,
        reason: reason.trim(),
        refundAmount:
          outcome === 'REJECT_CLAIM'
            ? null
            : refundAmount.trim()
              ? Number(refundAmount)
              : null,
      };
      return target.mode === 'APPEAL' && target.decision
        ? disputeControllerConcludeAppeal(target.decision.id, payload)
        : disputeControllerDecide(target.issue.id, payload);
    },
    onSuccess: () => void onDone(),
    onError: (err) => setError(getApiErrorMessage(err)),
  });

  function handleRefundAmountChange(value: string) {
    setRefundAmount(value);
    setError('');
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!reason.trim()) return;
    const amount = refundAmount.trim();
    if (
      outcome !== 'REJECT_CLAIM' &&
      amount &&
      (!/^\d+$/.test(amount) ||
        !Number.isSafeInteger(Number(amount)) ||
        Number(amount) < 1)
    ) {
      setError(
        'Enter a positive whole amount in VND using digits only, for example 40000.',
      );
      return;
    }
    setError('');
    mutation.mutate();
  }

  return {
    outcome,
    setOutcome,
    responsibility,
    setResponsibility,
    refundAmount,
    reason,
    setReason,
    error,
    mutation,
    handleRefundAmountChange,
    handleSubmit,
  };
}
