'use client';

import { useState } from 'react';

import {
  downloadMyKycDocument,
  getMyApplicationDetail,
  isKycAwaitingReview,
  type ShopKycDetail,
} from '@/modules/kyc/api';
import { getApiErrorMessage } from '@/shared/api/api-error';
import { usePickupLocationControllerFindShop } from '@/shared/api/query-generated/pickup-locations/pickup-locations';
import { useQuery, useQueryClient } from '@tanstack/react-query';

export function useShopKycPanel({
  shopId,
  userId,
  active,
}: {
  shopId: string;
  userId?: string;
  active: boolean;
}) {
  const client = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [downloadError, setDownloadError] = useState('');
  const detailKey = ['seller-kyc-detail', userId, shopId] as const;

  const detailQuery = useQuery({
    queryKey: detailKey,
    queryFn: ({ signal }) => getMyApplicationDetail(shopId, signal),
    retry: false,
    gcTime: 0,
  });

  const detail = detailQuery.data;
  const awaitingReview = isKycAwaitingReview(detail);

  const pickup = usePickupLocationControllerFindShop(shopId, {
    query: {
      queryKey: ['pickup-location', userId, 'shop', shopId],
      enabled: !active,
      retry: false,
    },
    request: { headers: { 'X-Shop-Id': shopId } },
  });

  const pickupLocation = pickup.data?.data.location;
  const pickupConnected =
    pickupLocation?.ghnSyncStatus === 'CONNECTED' &&
    Boolean(pickupLocation.ghnShopId);

  const handleSubmitted = (application: ShopKycDetail) => {
    setEditing(false);
    client.setQueryData(detailKey, application);
  };

  const handleDownload = (documentId: string) => {
    setDownloadError('');
    void downloadMyKycDocument(shopId, documentId).catch((error) =>
      setDownloadError(getApiErrorMessage(error)),
    );
  };

  const heading = active
    ? 'Shop verified'
    : awaitingReview
      ? 'KYC in review'
      : 'Verify shop owner identity';

  return {
    detail,
    heading,
    awaitingReview,
    editing,
    setEditing,
    downloadError,
    isDetailPending: detailQuery.isPending,
    isDetailError: detailQuery.isError,
    refetchDetail: () => void detailQuery.refetch(),
    isPickupPending: pickup.isPending,
    isPickupError: pickup.isError,
    refetchPickup: () => void pickup.refetch(),
    pickupConnected,
    handleSubmitted,
    handleDownload,
  };
}
