'use client';

import {
  DISPUTE_ISSUE_STATUS_LABELS,
  DISPUTE_KIND_LABELS,
  type DisputeCaseView,
  formatIctDateTime,
  getDisputeIssueStatusVariant,
  isWaitingForSellerReply,
  shortId,
} from '@/modules/disputes/api';
import { ProductPhoto } from '@/shared/components/marketplace/ProductPhoto';
import { Badge } from '@/shared/components/ui/badge';
import { formatPrice } from '@/shared/utils/product';
import { ChevronRight, Clock, Store } from 'lucide-react';

export function DisputeCaseList({
  cases,
  selectedCaseId,
  renderedAt,
  showShopName = false,
  dueField = 'sellerRespondBy',
  duePrefix = 'Due',
  emptyTitle = 'No returns or disputes found',
  emptyDescription,
  onSelect,
}: {
  cases: DisputeCaseView[];
  selectedCaseId?: string | null;
  renderedAt?: number;
  showShopName?: boolean;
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
        const isFinal =
          primaryIssue?.status === 'AWAITING_EXECUTION' ||
          primaryIssue?.status === 'RESOLVED_REFUND' ||
          primaryIssue?.status === 'RESOLVED_NO_REFUND';
        const isOverdue = !isFinal && item.issues.some((i) => i.reviewOverdue);
        const isWaitingSeller =
          primaryIssue && renderedAt !== undefined
            ? isWaitingForSellerReply(primaryIssue, renderedAt)
            : false;
        const isSelected = selectedCaseId === item.id;
        const title = primaryIssue
          ? (primaryIssue.productTitle ??
            DISPUTE_KIND_LABELS[primaryIssue.kind])
          : `CASE #${shortId(item.id)}`;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item)}
            className={`group hover:bg-rewear-soft/40 flex w-full cursor-pointer items-center gap-4 px-5 py-4 text-left transition-colors ${
              isSelected ? 'bg-rewear-soft/30' : ''
            }`}
          >
            <div className="bg-rewear-soft border-rewear-border relative size-14 shrink-0 overflow-hidden border">
              <ProductPhoto
                url={primaryIssue?.productCoverUrl ?? null}
                title={title}
                sizes="56px"
              />
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                <p className="text-rewear-text truncate text-sm font-semibold">
                  {title}
                </p>
                {primaryIssue?.itemPrice != null && (
                  <span className="text-rewear-text shrink-0 text-xs font-semibold tabular-nums">
                    {formatPrice(primaryIssue.itemPrice)}
                  </span>
                )}
              </div>

              <div className="text-rewear-muted flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                <span className="font-mono font-medium">
                  CASE #{shortId(item.id)}
                </span>
                {showShopName && item.shopName && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Store
                        size={11}
                        aria-hidden="true"
                        className="shrink-0"
                      />
                      {item.shopName}
                    </span>
                  </>
                )}
                {primaryIssue && (
                  <span className="border-rewear-border bg-rewear-soft/70 text-rewear-text border px-1.5 py-0.5 text-[11px] font-medium">
                    {DISPUTE_KIND_LABELS[primaryIssue.kind]}
                  </span>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <div className="flex flex-col items-end gap-1.5">
                {primaryIssue && (
                  <div className="flex flex-wrap justify-end gap-1.5">
                    {isOverdue && <Badge variant="destructive">Overdue</Badge>}
                    {isWaitingSeller ? (
                      <Badge variant="outline">Waiting seller</Badge>
                    ) : (
                      <Badge
                        variant={getDisputeIssueStatusVariant(
                          primaryIssue.status,
                          isOverdue,
                        )}
                      >
                        {DISPUTE_ISSUE_STATUS_LABELS[primaryIssue.status] ??
                          primaryIssue.status}
                      </Badge>
                    )}
                  </div>
                )}
                {primaryIssue && !isFinal && (
                  <span
                    className={`inline-flex items-center gap-1 text-xs tabular-nums ${
                      isOverdue
                        ? 'font-medium text-[#BA1A1A]'
                        : 'text-rewear-muted'
                    }`}
                  >
                    <Clock size={12} aria-hidden="true" />
                    {duePrefix} {formatIctDateTime(primaryIssue[dueField])}
                  </span>
                )}
              </div>
              <ChevronRight
                size={16}
                aria-hidden="true"
                className="text-rewear-muted group-hover:text-rewear-text hidden shrink-0 transition sm:block"
              />
            </div>
          </button>
        );
      })}
    </div>
  );
}
