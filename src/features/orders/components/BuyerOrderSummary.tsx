import Link from 'next/link';

import { RateShopDialog } from '@/modules/ratings/components/RateShopDialog';
import { disputeControllerDetail } from '@/shared/api/generated/disputes/disputes';
import type { OrderControllerBuyerDetail200Data } from '@/shared/api/models';
import { formatVietnamDateTime } from '@/shared/utils/date';
import { formatPrice } from '@/shared/utils/product';
import { useQuery } from '@tanstack/react-query';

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

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  COD: 'Cash on Delivery (COD)',
  PAYOS: 'PayOS (VietQR)',
  WALLET: 'Re.wear Wallet',
};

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
  const disputeQuery = useQuery({
    queryKey: ['buyer-order-dispute', order.id],
    queryFn: () => disputeControllerDetail(order.id),
    enabled:
      enabled &&
      ['dispute', 'returns', 'delivered', 'completed'].includes(order.status),
    retry: false,
    meta: { skipErrorToast: true },
  });
  const reportedProductIds = new Set(
    disputeQuery.data?.data?.issues.map((issue) => issue.productId) ?? [],
  );
  const availableReportItems =
    order.status === 'dispute' && disputeQuery.isPending
      ? []
      : reportItems.filter((item) => !reportedProductIds.has(item.id));
  const canReport = disputeOpen && availableReportItems.length > 0;
  return (
    <aside className="bg-rewear-soft h-fit space-y-6 p-6">
      <h2 className="text-2xl font-semibold">{status?.label}</h2>
      {status?.awaitingReview && (
        <p className="text-rewear-muted text-sm">Awaiting admin review</p>
      )}
      <dl className="space-y-4 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-rewear-muted">Payment method</dt>
          <dd className="font-medium">
            {PAYMENT_METHOD_LABELS[order.paymentMethod] ?? order.paymentMethod}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-rewear-muted">Shipping carrier</dt>
          <dd className="font-medium">GHN Express</dd>
        </div>
        <div className="border-rewear-border flex justify-between gap-4 border-t pt-4">
          <dt>Items · {order.items.length}</dt>
          <dd>{formatPrice(order.subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt>Shipping</dt>
          <dd>{formatPrice(order.shippingFee)}</dd>
        </div>
        {(order.coinDiscount ?? 0) > 0 && (
          <div className="flex justify-between gap-4 text-emerald-700">
            <dt>Reward coins</dt>
            <dd>-{formatPrice(order.coinDiscount ?? 0)}</dd>
          </div>
        )}
        <div className="flex flex-wrap justify-between gap-4 pt-2 text-xl font-semibold sm:text-[28px]">
          <dt>Total</dt>
          <dd>{formatPrice(order.total)}</dd>
        </div>
      </dl>
      {paymentMethod && (
        <CancelOrderDialog
          confirmed={order.status === 'preparing'}
          paymentMethod={paymentMethod}
          cancel={(reason, onSuccess) =>
            actions.cancel.mutate({ paymentMethod, reason }, { onSuccess })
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
      {order.disputeDeadlineAt && availableReportItems.length > 0 && (
        <p className="text-sm">
          Report an issue by{' '}
          {formatVietnamDateTime(order.disputeDeadlineAt)}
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
          items={availableReportItems}
          report={(input, onSuccess) =>
            actions.reportIssue.mutate(input, { onSuccess })
          }
          pending={actions.reportIssue.isPending}
          error={actions.reportIssue.error}
        />
      )}
      {order.deliveryObservedAt && (
        <RateShopDialog
          orderId={order.id}
          shopId={order.shopId}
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
