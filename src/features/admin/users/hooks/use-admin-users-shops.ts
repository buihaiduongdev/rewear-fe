'use client';

import { useState } from 'react';

import { getPublicShopListItems } from '@/modules/shop/api/public-shop-list';
import { shopKycControllerQueue } from '@/shared/api/generated/shop-kyc/shop-kyc';
import type {
  ShopControllerFindAll200DataDataItem,
  UserControllerFindAll200DataDataItem,
} from '@/shared/api/models';
import { orvalRequest } from '@/shared/api/orval-request';
import { useUserControllerFindAll } from '@/shared/api/query-generated/users/users';
import { useToastStore } from '@/shared/stores/toast.store';
import { searchUrlUpdateOptions } from '@/shared/utils/search-params.util';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useQueryStates } from 'nuqs';

import {
  adminUsersSearchParams,
  type DirectoryTab,
} from '../utils/admin-users-search-params.util';

export type AdminShopDetail = ShopControllerFindAll200DataDataItem & {
  owner: { id: string; fullName: string; email: string } | null;
  kyc: {
    id: string;
    documentNumber: string;
    submittedAt: string | null;
    reviewedAt: string | null;
    reason: string | null;
  } | null;
  pickupLocation: {
    contactName: string;
    phone: string;
    addressLine1: string;
    wardName: string | null;
    districtName: string | null;
    provinceName: string | null;
    ghnSyncStatus: string;
    ghnShopId: number | null;
  } | null;
  stats: {
    memberCount: number;
    productCount: number;
    orderCount: number;
    disputeCount: number;
    followerCount: number;
    reviewCount: number;
    ratingAverage: number | null;
  };
};

export type { DirectoryTab };

export function useAdminUsersShops() {
  const [{ tab, search, userPage, kycPage }, setQueryState] = useQueryStates(
    adminUsersSearchParams,
  );
  const setUserPage = (nextPage: number) =>
    setQueryState({ userPage: nextPage });
  const setKycPage = (nextPage: number) => setQueryState({ kycPage: nextPage });

  const [selectedUser, setSelectedUser] =
    useState<UserControllerFindAll200DataDataItem | null>(null);
  const [selectedShop, setSelectedShop] =
    useState<ShopControllerFindAll200DataDataItem | null>(null);
  const [selectedKycId, setSelectedKycId] = useState<string | null>(null);

  const shopDetailQuery = useQuery({
    queryKey: ['admin-shop-detail', selectedShop?.id],
    queryFn: ({ signal }) =>
      orvalRequest<{ data: AdminShopDetail }>({
        url: `/api/shops/admin/${selectedShop!.id}`,
        method: 'GET',
        signal,
      }),
    enabled: Boolean(selectedShop?.id),
    retry: false,
  });

  const usersQuery = useUserControllerFindAll(
    {
      page: userPage,
      limit: 20,
      ...(search.trim() ? { search: search.trim() } : {}),
    },
    { query: { enabled: tab === 'users', retry: false } },
  );

  const shopsQuery = useQuery({
    queryKey: ['admin-shops'],
    queryFn: ({ signal }) =>
      orvalRequest<{
        data: {
          data: (ShopControllerFindAll200DataDataItem & {
            disputeCount?: number;
          })[];
        };
      }>({ url: '/api/shops/admin', method: 'GET', signal }),
    enabled: tab === 'shops',
    retry: false,
  });

  const shopStatusMutation = useMutation({
    mutationFn: ({
      shopId,
      status,
    }: {
      shopId: string;
      status: 'ACTIVE' | 'INACTIVE';
    }) =>
      orvalRequest<{ data: ShopControllerFindAll200DataDataItem }>({
        url: `/api/shops/admin/${shopId}/status`,
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        data: { status },
      }),
  });

  const kycQuery = useQuery({
    queryKey: ['admin-kyc-applications', kycPage],
    queryFn: ({ signal }) => shopKycControllerQueue({ signal }),
    enabled: tab === 'kyc',
    retry: false,
  });

  const users = usersQuery.data?.data.data ?? [];
  const totalUsers = usersQuery.data?.data.meta.totalItems ?? 0;
  const hasNextUsers = Boolean(usersQuery.data?.data.links.next);

  const normalizedSearch = search.trim().toLowerCase();
  const shops = getPublicShopListItems(shopsQuery.data?.data).filter((shop) =>
    normalizedSearch
      ? shop.name.toLowerCase().includes(normalizedSearch) ||
        (shop.description ?? '').toLowerCase().includes(normalizedSearch)
      : true,
  );

  const kycItems = kycQuery.data?.data.data ?? [];
  const hasNextKyc = Boolean(kycQuery.data?.data.links.next);

  const handleTabChange = (nextTab: DirectoryTab) => {
    void setQueryState({ tab: nextTab });
  };

  const handleSearchChange = (value: string) => {
    void setQueryState(
      { search: value || null, userPage: 1 },
      searchUrlUpdateOptions(value),
    );
  };

  const handleUserSaved = async () => {
    setSelectedUser(null);
    useToastStore.getState().addToast({
      type: 'success',
      title: 'Account status updated.',
    });
    await usersQuery.refetch();
  };

  const handleKycStale = async () => {
    setSelectedKycId(null);
    await kycQuery.refetch();
  };

  const handleKycDecided = async () => {
    setSelectedKycId(null);
    useToastStore.getState().addToast({
      type: 'success',
      title: 'KYC review decision saved.',
    });
    await kycQuery.refetch();
  };

  const handleToggleShopStatus = (
    shop: ShopControllerFindAll200DataDataItem,
  ) => {
    const nextStatus = shop.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    shopStatusMutation.mutate(
      { shopId: shop.id, status: nextStatus },
      {
        onSuccess: async () => {
          setSelectedShop((current) =>
            current?.id === shop.id
              ? { ...current, status: nextStatus }
              : current,
          );
          useToastStore.getState().addToast({
            type: 'success',
            title:
              nextStatus === 'INACTIVE'
                ? 'Shop deactivated.'
                : 'Shop reactivated.',
          });
          await shopsQuery.refetch();
        },
        onError: () => {
          useToastStore.getState().addToast({
            type: 'error',
            title: 'Could not update shop status.',
          });
        },
      },
    );
  };

  return {
    tab,
    handleTabChange,
    search,
    handleSearchChange,
    userPage,
    setUserPage,
    kycPage,
    setKycPage,
    selectedUser,
    setSelectedUser,
    selectedShop,
    setSelectedShop,
    shopDetail: shopDetailQuery.data?.data ?? null,
    isShopDetailPending: shopDetailQuery.isPending,
    isShopDetailError: shopDetailQuery.isError,
    selectedKycId,
    setSelectedKycId,
    users,
    totalUsers,
    hasNextUsers,
    isUsersPending: usersQuery.isPending,
    isUsersError: usersQuery.isError,
    refetchUsers: () => void usersQuery.refetch(),
    shops,
    isShopsPending: shopsQuery.isPending,
    isShopsError: shopsQuery.isError,
    refetchShops: () => void shopsQuery.refetch(),
    kycItems,
    hasNextKyc,
    isKycPending: kycQuery.isPending,
    isKycError: kycQuery.isError,
    isKycFetching: kycQuery.isFetching,
    refetchKyc: () => void kycQuery.refetch(),
    handleUserSaved,
    handleKycStale,
    handleKycDecided,
    handleToggleShopStatus,
    isUpdatingShopStatus: shopStatusMutation.isPending,
  };
}
