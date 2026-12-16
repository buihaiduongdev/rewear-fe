import type { ShopFinanceControllerViewPayouts200DataPayoutsItem } from '@/shared/api/models';
import { Badge } from '@/shared/components/ui/badge';

type PayoutStatus =
  ShopFinanceControllerViewPayouts200DataPayoutsItem['status'];

const PAYOUT_STATUS_VARIANTS: Record<
  PayoutStatus,
  'warning' | 'info' | 'success' | 'secondary' | 'destructive'
> = {
  PENDING: 'warning',
  PROCESSING: 'info',
  SUCCEEDED: 'success',
  CANCELLED: 'secondary',
  REJECTED: 'destructive',
  FAILED: 'destructive',
};

const PAYOUT_STATUS_LABELS: Record<PayoutStatus, string> = {
  PENDING: 'Pending',
  PROCESSING: 'Processing',
  SUCCEEDED: 'Completed',
  CANCELLED: 'Cancelled',
  REJECTED: 'Rejected',
  FAILED: 'Failed',
};

export function PayoutStatusBadge({
  status,
  raw = false,
}: {
  status: PayoutStatus;
  raw?: boolean;
}) {
  return (
    <Badge variant={PAYOUT_STATUS_VARIANTS[status]}>
      {raw ? status : PAYOUT_STATUS_LABELS[status]}
    </Badge>
  );
}
