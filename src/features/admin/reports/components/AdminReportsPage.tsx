'use client';

import Link from 'next/link';

import { AdminWorkspaceLayout } from '@/features/admin/AdminWorkspaceLayout';
import { getApiErrorMessage } from '@/shared/api/api-error';
import { reportControllerDownload } from '@/shared/api/generated/violation-reports/violation-reports';
import type {
  ReportControllerResolveBodyAction,
  ReportControllerResolveBodyOutcome,
} from '@/shared/api/models';
import { UnderlineTabs } from '@/shared/components/marketplace/UnderlineTabs';
import { WorkspaceTableShell } from '@/shared/components/marketplace/WorkspaceTableShell';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { PrivateReceiptPreview } from '@/shared/components/ui/private-receipt-preview';
import { SearchInput } from '@/shared/components/ui/search-input';
import { Textarea } from '@/shared/components/ui/textarea';
import { formatVietnamDateTime } from '@/shared/utils/date';
import { ExternalLink } from 'lucide-react';

import {
  type AdminReportTab,
  useAdminReports,
} from '../hooks/use-admin-reports';

const REPORT_TABS: { key: AdminReportTab; label: string }[] = [
  { key: 'OPEN', label: 'Open' },
  { key: 'IN_REVIEW', label: 'In review' },
  { key: 'RESOLVED', label: 'Resolved' },
  { key: 'ALL', label: 'All' },
];

const STATUS_BADGE: Record<
  string,
  { label: string; variant: 'warning' | 'info' | 'success' | 'secondary' }
> = {
  OPEN: { label: 'Open', variant: 'warning' },
  IN_REVIEW: { label: 'In review', variant: 'info' },
  RESOLVED: { label: 'Resolved', variant: 'success' },
};

function formatReason(reason: string) {
  return reason
    .toLowerCase()
    .replaceAll('_', ' ')
    .replace(/^\w/, (c) => c.toUpperCase());
}

