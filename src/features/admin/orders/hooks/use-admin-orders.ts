'use client';

import { useEffect, useMemo, useState } from 'react';

import type { SellerOrderFilter } from '@/shared/utils/workspace-order-display';
import { orderControllerAdminList } from '@/shared/api/generated/orders/orders';
import { useDebounce } from '@/shared/hooks/use-debounce';
import {
  filterAndSortOrders,
  type OrderPaymentFilter,
  type OrderSort,
} from '@/shared/utils/order-filter';
import { useQuery } from '@tanstack/react-query';

const DEFAULT_LIMIT = 20;

export function useAdminOrders() {
  const [statusFilter, setStatusFilter] = useState<SellerOrderFilter>('all');
  const [search, setSearch] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<OrderPaymentFilter>('all');
  const [sortBy, setSortBy] = useState<OrderSort>('updated');
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const [offset, setOffset] = useState(0);
  const [expandedId, setExpandedId] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const debouncedSearch = useDebounce(search.trim(), 250);
  const hasClientFilter = paymentFilter !== 'all' || sortBy !== 'newest';

  const ordersQuery = useQuery({
    queryKey: [
      'admin-orders',
      statusFilter,
      debouncedSearch,
      hasClientFilter ? 100 : limit + 1,
      hasClientFilter ? 0 : offset,
    ],
    queryFn: ({ signal }) =>
      orderControllerAdminList(
        {
          status: statusFilter === 'all' ? undefined : statusFilter,
          search: debouncedSearch || undefined,
          limit: hasClientFilter ? 100 : limit + 1,
          offset: hasClientFilter ? 0 : offset,
        },
        { signal },
      ).then((res) => res.data),
  });

  const rawRows = ordersQuery.data ?? [];
  const hasNext = !hasClientFilter && rawRows.length > limit;
  const pageRows = hasNext ? rawRows.slice(0, limit) : rawRows;

  const items = useMemo(
    () =>
      filterAndSortOrders(pageRows, {
        search: '',
        paymentFilter,
        sortBy,
      }),
    [pageRows, paymentFilter, sortBy],
  );

  const handleFilterChange = (next: SellerOrderFilter) => {
    setStatusFilter(next);
    setOffset(0);
    setExpandedId('');
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setOffset(0);
  };

  const handleLimitChange = (next: number) => {
    setLimit(next);
    setOffset(0);
  };

  return {
    statusFilter,
    handleFilterChange,
    search,
    handleSearchChange,
    paymentFilter,
    setPaymentFilter,
    sortBy,
    setSortBy,
    limit,
    handleLimitChange,
    offset,
    setOffset,
    hasNext,
    hasClientFilter,
    isTruncated: hasClientFilter && rawRows.length === 100,
    expandedId,
    setExpandedId,
    nowMs,
    items,
    ordersQuery,
  };
}
