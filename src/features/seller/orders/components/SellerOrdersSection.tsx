'use client';

import { useState } from 'react';

import { WorkspaceOrdersView } from '@/modules/orders/components/WorkspaceOrdersView';
import type { OrderControllerShopList200DataItem } from '@/shared/api/models';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { Truck } from 'lucide-react';

import { useSellerOrders } from '../hooks/use-seller-orders';
import {
  getOrderDisplayCode,
  type SellerOrderFilter,
} from '../utils/seller-order-display';
import { SellerOrderShipmentCard } from './SellerOrderShipmentCard';

const SHIPMENT_RELEVANT_STATUSES = new Set([
  'preparing',
  'shipping',
  'delivered',
  'completed',
  'dispute',
  'returns',
]);

export function SellerOrdersSection({
  shopId,
  enabled,
  canManage = true,
  initialFilter = 'all',
  initialOrderId = '',
  onFilterChange,
}: {
  shopId: string;
  enabled: boolean;
  canManage?: boolean;
  initialFilter?: SellerOrderFilter;
  initialOrderId?: string;
  onFilterChange?: (next: SellerOrderFilter) => void;
}) {
  const {
    statusFilter,
    handleFilterChange,
    search,
    setSearch,
    paymentFilter,
    setPaymentFilter,
    sortBy,
    setSortBy,
    limit,
    setLimit,
    offset,
    setOffset,
    hasNext,
    hasClientFilter,
    isTruncated,
    expandedId,
    setExpandedId,
    busyId,
    error,
    labelLinks,
    nowMs,
    items,
    ordersQuery,
    refreshOrders,
    acceptOrder,
    rejectOrder,
    createShipment,
    printShippingLabel,
  } = useSellerOrders(shopId, enabled, initialFilter, initialOrderId);

  const onStatusFilterChange = (next: SellerOrderFilter) => {
    handleFilterChange(next);
    onFilterChange?.(next);
  };

  const [rejectTarget, setRejectTarget] =
    useState<OrderControllerShopList200DataItem | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const handleConfirmReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget || !rejectReason.trim()) return;
    const ok = await rejectOrder(rejectTarget.id, rejectReason);
    if (ok) {
      setRejectTarget(null);
      setRejectReason('');
    }
  };

  return (
    <>
      <WorkspaceOrdersView
        searchId="seller-order-search"
        items={items}
        isLoading={!enabled || !shopId || ordersQuery.isPending}
        isError={ordersQuery.isError}
        onRetry={() => void refreshOrders()}
        error={error}
        statusFilter={statusFilter}
        onStatusFilterChange={onStatusFilterChange}
        search={search}
        onSearchChange={setSearch}
        paymentFilter={paymentFilter}
        onPaymentFilterChange={setPaymentFilter}
        sortBy={sortBy}
        onSortChange={setSortBy}
        expandedId={expandedId}
        onExpandedIdChange={setExpandedId}
        nowMs={nowMs}
        isTruncated={isTruncated}
        pagination={
          !hasClientFilter &&
          !ordersQuery.isError &&
          (offset > 0 || items.length > 0)
            ? {
                page: Math.floor(offset / limit) + 1,
                limit,
                hasNext,
                isFetching: ordersQuery.isFetching,
                onPageChange: (nextPage) => setOffset((nextPage - 1) * limit),
                onLimitChange: setLimit,
              }
            : undefined
        }
        renderRowActions={(order) => {
          if (!canManage) return null;
          const isBusy = busyId === order.id;
          return (
            <>
              {order.status === 'pending' && (
                <>
                  <button
                    type="button"
                    disabled={Boolean(busyId)}
                    onClick={() => void acceptOrder(order.id)}
                    className="bg-rewear-accent text-rewear-text min-h-9 cursor-pointer px-3 font-semibold disabled:opacity-50"
                  >
                    {isBusy ? 'Saving…' : 'Accept'}
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(busyId)}
                    onClick={() => {
                      setRejectTarget(order);
                      setRejectReason('');
                    }}
                    className="border-rewear-border bg-rewear-surface text-rewear-text min-h-9 cursor-pointer border px-3 font-semibold disabled:opacity-50"
                  >
                    Reject
                  </button>
                </>
              )}
              {order.status === 'preparing' && (
                <button
                  type="button"
                  disabled={Boolean(busyId)}
                  onClick={() => void createShipment(order.id)}
                  className="bg-rewear-accent text-rewear-text min-h-9 cursor-pointer px-3 font-semibold disabled:opacity-50"
                >
                  {isBusy ? 'Booking…' : 'Book carrier'}
                </button>
              )}
            </>
          );
        }}
        renderShipmentSection={(order) =>
          SHIPMENT_RELEVANT_STATUSES.has(order.status) ? (
            <SellerOrderShipmentCard
              shopId={shopId}
              order={order}
              busy={busyId === order.id}
              canManage={canManage}
              labelUrl={labelLinks[order.id]}
              onCreateShipment={() => void createShipment(order.id)}
              onPrintLabel={() => void printShippingLabel(order.id)}
            />
          ) : order.status === 'pending' ? (
            <section className="border-rewear-border space-y-1.5 border bg-white p-4 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Truck size={14} aria-hidden="true" />
                  Carrier · GHN Standard
                </span>
                <span className="text-rewear-muted font-medium">
                  Not booked
                </span>
              </div>
              <p className="text-rewear-muted">
                Accept this order to book a GHN shipment and print the label.
              </p>
            </section>
          ) : null
        }
        renderDrawerFooter={(order) =>
          canManage && order.status === 'pending' ? (
            <div className="border-rewear-border flex items-center justify-end gap-3 border-t px-6 py-4">
              <button
                type="button"
                disabled={Boolean(busyId)}
                onClick={() => {
                  setRejectTarget(order);
                  setRejectReason('');
                }}
                className="border-rewear-border bg-rewear-surface text-rewear-text min-h-10 cursor-pointer border px-4 text-sm font-semibold disabled:opacity-50"
              >
                Reject
              </button>
              <button
                type="button"
                disabled={Boolean(busyId)}
                onClick={() => void acceptOrder(order.id)}
                className="bg-rewear-accent text-rewear-text min-h-10 cursor-pointer px-5 text-sm font-semibold disabled:opacity-50"
              >
                {busyId === order.id ? 'Saving…' : 'Accept order'}
              </button>
            </div>
          ) : null
        }
      />

      <Dialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setRejectTarget(null);
            setRejectReason('');
          }
        }}
      >
        <DialogContent className="bg-rewear-surface text-rewear-text border-rewear-border max-w-md border p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">
              Reject order{' '}
              {rejectTarget ? getOrderDisplayCode(rejectTarget) : ''}
            </DialogTitle>
            <DialogDescription className="text-rewear-muted text-xs">
              Provide a clear reason for rejecting this order. The buyer will be
              notified and refunded automatically.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleConfirmReject} className="mt-2 space-y-4">
            <label className="grid gap-1.5 text-xs font-semibold">
              Rejection reason
              <textarea
                required
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g. Item is out of stock or damaged during inspection"
                className="border-rewear-border bg-rewear-soft/50 focus:border-rewear-text w-full border p-3 text-sm font-normal outline-none"
              />
            </label>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setRejectTarget(null);
                  setRejectReason('');
                }}
                className="border-rewear-border text-rewear-text min-h-10 cursor-pointer border px-4 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={Boolean(busyId) || !rejectReason.trim()}
                className="bg-rewear-text text-rewear-surface min-h-10 cursor-pointer px-5 text-xs font-semibold disabled:opacity-50"
              >
                {busyId ? 'Rejecting…' : 'Confirm rejection'}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
