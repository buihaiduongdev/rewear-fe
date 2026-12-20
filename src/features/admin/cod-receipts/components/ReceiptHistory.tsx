'use client';

import { codControllerDownloadReceiptEvidence } from '@/shared/api/generated/cod/cod';
import type { CodControllerListReceiptHistory200DataItemsItem as CodReceiptHistoryEntry } from '@/shared/api/models';
import { WorkspaceTableShell } from '@/shared/components/marketplace/WorkspaceTableShell';
import { PrivateReceiptPreview } from '@/shared/components/ui/private-receipt-preview';
import { formatVietnamDateTime } from '@/shared/utils/date';
import { formatPrice } from '@/shared/utils/product';

export function ReceiptHistory({
  toolbar,
  items,
  isLoading = false,
  error = null,
  isEmpty = false,
  emptyText = 'No recorded COD receipts.',
}: {
  toolbar?: React.ReactNode;
  items: CodReceiptHistoryEntry[];
  isLoading?: boolean;
  error?: string | null;
  isEmpty?: boolean;
  emptyText?: string;
}) {
  return (
    <WorkspaceTableShell
      toolbar={toolbar}
      headers={[
        'Order',
        'Bank reference',
        'Cash received',
        'Carrier fee',
        'Recorded',
        'Evidence',
      ]}
      isLoading={isLoading}
      loadingText="Loading receipt history…"
      error={error}
      isEmpty={isEmpty}
      emptyText={emptyText}
    >
      {items.map((item) => (
        <tr key={item.id} className="hover:bg-rewear-soft/30 transition">
          <td className="px-4 py-3 font-semibold">{item.orderCode}</td>
          <td className="px-4 py-3 font-medium wrap-anywhere">
            {item.bankReference}
          </td>
          <td className="px-4 py-3 font-medium tabular-nums">
            {formatPrice(item.cashAmount)}
          </td>
          <td className="px-4 py-3 font-medium tabular-nums">
            {formatPrice(item.feeDeducted)}
          </td>
          <td className="px-4 py-3 text-xs">
            <div className="space-y-0.5">
              <time dateTime={item.recordedAt}>
                {formatVietnamDateTime(item.recordedAt)}
              </time>
              <p className="text-rewear-muted wrap-anywhere">
                {item.actorName || item.actorId}
              </p>
            </div>
          </td>
          <td className="px-4 py-3 wrap-anywhere whitespace-pre-wrap">
            {item.evidence}
            {item.hasEvidenceImage && (
              <div>
                <PrivateReceiptPreview
                  label="View COD evidence image"
                  getUrl={() =>
                    codControllerDownloadReceiptEvidence(item.id).then(
                      (response) => response.data.url,
                    )
                  }
                />
              </div>
            )}
          </td>
        </tr>
      ))}
    </WorkspaceTableShell>
  );
}
