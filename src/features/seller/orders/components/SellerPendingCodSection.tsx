'use client';

import type { ShopFinanceControllerViewFinance200DataPendingCodItem as PendingCodHold } from '@/shared/api/models';
import { formatVietnamDateTime } from '@/shared/utils/date';
import { formatPrice } from '@/shared/utils/product';

import { COD_HOLD_LABELS } from '../../funds/utils/seller-funds.util';

export function SellerPendingCodSection({
  pendingCod,
}: {
  pendingCod: PendingCodHold[];
}) {
  if (pendingCod.length === 0) return null;

  return (
    <section className="space-y-4" aria-labelledby="pending-cod-heading">
      <h2
        id="pending-cod-heading"
        className="text-2xl font-semibold tracking-[-0.02em]"
      >
        COD orders awaiting settlement
      </h2>
      <ul className="border-rewear-border divide-rewear-border divide-y border bg-white">
        {pendingCod.map(
          ({
            orderId,
            orderCode,
            reason,
            disputeDeadlineAt,
            expectedCod,
            cashReceived = 0,
            feeDeducted = 0,
          }) => (
            <li
              key={orderId}
              className="flex flex-wrap items-start justify-between gap-x-5 gap-y-1 px-4 py-3 text-sm"
            >
              <span className="font-mono font-semibold">{orderCode}</span>
              <div>
                <p>{COD_HOLD_LABELS[reason]}</p>
                {expectedCod !== undefined && (
                  <p className="text-rewear-muted mt-1 text-xs">
                    Received {formatPrice(cashReceived)} · fees{' '}
                    {formatPrice(feeDeducted)} · to reconcile{' '}
                    {formatPrice(
                      Math.max(0, expectedCod - cashReceived - feeDeducted),
                    )}
                  </p>
                )}
                {reason === 'WAITING_DISPUTE_WINDOW' && disputeDeadlineAt && (
                  <time
                    dateTime={disputeDeadlineAt}
                    className="text-rewear-muted text-xs"
                  >
                    Ends {formatVietnamDateTime(disputeDeadlineAt)} ICT
                  </time>
                )}
              </div>
            </li>
          ),
        )}
      </ul>
    </section>
  );
}
