'use client';

import { useState } from 'react';

import { parseAsInteger, parseAsStringLiteral, useQueryStates } from 'nuqs';

import type { OrderControllerBuyerListStatus } from '@/shared/api/models';
import { useOrderControllerBuyerList } from '@/shared/api/query-generated/orders/orders';
import { parseAsOffset } from '@/shared/utils/search-params.util';
import { useSession } from 'next-auth/react';

export const BUYER_ORDERS_PAGE_SIZE = 20;

const BUYER_ORDER_FILTERS = [
  'all',
  'pending',
  'preparing',
  'shipping',
  'delivered',
  'completed',
  'dispute',
  'returns',
  'cancelled',
] as const satisfies readonly (OrderControllerBuyerListStatus | 'all')[];

const BUYER_ORDERS_SEARCH_PARAMS = {
  offset: parseAsOffset,
  limit: parseAsInteger.withDefault(BUYER_ORDERS_PAGE_SIZE),
  status: parseAsStringLiteral(BUYER_ORDER_FILTERS).withDefault('all'),
};

const BEFORE_DELIVERY_FILTERS = new Set<string>([
  'pending',
  'preparing',
  'shipping',
]);

export function useBuyerOrders() {
  const { data: session, status } = useSession();
  const [{ offset, limit: rawLimit, status: filter }, setQuery] = useQueryStates(
    BUYER_ORDERS_SEARCH_PARAMS,
  );
  const limit = rawLimit > 0 && rawLimit <= 100 ? rawLimit : BUYER_ORDERS_PAGE_SIZE;
  const [expandedGroup, setExpandedGroup] = useState<'before' | 'after' | null>(
    () =>
      filter === 'all'
        ? null
        : BEFORE_DELIVERY_FILTERS.has(filter)
          ? 'before'
          : 'after',
  );
  const setOffset = (nextOffset: number) => setQuery({ offset: nextOffset });
  const setLimit = (nextLimit: number) =>
    setQuery({ limit: nextLimit, offset: 0 });
  const setFilter = (nextFilter: (typeof BUYER_ORDER_FILTERS)[number]) => {
    setQuery({ status: nextFilter, offset: 0 });
    if (nextFilter === 'all') {
      setExpandedGroup(null);
    } else {
      setExpandedGroup(
        BEFORE_DELIVERY_FILTERS.has(nextFilter) ? 'before' : 'after',
      );
    }
  };
  const selectGroup = (group: 'all' | 'before' | 'after') => {
    if (group === 'all') {
      setFilter('all');
      return;
    }
    setExpandedGroup((prev) => (prev === group ? null : group));
  };
  const enabled = status === 'authenticated' && !session?.error;
  const params = {
    limit: limit + 1,
    offset,
    ...(filter === 'all' ? {} : { status: filter }),
  };
  const orders = useOrderControllerBuyerList(params, {
    query: { enabled, queryKey: ['buyer-orders', session?.user.id, params] },
  });
  const items = orders.data?.data ?? [];
  const visible = items.slice(0, limit);

  return {
    offset,
    setOffset,
    limit,
    setLimit,
    filter,
    setFilter,
    activeGroup: expandedGroup,
    selectGroup,
    enabled,
    authLoading: status === 'loading',
    orders,
    items,
    visible,
  };
}
