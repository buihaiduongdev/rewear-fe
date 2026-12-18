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

const disputeDecisionSchema = z
  .object({
    outcome: z.custom<DisputeDecisionOutcome>(),
    responsibility: z.custom<DisputeResponsibility>(),
    refundAmount: z.string(),
    reason: z
      .string()
      .max(2000, 'Ruling reason must be 2000 characters or less.')
      .transform((v) => v.trim())
      .refine((v) => v.length > 0, {
        message: 'Enter a ruling reason.',
      }),
  })
  .superRefine((data, ctx) => {
    const amount = data.refundAmount.trim();
    if (
      data.outcome !== 'REJECT_CLAIM' &&
      amount &&
      (!/^\d+$/.test(amount) ||
        !Number.isSafeInteger(Number(amount)) ||
        Number(amount) < 1)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['refundAmount'],
        message:
          'Enter a positive whole amount in VND using digits only, for example 40000.',
      });
    }
  });

type DisputeDecisionFormValues = z.input<typeof disputeDecisionSchema>;

export function useDisputeDecisionDialog({
  target,
  onDone,
}: {
  target: DisputeRulingTarget;
  onDone: () => Promise<void>;
}) {
  const {
    register,
    control,
    clearErrors,
    handleSubmit,
    formState: { errors },
  } = useForm<
    DisputeDecisionFormValues,
    unknown,
    z.output<typeof disputeDecisionSchema>
  >({
    mode: 'onTouched',
    resolver: zodResolver(disputeDecisionSchema),
    defaultValues: {
      outcome: target.decision?.outcome ?? 'UPHOLD_CLAIM',
      responsibility: target.decision?.responsibility ?? 'SELLER',
      refundAmount: target.decision?.refundAmount
        ? String(target.decision.refundAmount)
        : '',
      reason: '',
    },
  });

  const outcome = useWatch({ control, name: 'outcome' });
  const reasonValue = useWatch({ control, name: 'reason' }) ?? '';

  const mutation = useMutation({
    mutationFn: (values: z.output<typeof disputeDecisionSchema>) => {
      const amount = values.refundAmount.trim();
      const payload = {
        outcome: values.outcome,
        responsibility: values.responsibility,
        reason: values.reason,
        refundAmount:
          values.outcome === 'REJECT_CLAIM'
            ? null
            : amount
              ? Number(amount)
              : null,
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

  const clearRefundError = () => {
    clearErrors('refundAmount');
    mutation.reset();
  };

  const error =
    errors.refundAmount?.message ??
    errors.reason?.message ??
    (mutation.error ? getApiErrorMessage(mutation.error) : '');

  return {
    register,
    outcome,
    isSubmitDisabled: mutation.isPending || !reasonValue.trim(),
    isPending: mutation.isPending,
    error,
    clearRefundError,
    handleSubmit: onSubmit,
  };
}
