'use client';

import { formatIctDateTime, shortId } from '@/modules/disputes/api';
import type { shopKycControllerQueue } from '@/shared/api/generated/shop-kyc/shop-kyc';
import { ListPagination } from '@/shared/components/marketplace/ListPagination';
import { Button } from '@/shared/components/ui/button';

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
    <section className="border-rewear-border overflow-hidden border bg-white">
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
            <thead className="border-rewear-border text-rewear-muted border-b bg-transparent text-sm font-semibold">
              <tr>
                <th className="px-4 py-3 font-semibold">Application</th>
                <th className="px-4 py-3 font-semibold">Submitted</th>
                <th className="px-4 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-rewear-border divide-y">
              {kycItems.map((app) => (
                <tr key={app.id} className="hover:bg-rewear-soft/40">
                  <td className="px-4 py-3.5">
                    <p className="text-xs font-bold">APP #{shortId(app.id)}</p>
                    <p className="text-rewear-muted text-xs">
                      Shop #{shortId(app.shopId)}
                    </p>
                  </td>
                  <td className="text-rewear-muted px-4 py-3.5 text-xs">
                    {formatIctDateTime(app.submittedAt)}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onSelectKyc(app.id)}
                    >
                      Review KYC
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {(kycPage > 1 || hasNextKyc) && (
        <ListPagination
          page={kycPage}
          hasNext={hasNextKyc}
          isFetching={isFetching}
          onPageChange={onPageChange}
          className="border-rewear-border border-t px-4 py-2"
        />
      )}
    </section>
  );
}
