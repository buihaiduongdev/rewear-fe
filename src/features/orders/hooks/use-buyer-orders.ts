'use client';

import { parseAsStringLiteral, useQueryState } from 'nuqs';

import type { OrderControllerBuyerListStatus } from '@/shared/api/models';
import { useOrderControllerBuyerList } from '@/shared/api/query-generated/orders/orders';
import { parseAsOffset } from '@/shared/utils/search-params.util';
import { useSession } from 'next-auth/react';

export const BUYER_ORDERS_PAGE_SIZE = 20;

const BUYER_ORDER_FILTERS = [
  'all',
  'waiting',
  'pending',
  'preparing',
  'shipping',
  'delivered',
  'completed',
  'dispute',
  'returns',
  'cancelled',
] as const satisfies readonly (OrderControllerBuyerListStatus | 'all')[];

export function useBuyerOrders() {
  const { data: session, status } = useSession();
  const [offset, setOffset] = useQueryState('offset', parseAsOffset);
  const [filter, setFilter] = useQueryState(
    'status',
    parseAsStringLiteral(BUYER_ORDER_FILTERS).withDefault('all'),
  );
  const enabled = status === 'authenticated' && !session?.error;
  const params = {
    limit: BUYER_ORDERS_PAGE_SIZE + 1,
    offset,
    ...(filter === 'all' ? {} : { status: filter }),
  };
  const orders = useOrderControllerBuyerList(params, {
    query: { enabled, queryKey: ['buyer-orders', session?.user.id, params] },
  });
  const items = orders.data?.data ?? [];
  const visible = items.slice(0, BUYER_ORDERS_PAGE_SIZE);

  return {
    offset,
    setOffset,
    filter,
    setFilter,
    enabled,
    authLoading: status === 'loading',
    orders,
    items,
    visible,
  };
}
