'use client';

import { useState } from 'react';

import { useRouter } from 'next/navigation';

import { useQueryState } from 'nuqs';

import { useShopMemberships } from '@/modules/shop/hooks/use-shop-memberships';
import type { ShippingControllerUpdatePackage200 } from '@/shared/api/models';
import { useModerationControllerSubmit } from '@/shared/api/query-generated/moderation/moderation';
import { parseAsPage } from '@/shared/utils/search-params.util';
import {
  useProductControllerFindManaged,
  useProductControllerFindMine,
} from '@/shared/api/query-generated/products/products';
import { useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

export function useShippingPackagesPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const client = useQueryClient();
  const [page, setPage] = useQueryState('page', parseAsPage);
  const [id, setId] = useState('');
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState('');

  const authenticated = status === 'authenticated' && !session?.error;
  const memberships = useShopMemberships(authenticated, session?.user.id);
  const shopId = memberships.data?.data?.shopId;
  const enabled = authenticated && Boolean(shopId);
  const request = { headers: { 'X-Shop-Id': shopId } };

  const listingsKey = ['seller-my-products', shopId];
  const listings = useProductControllerFindMine(
    { page, limit: 20 },
    {
      request,
      query: { enabled, queryKey: [...listingsKey, page] },
    },
  );

  const detailKey = ['seller-package', shopId, id];
  const details = useProductControllerFindManaged(id, {
    request,
    query: { enabled: enabled && !!id, queryKey: detailKey, retry: false },
  });

  const submit = useModerationControllerSubmit({
    request,
    mutation: {
      onMutate: () => client.cancelQueries({ queryKey: detailKey }),
      onError: () => {
        void details.refetch();
      },
      meta: { skipSuccessToast: true, skipErrorToast: true },
    },
  });

  const product = details.data?.data;
  const error =
    memberships.error || listings.error || details.error || submit.error;

  const selectListing = (next: string) => {
    setId(next);
    setDirty(false);
    setMessage('');
    submit.reset();
  };

  const retryAll = () => {
    if (!shopId) void memberships.refetch();
    if (enabled) void listings.refetch();
    if (enabled && id) void details.refetch();
  };

  const handlePageChange = (nextPage: number) => {
    selectListing('');
    void setPage(nextPage);
  };

  const handlePackageDirty = () => {
    setDirty(true);
    setMessage('');
  };

  const handleBeforeSave = () => client.cancelQueries({ queryKey: detailKey });

  const handlePackageSaved = (response: ShippingControllerUpdatePackage200) => {
    client.setQueryData(detailKey, response);
    void client.invalidateQueries({ queryKey: listingsKey });
    setDirty(false);
    setMessage('Package details saved.');
  };

  const handleSubmitForReview = () => {
    submit.mutate(
      { productId: id },
      {
        onSuccess: () => {
          void details.refetch();
          void client.invalidateQueries({ queryKey: listingsKey });
          setMessage('Listing submitted for review.');
        },
      },
    );
  };

  return {
    router,
    authenticated,
    shopId,
    enabled,
    page,
    id,
    saving,
    setSaving,
    dirty,
    message,
    error,
    noShop: authenticated && memberships.isSuccess && !shopId,
    isLoadingListings:
      authenticated &&
      (memberships.isPending || (enabled && listings.isPending)),
    isListingsPending: listings.isPending,
    listingsData: listings.data,
    isDetailsPending: Boolean(id && details.isPending),
    product,
    isSubmitting: submit.isPending,
    selectListing,
    retryAll,
    handlePageChange,
    handlePackageDirty,
    handleBeforeSave,
    handlePackageSaved,
    handleRefreshDetails: () => void details.refetch(),
    handleSubmitForReview,
    handleSearch: (value: string) =>
      router.push(`/products?search=${encodeURIComponent(value)}`),
  };
}
