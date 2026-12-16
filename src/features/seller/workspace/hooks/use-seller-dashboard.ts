'use client';

import { useMemo, useState } from 'react';

import { useShopMemberships } from '@/modules/shop/hooks/use-shop-memberships';
import { useProductControllerFindMine } from '@/shared/api/query-generated/products/products';
import { formatCondition, formatPrice } from '@/shared/utils/product';
import { searchUrlUpdateOptions } from '@/shared/utils/search-params.util';
import { useSession } from 'next-auth/react';
import { useQueryStates } from 'nuqs';

import { type SellerOrderFilter } from '../../orders/utils/seller-order-display';
import type { SellerNavKey, SellerProductItem } from '../types';
import { sellerDashboardSearchParams } from '../utils/seller-dashboard-search-params.util';
import { SELLER_PRODUCT_STATUS_FILTERS } from '../utils/seller-tab.util';

export function useSellerDashboard() {
  const { data: session, status } = useSession();
  const [
    {
      tab: activeTab,
      productsPage,
      orderStatus: orderFilter,
      productSearch,
      productStatus,
    },
    setQueryState,
  ] = useQueryStates(sellerDashboardSearchParams);

  const [productsLimit, setProductsLimitState] = useState(20);
  const setActiveTab = (tab: SellerNavKey) => setQueryState({ tab });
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

  // Query seller products if shopId is present
  const myProductsQuery = useProductControllerFindMine(
    { page: productsPage, limit: productsLimit },
    {
      request: { headers: { 'X-Shop-Id': shopId } },
      query: {
        enabled: Boolean(enabled && shopId),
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

  return {
    enabled,
    memberships,
    activeShop,
    isOwner,
    shopName,
    shopDescription,
    shopId,
    shopLogo,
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
    productSearch,
    setProductSearch,
    productStatus,
    setProductStatus,
  };
}
