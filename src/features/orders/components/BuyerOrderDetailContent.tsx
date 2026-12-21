import type { OrderControllerBuyerDetail200Data } from '@/shared/api/models';
import { DeliveryProofCard } from '@/shared/components/marketplace/DeliveryProofCard';
import { CopyButton } from '@/shared/components/ui/copy-button';
import { formatVietnamDateTime } from '@/shared/utils/date';
import { RefreshCw } from 'lucide-react';

import type { useBuyerOrderDetail } from '../hooks/use-buyer-order-detail';
import { useOrderActions } from '../hooks/use-order-actions';
import { getAddressLines, getBuyerOrderStatus } from '../utils/order-display';
import { BuyerDisputePanel } from './BuyerDisputePanel';
import { BuyerOrderItems } from './BuyerOrderItems';
import { BuyerOrderShipment } from './BuyerOrderShipment';
import { BuyerOrderSummary } from './BuyerOrderSummary';
import { findCancelEvent, OrderTimeline } from './OrderTimeline';

const CANCEL_ACTOR_LABELS: Record<string, string> = {
  BUYER_CANCELLED: 'Cancelled by buyer',
  CANCEL_APPROVED: 'Cancelled by buyer (approved before pickup)',
  REJECTED: 'Declined by seller',
  EXPIRED: 'Cancelled automatically (seller confirmation timed out)',
  RETURNING: 'Returned to shop by carrier',
};

export function BuyerOrderDetailContent({
  order,
  detail,
}: {
  order: OrderControllerBuyerDetail200Data;
  detail: ReturnType<typeof useBuyerOrderDetail>;
}) {
  const status = getBuyerOrderStatus(order);
  const address = getAddressLines(order.address);
  const showShipment = [
    'shipping',
    'delivered',
    'completed',
    'dispute',
    'returns',
  ].includes(order.status);
  const hasActiveDispute =
    order.status === 'dispute' || order.status === 'returns';
  const canHaveDisputeHistory =
    hasActiveDispute ||
    ['delivered', 'completed', 'cancelled'].includes(order.status);
  const refresh = () => detail.order.refetch();
  const actions = useOrderActions(order.id, showShipment, refresh);
  const cancelEvent =
    order.status === 'cancelled' ? findCancelEvent(order) : undefined;
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-[28px] leading-tight font-semibold md:text-[40px]">
            Order details
          </h1>
          <p className="text-rewear-muted inline-flex items-center gap-1.5 text-sm">
            <span>Order {order.orderCode}</span>
            <CopyButton value={order.orderCode} label="order code" />
          </p>
        </div>
        <button
          type="button"
          onClick={() => void refresh()}
          disabled={detail.order.isFetching}
          aria-label="Refresh order details"
          className="border-rewear-border bg-rewear-surface hover:bg-rewear-soft inline-flex min-h-10 cursor-pointer items-center gap-2 border px-3.5 text-sm font-medium transition-colors disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            aria-hidden="true"
            className={detail.order.isFetching ? 'animate-spin' : ''}
          />
          <span>Refresh</span>
        </button>
      </div>
      <div className="space-y-2 md:hidden">
        <h2 className="text-[32px] leading-tight font-semibold">
          {status.label}
        </h2>
        {order.deliveryObservedAt && (
          <p className="text-rewear-muted text-sm">
            Delivered{' '}
            {new Intl.DateTimeFormat('en-GB', {
              day: 'numeric',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
              timeZone: 'Asia/Ho_Chi_Minh',
            }).format(new Date(order.deliveryObservedAt))}
          </p>
        )}
      </div>
      <OrderTimeline order={order} />
      {hasActiveDispute && (
        <BuyerDisputePanel
          orderId={order.id}
          shopName={order.shopName}
          enabled={detail.enabled}
          active={hasActiveDispute}
          onUpdated={refresh}
        />
      )}
      {order.status === 'cancelled' && (
        <section className="border-red-200 bg-red-50/70 space-y-1 border px-5 py-4 text-sm">
          <h2 className="font-semibold text-red-800">
            {cancelEvent
              ? (CANCEL_ACTOR_LABELS[cancelEvent.action] ?? 'Order cancelled')
              : 'Order cancelled'}
          </h2>
          {cancelEvent?.reason && (
            <p className="text-red-900">Reason: {cancelEvent.reason}</p>
          )}
          {cancelEvent?.createdAt && (
            <p className="text-xs text-red-700">
              {formatVietnamDateTime(cancelEvent.createdAt)}
            </p>
          )}
        </section>
      )}
      {address.length > 0 && (
        <section className="bg-rewear-soft space-y-2 px-5 py-4">
          <h2 className="font-semibold">Delivery address</h2>
          {address.map((line) => (
            <p key={line} className="text-sm sm:text-base">
              {line}
            </p>
          ))}
        </section>
      )}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(280px,416px)]">
        <BuyerOrderItems order={order} />
        <BuyerOrderSummary order={order} actions={actions} detail={detail} />
      </div>
      {showShipment && (
        <BuyerOrderShipment
          shipment={actions.shipment}
          label={order.deliveryObservedAt ? 'Delivered' : status.label}
        />
      )}
      <DeliveryProofCard evidence={order.deliveryEvidence} />
      {!hasActiveDispute && canHaveDisputeHistory && (
        <BuyerDisputePanel
          orderId={order.id}
          shopName={order.shopName}
          enabled={detail.enabled}
          active={false}
          onUpdated={refresh}
        />
      )}
    </>
  );
}
