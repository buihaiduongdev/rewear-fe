'use client';

import { ListPagination } from '@/shared/components/marketplace/ListPagination';
import { ProductPhoto } from '@/shared/components/marketplace/ProductPhoto';
import { UnderlineTabs } from '@/shared/components/marketplace/UnderlineTabs';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { SearchInput } from '@/shared/components/ui/search-input';
import { formatCondition, formatPrice } from '@/shared/utils/product';
import { CheckCircle2 } from 'lucide-react';

import {
  type ModerationStatusTab,
  useAdminProductModerationPage,
} from '../hooks/use-admin-product-moderation-page';
import { AdminReviewListingModal } from './AdminReviewListingModal';

const STATUS_TABS: Array<{ key: ModerationStatusTab; label: string }> = [
  { key: 'PENDING_REVIEW', label: 'Pending review' },
  { key: 'ACTIVE', label: 'Active' },
  { key: 'DRAFT', label: 'Draft' },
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

      <UnderlineTabs
        ariaLabel="Moderation status filter"
        tabs={STATUS_TABS}
        activeTab={statusTab}
        onChange={handleTabChange}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          aria-label="Search listings"
          value={searchInput}
          onChange={(event) => handleSearchChange(event.target.value)}
          placeholder="Search by listing title or brand"
        />

        {meta && (
          <p className="text-rewear-muted text-xs font-semibold">
            {meta.totalItems ?? 0}{' '}
            {(meta.totalItems ?? 0) === 1 ? 'listing' : 'listings'}
          </p>
        )}
      </div>

      {feedback && (
        <div
          role="status"
          className="border-rewear-text bg-rewear-accent/25 text-rewear-text flex items-center gap-2 rounded-[8px] border p-3.5 text-sm font-semibold"
        >
          <CheckCircle2 size={16} aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="border-rewear-border overflow-hidden border bg-white">
        {queueQuery.isPending ? (
          <div
            role="status"
            className="text-rewear-muted py-16 text-center text-sm"
          >
            Loading listings…
          </div>
        ) : queueQuery.isError ? (
          <div role="alert" className="space-y-3 py-16 text-center text-sm">
            <p className="text-[#BA1A1A]">Could not load moderation queue.</p>
            <button
              type="button"
              onClick={() => void queueQuery.refetch()}
              className="border-rewear-border text-rewear-text hover:bg-rewear-soft min-h-11 cursor-pointer rounded-[8px] border px-4 font-semibold"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-rewear-border text-rewear-muted border-b bg-transparent text-sm font-semibold">
                <tr>
                  <th className="px-4 py-3 font-semibold">Listing</th>
                  <th className="px-4 py-3 font-semibold">Shop</th>
                  <th className="px-4 py-3 font-semibold">Price</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-rewear-border divide-y">
                {items.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-rewear-soft/40 transition"
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3.5">
                        <div className="bg-rewear-soft relative h-16 w-12 shrink-0 overflow-hidden rounded-[6px]">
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
                        {item.status.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedListing(item)}
                      >
                        {item.status === 'PENDING_REVIEW'
                          ? 'Review'
                          : 'View snapshot'}
                      </Button>
                    </td>
                  </tr>
                ))}

                {items.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="text-rewear-muted py-14 text-center text-sm"
                    >
                      No listings found in this status.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {meta && (meta.totalItems ?? 0) > 0 && (
          <ListPagination
            page={page}
            totalPages={Math.max(totalPages, 1)}
            isFetching={queueQuery.isFetching}
            onPageChange={handlePageChange}
            className="border-rewear-border border-t px-4 py-3"
          />
        )}
      </div>

      <AdminReviewListingModal
        listing={selectedListing}
        onClose={() => setSelectedListing(null)}
        onModerated={handleModerated}
      />
    </div>
  );
}
