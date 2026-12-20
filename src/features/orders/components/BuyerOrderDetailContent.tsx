import type { OrderControllerBuyerDetail200Data } from '@/shared/api/models';
import { DeliveryProofCard } from '@/shared/components/marketplace/DeliveryProofCard';

import type { useBuyerOrderDetail } from '../hooks/use-buyer-order-detail';
import { CopyButton } from '@/shared/components/ui/copy-button';

import { useOrderActions } from '../hooks/use-order-actions';
import { getAddressLines, getBuyerOrderStatus } from '../utils/order-display';
import { BuyerDisputePanel } from './BuyerDisputePanel';
import { BuyerOrderItems } from './BuyerOrderItems';
import { BuyerOrderShipment } from './BuyerOrderShipment';
import { BuyerOrderSummary } from './BuyerOrderSummary';
import { OrderTimeline } from './OrderTimeline';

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
  return (
    <>
      <div className="space-y-2">
        <h1 className="text-[28px] leading-tight font-semibold md:text-[40px]">
          Order details
        </h1>
        <p className="text-rewear-muted inline-flex items-center gap-1.5 text-sm">
          <span>Order {order.orderCode}</span>
          <CopyButton value={order.orderCode} label="order code" />
        </p>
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
            }).format(new Date(order.deliveryObservedAt))}{' '}
            ICT
          </p>
        )}
      </div>
      <OrderTimeline order={order} />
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
        <BuyerOrderShipment shipment={actions.shipment} label={status.label} />
      )}
      <DeliveryProofCard evidence={order.deliveryEvidence} />
      {canHaveDisputeHistory && (
        <BuyerDisputePanel
          orderId={order.id}
          shopName={order.shopName}
          enabled={detail.enabled}
          active={hasActiveDispute}
          onUpdated={refresh}
        />
      )}
    </>
  );
}
