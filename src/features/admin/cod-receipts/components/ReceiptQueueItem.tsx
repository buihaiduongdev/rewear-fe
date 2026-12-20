'use client';

import type { CodControllerListReceipts200DataItemsItem as CodReceiptSummary } from '@/shared/api/models';
import { Badge } from '@/shared/components/ui/badge';
import { CopyButton } from '@/shared/components/ui/copy-button';
import { formatVietnamDateTime } from '@/shared/utils/date';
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
    <tr
      onClick={() => {
        if (!isBusy) onRecord();
      }}
      className="hover:bg-rewear-soft/40 cursor-pointer transition"
    >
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
          <div className="text-rewear-muted flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
            {item.shopName && <span>{item.shopName}</span>}
            {item.trackingCode && (
              <span className="inline-flex items-center gap-1 font-medium">
                <span>· {item.trackingCode}</span>
                <CopyButton
                  value={item.trackingCode}
                  label="tracking code"
                  className="h-5 w-5"
                />
              </span>
            )}
            {item.deliveredAt && (
              <span>· Delivered {formatVietnamDateTime(item.deliveredAt)}</span>
            )}
          </div>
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
        <button
          type="button"
          disabled={isBusy}
          aria-label={`Record receipt for ${item.orderCode}`}
          onClick={onRecord}
          className="text-rewear-text hover:text-rewear-muted cursor-pointer text-sm font-semibold underline-offset-4 hover:underline disabled:opacity-50"
        >
          Record receipt
        </button>
      </td>
    </tr>
  );
}
