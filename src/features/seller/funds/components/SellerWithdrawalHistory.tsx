'use client';

import { useState } from 'react';

import { PayoutStatusBadge } from '@/modules/shop';
import { shopFinanceControllerOwnerPayoutReceipt } from '@/shared/api/generated/shop-finance/shop-finance';
import type { ShopFinanceControllerViewPayouts200DataPayoutsItem as ShopPayout } from '@/shared/api/models';
import { ListPagination } from '@/shared/components/marketplace/ListPagination';
import { PrivateReceiptPreview } from '@/shared/components/ui/private-receipt-preview';
import { formatVietnamDateTime } from '@/shared/utils/date';
import { formatPrice } from '@/shared/utils/product';
import { RefreshCw, Search } from 'lucide-react';

import { maskAccountNumber } from '../utils/seller-funds.util';

function formatDate(value: string) {
  return formatVietnamDateTime(value);
}

export function SellerWithdrawalHistory({
  shopId,
  payouts,
  cancelling,
  onCancel,
  onRefresh,
  isRefreshing = false,
}: {
  shopId: string;
  payouts: ShopPayout[];
  cancelling: boolean;
  onCancel: (id: string) => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}) {
  const [page, setPage] = useState(1);
  const [limit, setLimitState] = useState(10);
  const [search, setSearchState] = useState('');

  const query = search.trim().toLowerCase();
  const rows = query
    ? payouts.filter((payout) =>
        [
          payout.requestId,
          payout.bankReference ?? '',
          payout.recipientSnapshot.bankCode,
          payout.recipientSnapshot.accountName,
          payout.status,
        ]
          .join(' ')
          .toLowerCase()
          .includes(query),
      )
    : payouts;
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
    <section className="space-y-4" aria-labelledby="withdrawal-history-heading">
      <h2 id="withdrawal-history-heading" className="sr-only">
        Withdrawal history
      </h2>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {payouts.length > 0 ? (
          <div className="bg-rewear-soft border-rewear-border focus-within:border-rewear-text flex h-10 w-full items-center gap-2.5 border px-3.5 transition-colors sm:max-w-[300px]">
            <Search
              aria-hidden="true"
              className="text-rewear-muted size-4 shrink-0"
            />
            <label htmlFor="seller-withdrawals-search" className="sr-only">
              Search withdrawals
            </label>
            <input
              id="seller-withdrawals-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Request ID, bank or status…"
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
            aria-label="Refresh withdrawals"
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
            ? 'No matching withdrawals found.'
            : 'No withdrawal requests yet.'}
        </p>
      ) : (
        <div className="border-rewear-border overflow-x-auto border bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-rewear-soft text-rewear-muted text-xs uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">Request</th>
                <th className="px-4 py-3 font-semibold">Receiving account</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Requested</th>
                <th className="px-4 py-3 text-right font-semibold">Amount</th>
                <th className="px-4 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-rewear-border divide-y">
              {visibleRows.map((payout) => (
                <tr key={payout.id}>
                  <td className="px-4 py-3.5">
                    <p className="text-xs font-semibold">{payout.requestId}</p>
                    {payout.bankReference && (
                      <p className="text-rewear-muted mt-0.5 text-xs">
                        Ref: {payout.bankReference}
                      </p>
                    )}
                    {payout.reason && (
                      <p className="mt-0.5 text-xs text-red-700">
                        {payout.reason}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-xs">
                    <p className="font-semibold">
                      {payout.recipientSnapshot.bankCode} ·{' '}
                      <span className="">
                        {maskAccountNumber(
                          payout.recipientSnapshot.accountNumber,
                        )}
                      </span>
                    </p>
                    <p className="text-rewear-muted">
                      {payout.recipientSnapshot.accountName}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <PayoutStatusBadge status={payout.status} />
                  </td>
                  <td className="text-rewear-muted px-4 py-3.5 text-xs">
                    {formatDate(payout.createdAt)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-semibold tabular-nums">
                    {formatPrice(payout.amount)}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    {payout.status === 'PENDING' ? (
                      <button
                        type="button"
                        disabled={cancelling}
                        onClick={() => onCancel(payout.id)}
                        className="text-xs font-semibold text-red-700 underline underline-offset-4 disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    ) : payout.status === 'SUCCEEDED' &&
                      payout.hasTransferReceipt ? (
                      <PrivateReceiptPreview
                        label="View transfer receipt"
                        getUrl={async () =>
                          (
                            await shopFinanceControllerOwnerPayoutReceipt(
                              shopId,
                              payout.id,
                            )
                          ).data.url
                        }
                      />
                    ) : (
                      <span className="text-rewear-muted text-xs">—</span>
                    )}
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
