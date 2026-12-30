import type { ReactNode } from 'react';

import Link from 'next/link';

import {
  DISPUTE_ISSUE_STATUS_DESCRIPTIONS,
  DISPUTE_ISSUE_STATUS_LABELS,
  DISPUTE_KIND_LABELS,
  type DisputeIssueView,
  getDisputeIssueStatusVariant,
} from '@/modules/disputes/api';
import { Badge } from '@/shared/components/ui/badge';
import { formatPrice } from '@/shared/utils/product';
import { ArrowUpRight, Info, User } from 'lucide-react';

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  COD: 'COD',
  PAYOS: 'PayOS',
  WALLET: 'Wallet',
};

export function DisputeIssueHeader({
  issue,
  paymentMethod,
  caseLabel,
  titleClassName = 'text-base font-semibold',
  productHref,
  shopName,
  shopHref,
  action,
  tooltipDetails,
  inlineStatus = false,
}: {
  issue: Pick<
    DisputeIssueView,
    | 'kind'
    | 'productTitle'
    | 'itemPrice'
    | 'description'
    | 'status'
    | 'reviewOverdue'
  >;
  paymentMethod?: string;
  caseLabel?: string;
  titleClassName?: string;
  productHref?: string;
  shopName?: string | null;
  shopHref?: string;
  action?: ReactNode;
  tooltipDetails?: ReactNode;
  inlineStatus?: boolean;
}) {
  const titleText =
    issue.productTitle ?? DISPUTE_KIND_LABELS[issue.kind] ?? issue.kind;

  const statusBadge = (
    <div className="flex flex-wrap items-center gap-2">
      <span className="group relative inline-flex items-center">
        <Badge
          variant={getDisputeIssueStatusVariant(
            issue.status,
            issue.reviewOverdue,
          )}
          className="cursor-help gap-1"
        >
          {DISPUTE_ISSUE_STATUS_LABELS[issue.status] ?? issue.status}
          {DISPUTE_ISSUE_STATUS_DESCRIPTIONS[issue.status] && (
            <Info className="size-3" aria-hidden="true" />
          )}
        </Badge>
        {(DISPUTE_ISSUE_STATUS_DESCRIPTIONS[issue.status] ||
          tooltipDetails) && (
          <span
            role="tooltip"
            className={`bg-rewear-text pointer-events-none invisible absolute top-full z-50 mt-2 w-72 space-y-2 p-3 text-xs leading-5 font-normal text-white opacity-0 shadow-lg transition-opacity group-hover:visible group-hover:opacity-100 ${
              inlineStatus ? 'left-0' : 'right-0'
            }`}
          >
            {DISPUTE_ISSUE_STATUS_DESCRIPTIONS[issue.status] && (
              <span className="block">
                {DISPUTE_ISSUE_STATUS_DESCRIPTIONS[issue.status]}
              </span>
            )}
            {tooltipDetails}
          </span>
        )}
      </span>
      {action}
    </div>
  );

  if (inlineStatus) {
    return (
      <dl className="space-y-2 text-sm">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <dt className="text-rewear-muted w-24 shrink-0 text-xs">Product</dt>
          <dd className="text-rewear-text font-semibold">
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
          </dd>
        </div>
        {(issue.itemPrice != null || paymentMethod) && (
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <dt className="text-rewear-muted w-24 shrink-0 text-xs">Order</dt>
            <dd className="text-rewear-text flex flex-wrap items-center gap-x-1.5 font-medium tabular-nums">
              {issue.itemPrice != null && (
                <span>{formatPrice(issue.itemPrice)}</span>
              )}
              {issue.itemPrice != null && paymentMethod && (
                <span className="text-rewear-muted" aria-hidden="true">
                  ·
                </span>
              )}
              {paymentMethod && (
                <span>
                  {PAYMENT_METHOD_LABELS[paymentMethod] ?? paymentMethod}
                </span>
              )}
            </dd>
          </div>
        )}
        {shopHref && (
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <dt className="text-rewear-muted w-24 shrink-0 text-xs">Shop</dt>
            <dd className="text-rewear-text font-medium">
              <Link
                href={shopHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline-offset-4 hover:underline"
              >
                {shopName || 'View shop'}
                <ArrowUpRight size={12} aria-hidden="true" />
              </Link>
            </dd>
          </div>
        )}
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <dt className="text-rewear-muted w-24 shrink-0 text-xs">Reason</dt>
          <dd className="text-rewear-text font-medium">
            {DISPUTE_KIND_LABELS[issue.kind] ?? issue.kind}
          </dd>
        </div>
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <dt className="text-rewear-muted inline-flex w-24 shrink-0 items-center gap-1.5 text-xs">
            <User size={12} aria-hidden="true" className="shrink-0" />
            <span>Buyer note</span>
          </dt>
          <dd className="text-rewear-text min-w-0 flex-1 leading-5">
            {issue.description}
          </dd>
        </div>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <dt className="text-rewear-muted w-24 shrink-0 text-xs">Status</dt>
          <dd>{statusBadge}</dd>
        </div>
      </dl>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1.5">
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
          <div className="text-rewear-muted flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
            {caseLabel && <span className="font-mono">{caseLabel}</span>}
            {caseLabel && <span aria-hidden="true">·</span>}
            <span>{DISPUTE_KIND_LABELS[issue.kind] ?? issue.kind}</span>
            {shopHref && (
              <>
                <span aria-hidden="true">·</span>
                <Link
                  href={shopHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-rewear-text inline-flex items-center gap-0.5 font-medium underline-offset-4 hover:underline"
                >
                  {shopName || 'View shop'}
                  <ArrowUpRight size={12} aria-hidden="true" />
                </Link>
              </>
            )}
          </div>
        </div>
        {statusBadge}
      </div>

      <div className="border-rewear-text/25 space-y-1 border-l-2 py-0.5 pl-3.5">
        <p className="text-rewear-muted text-[11px] font-semibold tracking-wide uppercase">
          Buyer&apos;s note
        </p>
        <p className="text-rewear-text text-sm leading-6">
          {issue.description}
        </p>
      </div>
    </div>
  );
}
