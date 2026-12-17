'use client';

import {
  attachDisputeEvidence,
  type DisputeDecisionView,
} from '@/modules/disputes/api';
import { getApiErrorMessage } from '@/shared/api/api-error';
import { disputeControllerSubmitAppeal } from '@/shared/api/generated/disputes/disputes';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

const appealDecisionSchema = z.object({
  reason: z
    .string()
    .transform((v) => v.trim())
    .refine((v) => v.length >= 1, {
      message: 'Please explain why the ruling should be reconsidered.',
    })
    .refine((v) => v.length <= 2000, {
      message: 'Appeal reason must be 2000 characters or less.',
    }),
  files: z.array(z.custom<File>()),
});

type AppealDecisionFormValues = z.input<typeof appealDecisionSchema>;

export function useAppealDecision({
  orderId,
  decision,
  onSubmitted,
}: {
  orderId: string;
  decision: DisputeDecisionView;
  onSubmitted: () => Promise<void>;
}) {
  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<
    AppealDecisionFormValues,
    unknown,
    z.output<typeof appealDecisionSchema>
  >({
    mode: 'onChange',
    resolver: zodResolver(appealDecisionSchema),
    defaultValues: {
      reason: '',
      files: [],
    },
  });

  const reasonValue = useWatch({ control, name: 'reason' }) ?? '';
  const files = useWatch({ control, name: 'files' }) ?? [];

  const appealMutation = useMutation({
    mutationFn: async (values: z.output<typeof appealDecisionSchema>) => {
      const evidenceIds: string[] = [];
      for (const file of values.files) {
        const uploaded = await attachDisputeEvidence(orderId, file, ['ISSUE']);
        evidenceIds.push(uploaded.id);
      }
      return disputeControllerSubmitAppeal(decision.id, {
        reason: values.reason,
        evidenceIds,
      });
    },
    onSuccess: () => onSubmitted(),
  });

  const onSubmit = handleSubmit((values) => {
    appealMutation.mutate(values);
  });

  const setFiles = (files: File[]) => {
    setValue('files', files);
  };

  const error =
    errors.reason?.message ??
    (appealMutation.error ? getApiErrorMessage(appealMutation.error) : '');

  return {
    register,
    files,
    setFiles,
    isSubmitDisabled: appealMutation.isPending || !reasonValue.trim(),
    error,
    isPending: appealMutation.isPending,
    handleSubmit: onSubmit,
  };
}
