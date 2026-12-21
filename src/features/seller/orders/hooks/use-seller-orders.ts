'use client';

import { useEffect, useMemo, useState } from 'react';

import { useQueryStates } from 'nuqs';

import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  orderControllerAccept,
  orderControllerReject,
  useOrderControllerShopList,
} from '@/shared/api/query-generated/orders/orders';
import {
  getShipmentControllerShopViewQueryKey,
  shipmentControllerCreate,
  shipmentControllerLabel,
} from '@/shared/api/query-generated/shipments/shipments';
import { useToastStore } from '@/shared/stores/toast.store';
import { useQueryClient } from '@tanstack/react-query';

import {
  filterAndSortOrders,
  type OrderPaymentFilter,
  type OrderSort,
} from '@/shared/utils/order-filter';
import { searchUrlUpdateOptions } from '@/shared/utils/search-params.util';

import { type SellerOrderFilter } from '../utils/seller-order-display';
import { createSellerOrdersSearchParams } from '../utils/seller-orders-search-params.util';

export const SELLER_ORDERS_PAGE_SIZE = 20;

export function useSellerOrders(
  shopId: string,
  enabled: boolean,
  initialFilter: SellerOrderFilter = 'all',
  initialOrderId = '',
) {
  const queryClient = useQueryClient();
  const searchParams = useMemo(
    () => createSellerOrdersSearchParams(initialFilter),
    [initialFilter],
  );
  const [
    { orderStatus: statusFilter, orderSearch: search, orderOffset: offset },
    setQueryState,
  ] = useQueryStates(searchParams);
  const [expandedId, setExpandedId] = useState<string>(initialOrderId);
  const [limit, setLimitState] = useState(SELLER_ORDERS_PAGE_SIZE);
  const [paymentFilter, setPaymentFilter] = useState<OrderPaymentFilter>('all');
  const [sortBy, setSortBy] = useState<OrderSort>('updated');
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const [labelLinks, setLabelLinks] = useState<Record<string, string>>({});
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Tick every 30s so 24h confirm-by and 72h escrow countdowns stay live
  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  const hasClientFilter =
    Boolean(search.trim()) ||
    paymentFilter !== 'all' ||
    sortBy !== 'updated';

  const ordersQuery = useOrderControllerShopList(
    shopId,
    {
      ...(statusFilter !== 'all' ? { status: statusFilter } : {}),
      limit: hasClientFilter ? 100 : limit + 1,
      offset: hasClientFilter ? 0 : offset,
    },
    { query: { enabled: enabled && Boolean(shopId) } },
  );

  const items = useMemo(
    () =>
      filterAndSortOrders(ordersQuery.data?.data ?? [], {
        search,
        paymentFilter,
        sortBy,
      }),
    [ordersQuery.data?.data, search, paymentFilter, sortBy],
  );

  const rawCount = (ordersQuery.data?.data ?? []).length;
  const hasNext = !hasClientFilter && rawCount > limit;
  const visibleItems = hasClientFilter ? items : items.slice(0, limit);

  const setLimit = (nextLimit: number) => {
    setLimitState(nextLimit);
    void setQueryState({ orderOffset: 0 });
  };

  const setSearch = (value: string) =>
    setQueryState(
      { orderSearch: value || null, orderOffset: 0 },
      searchUrlUpdateOptions(value),
    );

  const setOffset = (updater: number | ((prev: number) => number)) =>
    setQueryState((prev) => ({
      orderOffset:
        typeof updater === 'function' ? updater(prev.orderOffset) : updater,
    }));

  const handleFilterChange = (next: SellerOrderFilter) => {
    void setQueryState({ orderStatus: next, orderOffset: 0 });
    setError('');
  };

  async function acceptOrder(orderId: string) {
    setBusyId(orderId);
    setError('');
    try {
      await orderControllerAccept(shopId, orderId, {});
      useToastStore.getState().addToast({
        type: 'success',
        title: 'Order confirmed. You can now book a carrier shipment.',
      });
      await ordersQuery.refetch();
    } catch (cause) {
      setError(getApiErrorMessage(cause));
    } finally {
      setBusyId('');
    }
  }

  async function rejectOrder(orderId: string, reason: string) {
    setBusyId(orderId);
    setError('');
    try {
      await orderControllerReject(shopId, orderId, { reason: reason.trim() });
      useToastStore.getState().addToast({
        type: 'success',
        title: 'Order rejected and buyer refund initiated.',
      });
      await ordersQuery.refetch();
      return true;
    } catch (cause) {
      setError(getApiErrorMessage(cause));
      return false;
    } finally {
      setBusyId('');
    }
  }

  async function createShipment(orderId: string) {
    setBusyId(orderId);
    setError('');
    try {
      const response = await shipmentControllerCreate(shopId, orderId, {});
      setExpandedId(orderId);
      useToastStore.getState().addToast({
        type: 'success',
        title: response.data.orderCode
          ? `Carrier shipment booked (${response.data.orderCode}).`
          : 'Carrier shipment booking submitted.',
      });
      await queryClient.invalidateQueries({
        queryKey: getShipmentControllerShopViewQueryKey(shopId, orderId),
      });
      await ordersQuery.refetch();
      return true;
    } catch (cause) {
      setError(getApiErrorMessage(cause));
      return false;
    } finally {
      setBusyId('');
    }
  }

  async function printShippingLabel(orderId: string) {
    setBusyId(orderId);
    setError('');
    try {
      const response = await shipmentControllerLabel(shopId, orderId, {});
      const url = response.data.url;
      setLabelLinks((prev) => ({ ...prev, [orderId]: url }));
      if (typeof window !== 'undefined') {
        window.open(url, '_blank', 'noopener,noreferrer');
      }
      useToastStore.getState().addToast({
        type: 'success',
        title: 'Carrier A5 shipping label opened in a new tab.',
      });
      return url;
    } catch (cause) {
      setError(getApiErrorMessage(cause));
      return null;
    } finally {
      setBusyId('');
    }
  }

  async function refreshOrders() {
    await Promise.all([
      ordersQuery.refetch(),
      ...(expandedId
        ? [
            queryClient.invalidateQueries({
              queryKey: getShipmentControllerShopViewQueryKey(
                shopId,
                expandedId,
              ),
            }),
          ]
        : []),
    ]);
  }

  return {
    statusFilter,
    handleFilterChange,
    search,
    setSearch,
    paymentFilter,
    setPaymentFilter,
    sortBy,
    setSortBy,
    offset,
    setOffset,
    limit,
    setLimit,
    hasNext,
    hasClientFilter,
    isTruncated: hasClientFilter && rawCount === 100,
    expandedId,
    setExpandedId,
    busyId,
    error,
    labelLinks,
    nowMs,
    ordersQuery,
    items: visibleItems,
    refreshOrders,
    acceptOrder,
    rejectOrder,
    createShipment,
    printShippingLabel,
  };
}
