'use client';

import * as React from 'react';

import Link from 'next/link';

import { ListPagination } from '@/shared/components/marketplace/ListPagination';
import { ProductPhoto } from '@/shared/components/marketplace/ProductPhoto';
import { Badge } from '@/shared/components/ui/badge';
import { Select } from '@/shared/components/ui/select';
import { MoreHorizontal, Search, SlidersHorizontal } from 'lucide-react';

import type { SellerProductItem } from '../../workspace/types';

const PRODUCT_STATUS_VARIANTS: Record<
  SellerProductItem['status'],
  'success' | 'warning' | 'secondary' | 'outline' | 'destructive'
> = {
  Active: 'success',
  'In review': 'warning',
  Draft: 'secondary',
  Held: 'outline',
  Inactive: 'outline',
  Sold: 'secondary',
  Suspended: 'destructive',
};

export type { SellerProductItem } from '../../workspace/types';

interface SellerProductsPageProps {
  products: SellerProductItem[];
  page?: number;
  totalPages?: number;
  limit?: number;
  hasNext?: boolean;
  onPageChange?: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  onCreateListing?: () => void;
  searchTerm?: string;
  onSearchTermChange?: (value: string) => void;
  statusFilter?: 'All' | SellerProductItem['status'];
  onStatusFilterChange?: (value: 'All' | SellerProductItem['status']) => void;
  pendingProductId?: string;
  onProductAction?: (
    productId: string,
    action: 'hide' | 'submit' | 'cancel',
  ) => void;
}

