'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { CartLink } from '@/modules/cart/components/CartLink';
import { ListPagination } from '@/shared/components/marketplace/ListPagination';
import { MarketplaceFooter } from '@/shared/components/marketplace/MarketplaceFooter';
import { MarketplaceHeader } from '@/shared/components/marketplace/MarketplaceHeader';
import { MobileNavigation } from '@/shared/components/marketplace/MobileNavigation';
import { OrderFilterBar } from '@/shared/components/marketplace/OrderFilterBar';
import { OrderStatusFilter } from '@/shared/components/marketplace/OrderStatusFilter';
import { Select } from '@/shared/components/ui/select';
import { SlidersHorizontal } from 'lucide-react';

import { useBuyerOrders } from '../hooks/use-buyer-orders';
import { ORDER_STATUS_LABELS } from '../utils/order-display';
import { BuyerOrderCard } from './BuyerOrderCard';

export function BuyerOrdersPage() {
  const router = useRouter();
  const {
    offset,
    setOffset,
    limit,
    setLimit,
    filter,
    setFilter,
    search,
    setSearch,
    paymentFilter,
    setPaymentFilter,
    sortBy,
    setSortBy,
    hasClientFilter,
    isTruncated,
    enabled,
    authLoading,
    orders,
    items,
    visible,
  } = useBuyerOrders();

  return (
    <div className="bg-rewear-surface text-rewear-text flex min-h-dvh flex-col">
      <MarketplaceHeader
        cartAction={<CartLink />}
        search=""
        onSearch={(value) =>
          router.push(`/products?search=${encodeURIComponent(value)}`)
        }
      />
      <main
        id="main-content"
        className="mx-auto w-full max-w-[1280px] flex-1 px-4 pt-4 pb-12 md:px-12 md:py-12"
      >
        <div className="border-rewear-border flex flex-wrap items-center justify-between gap-4 border-b pb-6">
          <h1 className="text-[28px] font-semibold md:text-[40px]">
            Your orders
          </h1>
          <label className="inline-flex items-center gap-2 text-sm font-semibold md:hidden">
            <span>Status</span>
            <Select
              aria-label="Filter orders by status"
              value={filter}
              icon={<SlidersHorizontal size={14} aria-hidden="true" />}
              wrapperClassName="w-auto"
              className="border-0 font-semibold"
              onChange={(event) =>
                setFilter(event.target.value as typeof filter)
              }
            >
              <option value="all">All orders</option>
              {Object.entries(ORDER_STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </label>
        </div>
        <OrderStatusFilter
          ariaLabel="Order status"
          className="mt-6 hidden md:flex"
          value={filter}
          onChange={setFilter}
          groups={[
            {
              key: 'before',
              label: 'Before delivery',
              value: 'before',
              items: [
                ['pending', 'Awaiting confirmation'],
                ['preparing', 'Preparing'],
                ['shipping', 'Shipping'],
              ],
            },
            {
              key: 'after',
              label: 'After delivery',
              value: 'after',
              items: [
                ['delivered', 'Delivered'],
                ['completed', 'Completed'],
                ['dispute', 'In dispute'],
                ['returns', 'Returns'],
                ['cancelled', 'Cancelled'],
              ],
            },
          ]}
        />
        <OrderFilterBar
          className="mt-4"
          searchId="buyer-order-search"
          search={search}
          onSearchChange={setSearch}
          paymentFilter={paymentFilter}
          onPaymentFilterChange={setPaymentFilter}
          sortBy={sortBy}
          onSortChange={setSortBy}
          onRefresh={() => void orders.refetch()}
          isRefreshing={orders.isFetching}
          searchPlaceholder="Order code, tracking code, shop or item"
        />
        {authLoading ? (
          <p role="status" className="text-rewear-muted py-10">
            Loading orders…
          </p>
        ) : !enabled ? (
          <p role="alert" className="py-10">
            Your session has expired.{' '}
            <Link href="/login" className="underline">
              Sign in again
            </Link>{' '}
            to view your orders.
          </p>
        ) : orders.isPending ? (
          <p role="status" className="text-rewear-muted py-10">
            Loading orders…
          </p>
        ) : orders.isError ? (
          <div role="alert" className="space-y-3 py-10">
            <p>Could not load your orders.</p>
            <button
              type="button"
              className="underline"
              onClick={() => void orders.refetch()}
            >
              Retry
            </button>
          </div>
        ) : visible.length === 0 ? (
          <div className="space-y-4 py-10">
            <p>
              {filter === 'all' && !hasClientFilter
                ? 'You have no orders yet.'
                : 'No orders match your filters.'}
            </p>
            {filter === 'all' && !hasClientFilter && (
              <Link href="/products" className="underline">
                Explore products
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-6 pt-6">
            {isTruncated && (
              <p className="text-rewear-muted text-xs">
                Showing matches from the 100 most recent orders.
              </p>
            )}
            {visible.map((order) => (
              <BuyerOrderCard key={order.id} order={order} />
            ))}
          </div>
        )}
        {!hasClientFilter &&
          !orders.isError &&
          (offset > 0 || items.length > limit) && (
            <ListPagination
              page={Math.floor(offset / limit) + 1}
              limit={limit}
              hasNext={items.length > limit}
              isFetching={orders.isFetching}
              onPageChange={(nextPage) => setOffset((nextPage - 1) * limit)}
              onLimitChange={setLimit}
            />
          )}
      </main>
      <MarketplaceFooter />
      <MobileNavigation
        cartAction={
          <CartLink className="bg-rewear-soft flex min-h-11 items-center justify-center px-2 text-center" />
        }
      />
    </div>
  );
}
