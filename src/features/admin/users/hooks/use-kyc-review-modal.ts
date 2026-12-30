'use client';

import { useState } from 'react';

import { isKycAwaitingReview } from '@/modules/kyc/api';
import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  shopKycControllerAdminDetail,
  shopKycControllerDecide,
} from '@/shared/api/generated/shop-kyc/shop-kyc';
import type { ShopKycControllerDecideBody } from '@/shared/api/models';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

const DEFAULT_APPROVE_REASON = 'Identity documents verified and approved.';

const kycReviewSchema = z
  .object({
    outcome: z.enum(['APPROVED', 'REJECTED']),
    reason: z.string().transform((v) => v.trim()),
  })
  .superRefine((data, ctx) => {
    if (
      data.outcome === 'REJECTED' &&
      (data.reason.length < 3 || data.reason.length > 2000)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['reason'],
        message: 'Reason must be between 3 and 2000 characters.',
      });
    }
  });

type KycReviewFormValues = z.input<typeof kycReviewSchema>;

export function useKycReviewModal({
  applicationId,
  onDecided,
}: {
  applicationId: string;
  onDecided: () => Promise<void>;
}) {
  const staleInit = false;
  const [stale, setStale] = useState(staleInit);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<KycReviewFormValues, unknown, z.output<typeof kycReviewSchema>>({
    resolver: zodResolver(kycReviewSchema),
    defaultValues: {
      outcome: 'APPROVED',
      reason: '',
    },
  });

  const outcome = useWatch({ control, name: 'outcome' }) ?? 'APPROVED';
  const reasonValue = useWatch({ control, name: 'reason' }) ?? '';

  const detailQuery = useQuery({
    queryKey: ['admin-kyc-detail', applicationId],
    queryFn: ({ signal }) =>
      shopKycControllerAdminDetail(applicationId, { signal }),
    retry: false,
    gcTime: 0,
  });

  const decideMutation = useMutation({
    mutationFn: (decision: ShopKycControllerDecideBody) =>
      shopKycControllerDecide(applicationId, decision),
    onSuccess: onDecided,
    onError: (cause) => {
      if (isAxiosError(cause) && cause.response?.status === 404) {
        setStale(true);
      }
    },
  });

  const detail = detailQuery.data?.data;
  const unavailable =
    stale ||
    (isAxiosError(detailQuery.error) &&
      detailQuery.error.response?.status === 404);

  const onSubmit = handleSubmit((values) => {
    if (decideMutation.isPending) return;
    decideMutation.mutate({
      outcome: values.outcome,
      reason:
        values.outcome === 'APPROVED' && !values.reason
          ? DEFAULT_APPROVE_REASON
          : values.reason,
    });
  });

  const mutationError =
    decideMutation.error &&
    !(
      isAxiosError(decideMutation.error) &&
      decideMutation.error.response?.status === 404
    )
      ? getApiErrorMessage(decideMutation.error)
      : '';

  const error = errors.reason?.message ?? mutationError;

  return {
    register,
    outcome,
    isSubmitDisabled:
      decideMutation.isPending ||
      (outcome === 'REJECTED' && reasonValue.trim().length < 3),
    error,
    detail,
    unavailable,
    awaitingReview: Boolean(detail && isKycAwaitingReview(detail)),
    isPending: detailQuery.isPending,
    isError: detailQuery.isError,
    refetchDetail: () => void detailQuery.refetch(),
    isDeciding: decideMutation.isPending,
    handleSubmit: onSubmit,
  };
}
