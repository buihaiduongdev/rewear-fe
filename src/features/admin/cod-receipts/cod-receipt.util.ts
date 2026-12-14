import type { CodControllerListReceipts200DataItemsItem as CodReceiptSummary } from '@/shared/api/models';
import { formatPrice } from '@/shared/utils/product';

export function remainingBalance(order: CodReceiptSummary): number {
  return order.expectedAmount - order.cashReceived - order.feeDeducted;
}

export function formatReceiptNotice(updated: CodReceiptSummary): string {
  const remaining = remainingBalance(updated);
  return remaining > 0
    ? `Receipt recorded for ${updated.orderCode}. ${formatPrice(remaining)} remains.`
    : `${updated.orderCode} is fully reconciled.`;
}
