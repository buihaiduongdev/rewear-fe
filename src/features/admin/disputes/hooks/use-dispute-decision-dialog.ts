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

const DEFAULT_REASON_BY_OUTCOME: Record<DisputeDecisionOutcome, string> = {
  UPHOLD_CLAIM: 'Evidence supports the claim; full refund approved.',
  REQUIRE_RETURN:
    'Evidence supports the claim; item must be returned for a full refund.',
  REJECT_CLAIM:
    'Evidence does not support the claim; order funds remain with the shop.',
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
    clearErrors,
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
      refundAmount: target.decision?.refundAmount
        ? String(target.decision.refundAmount)
        : '',
      reason: DEFAULT_REASON_BY_OUTCOME[initialOutcome],
    },
  });

  const outcome = useWatch({ control, name: 'outcome' });
  const reasonValue = useWatch({ control, name: 'reason' }) ?? '';

  const selectOutcome = (next: DisputeDecisionOutcome) => {
    setValue('outcome', next, { shouldValidate: true });
    setValue('responsibility', DEFAULT_FAULT_BY_OUTCOME[next]);
    if (next !== 'UPHOLD_CLAIM') {
      setValue('refundAmount', '');
      clearErrors('refundAmount');
    }
    if (!dirtyFields.reason) {
      setValue('reason', DEFAULT_REASON_BY_OUTCOME[next], {
        shouldValidate: true,
      });
    }
    mutation.reset();
  };

  const mutation = useMutation({
    mutationFn: (values: z.output<typeof disputeDecisionSchema>) => {
      const amount = values.refundAmount.trim();
      const payload = {
        outcome: values.outcome,
        responsibility: values.responsibility,
        reason: values.reason,
        refundAmount:
          values.outcome === 'UPHOLD_CLAIM' && amount ? Number(amount) : null,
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
    selectOutcome,
    isSubmitDisabled: mutation.isPending || !reasonValue.trim(),
    isPending: mutation.isPending,
    error,
    clearRefundError,
    handleSubmit: onSubmit,
  };
}
