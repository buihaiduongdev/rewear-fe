import type { ShopFinanceControllerAdminViewPayouts200DataPayoutsItem as AdminShopPayout } from '@/shared/api/models';

export type StatusFilter =
  | 'ALL'
  | 'PENDING'
  | 'PROCESSING'
  | 'SUCCEEDED'
  | 'CLOSED';

export const PAYOUT_FILTER_TABS: { key: StatusFilter; label: string }[] = [
  { key: 'ALL', label: 'All' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'PROCESSING', label: 'Processing' },
  { key: 'SUCCEEDED', label: 'Completed' },
  { key: 'CLOSED', label: 'Failed / Rejected' },
];

export function filterAdminPayouts(
  payouts: AdminShopPayout[],
  filter: StatusFilter,
): AdminShopPayout[] {
  if (filter === 'ALL') return payouts;
  if (filter === 'CLOSED') {
    return payouts.filter((p) =>
      ['FAILED', 'REJECTED', 'CANCELLED'].includes(p.status),
    );
  }
  return payouts.filter((p) => p.status === filter);
}

export function toDateTimeLocalInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
