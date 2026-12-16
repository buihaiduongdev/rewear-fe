'use client';

import { useState } from 'react';

import type { OrderControllerShopList200DataItem } from '@/shared/api/models';
import { ListPagination } from '@/shared/components/marketplace/ListPagination';
import { OrderFilterBar } from '@/shared/components/marketplace/OrderFilterBar';
import { OrderStatusFilter } from '@/shared/components/marketplace/OrderStatusFilter';
import { ProductPhoto } from '@/shared/components/marketplace/ProductPhoto';
import { Badge } from '@/shared/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import {
  formatPaymentMethodLabel,
  getOrderStatusVariant,
} from '@/shared/utils/order-status';
import { formatPrice } from '@/shared/utils/product';

import { useSellerOrders } from '../hooks/use-seller-orders';
import {
  formatDeadlineCountdown,
  formatVietnamDateTime,
  getEscrowSummary,
  getOrderDisplayCode,
  getSellerItemText,
  getSellerOrderStatusLabel,
  SELLER_ORDER_FILTER_GROUPS,
  type SellerOrderFilter,
} from '../utils/seller-order-display';
import { SellerOrderRowDetail } from './SellerOrderRowDetail';

export function SellerOrdersSection({
  shopId,
  enabled,
  initialFilter = 'all',
}: {
  shopId: string;
  enabled: boolean;
  initialFilter?: SellerOrderFilter;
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
    offset,
    setOffset,
    limit,
    setLimit,
    hasNext,
    hasClientFilter,
    isTruncated,
    expandedId,
    setExpandedId,
    busyId,
    error,
    notice,
    labelLinks,
    nowMs,
    ordersQuery,
    items,
    acceptOrder,
    rejectOrder,
    createShipment,
    printShippingLabel,
  } = useSellerOrders(shopId, enabled, initialFilter);

  const [rejectTarget, setRejectTarget] =
    useState<OrderControllerShopList200DataItem | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const selectedOrder = items.find((o) => o.id === expandedId) ?? null;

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
    <section className="space-y-6">
      <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] sm:text-[36px] sm:leading-[42px]">
        Orders
      </h1>

      {/* Status Filter Tabs */}
      <OrderStatusFilter
        value={statusFilter}
        onChange={handleFilterChange}
        groups={SELLER_ORDER_FILTER_GROUPS}
      />

      {/* Search, Filter & Sort Bar */}
      <OrderFilterBar
        searchId="seller-order-search"
        search={search}
        onSearchChange={setSearch}
        paymentFilter={paymentFilter}
        onPaymentFilterChange={setPaymentFilter}
        sortBy={sortBy}
        onSortChange={setSortBy}
      />

      {notice && (
        <p
          role="status"
          className="border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          {notice}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="border border-[#BA1A1A]/30 bg-red-50 px-4 py-3 text-sm text-[#BA1A1A]"
        >
          {error}
        </p>
      )}

      {/* Orders Table */}
      <div className="border-rewear-border overflow-hidden border bg-white">
        {!enabled || !shopId || ordersQuery.isPending ? (
          <p className="text-rewear-muted p-6 text-sm" role="status">
            Loading orders…
          </p>
        ) : ordersQuery.isError ? (
          <div className="p-6 text-sm" role="alert">
            <p>Could not load orders.</p>
            <button
              type="button"
              onClick={() => void ordersQuery.refetch()}
              className="mt-2 cursor-pointer font-semibold underline"
            >
              Retry
            </button>
          </div>
        ) : items.length === 0 ? (
          <p className="text-rewear-muted p-6 text-sm">
            No orders match this view.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-rewear-border bg-rewear-soft/70 text-rewear-muted border-b uppercase">
                <tr>
                  <th className="px-5 py-3.5">Order</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Payment</th>
                  <th className="px-4 py-3.5">Total</th>
                  <th className="px-4 py-3.5">Deadline / Escrow</th>
                  <th className="px-4 py-3.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-rewear-border divide-y">
                {items.map((order) => {
                  const displayCode = getOrderDisplayCode(order);
                  const isExpanded = expandedId === order.id;
                  const isBusy = busyId === order.id;
                  const confirmCountdown =
                    order.status === 'pending'
                      ? formatDeadlineCountdown(order.sellerConfirmBy, nowMs)
                      : null;
                  const escrow = getEscrowSummary(order, nowMs);

                  const firstItem = order.items[0];
                  const firstItemTitle = firstItem
                    ? (getSellerItemText(firstItem, 'title') ?? displayCode)
                    : displayCode;
                  const firstItemCover = firstItem
                    ? (getSellerItemText(firstItem, 'coverUrl') ?? null)
                    : null;

                  return (
                    <tr
                      key={order.id}
                      tabIndex={0}
                      aria-expanded={isExpanded}
                      onClick={() => setExpandedId(isExpanded ? '' : order.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setExpandedId(isExpanded ? '' : order.id);
                        }
                      }}
                      className="hover:bg-rewear-soft/40 cursor-pointer transition-colors"
                    >
                        <td className="px-5 py-4 align-top">
                          <div className="flex items-center gap-3">
                            <div className="bg-rewear-soft relative size-11 shrink-0 overflow-hidden">
                              <ProductPhoto
                                url={firstItemCover}
                                title={firstItemTitle}
                                sizes="44px"
                              />
                            </div>
                            <div className="min-w-0 space-y-0.5">
                              <p className="max-w-[200px] truncate text-xs font-semibold">
                                {firstItemTitle}
                              </p>
                              <p className="text-rewear-muted text-[11px]">
                                {displayCode}
                                {order.trackingCode
                                  ? ` · ${order.trackingCode}`
                                  : ''}
                              </p>
                              <p className="text-rewear-muted text-[11px]">
                                {order.items.length}{' '}
                                {order.items.length === 1 ? 'item' : 'items'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 align-top">
                          <Badge variant={getOrderStatusVariant(order.status)}>
                            {getSellerOrderStatusLabel(order.status)}
                          </Badge>
                        </td>
                        <td className="px-4 py-4 align-top font-semibold">
                          {formatPaymentMethodLabel(order.paymentMethod)}
                        </td>
                        <td className="px-4 py-4 align-top font-semibold tabular-nums">
                          {formatPrice(order.total)}
                        </td>
                        <td className="px-4 py-4 align-top">
                          {order.status === 'pending' && confirmCountdown ? (
                            <div className="space-y-0.5">
                              <p
                                className={`font-semibold ${
                                  confirmCountdown.overdue
                                    ? 'text-[#BA1A1A]'
                                    : 'text-rewear-text'
                                }`}
                              >
                                {confirmCountdown.text}
                              </p>
                              <time
                                dateTime={order.sellerConfirmBy}
                                className="text-rewear-muted block text-[11px]"
                              >
                                {formatVietnamDateTime(order.sellerConfirmBy)}
                              </time>
                            </div>
                          ) : escrow ? (
                            <span className="font-semibold">
                              {escrow.badge}
                            </span>
                          ) : order.handoverBy &&
                            order.status === 'preparing' ? (
                            <div className="space-y-0.5">
                              <p className="font-semibold">Handover due</p>
                              <time
                                dateTime={order.handoverBy}
                                className="text-rewear-muted block text-[11px]"
                              >
                                {formatVietnamDateTime(order.handoverBy)}
                              </time>
                            </div>
                          ) : (
                            <span className="text-rewear-muted">—</span>
                          )}
                        </td>
                        <td className="px-4 py-4 align-top">
                          <div
                            className="flex flex-wrap items-center gap-2"
                            onClick={(e) => e.stopPropagation()}
                            onKeyDown={(e) => e.stopPropagation()}
                          >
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
                          </div>
                        </td>
                      </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {isTruncated && !ordersQuery.isError && (
          <p className="border-rewear-border text-rewear-muted border-t px-5 py-3 text-xs">
            Showing matches from the 100 most recent orders.
          </p>
        )}
        {!hasClientFilter &&
          !ordersQuery.isError &&
          (offset > 0 || items.length > 0) && (
            <ListPagination
              page={Math.floor(offset / limit) + 1}
              limit={limit}
              hasNext={hasNext}
              isFetching={ordersQuery.isFetching}
              onPageChange={(nextPage) => setOffset((nextPage - 1) * limit)}
              onLimitChange={setLimit}
              className="border-rewear-border border-t px-5 py-4"
            />
          )}
      </div>

      {/* Order Detail Left Drawer */}
      <Dialog
        open={Boolean(selectedOrder)}
        onOpenChange={(open) => {
          if (!open) setExpandedId('');
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="bg-rewear-surface text-rewear-text border-rewear-border data-open:slide-in-from-left data-closed:slide-out-to-left data-open:zoom-in-100 data-closed:zoom-out-100 top-0 left-0 flex h-dvh max-h-dvh w-full max-w-[560px] translate-x-0 translate-y-0 flex-col gap-0 rounded-none border-0 border-r p-0 shadow-2xl duration-200 outline-none sm:max-w-[560px]"
        >
          {selectedOrder && (
            <>
              <div className="border-rewear-border shrink-0 space-y-4 border-b p-6">
                <div className="flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => setExpandedId('')}
                    className="text-rewear-muted hover:text-rewear-text inline-flex min-h-11 cursor-pointer items-center gap-1 text-sm font-semibold transition"
                  >
                    <span>Close</span>
                    <span aria-hidden="true">×</span>
                  </button>
                  <Badge variant={getOrderStatusVariant(selectedOrder.status)}>
                    {getSellerOrderStatusLabel(selectedOrder.status)}
                  </Badge>
                </div>
                <DialogHeader className="gap-1">
                  <DialogTitle className="text-[24px] leading-[30px] font-semibold tracking-[-0.02em]">
                    {getOrderDisplayCode(selectedOrder)}
                  </DialogTitle>
                  <DialogDescription className="sr-only">
                    Order details and carrier shipment status for{' '}
                    {getOrderDisplayCode(selectedOrder)}.
                  </DialogDescription>
                </DialogHeader>
              </div>
              <div className="flex-1 overflow-y-auto">
                <SellerOrderRowDetail
                  shopId={shopId}
                  order={selectedOrder}
                  nowMs={nowMs}
                  busy={busyId === selectedOrder.id}
                  labelUrl={labelLinks[selectedOrder.id]}
                  onCreateShipment={() =>
                    void createShipment(selectedOrder.id)
                  }
                  onPrintLabel={() =>
                    void printShippingLabel(selectedOrder.id)
                  }
                />
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Order Modal (Figma 48:1644) */}
      <Dialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open && !busyId) {
            setRejectTarget(null);
            setRejectReason('');
          }
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="border-rewear-border bg-rewear-surface max-w-[520px] space-y-6 rounded-none border p-8"
        >
          <button
            type="button"
            disabled={Boolean(busyId)}
            onClick={() => setRejectTarget(null)}
            className="text-rewear-muted hover:text-rewear-text min-h-11 cursor-pointer text-left text-sm font-semibold"
          >
            Close ×
          </button>
          <DialogHeader className="gap-1">
            <DialogTitle className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em]">
              Reject this order?
            </DialogTitle>
            <DialogDescription className="text-rewear-muted text-sm">
              Only this seller&apos;s order is cancelled and refunded to the
              buyer.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleConfirmReject} className="space-y-5">
            <div className="space-y-2">
              <label
                htmlFor="seller-reject-reason"
                className="block text-sm font-semibold"
              >
                Rejection reason
              </label>
              <textarea
                id="seller-reject-reason"
                required
                maxLength={1000}
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g. Item is no longer available or has an undisclosed defect"
                className="border-rewear-border bg-rewear-surface w-full border p-3 text-sm outline-none focus:border-[#1A1C1D]"
              />
            </div>
            <button
              type="submit"
              disabled={Boolean(busyId) || !rejectReason.trim()}
              className="border-rewear-text bg-rewear-text text-rewear-surface flex h-12 w-full cursor-pointer items-center justify-center border text-sm font-semibold disabled:opacity-50"
            >
              {busyId ? 'Rejecting…' : 'Confirm rejection'}
            </button>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
