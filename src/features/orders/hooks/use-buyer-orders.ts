'use client';

import { useMemo, useState } from 'react';

import { parseAsInteger, parseAsStringLiteral, useQueryStates } from 'nuqs';

import type { OrderControllerBuyerListStatus } from '@/shared/api/models';
import { useOrderControllerBuyerList } from '@/shared/api/query-generated/orders/orders';
import {
  filterAndSortOrders,
  type OrderPaymentFilter,
  type OrderSort,
} from '@/shared/utils/order-filter';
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

export function useBuyerOrders() {
  const { data: session, status } = useSession();
  const [{ offset, limit: rawLimit, status: filter }, setQuery] = useQueryStates(
    BUYER_ORDERS_SEARCH_PARAMS,
  );
  const [search, setSearch] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<OrderPaymentFilter>('all');
  const [sortBy, setSortBy] = useState<OrderSort>('updated');
  const limit =
    rawLimit > 0 && rawLimit < 100 ? rawLimit : BUYER_ORDERS_PAGE_SIZE;
  const setOffset = (nextOffset: number) => setQuery({ offset: nextOffset });
  const setLimit = (nextLimit: number) =>
    setQuery({ limit: nextLimit, offset: 0 });
  const setFilter = (nextFilter: (typeof BUYER_ORDER_FILTERS)[number]) => {
    setQuery({ status: nextFilter, offset: 0 });
  };
  const enabled = status === 'authenticated' && !session?.error;
  const hasClientFilter =
    Boolean(search.trim()) ||
    paymentFilter !== 'all' ||
    sortBy !== 'updated';
  const params = {
    limit: hasClientFilter ? 100 : limit + 1,
    offset: hasClientFilter ? 0 : offset,
    ...(filter !== 'all' ? { status: filter } : {}),
  };
  const orders = useOrderControllerBuyerList(params, {
    query: { enabled, queryKey: ['buyer-orders', session?.user.id, params] },
  });
  const items = orders.data?.data ?? [];
  const filtered = useMemo(
    () =>
      filterAndSortOrders(orders.data?.data ?? [], {
        search,
        paymentFilter,
        sortBy,
      }),
    [orders.data?.data, search, paymentFilter, sortBy],
  );
  const visible = hasClientFilter ? filtered : filtered.slice(0, limit);

  return {
    offset,
    setOffset,
    limit,
    setLimit,
    filter,
    setFilter,
    search,
    setSearch,
    paymentFilter,
    setPaymentFilter,
    sortBy,
    setSortBy,
    hasClientFilter,
    isTruncated: hasClientFilter && items.length === 100,
    enabled,
    authLoading: status === 'loading',
    orders,
    items,
    visible,
  };
}
