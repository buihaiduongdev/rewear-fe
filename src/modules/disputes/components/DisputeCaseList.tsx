'use client';

import {
  DISPUTE_ISSUE_STATUS_LABELS,
  DISPUTE_KIND_LABELS,
  type DisputeCaseView,
  formatIctDateTime,
  getDisputeIssueStatusVariant,
  shortId,
} from '@/modules/disputes/api';
import { Badge } from '@/shared/components/ui/badge';
import { Clock } from 'lucide-react';

export function DisputeCaseList({
  cases,
  selectedCaseId,
  dueField = 'sellerRespondBy',
  duePrefix = 'Due',
  emptyTitle = 'No returns or disputes found',
  emptyDescription,
  onSelect,
}: {
  cases: DisputeCaseView[];
  selectedCaseId?: string | null;
  dueField?: 'sellerRespondBy' | 'reviewDueAt';
  duePrefix?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  onSelect: (item: DisputeCaseView) => void;
}) {
  if (cases.length === 0) {
    return (
      <div className="border-rewear-border bg-rewear-surface border p-8 text-center">
        <p className="font-semibold">{emptyTitle}</p>
        {emptyDescription && (
          <p className="text-rewear-muted mt-1 text-sm">{emptyDescription}</p>
        )}
      </div>
    );
  }

  return (
    <div className="border-rewear-border bg-rewear-surface divide-rewear-border divide-y border">
      {cases.map((item) => {
        const primaryIssue = item.issues[0];
        const isOverdue = item.issues.some((i) => i.reviewOverdue);
        const isSelected = selectedCaseId === item.id;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item)}
            className={`hover:bg-rewear-soft/40 flex w-full cursor-pointer flex-col gap-3 p-5 text-left transition-colors sm:flex-row sm:items-center sm:justify-between ${
              isSelected ? 'bg-rewear-soft/30' : ''
            }`}
          >
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-rewear-muted text-xs font-semibold">
                  CASE #{shortId(item.id)}
                </span>
                {primaryIssue && (
                  <span className="text-rewear-muted text-xs">
                    · {DISPUTE_KIND_LABELS[primaryIssue.kind]}
                  </span>
                )}
              </div>
              {primaryIssue && (
                <>
                  <p className="truncate text-sm font-semibold">
                    {primaryIssue.productTitle ??
                      DISPUTE_KIND_LABELS[primaryIssue.kind]}
                  </p>
                  <p className="text-rewear-muted line-clamp-1 text-xs">
                    {primaryIssue.description}
                  </p>
                </>
              )}
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3 sm:flex-col sm:items-end sm:gap-1.5">
              {primaryIssue && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {isOverdue && <Badge variant="destructive">Overdue</Badge>}
                  <Badge
                    variant={getDisputeIssueStatusVariant(
                      primaryIssue.status,
                      isOverdue,
                    )}
                  >
                    {DISPUTE_ISSUE_STATUS_LABELS[primaryIssue.status] ??
                      primaryIssue.status}
                  </Badge>
                </div>
              )}
              {primaryIssue && (
                <span className="text-rewear-muted inline-flex items-center gap-1 text-xs">
                  <Clock size={12} aria-hidden="true" />
                  {duePrefix} {formatIctDateTime(primaryIssue[dueField])}
                </span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
