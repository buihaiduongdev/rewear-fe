import Link from 'next/link';

import {
  DISPUTE_ISSUE_STATUS_LABELS,
  DISPUTE_KIND_LABELS,
  type DisputeIssueView,
  getDisputeIssueStatusVariant,
} from '@/modules/disputes/api';
import { Badge } from '@/shared/components/ui/badge';
import { ArrowUpRight } from 'lucide-react';

export function DisputeIssueHeader({
  issue,
  caseLabel,
  titleClassName = 'text-base font-semibold',
  productHref,
  shopName,
  shopHref,
}: {
  issue: Pick<
    DisputeIssueView,
    'kind' | 'productTitle' | 'description' | 'status' | 'reviewOverdue'
  >;
  caseLabel?: string;
  titleClassName?: string;
  productHref?: string;
  shopName?: string | null;
  shopHref?: string;
}) {
  const titleText =
    issue.productTitle ?? DISPUTE_KIND_LABELS[issue.kind] ?? issue.kind;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          {caseLabel && (
            <p className="text-rewear-muted text-xs">{caseLabel}</p>
          )}
          <h3 className={titleClassName}>
            {productHref ? (
              <Link
                href={productHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline-offset-4 hover:underline"
              >
                {titleText}
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            ) : (
              titleText
            )}
          </h3>
          <div className="text-rewear-muted flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
            <p>
              Reason:{' '}
              <span className="text-rewear-text font-medium">
                {DISPUTE_KIND_LABELS[issue.kind] ?? issue.kind}
              </span>
            </p>
            {shopHref && (
              <p>
                Shop:{' '}
                <Link
                  href={shopHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-rewear-text inline-flex items-center gap-0.5 font-medium underline-offset-4 hover:underline"
                >
                  {shopName || 'View shop'}
                  <ArrowUpRight size={12} aria-hidden="true" />
                </Link>
              </p>
            )}
          </div>
        </div>
        <Badge
          variant={getDisputeIssueStatusVariant(
            issue.status,
            issue.reviewOverdue,
          )}
        >
          {DISPUTE_ISSUE_STATUS_LABELS[issue.status] ?? issue.status}
        </Badge>
      </div>

      <div className="border-rewear-border bg-rewear-soft/50 space-y-1 border p-3.5">
        <p className="text-rewear-muted text-xs font-semibold">
          Buyer&apos;s note
        </p>
        <p className="text-sm leading-6">{issue.description}</p>
      </div>
    </div>
  );
}
