'use client';

import type { DisputeCaseView } from '@/modules/disputes/api';
import { disputeControllerShop } from '@/shared/api/generated/disputes/disputes';
import { useOrderControllerShopList } from '@/shared/api/query-generated/orders/orders';
import { useShopFinanceControllerViewFinance } from '@/shared/api/query-generated/shop-finance/shop-finance';
import { Badge } from '@/shared/components/ui/badge';
import { PermissionDeniedPanel } from '@/shared/components/ui/request-state';
import { getOrderStatusVariant } from '@/shared/utils/order-status';
import { formatPrice } from '@/shared/utils/product';
import { useQuery } from '@tanstack/react-query';
import { Clock, RotateCcw, Truck, Wallet } from 'lucide-react';

import {
  getOrderDisplayCode,
  getSellerOrderStatusLabel,
  type SellerOrderFilter,
} from '../../orders/utils/seller-order-display';
import type { SellerNavKey } from '../types';

export function SellerOverviewSection({
  shopId,
  enabled,
  canViewOrders = true,
  canViewReturns = true,
  canViewFunds = true,
  onNavigate,
}: {
  shopId: string;
  shopName?: string;
  enabled: boolean;
  canViewOrders?: boolean;
  canViewReturns?: boolean;
  canViewFunds?: boolean;
  onNavigate: (
    tab: SellerNavKey,
    orderFilter?: SellerOrderFilter,
    orderId?: string,
  ) => void;
}) {
  const ordersQuery = useOrderControllerShopList(
    shopId,
    { limit: 50, offset: 0 },
    { query: { enabled: enabled && Boolean(shopId) && canViewOrders } },
  );
  const disputesQuery = useQuery({
    queryKey: ['seller-shop-disputes', shopId],
    queryFn: () => disputeControllerShop(shopId),
    enabled: enabled && Boolean(shopId) && canViewReturns,
    retry: false,
  });
  const financeQuery = useShopFinanceControllerViewFinance(shopId, undefined, {
    query: {
      enabled: enabled && Boolean(shopId) && canViewFunds,
      queryKey: ['seller-finance', shopId],
      retry: false,
    },
  });

  const orders = ordersQuery.data?.data ?? [];
  const pendingCount = orders.filter((o) => o.status === 'pending').length;
  const inFulfillmentCount = orders.filter(
    (o) => o.status === 'preparing' || o.status === 'shipping',
  ).length;
  const disputes = (disputesQuery.data?.data ??
    []) as unknown as DisputeCaseView[];
  const openReturnsCount = disputes.filter((d) => d.state === 'OPEN').length;
  const availableBalance = financeQuery.data?.data.available;
  const recentOrders = orders.slice(0, 5);

  if (!canViewOrders && !canViewFunds) {
    return (
      <PermissionDeniedPanel
        title="You don't have access to overview data"
        description="Your current shop role does not include permission to view orders or shop balance. Contact the shop owner if you need access."
        permissionLabel="View orders / Shop owner"
      />
    );
  }

  return (
    <div className="space-y-8">
      <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] sm:text-[36px] sm:leading-[42px]">
        Overview
      </h1>

      <section aria-label="Shop activity">
        <div className="border-rewear-border bg-rewear-surface grid grid-cols-2 border md:grid-cols-4 md:divide-x">
          <button
            type="button"
            onClick={() => onNavigate('orders', 'pending')}
            className="border-rewear-border hover:bg-rewear-soft/50 flex cursor-pointer flex-col gap-1.5 border-b p-5 text-left transition-colors md:border-b-0"
          >
            <span className="text-rewear-muted inline-flex items-center gap-1.5 text-xs font-semibold">
              <Clock size={14} aria-hidden="true" />
              Pending orders
            </span>
            <span className="text-[28px] leading-[34px] font-semibold tabular-nums">
              {!canViewOrders ? (
                <span className="text-rewear-muted text-sm font-medium">
                  No access
                </span>
              ) : ordersQuery.isPending ? (
                '—'
              ) : (
                pendingCount
              )}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('orders', 'preparing')}
            className="border-rewear-border hover:bg-rewear-soft/50 flex cursor-pointer flex-col gap-1.5 border-b border-l p-5 text-left transition-colors md:border-b-0 md:border-l-0"
          >
            <span className="text-rewear-muted inline-flex items-center gap-1.5 text-xs font-semibold">
              <Truck size={14} aria-hidden="true" />
              Preparing &amp; shipping
            </span>
            <span className="text-[28px] leading-[34px] font-semibold tabular-nums">
              {!canViewOrders ? (
                <span className="text-rewear-muted text-sm font-medium">
                  No access
                </span>
              ) : ordersQuery.isPending ? (
                '—'
              ) : (
                inFulfillmentCount
              )}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('returns')}
            className="border-rewear-border hover:bg-rewear-soft/50 flex cursor-pointer flex-col gap-1.5 p-5 text-left transition-colors"
          >
            <span className="text-rewear-muted inline-flex items-center gap-1.5 text-xs font-semibold">
              <RotateCcw size={14} aria-hidden="true" />
              Open returns
            </span>
            <span className="text-[28px] leading-[34px] font-semibold tabular-nums">
              {!canViewReturns ? (
                <span className="text-rewear-muted text-sm font-medium">
                  No access
                </span>
              ) : disputesQuery.isPending || disputesQuery.isError ? (
                '—'
              ) : (
                openReturnsCount
              )}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('funds')}
            className="border-rewear-border hover:bg-rewear-soft/50 flex cursor-pointer flex-col gap-1.5 border-l p-5 text-left transition-colors md:border-l-0"
          >
            <span className="text-rewear-muted inline-flex items-center gap-1.5 text-xs font-semibold">
              <Wallet size={14} aria-hidden="true" />
              Available balance
            </span>
            <span className="text-[28px] leading-[34px] font-semibold tabular-nums">
              {!canViewFunds ? (
                <span className="text-rewear-muted text-sm font-medium">
                  No access
                </span>
              ) : financeQuery.isPending ||
                financeQuery.isError ||
                availableBalance === undefined ? (
                '—'
              ) : (
                formatPrice(availableBalance)
              )}
            </span>
          </button>
        </div>
      </section>

      {/* Recent Orders */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold">Recent orders</h2>
          {canViewOrders && (
            <button
              type="button"
              onClick={() => onNavigate('orders', 'all')}
              className="text-rewear-text cursor-pointer text-sm font-semibold underline"
            >
              View all orders
            </button>
          )}
        </div>

        <div className="border-rewear-border border bg-white">
          {!canViewOrders ? (
            <p className="text-rewear-muted p-5 text-sm" role="status">
              You don&apos;t have permission to view orders. Contact the shop
              owner if you need access.
            </p>
          ) : ordersQuery.isPending ? (
            <p className="text-rewear-muted p-5 text-sm" role="status">
              Loading recent orders…
            </p>
          ) : ordersQuery.isError ? (
            <div className="p-5 text-sm" role="alert">
              <p>Could not load recent orders.</p>
              <button
                type="button"
                onClick={() => void ordersQuery.refetch()}
                className="mt-2 cursor-pointer font-semibold underline"
              >
                Retry
              </button>
            </div>
          ) : recentOrders.length === 0 ? (
            <p className="text-rewear-muted p-5 text-sm">
              No orders yet. Publish listings to start receiving buyer orders.
            </p>
          ) : (
            <div className="divide-rewear-border divide-y">
              {recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 text-sm"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold">
                        {getOrderDisplayCode(order)}
                      </span>
                      <Badge variant={getOrderStatusVariant(order.status)}>
                        {getSellerOrderStatusLabel(order.status)}
                      </Badge>
                    </div>
                    <p className="text-rewear-muted text-xs">
                      {order.items.length}{' '}
                      {order.items.length === 1 ? 'item' : 'items'} ·{' '}
                      {order.paymentMethod}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-semibold tabular-nums">
                      {formatPrice(order.total)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate('orders', order.status, order.id)
                      }
                      className="text-rewear-text cursor-pointer text-xs font-semibold underline"
                    >
                      Open
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
