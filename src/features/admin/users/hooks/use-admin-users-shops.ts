'use client';

import { useState } from 'react';

import { useQueryStates } from 'nuqs';

import { getPublicShopListItems } from '@/modules/shop/api/public-shop-list';
import { shopKycControllerQueue } from '@/shared/api/generated/shop-kyc/shop-kyc';
import type {
  ShopControllerFindAll200DataDataItem,
  UserControllerFindAll200DataDataItem,
} from '@/shared/api/models';
import { useShopControllerFindAll } from '@/shared/api/query-generated/shops/shops';
import { useUserControllerFindAll } from '@/shared/api/query-generated/users/users';
import { useToastStore } from '@/shared/stores/toast.store';
import { searchUrlUpdateOptions } from '@/shared/utils/search-params.util';
import { useQuery } from '@tanstack/react-query';

import {
  adminUsersSearchParams,
  type DirectoryTab,
} from '../utils/admin-users-search-params.util';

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

  const usersQuery = useUserControllerFindAll(
    {
      page: userPage,
      limit: 20,
      ...(search.trim() ? { search: search.trim() } : {}),
    },
    { query: { enabled: tab === 'users', retry: false } },
  );

  const shopsQuery = useShopControllerFindAll(undefined, {
    query: { enabled: tab === 'shops', retry: false },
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
  };
}
