'use client';

import type { ProductControllerFindMine200 } from '@/shared/api/models';
import { ListPagination } from '@/shared/components/marketplace/ListPagination';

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
        <ListPagination
          page={page}
          totalPages={totalPages}
          isFetching={disabled}
          onPageChange={onPageChange}
          className="pt-2"
        />
      )}
    </>
  );
}
