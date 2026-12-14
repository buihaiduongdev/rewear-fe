'use client';

import { useMemo } from 'react';

import {
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  useQueryState,
} from 'nuqs';

import { useShopMemberships } from '@/modules/shop/hooks/use-shop-memberships';
import { useProductControllerFindMine } from '@/shared/api/query-generated/products/products';
import { formatCondition, formatPrice } from '@/shared/utils/product';
import { useSession } from 'next-auth/react';

import { SELLER_ORDER_FILTERS } from '../../orders/utils/seller-order-display';
import type { SellerProductItem } from '../types';
import {
  SELLER_PRODUCT_STATUS_FILTERS,
  VALID_SELLER_TABS,
} from '../utils/seller-tab.util';

export function useSellerDashboard() {
  const { data: session, status } = useSession();
  const [activeTab, setActiveTab] = useQueryState(
    'tab',
    parseAsStringLiteral(VALID_SELLER_TABS).withDefault('overview'),
  );
  const [productsPage, setProductsPage] = useQueryState(
    'productsPage',
    parseAsInteger.withDefault(1),
  );
  const [orderFilter, setOrderFilter] = useQueryState(
    'orderStatus',
    parseAsStringLiteral(SELLER_ORDER_FILTERS).withDefault('all'),
  );
  const [productSearch, setProductSearch] = useQueryState(
    'productSearch',
    parseAsString.withDefault(''),
  );
  const [productStatus, setProductStatus] = useQueryState(
    'productStatus',
    parseAsStringLiteral(SELLER_PRODUCT_STATUS_FILTERS).withDefault('All'),
  );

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
    { page: productsPage, limit: 20 },
    {
      request: { headers: { 'X-Shop-Id': shopId } },
      query: {
        enabled: Boolean(enabled && shopId),
        queryKey: ['seller-my-products', shopId, productsPage],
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
    orderFilter,
    setOrderFilter,
    productSearch,
    setProductSearch,
    productStatus,
    setProductStatus,
  };
}
