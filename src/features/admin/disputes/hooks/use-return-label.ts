'use client';

import type { ReturnLabelInput } from '@/modules/disputes/api';
import { getApiErrorMessage } from '@/shared/api/api-error';
import { disputeControllerCreateReturnLabel } from '@/shared/api/generated/disputes/disputes';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

export const RETURN_PARCEL_FIELDS = [
  { name: 'weightGrams', label: 'Weight (g)', max: 50000 },
  { name: 'lengthCm', label: 'Length (cm)', max: 200 },
  { name: 'widthCm', label: 'Width (cm)', max: 200 },
  { name: 'heightCm', label: 'Height (cm)', max: 200 },
] as const;

const returnLabelSchema = z
  .object({
    useExisting: z.boolean(),
    waybillCode: z.string(),
    weightGrams: z.string(),
    lengthCm: z.string(),
    widthCm: z.string(),
    heightCm: z.string(),
    instructions: z.string().max(1000),
  })
  .superRefine((data, ctx) => {
    if (data.useExisting) {
      if (!data.waybillCode.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['waybillCode'],
          message: 'Enter the existing waybill or tracking code.',
        });
      }
      return;
    }

    for (const { name, label, max } of RETURN_PARCEL_FIELDS) {
      const rawValue = data[name].trim();
      const value = Number(rawValue);
      if (!/^\d+$/.test(rawValue) || value < 1 || value > max) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [name],
          message: `${label} must be a whole number between 1 and ${max}.`,
        });
        return;
      }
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
      weightGrams: '',
      lengthCm: '',
      widthCm: '',
      heightCm: '',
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
    mutation.mutate({
      parcel: {
        weightGrams: Number(values.weightGrams),
        lengthCm: Number(values.lengthCm),
        widthCm: Number(values.widthCm),
        heightCm: Number(values.heightCm),
      },
      instructions,
    });
  });

  const validationError =
    errors.waybillCode?.message ??
    errors.weightGrams?.message ??
    errors.lengthCm?.message ??
    errors.widthCm?.message ??
    errors.heightCm?.message ??
    errors.instructions?.message;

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
