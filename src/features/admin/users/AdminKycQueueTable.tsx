'use client';

import { formatIctDateTime, shortId } from '@/modules/disputes/api';
import type { shopKycControllerQueue } from '@/shared/api/generated/shop-kyc/shop-kyc';

type KycQueueItem = Awaited<
  ReturnType<typeof shopKycControllerQueue>
>['data']['data'][number];

export function AdminKycQueueTable({
  kycItems,
  kycPage,
  hasNextKyc,
  isPending,
  isError,
  isFetching,
  onRetry,
  onSelectKyc,
  onPageChange,
}: {
  kycItems: KycQueueItem[];
  kycPage: number;
  hasNextKyc: boolean;
  isPending: boolean;
  isError: boolean;
  isFetching: boolean;
  onRetry: () => void;
  onSelectKyc: (applicationId: string) => void;
  onPageChange: (nextPage: number) => void;
}) {
  return (
    <section className="border-rewear-border overflow-hidden rounded-lg border bg-white">
      {isPending ? (
        <p role="status" className="text-rewear-muted p-6 text-sm">
          Loading KYC applications…
        </p>
      ) : isError ? (
        <div role="alert" className="p-6 text-sm">
          <p>Could not load KYC applications.</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-2 min-h-11 font-semibold underline"
          >
            Retry
          </button>
        </div>
      ) : kycItems.length === 0 ? (
        <p className="text-rewear-muted p-6 text-sm">
          No KYC applications awaiting review.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-rewear-border bg-rewear-soft text-rewear-muted border-b text-xs font-semibold">
              <tr>
                <th className="px-4 py-3">Application</th>
                <th className="px-4 py-3">Submitted</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-rewear-border divide-y">
              {kycItems.map((app) => (
                <tr key={app.id} className="hover:bg-rewear-soft/40">
                  <td className="px-4 py-3.5">
                    <p className="font-mono text-xs font-bold">
                      APP #{shortId(app.id)}
                    </p>
                    <p className="text-rewear-muted font-mono text-xs">
                      Shop #{shortId(app.shopId)}
                    </p>
                  </td>
                  <td className="text-rewear-muted px-4 py-3.5 font-mono text-xs">
                    {formatIctDateTime(app.submittedAt)}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => onSelectKyc(app.id)}
                      className="min-h-11 text-xs font-semibold underline"
                    >
                      Review KYC
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {(kycPage > 1 || hasNextKyc) && (
        <nav
          aria-label="KYC pages"
          className="border-rewear-border flex items-center justify-between border-t px-4 py-2 text-sm"
        >
          <button
            type="button"
            disabled={kycPage === 1 || isFetching}
            onClick={() => onPageChange(kycPage - 1)}
            className="min-h-11 font-semibold underline disabled:opacity-50"
          >
            Previous
          </button>
          <span>Page {kycPage}</span>
          <button
            type="button"
            disabled={!hasNextKyc || isFetching}
            onClick={() => onPageChange(kycPage + 1)}
            className="min-h-11 font-semibold underline disabled:opacity-50"
          >
            Next
          </button>
        </nav>
      )}
    </section>
  );
}
