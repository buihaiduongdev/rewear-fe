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
        <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] sm:text-[36px] sm:leading-[42px]">
          Late-payment refunds
        </h1>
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
              <thead className="border-rewear-border text-rewear-muted border-b bg-transparent text-sm font-semibold">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Payment / bank reference
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Provider
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Amount
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Recorded
                  </th>
                </tr>
              </thead>
              <tbody className="divide-rewear-border divide-y">
                {refunds.map((refund) => (
                  <tr
                    key={refund.paymentId}
                    className="hover:bg-rewear-soft/30 transition"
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
