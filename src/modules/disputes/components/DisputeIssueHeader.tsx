import {
  DISPUTE_ISSUE_STATUS_LABELS,
  DISPUTE_KIND_LABELS,
  type DisputeIssueView,
  getDisputeIssueStatusVariant,
} from '@/modules/disputes/api';
import { Badge } from '@/shared/components/ui/badge';

export function DisputeIssueHeader({
  issue,
  caseLabel,
  titleClassName = 'text-base font-semibold',
}: {
  issue: Pick<
    DisputeIssueView,
    'kind' | 'productTitle' | 'description' | 'status' | 'reviewOverdue'
  >;
  caseLabel?: string;
  titleClassName?: string;
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          {caseLabel && (
            <p className="text-rewear-muted text-xs">{caseLabel}</p>
          )}
          <h3 className={titleClassName}>
            {issue.productTitle ?? DISPUTE_KIND_LABELS[issue.kind] ?? issue.kind}
          </h3>
          <p className="text-rewear-muted text-xs">
            Reason:{' '}
            <span className="text-rewear-text font-medium">
              {DISPUTE_KIND_LABELS[issue.kind] ?? issue.kind}
            </span>
          </p>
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
