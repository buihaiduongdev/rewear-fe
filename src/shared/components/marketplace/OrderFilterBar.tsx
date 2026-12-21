'use client';

import { Select } from '@/shared/components/ui/select';
import type {
  OrderPaymentFilter,
  OrderSort,
} from '@/shared/utils/order-filter';
import {
  ArrowUpDown,
  RefreshCw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';

interface OrderFilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  paymentFilter: OrderPaymentFilter;
  onPaymentFilterChange: (value: OrderPaymentFilter) => void;
  sortBy: OrderSort;
  onSortChange: (value: OrderSort) => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  searchPlaceholder?: string;
  searchId?: string;
  className?: string;
}

/** Shared search, payment filter, and sort toolbar for Buyer and Seller orders. */
export function OrderFilterBar({
  search,
  onSearchChange,
  paymentFilter,
  onPaymentFilterChange,
  sortBy,
  onSortChange,
  onRefresh,
  isRefreshing = false,
  searchPlaceholder = 'Order code, tracking code, item, recipient or phone',
  searchId = 'order-search',
  className = '',
}: OrderFilterBarProps) {
  return (
    <div
      className={`flex flex-col items-stretch justify-between gap-4 md:flex-row md:items-center ${className}`.trim()}
    >
      <div className="bg-rewear-soft border-rewear-border focus-within:border-rewear-text flex h-11 w-full items-center gap-3 border px-4 transition-colors md:max-w-[420px]">
        <Search
          aria-hidden="true"
          className="text-rewear-muted size-4 shrink-0"
        />
        <label htmlFor={searchId} className="sr-only">
          Search orders
        </label>
        <input
          id={searchId}
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="text-rewear-text placeholder:text-rewear-muted w-full bg-transparent text-sm outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="text-rewear-muted hover:text-rewear-text cursor-pointer text-xs"
          >
            ✕
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Select
          aria-label="Filter by payment method"
          value={paymentFilter}
          onChange={(e) =>
            onPaymentFilterChange(e.target.value as OrderPaymentFilter)
          }
          icon={<SlidersHorizontal size={14} aria-hidden="true" />}
          wrapperClassName="w-auto"
        >
          <option value="all">All payments</option>
          <option value="COD">COD</option>
          <option value="PAYOS">VietQR</option>
          <option value="WALLET">Wallet</option>
        </Select>

        <Select
          aria-label="Sort orders"
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value as OrderSort)}
          icon={<ArrowUpDown size={14} aria-hidden="true" />}
          wrapperClassName="w-auto"
        >
          <option value="updated">Sort: Recently updated</option>
          <option value="newest">Sort: Newest</option>
          <option value="oldest">Sort: Oldest</option>
          <option value="total_desc">Sort: Total high to low</option>
          <option value="total_asc">Sort: Total low to high</option>
        </Select>

        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            aria-label="Refresh orders"
            title="Refresh"
            className="border-rewear-border bg-rewear-surface hover:bg-rewear-soft inline-flex h-11 cursor-pointer items-center gap-2 border px-3 text-sm font-medium transition-colors disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              aria-hidden="true"
              className={isRefreshing ? 'animate-spin' : ''}
            />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        )}
      </div>
    </div>
  );
}
