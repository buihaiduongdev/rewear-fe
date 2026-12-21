import type {
  OrderControllerShopList200DataItem,
  OrderControllerShopListStatus,
} from '@/shared/api/models';
import { formatVietnamDateTime as formatSharedVietnamDateTime } from '@/shared/utils/date';

export const SELLER_ORDER_FILTERS = [
  'all',
  'pending',
  'preparing',
  'shipping',
  'delivered',
  'completed',
  'dispute',
  'returns',
  'cancelled',
] as const satisfies readonly ('all' | OrderControllerShopListStatus)[];

export type SellerOrderFilter = (typeof SELLER_ORDER_FILTERS)[number];

const SELLER_ORDER_STATUS_LABELS: Record<
  OrderControllerShopListStatus,
  string
> = {
  pending: 'Awaiting confirmation',
  preparing: 'Preparing',
  shipping: 'Shipping',
  delivered: 'Delivered',
  completed: 'Completed',
  dispute: 'In dispute',
  returns: 'Return in progress',
  cancelled: 'Cancelled',
};

export function getSellerItemText(
  item: Record<string, unknown>,
  key: string,
): string | undefined {
  const value = item[key];
  return typeof value === 'string' && value.trim() ? value : undefined;
}

export function getSellerAddressLines(
  address: Record<string, unknown>,
): string[] {
  return [
    [
      getSellerItemText(address, 'recipientName'),
      getSellerItemText(address, 'phone'),
    ]
      .filter(Boolean)
      .join(' · '),
    [
      getSellerItemText(address, 'addressLine1'),
      getSellerItemText(address, 'addressLine2'),
    ]
      .filter(Boolean)
      .join(', '),
    [
      getSellerItemText(address, 'wardName'),
      getSellerItemText(address, 'provinceName'),
    ]
      .filter(Boolean)
      .join(', '),
  ].filter(Boolean);
}

export const SELLER_ORDER_FILTER_GROUPS = [
  {
    key: 'before',
    label: 'Before delivery',
    items: [
      ['pending', 'Pending'],
      ['preparing', 'Preparing'],
      ['shipping', 'Shipping'],
    ],
  },
  {
    key: 'after',
    label: 'After delivery',
    items: [
      ['delivered', 'Delivered'],
      ['completed', 'Completed'],
      ['dispute', 'Disputed'],
      ['returns', 'Returns'],
      ['cancelled', 'Cancelled'],
    ],
  },
] as const;

export function getSellerOrderStatusLabel(
  status: OrderControllerShopListStatus,
): string {
  return SELLER_ORDER_STATUS_LABELS[status] ?? status;
}

export function getOrderDisplayCode(
  order: OrderControllerShopList200DataItem,
): string {
  const code = (order as { orderCode?: string }).orderCode;
  return code && code.trim() ? code : order.id;
}

export function formatDeadlineCountdown(
  deadlineIso: string | null | undefined,
  nowMs: number,
): { text: string; overdue: boolean } | null {
  if (!deadlineIso) return null;
  const targetMs = new Date(deadlineIso).getTime();
  if (Number.isNaN(targetMs)) return null;
  const diffMs = targetMs - nowMs;
  if (diffMs <= 0) {
    return { text: 'Overdue', overdue: true };
  }
  const totalMinutes = Math.ceil(diffMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0) {
    return { text: `${hours}h ${minutes}m left`, overdue: false };
  }
  return { text: `${minutes}m left`, overdue: false };
}

export function getEscrowSummary(
  order: OrderControllerShopList200DataItem,
  nowMs: number,
): {
  badge: string;
  detail: string;
  tone: 'active' | 'settled' | 'hold';
} | null {
  if (order.status === 'dispute') {
    return {
      badge: 'Escrow on hold',
      detail: 'Settlement paused while dispute is under review.',
      tone: 'hold',
    };
  }
  if (order.status !== 'delivered' && order.status !== 'completed') return null;

  const countdown = formatDeadlineCountdown(order.disputeDeadlineAt, nowMs);
  if (countdown && !countdown.overdue) {
    return {
      badge: `Escrow · ${countdown.text}`,
      detail: order.receiptConfirmedAt
        ? 'Buyer confirmed receipt. 72h protection window remains open until settlement.'
        : '72h buyer protection window is active before automatic settlement.',
      tone: 'active',
    };
  }

  if (order.status === 'completed') {
    return {
      badge: 'Settled',
      detail: 'Funds released to your shop balance.',
      tone: 'settled',
    };
  }

  return {
    badge: 'Ready for settlement',
    detail: '72h protection window closed. Payout will settle to shop funds.',
    tone: 'settled',
  };
}

export function formatVietnamDateTime(iso: string): string {
  return formatSharedVietnamDateTime(iso);
}

const CANCEL_ACTION_LABELS: Record<string, string> = {
  BUYER_CANCELLED: 'Cancelled by buyer',
  CANCEL_APPROVED: 'Cancelled by buyer (approved before pickup)',
  REJECTED: 'Declined by seller',
  EXPIRED: 'Cancelled automatically (seller confirmation timed out)',
  RETURNING: 'Returned to shop by carrier',
};

export function getOrderCancellationDetails(
  order: Pick<
    OrderControllerShopList200DataItem,
    'status' | 'cancellationNote' | 'cancelledAt' | 'events'
  >,
) {
  if (order.status !== 'cancelled' && !order.cancellationNote) return null;
  const cancelEvent = order.events?.find(
    (event) => event.action in CANCEL_ACTION_LABELS,
  );
  return {
    actorLabel: cancelEvent
      ? CANCEL_ACTION_LABELS[cancelEvent.action]
      : 'Order cancelled',
    reason: cancelEvent?.reason ?? order.cancellationNote ?? null,
    cancelledAt: cancelEvent?.createdAt ?? order.cancelledAt ?? null,
  };
}
