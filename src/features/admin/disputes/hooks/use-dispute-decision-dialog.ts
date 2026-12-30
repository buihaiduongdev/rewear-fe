'use client';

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
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

export interface DisputeRulingTarget {
  issue: DisputeIssueView;
  mode: 'INITIAL' | 'APPEAL';
  decision?: DisputeDecisionView;
}

const disputeDecisionSchema = z.object({
  outcome: z.custom<DisputeDecisionOutcome>(),
  responsibility: z.custom<DisputeResponsibility>(),
  reason: z
    .string()
    .max(2000, 'Ruling reason must be 2000 characters or less.')
    .transform((v) => v.trim())
    .refine((v) => v.length > 0, {
      message: 'Enter a ruling reason.',
    }),
});

type DisputeDecisionFormValues = z.input<typeof disputeDecisionSchema>;

const DEFAULT_REASON_BY_OUTCOME: Record<DisputeDecisionOutcome, string> = {
  UPHOLD_CLAIM: 'Full refund approved.',
  REQUIRE_RETURN: 'Return required for full refund.',
  REJECT_CLAIM: 'Claim rejected; funds remain with shop.',
};

const DEFAULT_FAULT_BY_OUTCOME: Record<
  DisputeDecisionOutcome,
  DisputeResponsibility
> = {
  UPHOLD_CLAIM: 'SELLER',
  REQUIRE_RETURN: 'SELLER',
  REJECT_CLAIM: 'BUYER',
};

export function useDisputeDecisionDialog({
  target,
  onDone,
}: {
  target: DisputeRulingTarget;
  onDone: () => Promise<void>;
}) {
  const initialOutcome = target.decision?.outcome ?? 'UPHOLD_CLAIM';
  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors, dirtyFields },
  } = useForm<
    DisputeDecisionFormValues,
    unknown,
    z.output<typeof disputeDecisionSchema>
  >({
    mode: 'onTouched',
    resolver: zodResolver(disputeDecisionSchema),
    defaultValues: {
      outcome: initialOutcome,
      responsibility:
        target.decision?.responsibility ??
        DEFAULT_FAULT_BY_OUTCOME[initialOutcome],
      reason: DEFAULT_REASON_BY_OUTCOME[initialOutcome],
    },
  });

  const outcome = useWatch({ control, name: 'outcome' });
  const reasonValue = useWatch({ control, name: 'reason' }) ?? '';

  const selectOutcome = (next: DisputeDecisionOutcome) => {
    setValue('outcome', next, { shouldValidate: true });
    setValue('responsibility', DEFAULT_FAULT_BY_OUTCOME[next]);
    if (!dirtyFields.reason) {
      setValue('reason', DEFAULT_REASON_BY_OUTCOME[next], {
        shouldValidate: true,
      });
    }
    mutation.reset();
  };

  const mutation = useMutation({
    mutationFn: (values: z.output<typeof disputeDecisionSchema>) => {
      const payload = {
        outcome: values.outcome,
        responsibility: values.responsibility,
        reason: values.reason,
        refundAmount: null,
      };
      return target.mode === 'APPEAL' && target.decision
        ? disputeControllerConcludeAppeal(target.decision.id, payload)
        : disputeControllerDecide(target.issue.id, payload);
    },
    onSuccess: () => void onDone(),
  });

  const onSubmit = handleSubmit((values) => {
    mutation.mutate(values);
  });

  const error =
    errors.reason?.message ??
    (mutation.error ? getApiErrorMessage(mutation.error) : '');

  return {
    register,
    outcome,
    selectOutcome,
    isSubmitDisabled: mutation.isPending || !reasonValue.trim(),
    isPending: mutation.isPending,
    error,
    handleSubmit: onSubmit,
  };
}
