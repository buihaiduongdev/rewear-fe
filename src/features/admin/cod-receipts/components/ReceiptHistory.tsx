'use client';

import { codControllerDownloadReceiptEvidence } from '@/shared/api/generated/cod/cod';
import type { CodControllerListReceiptHistory200DataItemsItem as CodReceiptHistoryEntry } from '@/shared/api/models';
import { PrivateReceiptPreview } from '@/shared/components/ui/private-receipt-preview';
import { formatVietnamDateTime } from '@/shared/utils/date';
import { formatPrice } from '@/shared/utils/product';

export function ReceiptHistory({ items }: { items: CodReceiptHistoryEntry[] }) {
  return (
    <ul className="border-rewear-border divide-rewear-border divide-y rounded-lg border bg-white">
      {items.map((item) => (
        <li key={item.id} className="space-y-3 p-4">
          <h2 className="font-semibold">{item.orderCode}</h2>
          <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
            <div className="col-span-2">
              <dt className="text-rewear-muted">Bank reference</dt>
              <dd className="font-medium wrap-anywhere">
                {item.bankReference}
              </dd>
            </div>
            <div>
              <dt className="text-rewear-muted">Cash received</dt>
              <dd className="font-medium tabular-nums">
                {formatPrice(item.cashAmount)}
              </dd>
            </div>
            <div>
              <dt className="text-rewear-muted">Carrier fee deducted</dt>
              <dd className="font-medium tabular-nums">
                {formatPrice(item.feeDeducted)}
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-rewear-muted">Recorded at (ICT)</dt>
              <dd>
                <time dateTime={item.recordedAt}>
                  {formatVietnamDateTime(item.recordedAt)}
                </time>
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-rewear-muted">Recorded by</dt>
              <dd className="wrap-anywhere">
                {item.actorName || item.actorId}
              </dd>
            </div>
            <div className="col-span-2 sm:col-span-4">
              <dt className="text-rewear-muted">Evidence</dt>
              <dd className="wrap-anywhere whitespace-pre-wrap">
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
              </dd>
            </div>
          </dl>
        </li>
      ))}
    </ul>
  );
}
