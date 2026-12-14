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
import { useMutation, useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';

export function useKycReviewModal({
  applicationId,
  onDecided,
}: {
  applicationId: string;
  onDecided: () => Promise<void>;
}) {
  const [outcome, setOutcome] =
    useState<ShopKycControllerDecideBody['outcome']>('APPROVED');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [stale, setStale] = useState(false);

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
        return;
      }
      setError(getApiErrorMessage(cause));
    },
  });

  const detail = detailQuery.data?.data;
  const unavailable =
    stale ||
    (isAxiosError(detailQuery.error) &&
      detailQuery.error.response?.status === 404);

  const handleDownload = (documentId: string) => {
    setError('');
    void downloadAdminKycDocument(documentId).catch((cause) =>
      setError(getApiErrorMessage(cause)),
    );
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedReason = reason.trim();
    if (
      decideMutation.isPending ||
      trimmedReason.length < 3 ||
      trimmedReason.length > 2000
    ) {
      return;
    }
    setError('');
    decideMutation.mutate({ outcome, reason: trimmedReason });
  };

  return {
    outcome,
    setOutcome,
    reason,
    setReason,
    error,
    detail,
    unavailable,
    awaitingReview: Boolean(detail && isKycAwaitingReview(detail)),
    isPending: detailQuery.isPending,
    isError: detailQuery.isError,
    refetchDetail: () => void detailQuery.refetch(),
    isDeciding: decideMutation.isPending,
    handleDownload,
    handleSubmit,
  };
}
