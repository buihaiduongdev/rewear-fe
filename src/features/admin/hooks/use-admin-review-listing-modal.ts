'use client';

import { useState } from 'react';

import { getApiErrorMessage } from '@/shared/api/api-error';
import type { ModerationControllerFindAll200DataDataItem } from '@/shared/api/models';
import { useProductMediaControllerFindAll } from '@/shared/api/query-generated/product-media/product-media';
import { useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';

import {
  adminModerationQueueKey,
  useAdminListingDecision,
  useAdminListingSuspension,
  useAdminModerationDetail,
} from './use-admin-moderation';

interface UseAdminReviewListingModalOptions {
  listing: ModerationControllerFindAll200DataDataItem | null;
  onClose: () => void;
  onModerated: (message: string) => void;
}

export function useAdminReviewListingModal({
  listing,
  onClose,
  onModerated,
}: UseAdminReviewListingModalOptions) {
  const productId = listing?.id ?? '';
  const queryClient = useQueryClient();
  const [reason, setReason] = useState('');
  const [actionError, setActionError] = useState('');
  const [selectedPhotoUrl, setSelectedPhotoUrl] = useState<string | null>(null);
  const [trackedProductId, setTrackedProductId] = useState('');

  if (trackedProductId !== productId) {
    setTrackedProductId(productId);
    setReason('');
    setActionError('');
    setSelectedPhotoUrl(null);
  }

  const detailQuery = useAdminModerationDetail(productId);
  const detail = detailQuery.data?.data ?? listing;
  const isPublishedActive = detail?.status === 'ACTIVE';
  const canSuspend = isPublishedActive || detail?.status === 'INACTIVE';

  const mediaQuery = useProductMediaControllerFindAll(productId, {
    query: {
      enabled: Boolean(productId) && isPublishedActive,
      retry: false,
      meta: { skipErrorToast: true },
    },
  });

  const moderateMutation = useAdminListingDecision();
  const suspendMutation = useAdminListingSuspension();

  const moderation = detailQuery.data?.data.moderation;
  const isPendingReview = detail?.status === 'PENDING_REVIEW';
  const busy =
    moderateMutation.isPending ||
    suspendMutation.isPending ||
    detailQuery.isFetching;

  const galleryItems = mediaQuery.data?.data ?? [];
  const activePhotoUrl =
    selectedPhotoUrl ?? galleryItems[0]?.url ?? detail?.coverUrl ?? null;

  const measurementEntries = Object.entries(detail?.measurements ?? {}).filter(
    ([, value]) => typeof value === 'number' && value > 0,
  );

  function handleOpenChange(open: boolean) {
    if (!open && !busy) {
      onClose();
    }
  }

  function handleActionError(error: unknown) {
    if (isAxiosError(error) && error.response?.status === 409) {
      setActionError(
        'This listing changed. Review the latest details before trying again.',
      );
      void detailQuery.refetch();
      void queryClient.invalidateQueries({ queryKey: adminModerationQueueKey });
      return;
    }
    setActionError(getApiErrorMessage(error));
  }

  function handleApprove() {
    if (!productId || !moderation) return;
    setActionError('');
    moderateMutation.mutate(
      {
        productId,
        data: {
          version: moderation.version,
          decision: 'APPROVE',
        },
      },
      {
        onSuccess: () => {
          onModerated(`Approved "${detail?.title ?? 'listing'}".`);
          onClose();
        },
        onError: handleActionError,
      },
    );
  }

  function handleReject() {
    if (!productId || !moderation) return;
    const trimmedReason = reason.trim();
    if (!trimmedReason) {
      setActionError('Please enter a rejection reason before rejecting.');
      return;
    }
    setActionError('');
    moderateMutation.mutate(
      {
        productId,
        data: {
          version: moderation.version,
          decision: 'REJECT',
          reason: trimmedReason,
        },
      },
      {
        onSuccess: () => {
          onModerated(`Rejected "${detail?.title ?? 'listing'}".`);
          onClose();
        },
        onError: handleActionError,
      },
    );
  }

  function handleSuspend() {
    if (!productId || !moderation) return;
    const trimmedReason = reason.trim();
    if (!trimmedReason) {
      setActionError('Please enter a suspension reason before suspending.');
      return;
    }
    setActionError('');
    suspendMutation.mutate(
      {
        productId,
        data: { reason: trimmedReason, version: moderation.version },
      },
      {
        onSuccess: () => {
          onModerated(`Suspended "${detail?.title ?? 'listing'}".`);
          onClose();
        },
        onError: handleActionError,
      },
    );
  }

  return {
    reason,
    setReason,
    actionError,
    setSelectedPhotoUrl,
    detailQuery,
    detail,
    canSuspend,
    moderateMutation,
    suspendMutation,
    moderation,
    isPendingReview,
    busy,
    galleryItems,
    activePhotoUrl,
    measurementEntries,
    handleOpenChange,
    handleApprove,
    handleReject,
    handleSuspend,
  };
}
