import type { OrderControllerBuyerListStatus } from '@/shared/api/models';

export type StatusBadgeVariant =
  | 'default'
  | 'secondary'
  | 'destructive'
  | 'warning'
  | 'info'
  | 'success'
  | 'outline';

export const ORDER_STATUS_LABELS: Record<
  OrderControllerBuyerListStatus,
  string
> = {
  pending: 'Awaiting seller confirmation',
  preparing: 'Preparing',
  shipping: 'Shipping',
  delivered: 'Delivered',
  completed: 'Completed',
  dispute: 'In dispute',
  returns: 'Return in progress',
  cancelled: 'Cancelled',
};

export function formatPaymentMethodLabel(method: string): string {
  if (method === 'PAYOS') return 'VietQR';
  if (method === 'WALLET') return 'Wallet';
  return method;
}

export function getOrderStatusVariant(status: string): StatusBadgeVariant {
  switch (status) {
    case 'pending':
      return 'warning';
    case 'preparing':
    case 'shipping':
      return 'info';
    case 'delivered':
    case 'completed':
      return 'success';
    case 'dispute':
    case 'returns':
      return 'destructive';
    case 'cancelled':
    default:
      return 'secondary';
  }
}
