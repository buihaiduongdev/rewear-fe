'use client';

import type { ProductControllerFindMine200 } from '@/shared/api/models';

export function PackageListingSelector({
  id,
  page,
  disabled,
  isPending,
  listingsData,
  statusLabels,
  onSelect,
  onPageChange,
}: {
  id: string;
  page: number;
  disabled: boolean;
  isPending: boolean;
  listingsData?: ProductControllerFindMine200;
  statusLabels: Record<string, string>;
  onSelect: (nextId: string) => void;
  onPageChange: (nextPage: number) => void;
}) {
  const items = listingsData?.data.data ?? [];
  const totalPages = Math.max(1, listingsData?.data.meta.totalPages ?? 1);

  return (
    <>
      {items.length === 0 && listingsData && <p>No listings on this page.</p>}
      <label className="bg-rewear-soft block space-y-2 rounded-lg px-4 py-3">
        <span className="block text-sm font-semibold">Your listing</span>
        <select
          aria-label="Your listing"
          className="h-6 w-full min-w-0 bg-transparent text-base leading-6"
          value={id}
          onChange={(e) => onSelect(e.target.value)}
          disabled={disabled || isPending}
        >
          <option value="">Choose a listing</option>
          {items.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title ?? 'Untitled listing'} · {statusLabels[item.status]}
            </option>
          ))}
        </select>
      </label>
      {listingsData && (
        <nav aria-label="Listing pages" className="flex items-center gap-6">
          <button
            type="button"
            className="min-h-11 font-semibold disabled:opacity-40"
            disabled={disabled || page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            Previous
          </button>
          <span>
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            className="min-h-11 font-semibold disabled:opacity-40"
            disabled={disabled || page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            Next
          </button>
        </nav>
      )}
    </>
  );
}
