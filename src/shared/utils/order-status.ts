import type { OrderControllerBuyerListStatus } from '@/shared/api/models';

export const ORDER_STATUS_LABELS: Record<
  OrderControllerBuyerListStatus,
  string
> = {
  waiting: 'Awaiting payment',
  pending: 'Awaiting seller confirmation',
  preparing: 'Preparing',
  shipping: 'Shipping',
  delivered: 'Delivered',
  completed: 'Completed',
  dispute: 'In dispute',
  returns: 'Return in progress',
  cancelled: 'Cancelled',
};
