'use client';

import type { CodControllerListReceipts200DataItemsItem as CodReceiptSummary } from '@/shared/api/models';
import { Button } from '@/shared/components/ui/button';
import { formatPrice } from '@/shared/utils/product';

import { remainingBalance } from '../utils/cod-receipt.util';

export function ReceiptQueueItem({
  item,
  isBusy,
  onRecord,
}: {
  item: CodReceiptSummary;
  isBusy: boolean;
  onRecord: () => void;
}) {
  const partiallyReconciled = item.cashReceived + item.feeDeducted > 0;

  return (
    <li className="border-rewear-border space-y-4 rounded-lg border bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-semibold">{item.orderCode}</h2>
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
              partiallyReconciled
                ? 'bg-amber-100 text-amber-950'
                : 'bg-rewear-soft text-rewear-text'
            }`}
          >
            {partiallyReconciled ? 'Partial receipt' : 'Awaiting first receipt'}
          </span>
        </div>
        <Button
          variant="outline"
          disabled={isBusy}
          aria-label={`Record receipt for ${item.orderCode}`}
          onClick={onRecord}
        >
          Record receipt
        </Button>
      </div>
      <dl className="grid grid-cols-2 items-start gap-3 text-sm sm:grid-cols-4">
        <div className="col-span-2 rounded-md bg-amber-50 px-3 py-2 text-amber-950 sm:col-span-1">
          <dt>Still to reconcile</dt>
          <dd className="text-base font-semibold tabular-nums">
            {formatPrice(remainingBalance(item))}
          </dd>
        </div>
        {(
          [
            ['Expected COD', item.expectedAmount],
            ['Cash received', item.cashReceived],
            ['Carrier fee recorded', item.feeDeducted],
          ] as const
        ).map(([label, amount]) => (
          <div key={label} className="py-2">
            <dt className="text-rewear-muted">{label}</dt>
            <dd className="font-medium tabular-nums">{formatPrice(amount)}</dd>
          </div>
        ))}
      </dl>
      <p className="text-rewear-muted text-sm">
        {partiallyReconciled
          ? 'Check the bank statement and carrier fees for the remaining balance.'
          : 'Waiting for evidence of the first transfer.'}
      </p>
    </li>
  );
}
