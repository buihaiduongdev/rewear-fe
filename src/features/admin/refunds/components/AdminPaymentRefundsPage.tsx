'use client';

import { AdminWorkspaceLayout } from '@/features/admin/AdminWorkspaceLayout';
import {
  REFUND_STATE,
  type RefundState,
} from '@/modules/payment/admin-refunds-api';
import { getApiErrorMessage } from '@/shared/api/api-error';
import { formatPrice } from '@/shared/utils/product';

import { useAdminPaymentRefunds } from '../hooks/use-admin-payment-refunds';
import { RefundReviewDialog } from './RefundReviewDialog';

const FILTERS = [
  { value: 'ALL', label: 'All statuses' },
  { value: REFUND_STATE.REVIEW_REQUIRED, label: 'Needs review' },
  { value: REFUND_STATE.QUEUED, label: 'Queued' },
  { value: REFUND_STATE.UNKNOWN, label: 'Unknown' },
  { value: REFUND_STATE.COMPLETED, label: 'Completed' },
];

export function AdminPaymentRefundsPage() {
  const {
    query,
    refunds,
    filter,
    setFilter,
    selectedRefund,
    selectRefund,
    closeReview,
    canResolve,
    resolve,
    pending,
    feedback,
  } = useAdminPaymentRefunds();
  return (
    <AdminWorkspaceLayout activeNav="refunds" title="Payment refunds">
      <div className="space-y-6">
        <header className="space-y-2">
          <h1 className="text-[28px] font-semibold">Late-payment refunds</h1>
          <p className="text-rewear-muted text-sm">
            Review captured payments that could not become valid orders and
            track their refund resolution.
          </p>
        </header>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <label className="grid gap-2 text-sm">
            <span className="font-semibold">Refund status</span>
            <select
              value={filter}
              onChange={(event) =>
                setFilter(event.target.value as RefundState | 'ALL')
              }
              disabled={pending}
              className="border-rewear-border min-h-11 border bg-white px-3"
            >
              {FILTERS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => void query.refetch()}
            disabled={query.isFetching || pending}
            className="border-rewear-border min-h-11 border bg-white px-4 text-sm font-semibold disabled:opacity-50"
          >
            {query.isFetching ? 'Refreshing…' : 'Refresh refunds'}
          </button>
        </div>
        {feedback && !feedback.error && (
          <p role="status" className="bg-rewear-accent/30 p-3 text-sm">
            {feedback.message}
          </p>
        )}
        {feedback?.error && !selectedRefund && (
          <p
            role="alert"
            className="border border-red-200 bg-red-50 p-3 text-sm"
          >
            {feedback.message} Check the refreshed list and completed refunds
            before trying another resolution.
          </p>
        )}
        {query.isError && (
          <div
            role="alert"
            className="space-y-3 border border-red-200 bg-red-50 p-4 text-sm"
          >
            <p>{getApiErrorMessage(query.error)}</p>
            <button
              type="button"
              onClick={() => void query.refetch()}
              disabled={query.isFetching}
              className="min-h-11 font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}
        {query.isPending ? (
          <p role="status">Loading payment refunds…</p>
        ) : !query.isError && !refunds.length ? (
          <p className="bg-rewear-soft p-6 text-sm">
            No refunds match this status.
          </p>
        ) : (
          !!refunds.length && (
            <div className="border-rewear-border overflow-x-auto border bg-white">
              <table className="w-full min-w-[680px] text-left text-sm">
                <caption className="text-rewear-muted px-4 py-3 text-left">
                  Latest 100 refunds matching the selected status
                </caption>
                <thead className="bg-rewear-soft">
                  <tr>
                    {[
                      'Refund / payment',
                      'Provider',
                      'Amount',
                      'Status',
                      'Created',
                      'Action',
                    ].map((label) => (
                      <th key={label} scope="col" className="p-4 font-semibold">
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {refunds.map((refund) => (
                    <tr
                      key={refund.id}
                      className="border-rewear-border border-t"
                    >
                      <td className="p-4">
                        <p className="font-mono text-xs" title={refund.id}>
                          {refund.id.slice(0, 8)}
                        </p>
                        <p
                          className="text-rewear-muted mt-1 font-mono text-xs"
                          title={refund.paymentId}
                        >
                          {refund.paymentId.slice(0, 8)}
                        </p>
                      </td>
                      <td className="p-4">{refund.provider}</td>
                      <td className="p-4 font-semibold whitespace-nowrap tabular-nums">
                        {formatPrice(refund.amount)}
                      </td>
                      <td className="p-4">
                        {FILTERS.find((item) => item.value === refund.state)
                          ?.label ?? refund.state}
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        {new Date(refund.createdAt).toLocaleString('en-GB', {
                          timeZone: 'Asia/Ho_Chi_Minh',
                        })}
                      </td>
                      <td className="p-4">
                        <button
                          type="button"
                          disabled={
                            pending || query.isFetching || query.isError
                          }
                          onClick={() => selectRefund(refund.id)}
                          aria-label={`${refund.state === REFUND_STATE.REVIEW_REQUIRED ? 'Review refund' : 'View refund'} ${refund.id}`}
                          className="min-h-11 font-semibold underline disabled:opacity-50"
                        >
                          {refund.state === REFUND_STATE.REVIEW_REQUIRED
                            ? 'Review refund'
                            : 'View details'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
        {selectedRefund && (
          <RefundReviewDialog
            key={`${selectedRefund.id}:${selectedRefund.state}`}
            refund={selectedRefund}
            pending={pending}
            canResolve={canResolve}
            error={feedback?.error ? feedback.message : undefined}
            onClose={closeReview}
            onSubmit={resolve}
          />
        )}
      </div>
    </AdminWorkspaceLayout>
  );
}
