'use client';

import { AdminWorkspaceLayout } from '@/features/admin/AdminWorkspaceLayout';
import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  PaymentControllerListRefundsState,
  type PaymentControllerListRefundsState as RefundState,
} from '@/shared/api/models';
import { WorkspaceTableShell } from '@/shared/components/marketplace/WorkspaceTableShell';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Select } from '@/shared/components/ui/select';
import { formatPrice } from '@/shared/utils/product';
import { SlidersHorizontal } from 'lucide-react';

import { useAdminPaymentRefunds } from '../hooks/use-admin-payment-refunds';

const REFUND_LABELS = {
  [PaymentControllerListRefundsState.COMPLETED]: 'Credited to wallet',
  [PaymentControllerListRefundsState.REVIEW_REQUIRED]: 'Needs review',
} as const;

export function AdminPaymentRefundsPage() {
  const { query, refunds, filter, setFilter } = useAdminPaymentRefunds();

  return (
    <AdminWorkspaceLayout activeNav="refunds" title="Payment refunds">
      <div className="space-y-6">
        <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] sm:text-[36px] sm:leading-[42px]">
          Late-payment refunds
        </h1>
        <WorkspaceTableShell
          toolbar={
            <>
              <label className="grid gap-2 text-sm">
                <span className="font-semibold">Refund status</span>
                <Select
                  value={filter}
                  icon={<SlidersHorizontal size={14} aria-hidden="true" />}
                  onChange={(event) =>
                    setFilter(event.target.value as RefundState | 'ALL')
                  }
                  className="bg-white"
                >
                  <option value="ALL">All statuses</option>
                  <option
                    value={PaymentControllerListRefundsState.REVIEW_REQUIRED}
                  >
                    Needs review
                  </option>
                  <option value={PaymentControllerListRefundsState.COMPLETED}>
                    Credited to wallet
                  </option>
                </Select>
              </label>
              <Button
                variant="outline"
                onClick={() => void query.refetch()}
                disabled={query.isFetching}
              >
                {query.isFetching ? 'Refreshing...' : 'Refresh refunds'}
              </Button>
            </>
          }
          caption="Latest 100 payments matching this status"
          headers={[
            'Payment / bank reference',
            'Provider',
            'Amount',
            'Status',
            'Recorded',
          ]}
          tableClassName="w-full min-w-[620px] text-left text-sm"
          isLoading={query.isPending}
          loadingText="Loading payment refunds..."
          error={query.isError ? getApiErrorMessage(query.error) : null}
          isEmpty={!refunds.length}
          emptyText="No refunds match this status."
        >
          {refunds.map((refund) => (
            <tr
              key={refund.paymentId}
              className="hover:bg-rewear-soft/30 transition"
            >
              <td className="p-4 text-xs">
                <p title={refund.paymentId}>{refund.paymentId.slice(0, 8)}</p>
                {refund.providerTransId && (
                  <p className="text-rewear-muted">{refund.providerTransId}</p>
                )}
              </td>
              <td className="p-4">{refund.provider}</td>
              <td className="p-4 whitespace-nowrap tabular-nums">
                {refund.amount === null
                  ? 'Unverified'
                  : formatPrice(refund.amount)}
              </td>
              <td className="p-4">
                <Badge
                  variant={
                    refund.state === PaymentControllerListRefundsState.COMPLETED
                      ? 'success'
                      : 'warning'
                  }
                >
                  {REFUND_LABELS[refund.state]}
                </Badge>
              </td>
              <td className="p-4 whitespace-nowrap">
                {new Date(refund.createdAt).toLocaleString('en-GB', {
                  timeZone: 'Asia/Ho_Chi_Minh',
                })}
              </td>
            </tr>
          ))}
        </WorkspaceTableShell>
      </div>
    </AdminWorkspaceLayout>
  );
}
