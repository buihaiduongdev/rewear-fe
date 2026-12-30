'use client';

import type { ReturnLabelInput } from '@/modules/disputes/api';
import { getApiErrorMessage } from '@/shared/api/api-error';
import { disputeControllerCreateReturnLabel } from '@/shared/api/generated/disputes/disputes';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

const returnLabelSchema = z
  .object({
    useExisting: z.boolean(),
    waybillCode: z.string(),
    instructions: z.string().max(1000),
  })
  .superRefine((data, ctx) => {
    if (data.useExisting && !data.waybillCode.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['waybillCode'],
        message: 'Enter the existing waybill or tracking code.',
      });
    }
  });

type ReturnLabelFormValues = z.input<typeof returnLabelSchema>;

export function useReturnLabel(id: string, onDone: () => Promise<void>) {
  const {
    register,
    control,
    setValue,
    clearErrors,
    handleSubmit,
    formState: { errors },
  } = useForm<ReturnLabelFormValues>({
    mode: 'onTouched',
    resolver: zodResolver(returnLabelSchema),
    defaultValues: {
      useExisting: false,
      waybillCode: '',
      instructions: 'Prepaid return label; hand over parcel within 5 days.',
    },
  });

  const useExisting = useWatch({ control, name: 'useExisting' });

  const mutation = useMutation({
    mutationFn: (input: ReturnLabelInput) =>
      disputeControllerCreateReturnLabel(id, input),
    onSuccess: onDone,
  });

  const selectMode = (existing: boolean) => {
    mutation.reset();
    clearErrors();
    setValue('useExisting', existing);
  };

  const onSubmit = handleSubmit((values) => {
    if (mutation.isPending) return;
    const instructions = values.instructions.trim() || undefined;
    if (values.useExisting) {
      mutation.mutate({
        waybillCode: values.waybillCode.trim(),
        instructions,
      });
      return;
    }
    mutation.mutate({ instructions });
  });

  const validationError =
    errors.waybillCode?.message ?? errors.instructions?.message;

  const error =
    validationError ||
    (mutation.isError ? getApiErrorMessage(mutation.error) : '');

  return {
    register,
    useExisting,
    selectMode,
    error,
    isPending: mutation.isPending,
    handleSubmit: onSubmit,
  };
}
