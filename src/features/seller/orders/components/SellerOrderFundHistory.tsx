'use client';

import { useState } from 'react';

import type { ShopFinanceControllerViewFinance200Data as ShopFinanceSummary } from '@/shared/api/models';
import { ListPagination } from '@/shared/components/marketplace/ListPagination';
import { formatVietnamDateTime } from '@/shared/utils/date';
import { formatPrice } from '@/shared/utils/product';
import { RefreshCw, Search } from 'lucide-react';

type FinanceHistory = Pick<
  ShopFinanceSummary,
  'settlements' | 'refunds' | 'entries'
>;

type OrderActivity = {
  orderId: string;
  orderCode: string | null;
  latestAt: string;
  subtotal: number | null;
  platformFee: number | null;
  funded: number;
  released: number | null;
  refundDebit: number;
  shippingDebit: number;
};

function orderActivities({ settlements, refunds, entries }: FinanceHistory) {
  const byOrder = new Map<string, OrderActivity>();
  function rowFor(event: {
    orderId: string;
    orderCode?: string | null;
    createdAt: string;
  }) {
    const row = byOrder.get(event.orderId) ?? {
      orderId: event.orderId,
      orderCode: null,
      latestAt: event.createdAt,
      subtotal: null,
      platformFee: null,
      funded: 0,
      released: null,
      refundDebit: 0,
      shippingDebit: 0,
    };
    row.orderCode ??= event.orderCode ?? null;
    if (event.createdAt > row.latestAt) row.latestAt = event.createdAt;
    byOrder.set(row.orderId, row);
    return row;
  }

  for (const settlement of settlements) {
    const row = rowFor(settlement);
    row.subtotal = settlement.subtotal ?? null;
    row.platformFee = settlement.platformFee ?? null;
    row.released = settlement.amount;
  }
  for (const refund of refunds ?? []) {
    const row = rowFor(refund);
    row.refundDebit += refund.sellerDebit;
    if (row.released === null) {
      row.subtotal = (row.subtotal ?? 0) + refund.amount;
      row.platformFee = (row.platformFee ?? 0) + refund.commissionReversed;
    }
  }
  for (const entry of entries) {
    if (
      entry.type === 'COD_SHIPPING_DEBIT' ||
      entry.type === 'RETURN_SHIPPING_DEBIT'
    ) {
      rowFor(entry).shippingDebit += entry.amount;
    } else {
      const existing = byOrder.get(entry.orderId);
      if (existing) existing.funded += entry.amount;
    }
  }
  return [...byOrder.values()].sort(
    (a, b) =>
      b.latestAt.localeCompare(a.latestAt) ||
      a.orderId.localeCompare(b.orderId),
  );
}

export function SellerOrderFundHistory({
  onRefresh,
  isRefreshing = false,
  ...props
}: FinanceHistory & {
  onRefresh?: () => void;
  isRefreshing?: boolean;
}) {
  const [page, setPage] = useState(1);
  const [limit, setLimitState] = useState(10);
  const [search, setSearchState] = useState('');
  const allRows = orderActivities(props);
  const query = search.trim().toLowerCase();
  const rows = query
    ? allRows.filter((row) =>
        `${row.orderCode ?? ''} ${row.orderId}`.toLowerCase().includes(query),
      )
    : allRows;
  const totalPages = Math.max(1, Math.ceil(rows.length / limit));
  const safePage = Math.min(page, totalPages);
  const visibleRows = rows.slice((safePage - 1) * limit, safePage * limit);

  const setSearch = (next: string) => {
    setSearchState(next);
    setPage(1);
  };

  const setLimit = (nextLimit: number) => {
    setLimitState(nextLimit);
    setPage(1);
  };

  return (
    <section className="space-y-3" aria-labelledby="order-funds-heading">
      <h2 id="order-funds-heading" className="sr-only">
        Order settlements &amp; deductions
      </h2>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {allRows.length > 0 ? (
          <div className="bg-rewear-soft border-rewear-border focus-within:border-rewear-text flex h-10 w-full items-center gap-2.5 border px-3.5 transition-colors sm:max-w-[300px]">
            <Search
              aria-hidden="true"
              className="text-rewear-muted size-4 shrink-0"
            />
            <label htmlFor="seller-funds-search" className="sr-only">
              Search order settlements
            </label>
            <input
              id="seller-funds-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order code…"
              className="text-rewear-text placeholder:text-rewear-muted w-full bg-transparent text-sm outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="text-rewear-muted hover:text-rewear-text cursor-pointer text-xs"
              >
                ✕
              </button>
            )}
          </div>
        ) : (
          <div />
        )}

        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="border-rewear-border text-rewear-muted hover:border-rewear-text hover:text-rewear-text inline-flex h-10 cursor-pointer items-center gap-1.5 border bg-white px-3.5 text-xs font-medium transition disabled:cursor-wait disabled:opacity-60"
            aria-label="Refresh order funds"
          >
            <RefreshCw
              size={14}
              className={isRefreshing ? 'animate-spin' : undefined}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>
        )}
      </div>
      {rows.length === 0 ? (
        <p className="border-rewear-border text-rewear-muted border bg-white p-6 text-sm">
          {query
            ? 'No matching orders found.'
            : 'No order settlements or deductions yet.'}
        </p>
      ) : (
        <div className="border-rewear-border overflow-x-auto border bg-white">
          <table
            className="w-full min-w-[600px] text-left text-sm"
            aria-labelledby="order-funds-heading"
          >
            <thead className="bg-rewear-soft text-rewear-muted text-xs">
              <tr>
                <th className="px-4 py-3" scope="col">
                  Order
                </th>
                <th className="px-4 py-3 text-right" scope="col">
                  Order subtotal
                </th>
                <th className="px-4 py-3 text-right" scope="col">
                  Platform fee
                </th>
                <th className="px-4 py-3 text-right" scope="col">
                  Held / Released
                </th>
                <th className="px-4 py-3 text-right" scope="col">
                  Refund charged
                </th>
                <th className="px-4 py-3 text-right" scope="col">
                  Shipping charged
                </th>
                <th className="px-4 py-3" scope="col">
                  Last activity
                </th>
              </tr>
            </thead>
            <tbody className="divide-rewear-border divide-y">
              {visibleRows.map((row) => (
                <tr key={row.orderId}>
                  <th className="px-4 py-3 text-left font-semibold" scope="row">
                    {row.orderCode ??
                      '#' + row.orderId.slice(0, 8).toUpperCase()}
                  </th>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {row.subtotal === null ? '—' : formatPrice(row.subtotal)}
                  </td>
                  <td className="text-rewear-muted px-4 py-3 text-right tabular-nums">
                    {row.platformFee === null
                      ? '—'
                      : formatPrice(-row.platformFee)}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">
                    {row.released !== null ? (
                      formatPrice(row.released)
                    ) : row.funded > 0 ? (
                      <span>
                        {formatPrice(row.funded)}{' '}
                        <span className="text-rewear-muted text-xs font-normal">
                          (Held)
                        </span>
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {row.refundDebit > 0 ? formatPrice(-row.refundDebit) : '—'}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {row.shippingDebit > 0
                      ? formatPrice(-row.shippingDebit)
                      : '—'}
                  </td>
                  <td className="text-rewear-muted px-4 py-3 text-xs">
                    <time dateTime={row.latestAt}>
                      {formatVietnamDateTime(row.latestAt)}
                    </time>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <ListPagination
            page={safePage}
            totalPages={totalPages}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={setLimit}
            className="border-rewear-border border-t px-4 py-3"
          />
        </div>
      )}
    </section>
  );
}
