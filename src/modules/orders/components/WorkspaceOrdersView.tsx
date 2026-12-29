'use client';

import { type ReactNode, useEffect, useState } from 'react';

import Link from 'next/link';

import type { OrderControllerShopList200DataItem } from '@/shared/api/models';
import { DeliveryProofCard } from '@/shared/components/marketplace/DeliveryProofCard';
import { ListPagination } from '@/shared/components/marketplace/ListPagination';
import { OrderFilterBar } from '@/shared/components/marketplace/OrderFilterBar';
import { OrderStatusFilter } from '@/shared/components/marketplace/OrderStatusFilter';
import { ProductPhoto } from '@/shared/components/marketplace/ProductPhoto';
import { Badge } from '@/shared/components/ui/badge';
import { CopyButton } from '@/shared/components/ui/copy-button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import type {
  OrderPaymentFilter,
  OrderSort,
} from '@/shared/utils/order-filter';
import {
  formatPaymentMethodLabel,
  getOrderStatusVariant,
} from '@/shared/utils/order-status';
import { formatPrice } from '@/shared/utils/product';
import {
  formatDeadlineCountdown,
  formatVietnamDateTime,
  getEscrowSummary,
  getOrderCancellationDetails,
  getOrderDisplayCode,
  getSellerAddressLines,
  getSellerItemText,
  getSellerOrderStatusLabel,
  SELLER_ORDER_FILTER_GROUPS,
  type SellerOrderFilter,
} from '@/shared/utils/workspace-order-display';
import { ExternalLink, RefreshCw } from 'lucide-react';

