'use client';

import { useMemo, useState } from 'react';

import { useShopMemberships } from '@/modules/shop/hooks/use-shop-memberships';
import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  moderationControllerCancelSubmission,
  moderationControllerSubmit,
} from '@/shared/api/query-generated/moderation/moderation';
import {
  productControllerUpdate,
  useProductControllerFindMine,
} from '@/shared/api/query-generated/products/products';
import { useShopRoleControllerMyPermissions } from '@/shared/api/query-generated/shop-roles/shop-roles';
import { useToastStore } from '@/shared/stores/toast.store';
import { formatCondition, formatPrice } from '@/shared/utils/product';
import { searchUrlUpdateOptions } from '@/shared/utils/search-params.util';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useQueryStates } from 'nuqs';

import { type SellerOrderFilter } from '../../orders/utils/seller-order-display';
import type { SellerNavKey, SellerProductItem } from '../types';
import { sellerDashboardSearchParams } from '../utils/seller-dashboard-search-params.util';
import { hasSellerTabAccess } from '../utils/seller-permissions.util';
import { SELLER_PRODUCT_STATUS_FILTERS } from '../utils/seller-tab.util';

export function useSellerDashboard() {
  const queryClient = useQueryClient();
  const addToast = useToastStore((s) => s.addToast);
  const { data: session, status } = useSession();
  const [
    {
      tab: activeTab,
      productsPage,
      orderStatus: orderFilter,
      orderId: selectedOrderId,
      productSearch,
      productStatus,
    },
    setQueryState,
  ] = useQueryStates(sellerDashboardSearchParams);

  const [productsLimit, setProductsLimitState] = useState(20);
  const setSelectedOrderId = (orderId: string) =>
    void setQueryState({ orderId: orderId || null });
  const setActiveTab = (tab: SellerNavKey) =>
    setQueryState({ tab, ...(tab !== 'orders' ? { orderId: null } : {}) });
  const setProductsPage = (nextPage: number) =>
    setQueryState({ productsPage: nextPage });
  const setProductsLimit = (nextLimit: number) => {
    setProductsLimitState(nextLimit);
    void setQueryState({ productsPage: 1 });
  };
  const setOrderFilter = (orderStatus: SellerOrderFilter) =>
    setQueryState({ orderStatus });
  const setProductSearch = (value: string | null) =>
    setQueryState(
      { productSearch: value || null, productsPage: 1 },
      searchUrlUpdateOptions(value),
    );
  const setProductStatus = (
    nextStatus: (typeof SELLER_PRODUCT_STATUS_FILTERS)[number],
  ) => setQueryState({ productStatus: nextStatus, productsPage: 1 });

  const enabled = status === 'authenticated' && !session?.error;

  const memberships = useShopMemberships(enabled, session?.user.id);

  const activeShop = memberships.data?.data;

  const isOwner = activeShop?.memberRole === 'OWNER';
  const shopName = activeShop?.shop.name || 'Seller workspace';
  const shopDescription = activeShop?.shop.description ?? '';
  const shopId = activeShop?.shopId || '';

  const shopLogo =
    (activeShop?.shop as { logoUrl?: string | null } | undefined)?.logoUrl ??
    null;

  const myPermissionsQuery = useShopRoleControllerMyPermissions(shopId, {
    query: {
      enabled: Boolean(enabled && shopId && !isOwner),
      staleTime: 60_000,
    },
  });
  const roleNames: string[] = isOwner
    ? ['Owner']
    : (myPermissionsQuery.data?.data?.roles ?? []);
  const roleLabel =
    roleNames.length > 0
      ? roleNames.join(', ')
      : activeShop?.memberRole === 'STAFF'
        ? 'Staff'
        : '';
  const accountSubtitle = [roleLabel, session?.user.email]
    .filter(Boolean)
    .join('\n');
  const permissions: string[] = useMemo(
    () =>
      isOwner
        ? []
        : ((myPermissionsQuery.data?.data as { permissions?: string[] } | undefined)
            ?.permissions ?? []),
    [isOwner, myPermissionsQuery.data],
  );
  const permissionsPending =
    Boolean(enabled && shopId && !isOwner) && myPermissionsQuery.isPending;
  const canAccessTab = (tab: SellerNavKey) =>
    isOwner || (!permissionsPending && hasSellerTabAccess(tab, permissions, false));

  // Query seller products only when user is on products tab and has permission
  const myProductsQuery = useProductControllerFindMine(
    { page: productsPage, limit: productsLimit },
    {
      request: { headers: { 'X-Shop-Id': shopId } },
      query: {
        enabled: Boolean(
          enabled &&
            shopId &&
            activeTab === 'products' &&
            canAccessTab('products'),
        ),
        queryKey: ['seller-my-products', shopId, productsPage, productsLimit],
      },
    },
  );

  const sellerProducts: SellerProductItem[] = useMemo(() => {
    const statuses: Record<string, SellerProductItem['status']> = {
      DRAFT: 'Draft',
      PENDING_REVIEW: 'In review',
      SUSPENDED: 'Suspended',
      ACTIVE: 'Active',
      HELD: 'Held',
      SOLD: 'Sold',
      INACTIVE: 'Inactive',
    };
    return (myProductsQuery.data?.data?.data ?? []).map((product) => ({
      id: product.id,
      title: product.title || 'Untitled listing',
      size: product.size || 'Size unavailable',
      condition: formatCondition(product.condition) || 'Condition unavailable',
      price: formatPrice(product.price),
      status: statuses[product.status],
      isLocked: product.status === 'HELD' || product.status === 'SOLD',
      image: product.coverUrl,
    }));
  }, [myProductsQuery.data?.data]);

  const productActionMutation = useMutation({
    mutationFn: async ({
      productId,
      action,
    }: {
      productId: string;
      action: 'hide' | 'submit' | 'cancel';
    }) => {
      const request = { headers: { 'X-Shop-Id': shopId } };
      if (action === 'hide') {
        return productControllerUpdate(productId, {}, request);
      }
      if (action === 'submit') {
        return moderationControllerSubmit(productId, request);
      }
      return moderationControllerCancelSubmission(productId, request);
    },
    onSuccess: async (_data, vars) => {
      await queryClient.invalidateQueries({
        queryKey: ['seller-my-products', shopId],
      });
      const titles = {
        hide: 'Listing moved to draft',
        submit: 'Submitted for review',
        cancel: 'Submission cancelled',
      };
      addToast({
        type: 'success',
        title: titles[vars.action],
        durationMs: 3000,
      });
    },
    onError: (error) => {
      addToast({
        type: 'error',
        title: 'Action failed',
        description: getApiErrorMessage(error),
        durationMs: 4000,
      });
    },
  });

  return {
    enabled,
    memberships,
    activeShop,
    isOwner,
    shopName,
    shopDescription,
    shopId,
    shopLogo,
    accountSubtitle,
    permissions,
    permissionsPending,
    canAccessTab,
    myProductsQuery,
    sellerProducts,
    activeTab,
    setActiveTab,
    productsPage,
    setProductsPage,
    productsLimit,
    setProductsLimit,
    orderFilter,
    setOrderFilter,
    selectedOrderId,
    setSelectedOrderId,
    productSearch,
    setProductSearch,
    productStatus,
    setProductStatus,
    pendingProductId: productActionMutation.isPending
      ? productActionMutation.variables?.productId
      : undefined,
    onProductAction: (
      productId: string,
      action: 'hide' | 'submit' | 'cancel',
    ) => productActionMutation.mutate({ productId, action }),
  };
}
