'use client';

import { codControllerDownloadReceiptEvidence } from '@/shared/api/generated/cod/cod';
import type { CodControllerListReceiptHistory200DataItemsItem as CodReceiptHistoryEntry } from '@/shared/api/models';
import { PrivateReceiptPreview } from '@/shared/components/ui/private-receipt-preview';
import { formatVietnamDateTime } from '@/shared/utils/date';
import { formatPrice } from '@/shared/utils/product';

export function ReceiptHistory({ items }: { items: CodReceiptHistoryEntry[] }) {
  return (
    <div className="border-rewear-border overflow-hidden border bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-rewear-border text-rewear-muted border-b bg-transparent text-sm font-semibold">
            <tr>
              <th className="px-4 py-3 font-semibold">Order</th>
              <th className="px-4 py-3 font-semibold">Bank reference</th>
              <th className="px-4 py-3 font-semibold">Cash received</th>
              <th className="px-4 py-3 font-semibold">Carrier fee</th>
              <th className="px-4 py-3 font-semibold">Recorded</th>
              <th className="px-4 py-3 font-semibold">Evidence</th>
            </tr>
          </thead>
          <tbody className="divide-rewear-border divide-y">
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
          </tbody>
        </table>
      </div>
    </div>
  );
}