export interface WorkspaceOrdersViewProps {
  searchId: string;
  showShop?: boolean;
  items: OrderControllerShopList200DataItem[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  error?: string | null;
  statusFilter: SellerOrderFilter;
  onStatusFilterChange: (next: SellerOrderFilter) => void;
  search: string;
  onSearchChange: (value: string) => void;
  paymentFilter: OrderPaymentFilter;
  onPaymentFilterChange: (value: OrderPaymentFilter) => void;
  sortBy: OrderSort;
  onSortChange: (value: OrderSort) => void;
  expandedId: string;
  onExpandedIdChange: (id: string) => void;
  nowMs: number;
  isTruncated?: boolean;
  pagination?: {
    page: number;
    limit: number;
    hasNext: boolean;
    isFetching: boolean;
    onPageChange: (page: number) => void;
    onLimitChange: (limit: number) => void;
  };
  renderRowActions?: (order: OrderControllerShopList200DataItem) => ReactNode;
  renderShipmentSection?: (
    order: OrderControllerShopList200DataItem,
  ) => ReactNode;
  renderDrawerFooter?: (order: OrderControllerShopList200DataItem) => ReactNode;
}

export function WorkspaceOrdersView({
  searchId,
  showShop = false,
  items,
  isLoading,
  isError,
  onRetry,
  error,
  statusFilter,
  onStatusFilterChange,
  search,
  onSearchChange,
  paymentFilter,
  onPaymentFilterChange,
  sortBy,
  onSortChange,
  expandedId,
  onExpandedIdChange,
  nowMs,
  isTruncated = false,
  pagination,
  renderRowActions,
  renderShipmentSection,
  renderDrawerFooter,
}: WorkspaceOrdersViewProps) {
  const [refreshSpinning, setRefreshSpinning] = useState(false);

  useEffect(() => {
    if (!refreshSpinning) return;
    const timer = window.setTimeout(() => setRefreshSpinning(false), 500);
    return () => window.clearTimeout(timer);
  }, [refreshSpinning]);

  const selectedOrder = items.find((o) => o.id === expandedId) ?? null;
  const selectedAddressLines = selectedOrder
    ? getSellerAddressLines(selectedOrder.address)
    : [];
  const selectedEscrow = selectedOrder
    ? getEscrowSummary(selectedOrder, nowMs)
    : null;

  return (
    <section className="space-y-6">
      <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] sm:text-[36px] sm:leading-[42px]">
        Orders
      </h1>

      <OrderStatusFilter
        value={statusFilter}
        onChange={onStatusFilterChange}
        groups={SELLER_ORDER_FILTER_GROUPS}
      />

      <OrderFilterBar
        searchId={searchId}
        search={search}
        onSearchChange={onSearchChange}
        paymentFilter={paymentFilter}
        onPaymentFilterChange={onPaymentFilterChange}
        sortBy={sortBy}
        onSortChange={onSortChange}
        onRefresh={onRetry}
        isRefreshing={isLoading}
      />

      {error && (
        <p
          role="alert"
          className="border border-[#BA1A1A]/30 bg-red-50 px-4 py-3 text-sm text-[#BA1A1A]"
        >
          {error}
        </p>
      )}

      <div className="border-rewear-border overflow-hidden border bg-white">
        {isLoading ? (
          <p className="text-rewear-muted p-6 text-sm" role="status">
            Loading orders…
          </p>
        ) : isError ? (
          <div className="p-6 text-sm" role="alert">
            <p>Could not load orders.</p>
            <button
              type="button"
              onClick={onRetry}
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
                  {showShop && <th className="px-4 py-3.5">Shop</th>}
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Payment</th>
                  <th className="px-4 py-3.5">Total</th>
                  <th className="px-4 py-3.5">Deadline / Escrow</th>
                  {renderRowActions && <th className="px-4 py-3.5">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-rewear-border divide-y">
                {items.map((order) => {
                  const displayCode = getOrderDisplayCode(order);
                  const isExpanded = expandedId === order.id;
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
                      onClick={() =>
                        onExpandedIdChange(isExpanded ? '' : order.id)
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onExpandedIdChange(isExpanded ? '' : order.id);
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
                      {showShop && (
                        <td className="px-4 py-4 align-top font-medium">
                          {order.shopName}
                        </td>
                      )}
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
                            <span
                              className={`font-semibold ${
                                confirmCountdown.overdue
                                  ? 'text-red-700'
                                  : 'text-amber-700'
                              }`}
                            >
                              Confirm · {confirmCountdown.text}
                            </span>
                            {order.sellerConfirmBy && (
                              <time
                                dateTime={order.sellerConfirmBy}
                                className="text-rewear-muted block text-[11px]"
                              >
                                {formatVietnamDateTime(order.sellerConfirmBy)}
                              </time>
                            )}
                          </div>
                        ) : escrow ? (
                          <span className="font-semibold">{escrow.badge}</span>
                        ) : order.status === 'preparing' && order.handoverBy ? (
                          <div className="space-y-0.5">
                            <span className="font-semibold">Handover by</span>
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
                      {renderRowActions && (
                        <td className="px-4 py-4 align-top">
                          <div
                            className="flex flex-wrap items-center gap-2"
                            onClick={(e) => e.stopPropagation()}
                            onKeyDown={(e) => e.stopPropagation()}
                          >
                            {renderRowActions(order)}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {isTruncated && !isError && (
          <p className="border-rewear-border text-rewear-muted border-t px-5 py-3 text-xs">
            Showing matches from the 100 most recent orders.
          </p>
        )}
        {pagination && (
          <ListPagination
            {...pagination}
            className="border-rewear-border border-t px-5 py-4"
          />
        )}
      </div>

      {/* Shared Order Detail Left Drawer */}
      <Dialog
        open={Boolean(selectedOrder)}
        onOpenChange={(open) => {
          if (!open) onExpandedIdChange('');
        }}
      >
        <DialogContent
          side="left"
          showCloseButton={false}
          className="max-w-[560px] sm:max-w-[560px]"
        >
          {selectedOrder && (
            <>
              <div className="border-rewear-border shrink-0 space-y-4 border-b p-6">
                <div className="flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => onExpandedIdChange('')}
                    className="text-rewear-muted hover:text-rewear-text inline-flex min-h-11 cursor-pointer items-center gap-1 text-sm font-semibold transition"
                  >
                    <span>Close</span>
                    <span aria-hidden="true">×</span>
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setRefreshSpinning(true);
                        onRetry();
                      }}
                      disabled={pagination?.isFetching}
                      className="border-rewear-border text-rewear-muted hover:border-rewear-text hover:text-rewear-text inline-flex h-8 cursor-pointer items-center gap-1.5 border px-2.5 text-xs font-medium transition disabled:cursor-wait disabled:opacity-60"
                      aria-label="Refresh order details"
                    >
                      <RefreshCw
                        size={12}
                        className={
                          pagination?.isFetching || refreshSpinning
                            ? 'animate-spin'
                            : undefined
                        }
                        aria-hidden="true"
                      />
                      <span>Refresh</span>
                    </button>
                    <Badge
                      variant={getOrderStatusVariant(selectedOrder.status)}
                    >
                      {getSellerOrderStatusLabel(selectedOrder.status)}
                    </Badge>
                  </div>
                </div>
                <DialogHeader className="gap-1">
                  <DialogTitle className="flex items-center gap-2 text-[24px] leading-[30px] font-semibold tracking-[-0.02em]">
                    <span>{getOrderDisplayCode(selectedOrder)}</span>
                    <CopyButton
                      value={getOrderDisplayCode(selectedOrder)}
                      label="order code"
                    />
                  </DialogTitle>
                  <DialogDescription className="sr-only">
                    Order details and carrier shipment status for{' '}
                    {getOrderDisplayCode(selectedOrder)}.
                  </DialogDescription>
                </DialogHeader>
              </div>

              <div className="flex-1 overflow-y-auto">
                <div className="space-y-6 p-6 text-sm">
                  <section
                    aria-label="Order summary"
                    className="bg-rewear-soft/50 space-y-2 p-4 text-xs"
                  >
                    {showShop && (
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-rewear-muted">Shop</span>
                        <Link
                          href={`/shops/${selectedOrder.shopId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold underline-offset-4 hover:underline"
                        >
                          <span>{selectedOrder.shopName}</span>
                          <ExternalLink size={12} aria-hidden="true" />
                        </Link>
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-rewear-muted">Payment method</span>
                      <span className="font-semibold">
                        {formatPaymentMethodLabel(selectedOrder.paymentMethod)}
                      </span>
                    </div>
                    {!renderShipmentSection && selectedOrder.trackingCode && (
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-rewear-muted">Tracking code</span>
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <span>{selectedOrder.trackingCode}</span>
                          <CopyButton
                            value={selectedOrder.trackingCode}
                            label="tracking code"
                            className="h-5 w-5"
                          />
                        </span>
                      </div>
                    )}
                    {selectedOrder.status === 'pending' &&
                      selectedOrder.sellerConfirmBy && (
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-rewear-muted">Confirm by</span>
                          <span className="font-medium tabular-nums">
                            {formatVietnamDateTime(
                              selectedOrder.sellerConfirmBy,
                            )}
                          </span>
                        </div>
                      )}
                    {selectedOrder.status === 'preparing' &&
                      selectedOrder.handoverBy && (
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-rewear-muted">Handover by</span>
                          <span className="font-medium tabular-nums">
                            {formatVietnamDateTime(selectedOrder.handoverBy)}
                          </span>
                        </div>
                      )}
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-rewear-muted">Items subtotal</span>
                      <span className="tabular-nums">
                        {formatPrice(selectedOrder.subtotal)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-rewear-muted">Shipping fee</span>
                      <span className="tabular-nums">
                        {formatPrice(selectedOrder.shippingFee)}
                      </span>
                    </div>
                    {selectedOrder.coinDiscount > 0 && (
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-rewear-muted">Coin discount</span>
                        <span className="tabular-nums">
                          -{formatPrice(selectedOrder.coinDiscount)}
                        </span>
                      </div>
                    )}
                    <div className="border-rewear-border flex items-center justify-between gap-4 border-t pt-2 text-sm font-semibold">
                      <span>Order total</span>
                      <span className="tabular-nums">
                        {formatPrice(selectedOrder.total)}
                      </span>
                    </div>
                    {selectedOrder.commissionBasisPoints != null &&
                      (() => {
                        const ratePct =
                          selectedOrder.commissionBasisPoints / 100;
                        const fee = Math.round(
                          (selectedOrder.subtotal *
                            selectedOrder.commissionBasisPoints) /
                            10_000,
                        );
                        const net = Math.max(0, selectedOrder.subtotal - fee);
                        return (
                          <>
                            <div className="border-rewear-border flex items-center justify-between gap-4 border-t pt-2">
                              <span className="text-rewear-muted">
                                Platform fee ({ratePct}%)
                              </span>
                              <span className="text-rewear-muted tabular-nums">
                                -{formatPrice(fee)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-4 font-semibold">
                              <span>Net shop payout</span>
                              <span className="tabular-nums">
                                {formatPrice(net)}
                              </span>
                            </div>
                          </>
                        );
                      })()}
                  </section>

                  <section className="space-y-2.5">
                    <h3 className="text-rewear-muted text-xs font-semibold">
                      Items ({selectedOrder.items.length})
                    </h3>
                    <ul className="divide-rewear-border border-rewear-border divide-y border bg-white">
                      {selectedOrder.items.map((item, idx) => {
                        const title =
                          getSellerItemText(item, 'title') ??
                          `Item #${idx + 1}`;
                        const productId = getSellerItemText(item, 'productId');
                        const size = getSellerItemText(item, 'size');
                        const rawCondition = getSellerItemText(
                          item,
                          'condition',
                        );
                        const condition = rawCondition
                          ? rawCondition
                              .toLowerCase()
                              .replace(/_/g, ' ')
                              .replace(/^\w/, (c) => c.toUpperCase())
                          : null;
                        const price =
                          typeof item.price === 'number' ? item.price : null;
                        const href = productId
                          ? `/products/${productId}`
                          : null;
                        const meta = [size ? `Size ${size}` : null, condition]
                          .filter(Boolean)
                          .join(' · ');
                        return (
                          <li
                            key={`${selectedOrder.id}-item-${idx}`}
                            className="flex items-center justify-between gap-3 px-3.5 py-3 text-xs"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="bg-rewear-soft relative size-12 shrink-0 overflow-hidden">
                                <ProductPhoto
                                  url={
                                    getSellerItemText(item, 'coverUrl') ?? null
                                  }
                                  title={title}
                                  sizes="48px"
                                />
                              </div>
                              <div className="min-w-0 space-y-0.5">
                                {href ? (
                                  <Link
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block truncate text-sm font-semibold underline-offset-4 hover:underline"
                                  >
                                    {title}
                                  </Link>
                                ) : (
                                  <p className="truncate text-sm font-semibold">
                                    {title}
                                  </p>
                                )}
                                {meta && (
                                  <p className="text-rewear-muted">{meta}</p>
                                )}
                              </div>
                            </div>
                            {price !== null && (
                              <span className="shrink-0 font-semibold tabular-nums">
                                {formatPrice(price)}
                              </span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </section>

                  {selectedAddressLines.length > 0 && (
                    <section className="space-y-1.5">
                      <h3 className="text-rewear-muted text-xs font-semibold">
                        Deliver to
                      </h3>
                      <div className="border-rewear-border space-y-0.5 border bg-white px-4 py-3 text-xs">
                        {selectedAddressLines.map((line, index) => (
                          <p
                            key={index}
                            className={
                              index === 0
                                ? 'text-sm font-semibold'
                                : 'text-rewear-muted'
                            }
                          >
                            {line}
                          </p>
                        ))}
                      </div>
                    </section>
                  )}

                  {renderShipmentSection?.(selectedOrder)}

                  <DeliveryProofCard
                    evidence={selectedOrder.deliveryEvidence}
                  />

                  {selectedEscrow && (
                    <section className="border-rewear-border space-y-1.5 border bg-white p-4 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold">
                          Escrow &amp; settlement
                        </span>
                        <span className="text-rewear-text font-semibold">
                          {selectedEscrow.badge}
                        </span>
                      </div>
                      <p className="text-rewear-muted leading-5">
                        {selectedEscrow.detail}
                      </p>
                    </section>
                  )}

                  {(() => {
                    const cancelDetails =
                      getOrderCancellationDetails(selectedOrder);
                    if (!cancelDetails) return null;
                    return (
                      <section className="space-y-1 border border-red-200 bg-red-50/70 p-4 text-xs">
                        <p className="font-semibold text-red-800">
                          {cancelDetails.actorLabel}
                        </p>
                        {cancelDetails.reason && (
                          <p className="leading-5 text-red-900">
                            Reason: {cancelDetails.reason}
                          </p>
                        )}
                        {cancelDetails.cancelledAt && (
                          <p className="text-red-700">
                            {formatVietnamDateTime(cancelDetails.cancelledAt)}
                          </p>
                        )}
                      </section>
                    );
                  })()}
                </div>
              </div>

              {renderDrawerFooter?.(selectedOrder)}
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
