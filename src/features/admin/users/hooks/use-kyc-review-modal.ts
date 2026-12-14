'use client';

import { useState } from 'react';

import {
  downloadAdminKycDocument,
  isKycAwaitingReview,
} from '@/modules/kyc/api';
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

const kycReviewSchema = z.object({
  outcome: z.enum(['APPROVED', 'REJECTED']),
  reason: z
    .string()
    .transform((v) => v.trim())
    .refine((v) => v.length >= 3 && v.length <= 2000, {
      message: 'Reason must be between 3 and 2000 characters.',
    }),
});

type KycReviewFormValues = z.input<typeof kycReviewSchema>;

export function useKycReviewModal({
  applicationId,
  onDecided,
}: {
  applicationId: string;
  onDecided: () => Promise<void>;
}) {
  const [downloadError, setDownloadError] = useState('');
  const [stale, setStale] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<
    KycReviewFormValues,
    unknown,
    z.output<typeof kycReviewSchema>
  >({
    resolver: zodResolver(kycReviewSchema),
    defaultValues: {
      outcome: 'APPROVED',
      reason: '',
    },
  });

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

  const handleDownload = (documentId: string) => {
    setDownloadError('');
    void downloadAdminKycDocument(documentId).catch((cause) =>
      setDownloadError(getApiErrorMessage(cause)),
    );
  };

  const onSubmit = handleSubmit((values) => {
    if (decideMutation.isPending) return;
    setDownloadError('');
    decideMutation.mutate({
      outcome: values.outcome,
      reason: values.reason,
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

  const error = errors.reason?.message ?? (downloadError || mutationError);

  return {
    register,
    isSubmitDisabled: decideMutation.isPending || reasonValue.trim().length < 3,
    error,
    detail,
    unavailable,
    awaitingReview: Boolean(detail && isKycAwaitingReview(detail)),
    isPending: detailQuery.isPending,
    isError: detailQuery.isError,
    refetchDetail: () => void detailQuery.refetch(),
    isDeciding: decideMutation.isPending,
    handleDownload,
    handleSubmit: onSubmit,
  };
}
