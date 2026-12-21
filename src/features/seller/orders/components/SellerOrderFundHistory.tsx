import type { ShopFinanceControllerViewFinance200Data as ShopFinanceSummary } from '@/shared/api/models';
import { formatVietnamDate } from '@/shared/utils/date';
import { formatPrice } from '@/shared/utils/product';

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
    rowFor(refund).refundDebit += refund.sellerDebit;
  }
  for (const entry of entries) {
    if (
      entry.type === 'COD_SHIPPING_DEBIT' ||
      entry.type === 'RETURN_SHIPPING_DEBIT'
    ) {
      rowFor(entry).shippingDebit += entry.amount;
    }
  }
  return [...byOrder.values()].sort(
    (a, b) =>
      b.latestAt.localeCompare(a.latestAt) ||
      a.orderId.localeCompare(b.orderId),
  );
}

export function SellerOrderFundHistory(props: FinanceHistory) {
  const rows = orderActivities(props);

  return (
    <section className="space-y-3" aria-labelledby="order-funds-heading">
      <div className="space-y-1">
        <h2
          id="order-funds-heading"
          className="text-2xl font-semibold tracking-[-0.02em]"
        >
          Order settlements &amp; deductions
        </h2>
        <p className="text-rewear-muted text-sm">
          Released amounts show what entered your shop balance after settlement.
          Refund and shipping columns show charges recorded for each order.
        </p>
      </div>
      {rows.length === 0 ? (
        <p className="border-rewear-border text-rewear-muted border bg-white p-6 text-sm">
          No order settlements or deductions yet.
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
                  Released to balance
                </th>
                <th className="px-4 py-3 text-right" scope="col">
                  Refund charged
                </th>
                <th className="px-4 py-3 text-right" scope="col">
                  COD shipping charged
                </th>
                <th className="px-4 py-3" scope="col">
                  Last activity
                </th>
              </tr>
            </thead>
            <tbody className="divide-rewear-border divide-y">
              {rows.map((row) => (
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
                    {row.released === null ? '—' : formatPrice(row.released)}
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
                      {formatVietnamDate(row.latestAt)}
                    </time>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
