'use client';

import { AdminWorkspaceLayout } from '@/features/admin/AdminWorkspaceLayout';
import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  PaymentControllerListRefundsState,
  type PaymentControllerListRefundsState as RefundState,
} from '@/shared/api/models';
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
        <header className="space-y-2">
          <h1 className="text-[28px] font-semibold">Late-payment refunds</h1>
          <p className="text-rewear-muted text-sm">
            Track payments that could not become orders. Completed refunds were
            credited to the buyer&apos;s Rewear wallet.
          </p>
        </header>
        <div className="flex flex-wrap items-end justify-between gap-4">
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
              <option value={PaymentControllerListRefundsState.REVIEW_REQUIRED}>
                Needs review
              </option>
              <option value={PaymentControllerListRefundsState.COMPLETED}>
                Credited to wallet
              </option>
            </Select>
          </label>
          <button
            type="button"
            onClick={() => void query.refetch()}
            disabled={query.isFetching}
            className="border-rewear-border min-h-11 border bg-white px-4 text-sm font-semibold disabled:opacity-50"
          >
            {query.isFetching ? 'Refreshing...' : 'Refresh refunds'}
          </button>
        </div>
        {query.isError ? (
          <p
            role="alert"
            className="border border-red-200 bg-red-50 p-4 text-sm"
          >
            {getApiErrorMessage(query.error)}
          </p>
        ) : query.isPending ? (
          <p role="status">Loading payment refunds...</p>
        ) : !refunds.length ? (
          <p className="bg-rewear-soft p-6 text-sm">
            No refunds match this status.
          </p>
        ) : (
          <div className="border-rewear-border overflow-x-auto border bg-white">
            <table className="w-full min-w-[620px] text-left text-sm">
              <caption className="text-rewear-muted px-4 py-3 text-left">
                Latest 100 payments matching this status
              </caption>
              <thead className="bg-rewear-soft">
                <tr>
                  <th scope="col" className="p-4">
                    Payment / bank reference
                  </th>
                  <th scope="col" className="p-4">
                    Provider
                  </th>
                  <th scope="col" className="p-4">
                    Amount
                  </th>
                  <th scope="col" className="p-4">
                    Status
                  </th>
                  <th scope="col" className="p-4">
                    Recorded
                  </th>
                </tr>
              </thead>
              <tbody>
                {refunds.map((refund) => (
                  <tr
                    key={refund.paymentId}
                    className="border-rewear-border border-t"
                  >
                    <td className="p-4 text-xs">
                      <p title={refund.paymentId}>
                        {refund.paymentId.slice(0, 8)}
                      </p>
                      {refund.providerTransId && (
                        <p className="text-rewear-muted">
                          {refund.providerTransId}
                        </p>
                      )}
                    </td>
                    <td className="p-4">{refund.provider}</td>
                    <td className="p-4 whitespace-nowrap tabular-nums">
                      {refund.amount === null
                        ? 'Unverified'
                        : formatPrice(refund.amount)}
                    </td>
                    <td className="p-4">{REFUND_LABELS[refund.state]}</td>
                    <td className="p-4 whitespace-nowrap">
                      {new Date(refund.createdAt).toLocaleString('en-GB', {
                        timeZone: 'Asia/Ho_Chi_Minh',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminWorkspaceLayout>
  );
}
