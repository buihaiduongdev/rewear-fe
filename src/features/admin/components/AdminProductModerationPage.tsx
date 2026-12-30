'use client';

import { ProductPhoto } from '@/shared/components/marketplace/ProductPhoto';
import { WorkspaceTableShell } from '@/shared/components/marketplace/WorkspaceTableShell';
import { Badge } from '@/shared/components/ui/badge';
import { SearchInput } from '@/shared/components/ui/search-input';
import { Select } from '@/shared/components/ui/select';
import { formatCondition, formatPrice } from '@/shared/utils/product';
import { CheckCircle2, SlidersHorizontal } from 'lucide-react';

import {
  type ModerationStatusTab,
  useAdminProductModerationPage,
} from '../hooks/use-admin-product-moderation-page';
import { AdminReviewListingModal } from './AdminReviewListingModal';

const STATUS_TABS: Array<{ key: ModerationStatusTab; label: string }> = [
  { key: 'PENDING_REVIEW', label: 'Pending review' },
  { key: 'ACTIVE', label: 'Active' },
  { key: 'INACTIVE', label: 'Inactive' },
  { key: 'SUSPENDED', label: 'Suspended' },
];

const STATUS_VARIANTS: Record<
  string,
  'warning' | 'success' | 'secondary' | 'destructive'
> = {
  PENDING_REVIEW: 'warning',
  ACTIVE: 'success',
  DRAFT: 'secondary',
  INACTIVE: 'secondary',
  SUSPENDED: 'destructive',
};

const STATUS_LABELS: Record<string, string> = {
  PENDING_REVIEW: 'In review',
  ACTIVE: 'Active',
  DRAFT: 'Draft',
  INACTIVE: 'Inactive',
  SUSPENDED: 'Suspended',
};

export function AdminProductModerationPage() {
  const {
    statusTab,
    searchInput,
    page,
    selectedListing,
    feedback,
    queueQuery,
    items,
    meta,
    totalPages,
    setSelectedListing,
    handleTabChange,
    handleSearchChange,
    handleModerated,
    handlePageChange,
  } = useAdminProductModerationPage();

  return (
    <div className="space-y-8">
      <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] sm:text-[36px] sm:leading-[42px]">
        Product moderation
      </h1>

      {feedback && (
        <div
          role="status"
          className="border-rewear-text bg-rewear-accent/25 text-rewear-text flex items-center gap-2 border p-3.5 text-sm font-semibold"
        >
          <CheckCircle2 size={16} aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      )}

      <WorkspaceTableShell
        toolbar={
          <>
            <div className="flex flex-1 flex-wrap items-center gap-3">
              <SearchInput
                aria-label="Search listings"
                value={searchInput}
                onChange={(event) => handleSearchChange(event.target.value)}
                placeholder="Search by listing title or brand"
              />
              <Select
                aria-label="Moderation status filter"
                value={statusTab}
                icon={<SlidersHorizontal size={14} aria-hidden="true" />}
                wrapperClassName="w-auto"
                className="h-11 font-semibold"
                onChange={(event) =>
                  handleTabChange(event.target.value as ModerationStatusTab)
                }
              >
                {STATUS_TABS.map((tab) => (
                  <option key={tab.key} value={tab.key}>
                    {tab.label}
                  </option>
                ))}
              </Select>
            </div>
            {meta && (
              <p className="text-rewear-muted text-xs font-semibold">
                {meta.totalItems ?? 0}{' '}
                {(meta.totalItems ?? 0) === 1 ? 'listing' : 'listings'}
              </p>
            )}
          </>
        }
        headers={[
          'Listing',
          'Shop',
          'Price',
          'Status',
          { label: 'Action', className: 'text-right' },
        ]}
        isLoading={queueQuery.isPending}
        loadingText="Loading listings…"
        error={queueQuery.isError ? 'Could not load moderation queue.' : null}
        onRetry={() => void queueQuery.refetch()}
        isEmpty={items.length === 0}
        emptyText="No listings found in this status."
        pagination={
          meta && (meta.totalItems ?? 0) > 0
            ? {
                page,
                totalPages: Math.max(totalPages, 1),
                isFetching: queueQuery.isFetching,
                onPageChange: handlePageChange,
              }
            : undefined
        }
      >
        {items.map((item) => (
          <tr
            key={item.id}
            onClick={() => setSelectedListing(item)}
            className="hover:bg-rewear-soft/40 cursor-pointer transition"
          >
            <td className="px-4 py-3.5">
              <div className="flex items-center gap-3.5">
                <div className="bg-rewear-soft relative h-16 w-12 shrink-0 overflow-hidden">
                  <ProductPhoto
                    url={item.coverUrl}
                    title={item.title}
                    sizes="48px"
                  />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <p className="text-rewear-text truncate font-semibold">
                    {item.title ?? 'Untitled listing'}
                  </p>
                  <p className="text-rewear-muted text-xs">
                    {item.category?.name ?? 'No category'} ·{' '}
                    {formatCondition(item.condition) ?? 'Unknown'} ·{' '}
                    {item.mediaCount} photos
                  </p>
                </div>
              </div>
            </td>
            <td className="text-rewear-text px-4 py-3.5 font-medium">
              {item.shop.name}
            </td>
            <td className="text-rewear-text px-4 py-3.5 font-semibold tabular-nums">
              {formatPrice(item.price)}
            </td>
            <td className="px-4 py-3.5">
              <Badge variant={STATUS_VARIANTS[item.status] ?? 'secondary'}>
                {STATUS_LABELS[item.status] ?? item.status}
              </Badge>
            </td>
            <td className="px-4 py-3.5 text-right">
              <button
                type="button"
                onClick={() => setSelectedListing(item)}
                className="text-rewear-text hover:text-rewear-muted cursor-pointer text-sm font-semibold underline-offset-4 hover:underline"
              >
                {item.status === 'PENDING_REVIEW' ? 'Review' : 'View snapshot'}
              </button>
            </td>
          </tr>
        ))}
      </WorkspaceTableShell>

      <AdminReviewListingModal
        listing={selectedListing}
        onClose={() => setSelectedListing(null)}
        onModerated={handleModerated}
      />
    </div>
  );
}