export function AdminReportsPage() {
  const {
    tab,
    handleTabChange,
    search,
    setSearch,
    page,
    setPage,
    limit,
    handleLimitChange,
    hasNext,
    items,
    queueQuery,
    selectedId,
    setSelectedId,
    openReport,
    detail,
    detailQuery,
    outcome,
    setOutcome,
    action,
    setAction,
    reason,
    setReason,
    adminNote,
    setAdminNote,
    claimReport,
    isClaiming,
    resolveReport,
    isResolving,
    mutationError,
  } = useAdminReports();

  const targetHref = detail
    ? detail.target.type === 'PRODUCT'
      ? `/products/${detail.target.id}`
      : `/shops/${detail.target.shopId}`
    : null;

  return (
    <AdminWorkspaceLayout activeNav="reports" title="Violation reports">
      <section className="space-y-6" aria-labelledby="admin-reports-heading">
        <h1
          id="admin-reports-heading"
          className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] sm:text-[36px] sm:leading-[42px]"
        >
          Violation reports
        </h1>

        <UnderlineTabs
          ariaLabel="Violation report status"
          tabs={REPORT_TABS}
          activeTab={tab}
          onChange={(key) => handleTabChange(key as AdminReportTab)}
        />

        <WorkspaceTableShell
          toolbar={
            <SearchInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search target, reason, or description…"
              aria-label="Search violation reports"
            />
          }
          headers={[
            'Target',
            'Reason',
            'Status',
            'Submitted',
            { label: 'Actions', className: 'text-right' },
          ]}
          isLoading={queueQuery.isPending}
          loadingText="Loading violation reports…"
          error={
            queueQuery.isError ? getApiErrorMessage(queueQuery.error) : null
          }
          onRetry={() => void queueQuery.refetch()}
          isEmpty={queueQuery.isSuccess && items.length === 0}
          emptyText={
            search.trim()
              ? `No reports match "${search.trim()}".`
              : 'No violation reports in this queue.'
          }
          pagination={
            !search.trim() && (page > 1 || items.length > 0)
              ? {
                  page,
                  limit,
                  hasNext,
                  isFetching: queueQuery.isFetching,
                  onPageChange: setPage,
                  onLimitChange: handleLimitChange,
                }
              : undefined
          }
        >
          {items.map((item) => {
            const statusMeta = STATUS_BADGE[item.status] ?? {
              label: item.status,
              variant: 'secondary' as const,
            };
            return (
              <tr
                key={item.id}
                onClick={() => openReport(item.id)}
                className="hover:bg-rewear-soft/40 cursor-pointer transition"
              >
                <td className="px-4 py-3.5">
                  <div className="space-y-0.5">
                    <p className="font-semibold">{item.target.label}</p>
                    <p className="text-rewear-muted text-xs">
                      {item.target.type === 'PRODUCT' ? 'Product' : 'Shop'}
                    </p>
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <p className="font-medium">{formatReason(item.reason)}</p>
                  <p className="text-rewear-muted line-clamp-1 max-w-xs text-xs">
                    {item.description}
                  </p>
                </td>
                <td className="px-4 py-3.5">
                  <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                </td>
                <td className="text-rewear-muted px-4 py-3.5 text-xs tabular-nums">
                  {formatVietnamDateTime(item.createdAt)}
                </td>
                <td className="px-4 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openReport(item.id);
                    }}
                    className="text-rewear-text hover:text-rewear-muted cursor-pointer text-sm font-semibold underline-offset-4 hover:underline"
                  >
                    Review
                  </button>
                </td>
              </tr>
            );
          })}
        </WorkspaceTableShell>
      </section>

      <Dialog
        open={Boolean(selectedId)}
        onOpenChange={(open) => {
          if (!open && !isClaiming && !isResolving) setSelectedId(null);
        }}
      >
        <DialogContent className="border-rewear-border max-h-[90dvh] max-w-xl overflow-y-auto border">
          <DialogHeader>
            <DialogTitle>Violation report</DialogTitle>
            <DialogDescription>
              {detail
                ? `${detail.target.type === 'PRODUCT' ? 'Product' : 'Shop'} · ${detail.target.label}`
                : 'Loading report details…'}
            </DialogDescription>
          </DialogHeader>

          {detailQuery.isPending ? (
            <p className="text-rewear-muted py-6 text-sm" role="status">
              Loading report…
            </p>
          ) : detailQuery.isError || !detail ? (
            <p className="text-destructive py-4 text-sm" role="alert">
              Could not load report details.
            </p>
          ) : (
            <div className="space-y-5 text-sm">
              <div className="bg-rewear-soft/50 space-y-2 p-4 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-rewear-muted">Target</span>
                  {targetHref ? (
                    <Link
                      href={targetHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold underline-offset-4 hover:underline"
                    >
                      <span>{detail.target.label}</span>
                      <ExternalLink size={12} aria-hidden="true" />
                    </Link>
                  ) : (
                    <span className="font-semibold">{detail.target.label}</span>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-rewear-muted">Reason</span>
                  <span className="font-semibold">
                    {formatReason(detail.reason)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-rewear-muted">Status</span>
                  <Badge
                    variant={
                      STATUS_BADGE[detail.status]?.variant ?? 'secondary'
                    }
                  >
                    {STATUS_BADGE[detail.status]?.label ?? detail.status}
                  </Badge>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-rewear-muted">Submitted</span>
                  <span className="tabular-nums">
                    {formatVietnamDateTime(detail.createdAt)}
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-semibold">Description</p>
                <p className="border-rewear-border border p-3 text-xs leading-5 whitespace-pre-wrap">
                  {detail.description}
                </p>
              </div>

              {detail.evidence.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold">
                    Evidence ({detail.evidence.length})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {detail.evidence.map((ev, index) => (
                      <PrivateReceiptPreview
                        key={ev.id}
                        label={`View evidence #${index + 1}`}
                        getUrl={() =>
                          reportControllerDownload(detail.id, ev.id).then(
                            (res) => res.data.url,
                          )
                        }
                      />
                    ))}
                  </div>
                </div>
              )}

              {detail.resolution ? (
                <div className="border-rewear-border bg-rewear-soft/40 space-y-1.5 border p-4 text-xs">
                  <p className="font-semibold">
                    Resolution: {detail.resolution.outcome} (
                    {formatReason(detail.resolution.action)})
                  </p>
                  <p className="text-rewear-muted">
                    {detail.resolution.reason}
                  </p>
                  {detail.adminNote && (
                    <p className="text-rewear-muted">
                      Admin note: {detail.adminNote}
                    </p>
                  )}
                </div>
              ) : (
                <div className="border-rewear-border space-y-4 border-t pt-4">
                  {detail.status === 'OPEN' && (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isClaiming || isResolving}
                      onClick={() => claimReport(detail.id)}
                    >
                      {isClaiming ? 'Claiming…' : 'Claim for review'}
                    </Button>
                  )}

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (reason.trim().length < 3) return;
                      resolveReport(detail.id);
                    }}
                    className="space-y-3"
                  >
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="grid gap-1 text-xs font-semibold">
                        Outcome
                        <select
                          value={outcome}
                          onChange={(e) => {
                            const next = e.target
                              .value as ReportControllerResolveBodyOutcome;
                            setOutcome(next);
                            if (next === 'DISMISSED') setAction('NONE');
                          }}
                          className="border-rewear-border h-10 border bg-white px-3 text-sm font-normal"
                        >
                          <option value="CONFIRMED">Confirmed</option>
                          <option value="DISMISSED">Dismissed</option>
                        </select>
                      </label>
                      <label className="grid gap-1 text-xs font-semibold">
                        Action
                        <select
                          value={outcome === 'DISMISSED' ? 'NONE' : action}
                          disabled={outcome === 'DISMISSED'}
                          onChange={(e) =>
                            setAction(
                              e.target
                                .value as ReportControllerResolveBodyAction,
                            )
                          }
                          className="border-rewear-border h-10 border bg-white px-3 text-sm font-normal disabled:opacity-50"
                        >
                          <option value="NONE">No action</option>
                          {detail.target.type === 'PRODUCT' && (
                            <option value="SUSPEND_PRODUCT">
                              Suspend product
                            </option>
                          )}
                          {detail.target.type === 'SHOP' && (
                            <option value="DEACTIVATE_SHOP">
                              Deactivate shop
                            </option>
                          )}
                        </select>
                      </label>
                    </div>
                    <label className="grid gap-1 text-xs font-semibold">
                      Resolution reason (min 3 characters)
                      <Textarea
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="Explain the moderation decision…"
                        rows={2}
                      />
                    </label>
                    <label className="grid gap-1 text-xs font-semibold">
                      Internal note (optional)
                      <Textarea
                        value={adminNote}
                        onChange={(e) => setAdminNote(e.target.value)}
                        placeholder="Optional internal note…"
                        rows={2}
                      />
                    </label>

                    {mutationError && (
                      <p className="text-destructive text-xs" role="alert">
                        {mutationError}
                      </p>
                    )}

                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        disabled={isResolving}
                        onClick={() => setSelectedId(null)}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        disabled={isResolving || reason.trim().length < 3}
                      >
                        {isResolving ? 'Resolving…' : 'Resolve report'}
                      </Button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminWorkspaceLayout>
  );
}
