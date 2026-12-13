import Link from 'next/link';

import { RateShopDialog } from '@/modules/ratings/components/RateShopDialog';
import type { OrderControllerBuyerDetail200Data } from '@/shared/api/models';
import { formatPrice } from '@/shared/utils/product';

import type { useBuyerOrderDetail } from '../hooks/use-buyer-order-detail';
import { useDisputeWindow } from '../hooks/use-dispute-window';
import type { useOrderActions } from '../hooks/use-order-actions';
import {
  getBuyerOrderStatus,
  getOrderSummaryActions,
} from '../utils/order-display';
import { CancelOrderDialog } from './CancelOrderDialog';
import { ConfirmReceiptDialog } from './ConfirmReceiptDialog';
import { ReportIssueDialog } from './ReportIssueDialog';

export function BuyerOrderSummary({
  order,
  actions,
  detail,
}: {
  order: OrderControllerBuyerDetail200Data;
  actions: ReturnType<typeof useOrderActions>;
  detail: Pick<
    ReturnType<typeof useBuyerOrderDetail>,
    'receipt' | 'confirmReceipt' | 'enabled'
  >;
}) {
  const status = getBuyerOrderStatus(order);
  const { paymentMethod, awaitingCarrierCancellation, reportItems } =
    getOrderSummaryActions(order);
  const disputeOpen = useDisputeWindow(order.disputeDeadlineAt);
  const { receipt, confirmReceipt, enabled } = detail;
  const canReport = disputeOpen && reportItems.length > 0;
  return (
    <aside className="bg-rewear-soft h-fit space-y-6 p-6">
      <h2 className="text-2xl font-semibold">{status?.label}</h2>
      {status?.awaitingReview && (
        <p className="text-rewear-muted text-sm">Awaiting admin review</p>
      )}
      <dl className="space-y-6 text-sm">
        <div className="flex justify-between gap-4">
          <dt>Items · {order.items.length}</dt>
          <dd>{formatPrice(order.subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt>Shipping</dt>
          <dd>{formatPrice(order.shippingFee)}</dd>
        </div>
        <div className="flex flex-wrap justify-between gap-4 text-xl font-semibold sm:text-[28px]">
          <dt>Total</dt>
          <dd>{formatPrice(order.total)}</dd>
        </div>
      </dl>
      {paymentMethod && (
        <CancelOrderDialog
          confirmed={order.status === 'preparing'}
          paymentMethod={paymentMethod}
          cancel={(onSuccess) =>
            actions.cancel.mutate(paymentMethod, { onSuccess })
          }
          pending={actions.cancel.isPending}
          error={actions.cancel.error}
        />
      )}
      {awaitingCarrierCancellation && (
        <p className="text-sm">
          Cancellation requested. Waiting for confirmation from GHN.
        </p>
      )}
      {order.disputeDeadlineAt && (
        <p className="text-sm">
          Report an issue by{' '}
          {new Intl.DateTimeFormat('en-GB', {
            dateStyle: 'medium',
            timeStyle: 'short',
            timeZone: 'Asia/Ho_Chi_Minh',
          }).format(new Date(order.disputeDeadlineAt))}{' '}
          ICT
        </p>
      )}
      {order.status === 'delivered' && !order.receiptConfirmedAt && (
        <ConfirmReceiptDialog
          confirmReceipt={confirmReceipt}
          pending={receipt.isPending}
          error={receipt.error}
        />
      )}
      {canReport && (
        <ReportIssueDialog
          items={reportItems}
          report={(input, onSuccess) =>
            actions.reportIssue.mutate(input, { onSuccess })
          }
          pending={actions.reportIssue.isPending}
          error={actions.reportIssue.error}
        />
      )}
      {order.status === 'completed' && (
        <RateShopDialog
          orderId={order.id}
          shopName={order.shopName}
          enabled={enabled}
        />
      )}
      {order.shopId && (
        <Link
          href={`/messages?shopId=${encodeURIComponent(order.shopId)}&orderId=${encodeURIComponent(order.id)}`}
          className="border-rewear-border bg-rewear-surface hover:bg-rewear-soft flex min-h-11 w-full items-center justify-center border px-4 text-sm font-semibold transition"
        >
          Message seller
        </Link>
      )}
    </aside>
  );
}