export function SellerProductsPage({
  products,
  page = 1,
  totalPages,
  limit,
  hasNext = false,
  onPageChange,
  onLimitChange,
  onCreateListing,
  searchTerm: controlledSearchTerm,
  onSearchTermChange,
  statusFilter: controlledStatusFilter,
  onStatusFilterChange,
  pendingProductId,
  onProductAction,
}: SellerProductsPageProps) {
  const [localSearchTerm, setLocalSearchTerm] = React.useState('');
  const [localStatusFilter, setLocalStatusFilter] = React.useState<
    'All' | SellerProductItem['status']
  >('All');
  const [openMenuId, setOpenMenuId] = React.useState<string | null>(null);
  const menuContainerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!openMenuId) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setOpenMenuId(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenMenuId(null);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenuId]);
  const searchTerm =
    onSearchTermChange !== undefined
      ? (controlledSearchTerm ?? '')
      : localSearchTerm;
  const setSearchTerm = onSearchTermChange ?? setLocalSearchTerm;
  const statusFilter =
    onStatusFilterChange !== undefined
      ? (controlledStatusFilter ?? 'All')
      : localStatusFilter;
  const setStatusFilter = onStatusFilterChange ?? setLocalStatusFilter;

  const filteredProducts = React.useMemo(() => {
    return products.filter((item) => {
      const matchSearch =
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.id.toLowerCase().includes(searchTerm.toLowerCase());
      const matchStatus =
        statusFilter === 'All' || item.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [products, searchTerm, statusFilter]);

  return (
    <div className="space-y-8">
      {/* Title: Figma 53:1153 */}
      <h1 className="text-[32px] leading-[46px] font-semibold tracking-[-0.02em] sm:text-[40px]">
        Products
      </h1>

      {/* Search and Listing Actions: Figma 53:1154 */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          {/* Search Input: Figma 71:423 */}
          <div className="bg-rewear-soft relative flex h-11 w-full max-w-md items-center px-4">
            <Search size={16} className="text-rewear-muted mr-2 shrink-0" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search products by title or code"
              className="text-rewear-text placeholder:text-rewear-muted w-full bg-transparent text-sm outline-none"
            />
          </div>

          {/* Status Dropdown: Figma 53:1158 */}
          <Select
            aria-label="Filter by status"
            value={statusFilter}
            icon={<SlidersHorizontal size={14} aria-hidden="true" />}
            wrapperClassName="w-auto"
            className="h-11 border-0 font-semibold"
            onChange={(e) =>
              setStatusFilter(
                e.target.value as 'All' | SellerProductItem['status'],
              )
            }
          >
            <option value="All">All statuses</option>
            <option value="Active">Active</option>
            <option value="Held">Held</option>
            <option value="In review">In review</option>
            <option value="Draft">Draft</option>
            <option value="Suspended">Suspended</option>
            <option value="Sold">Sold</option>
            <option value="Inactive">Inactive</option>
          </Select>
        </div>

        {/* Create Listing Button: Figma 53:1159 */}
        {onCreateListing ? (
          <button
            type="button"
            onClick={onCreateListing}
            className="bg-rewear-accent text-rewear-text hover:bg-rewear-accent/90 flex h-[52px] min-w-[200px] items-center justify-center px-6 text-sm font-semibold transition sm:min-w-[240px]"
          >
            Create listing
          </button>
        ) : (
          <Link
            href="/selling/new"
            className="bg-rewear-accent text-rewear-text hover:bg-rewear-accent/90 flex h-[52px] min-w-[200px] items-center justify-center px-6 text-sm font-semibold transition sm:min-w-[240px]"
          >
            Create listing
          </Link>
        )}
      </div>

      {/* Product Table: Figma 53:1162 */}
      <div className="border-rewear-border overflow-hidden border">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            {/* Table Header: Figma 53:1163 */}
            <thead className="border-rewear-border text-rewear-muted border-b bg-transparent text-sm font-semibold">
              <tr>
                <th className="px-4 py-3 font-semibold">Product</th>
                <th className="w-36 px-4 py-3 font-semibold">Price</th>
                <th className="w-44 px-4 py-3 font-semibold">Status</th>
                <th className="w-20 px-4 py-3 text-right font-semibold">
                  Actions
                </th>
              </tr>
            </thead>

            {/* Table Rows: Figma 53:1172 */}
            <tbody className="divide-rewear-border divide-y">
              {filteredProducts.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-rewear-soft/30 transition"
                >
                  {/* Product info: thumbnail + title + size/condition */}
                  <td className="px-4 py-3">
                    <Link
                      href={
                        item.status === 'Active'
                          ? `/products/${encodeURIComponent(item.id)}`
                          : `/selling/new?id=${encodeURIComponent(item.id)}`
                      }
                      className="group flex items-center gap-4"
                    >
                      <div className="bg-rewear-soft relative h-20 w-16 shrink-0 overflow-hidden">
                        <ProductPhoto url={item.image} title={item.title} />
                      </div>
                      <div className="space-y-1">
                        <p className="text-rewear-text text-base font-semibold group-hover:underline">
                          {item.title}
                        </p>
                        <p className="text-rewear-muted text-sm">
                          {item.size} · {item.condition}
                        </p>
                      </div>
                    </Link>
                  </td>

                  {/* Price */}
                  <td className="px-4 py-3 text-base font-semibold">
                    {item.price}
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3 text-base">
                    {item.status === 'Held' ? (
                      <div className="space-y-0.5">
                        <Badge variant={PRODUCT_STATUS_VARIANTS[item.status]}>
                          Held
                        </Badge>
                        <p className="text-rewear-muted text-xs">
                          Editing locked
                        </p>
                      </div>
                    ) : (
                      <Badge variant={PRODUCT_STATUS_VARIANTS[item.status]}>
                        {item.status}
                      </Badge>
                    )}
                  </td>

                  {/* Action */}
                  <td className="px-4 py-3 text-right">
                    {item.isLocked ? (
                      <span className="text-rewear-muted cursor-not-allowed text-sm font-semibold">
                        Locked
                      </span>
                    ) : (
                      <div
                        ref={
                          openMenuId === item.id ? menuContainerRef : undefined
                        }
                        className="relative inline-block text-left"
                      >
                        <button
                          type="button"
                          aria-label={`Actions for ${item.title}`}
                          aria-expanded={openMenuId === item.id}
                          aria-haspopup="menu"
                          disabled={pendingProductId === item.id}
                          onClick={() =>
                            setOpenMenuId((prev) =>
                              prev === item.id ? null : item.id,
                            )
                          }
                          className="text-rewear-muted hover:bg-rewear-soft hover:text-rewear-text inline-flex size-9 cursor-pointer items-center justify-center transition disabled:opacity-50"
                        >
                          <MoreHorizontal size={16} aria-hidden="true" />
                        </button>

                        {openMenuId === item.id && (
                          <div
                            role="menu"
                            className="border-rewear-border bg-rewear-surface absolute right-0 z-30 mt-1 w-44 border p-1 shadow-lg"
                          >
                            <Link
                              role="menuitem"
                              href={`/selling/new?id=${encodeURIComponent(item.id)}`}
                              onClick={() => setOpenMenuId(null)}
                              className="text-rewear-text hover:bg-rewear-soft block w-full px-3 py-2 text-left text-sm font-medium"
                            >
                              Edit
                            </Link>
                            {onProductAction && item.status === 'Active' && (
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  onProductAction(item.id, 'hide');
                                }}
                                className="text-rewear-text hover:bg-rewear-soft block w-full cursor-pointer px-3 py-2 text-left text-sm font-medium"
                              >
                                Hide
                              </button>
                            )}
                            {onProductAction && item.status === 'Draft' && (
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  onProductAction(item.id, 'submit');
                                }}
                                className="text-rewear-text hover:bg-rewear-soft block w-full cursor-pointer px-3 py-2 text-left text-sm font-medium"
                              >
                                Submit for review
                              </button>
                            )}
                            {onProductAction && item.status === 'In review' && (
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  onProductAction(item.id, 'cancel');
                                }}
                                className="text-rewear-text hover:bg-rewear-soft block w-full cursor-pointer px-3 py-2 text-left text-sm font-medium"
                              >
                                Cancel submission
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}

              {filteredProducts.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="text-rewear-muted py-12 text-center"
                  >
                    {products.length === 0
                      ? 'No products yet.'
                      : 'No products match the current filters.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {onPageChange && (
          <ListPagination
            page={page}
            totalPages={totalPages}
            limit={limit}
            hasNext={hasNext}
            onPageChange={onPageChange}
            onLimitChange={onLimitChange}
            className="border-t p-4"
          />
        )}
      </div>
    </div>
  );
}
