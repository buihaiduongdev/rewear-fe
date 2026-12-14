import type { ShopFinanceControllerViewPayouts200DataPayoutsItem } from '@/shared/api/models';

type PayoutStatus =
  ShopFinanceControllerViewPayouts200DataPayoutsItem['status'];

const PAYOUT_STATUS_STYLES: Record<PayoutStatus, string> = {
  PENDING: 'bg-amber-50 text-amber-800',
  PROCESSING: 'bg-sky-50 text-sky-800',
  SUCCEEDED: 'bg-emerald-50 text-emerald-800',
  CANCELLED: 'bg-rewear-soft text-rewear-muted',
  REJECTED: 'bg-red-50 text-red-700',
  FAILED: 'bg-red-50 text-red-700',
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
    <span
      className={`inline-block px-2.5 py-0.5 text-xs font-semibold ${PAYOUT_STATUS_STYLES[status]}`}
    >
      {raw ? status : PAYOUT_STATUS_LABELS[status]}
    </span>
  );
}
