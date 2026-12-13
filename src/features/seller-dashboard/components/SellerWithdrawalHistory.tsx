import { shopFinanceControllerOwnerPayoutReceipt } from '@/shared/api/generated/shop-finance/shop-finance';
import type { ShopFinanceControllerViewPayouts200DataPayoutsItem as ShopPayout } from '@/shared/api/models';

type PayoutStatus = ShopPayout['status'];
import { PrivateReceiptPreview } from '@/shared/components/ui/private-receipt-preview';
import { formatPrice } from '@/shared/utils/product';

import { maskAccountNumber } from './SellerFundsModals';

const STATUS_BADGE_STYLES: Record<PayoutStatus, string> = {
  PENDING: 'bg-amber-50 text-amber-800',
  PROCESSING: 'bg-sky-50 text-sky-800',
  SUCCEEDED: 'bg-emerald-50 text-emerald-800',
  CANCELLED: 'bg-rewear-soft text-rewear-muted',
  REJECTED: 'bg-red-50 text-red-700',
  FAILED: 'bg-red-50 text-red-700',
};

const STATUS_LABELS: Record<PayoutStatus, string> = {
  PENDING: 'Pending',
  PROCESSING: 'Processing',
  SUCCEEDED: 'Completed',
  CANCELLED: 'Cancelled',
  REJECTED: 'Rejected',
  FAILED: 'Failed',
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(new Date(value));
}

export function SellerWithdrawalHistory({
  shopId,
  payouts,
  cancelling,
  onCancel,
}: {
  shopId: string;
  payouts: ShopPayout[];
  cancelling: boolean;
  onCancel: (id: string) => void;
}) {
  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-semibold tracking-[-0.02em]">
        Withdrawal history
      </h2>

      {payouts.length === 0 ? (
        <p className="border-rewear-border text-rewear-muted border bg-white p-6 text-sm">
          No withdrawal requests yet.
        </p>
      ) : (
        <div className="border-rewear-border overflow-x-auto border bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-rewear-soft text-rewear-muted text-xs uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">Request</th>
                <th className="px-4 py-3 font-semibold">Receiving account</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Requested</th>
                <th className="px-4 py-3 text-right font-semibold">Amount</th>
                <th className="px-4 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-rewear-border divide-y">
              {payouts.map((payout) => (
                <tr key={payout.id}>
                  <td className="px-4 py-3.5">
                    <p className="font-mono text-xs font-semibold">
                      {payout.requestId}
                    </p>
                    {payout.bankReference && (
                      <p className="text-rewear-muted mt-0.5 font-mono text-xs">
                        Ref: {payout.bankReference}
                      </p>
                    )}
                    {payout.reason && (
                      <p className="mt-0.5 text-xs text-red-700">
                        {payout.reason}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-xs">
                    <p className="font-semibold">
                      {payout.recipientSnapshot.bankCode} ·{' '}
                      <span className="font-mono">
                        {maskAccountNumber(
                          payout.recipientSnapshot.accountNumber,
                        )}
                      </span>
                    </p>
                    <p className="text-rewear-muted">
                      {payout.recipientSnapshot.accountName}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-block px-2.5 py-1 text-xs font-semibold ${STATUS_BADGE_STYLES[payout.status]}`}
                    >
                      {STATUS_LABELS[payout.status]}
                    </span>
                  </td>
                  <td className="text-rewear-muted px-4 py-3.5 text-xs">
                    {formatDate(payout.createdAt)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono font-semibold tabular-nums">
                    {formatPrice(payout.amount)}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    {payout.status === 'PENDING' ? (
                      <button
                        type="button"
                        disabled={cancelling}
                        onClick={() => onCancel(payout.id)}
                        className="text-xs font-semibold text-red-700 underline underline-offset-4 disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    ) : payout.status === 'SUCCEEDED' &&
                      payout.hasTransferReceipt ? (
                      <PrivateReceiptPreview
                        label="View transfer receipt"
                        getUrl={async () =>
                          (
                            await shopFinanceControllerOwnerPayoutReceipt(
                              shopId,
                              payout.id,
                            )
                          ).data.url
                        }
                      />
                    ) : (
                      <span className="text-rewear-muted text-xs">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
