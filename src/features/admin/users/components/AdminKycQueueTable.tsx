'use client';

import { formatIctDateTime, shortId } from '@/modules/disputes/api';
import type { shopKycControllerQueue } from '@/shared/api/generated/shop-kyc/shop-kyc';
import { WorkspaceTableShell } from '@/shared/components/marketplace/WorkspaceTableShell';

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
    <WorkspaceTableShell
      headers={[
        'Application',
        'Submitted',
        { label: 'Action', className: 'text-right' },
      ]}
      isLoading={isPending}
      loadingText="Loading KYC applications…"
      error={isError ? 'Could not load KYC applications.' : null}
      onRetry={onRetry}
      isEmpty={kycItems.length === 0}
      emptyText="No KYC applications awaiting review."
      pagination={
        kycPage > 1 || hasNextKyc
          ? {
              page: kycPage,
              hasNext: hasNextKyc,
              isFetching,
              onPageChange,
            }
          : undefined
      }
    >
      {kycItems.map((app) => (
                <tr
                  key={app.id}
                  onClick={() => onSelectKyc(app.id)}
                  className="hover:bg-rewear-soft/40 cursor-pointer transition"
                >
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
                    <button
                      type="button"
                      onClick={() => onSelectKyc(app.id)}
                      className="text-rewear-text hover:text-rewear-muted cursor-pointer text-sm font-semibold underline-offset-4 hover:underline"
                    >
                      Review KYC
                    </button>
                  </td>
                </tr>
              ))}
    </WorkspaceTableShell>
  );
}
