'use client';

import { useState } from 'react';

import { getApiErrorMessage } from '@/shared/api/api-error';
import { reportControllerCreate } from '@/shared/api/generated/violation-reports/violation-reports';
import type {
  ReportControllerCreateBodyReason as ReportReason,
  ReportControllerCreateBodyTargetType as ReportTargetType,
} from '@/shared/api/models';
import { useToastStore } from '@/shared/stores/toast.store';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

const reportViolationSchema = z.object({
  targetType: z.enum(['PRODUCT', 'SHOP']),
  reason: z.custom<ReportReason>(),
  description: z
    .string()
    .transform((v) => v.trim())
    .refine((v) => v.length >= 10, {
      message: 'Please describe the issue in at least 10 characters.',
    })
    .refine((v) => v.length <= 4000, {
      message: 'Description must be 4000 characters or less.',
    }),
});

type ReportViolationFormValues = z.input<typeof reportViolationSchema>;

export function useReportViolation({
  productId,
  shopId,
}: {
  productId?: string;
  shopId?: string;
}) {
  const { data: session, status } = useSession();
  const enabled = status === 'authenticated' && !session?.error;
  const addToast = useToastStore((s) => s.addToast);

  const [open, setOpen] = useState(false);
  const [requestId, setRequestId] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<
    ReportViolationFormValues,
    unknown,
    z.output<typeof reportViolationSchema>
  >({
    resolver: zodResolver(reportViolationSchema),
    defaultValues: {
      targetType: productId ? 'PRODUCT' : 'SHOP',
      reason: 'MISLEADING_CONTENT',
      description: '',
    },
  });

  const targetType = useWatch({ control, name: 'targetType' });
  const reportLabel = productId ? 'Report listing / shop' : 'Report shop';
  const callbackUrl = productId
    ? `/products/${encodeURIComponent(productId)}`
    : `/shops/${encodeURIComponent(shopId ?? '')}`;

  const submitMutation = useMutation({
    meta: { skipSuccessToast: true, skipErrorToast: true },
    mutationFn: ({
      values,
      idempotencyId,
    }: {
      values: z.output<typeof reportViolationSchema>;
      idempotencyId: string;
    }) => {
      const effectiveTargetType = productId ? values.targetType : 'SHOP';
      const targetId = effectiveTargetType === 'SHOP' ? shopId : productId;
      return reportControllerCreate(
        {
          targetType: effectiveTargetType,
          targetId: targetId!,
          reason: values.reason,
          description: values.description,
          mediaIds: [],
        },
        { headers: { 'Idempotency-Key': idempotencyId } },
      );
    },
    onSuccess: () => {
      setOpen(false);
      reset({
        targetType: productId ? 'PRODUCT' : 'SHOP',
        reason: 'MISLEADING_CONTENT',
        description: '',
      });
      setRequestId(null);
      addToast({
        type: 'success',
        title: 'Report submitted',
        description: 'Our moderation team will review your report shortly.',
        durationMs: 4000,
      });
    },
  });

  const onSubmit = handleSubmit((values) => {
    const idempotencyId = requestId ?? crypto.randomUUID();
    setRequestId(idempotencyId);
    submitMutation.mutate({ values, idempotencyId });
  });

  const openDialog = () => {
    submitMutation.reset();
    setRequestId(null);
    reset({
      targetType: productId ? 'PRODUCT' : 'SHOP',
      reason: 'MISLEADING_CONTENT',
      description: '',
    });
    setOpen(true);
  };

  const selectTarget = (type: ReportTargetType) => {
    setValue('targetType', type);
    setRequestId(null);
  };

  const resetIdempotency = () => {
    setRequestId(null);
  };

  const error =
    errors.description?.message ??
    (submitMutation.error ? getApiErrorMessage(submitMutation.error) : null);

  return {
    enabled,
    open,
    setOpen,
    openDialog,
    targetType,
    selectTarget,
    register,
    resetIdempotency,
    error,
    reportLabel,
    callbackUrl,
    isPending: submitMutation.isPending,
    handleSubmit: onSubmit,
  };
}
