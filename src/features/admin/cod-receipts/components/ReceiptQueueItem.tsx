'use client';

import type { CodControllerListReceipts200DataItemsItem as CodReceiptSummary } from '@/shared/api/models';
import { Badge } from '@/shared/components/ui/badge';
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
    <tr className="hover:bg-rewear-soft/30 transition">
      <td className="px-4 py-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold">{item.orderCode}</span>
            <Badge variant={partiallyReconciled ? 'warning' : 'secondary'}>
              {partiallyReconciled
                ? 'Partial receipt'
                : 'Awaiting first receipt'}
            </Badge>
          </div>
          <p className="text-rewear-muted text-xs">
            {partiallyReconciled
              ? 'Check the bank statement and carrier fees for the remaining balance.'
              : 'Waiting for evidence of the first transfer.'}
          </p>
        </div>
      </td>
      <td className="px-4 py-3 font-semibold tabular-nums">
        {formatPrice(remainingBalance(item))}
      </td>
      <td className="px-4 py-3 tabular-nums">
        {formatPrice(item.expectedAmount)}
      </td>
      <td className="px-4 py-3 tabular-nums">
        {formatPrice(item.cashReceived)}
      </td>
      <td className="px-4 py-3 tabular-nums">
        {formatPrice(item.feeDeducted)}
      </td>
      <td className="px-4 py-3 text-right">
        <Button
          variant="outline"
          size="sm"
          disabled={isBusy}
          aria-label={`Record receipt for ${item.orderCode}`}
          onClick={onRecord}
        >
          Record receipt
        </Button>
      </td>
    </tr>
  );
}
