'use client';

import { useState } from 'react';

import type { OrderControllerAdminRevenueAnalytics200Data } from '@/shared/api/models';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import {
  formatPaymentMethodLabel,
  getOrderStatusVariant,
  ORDER_STATUS_LABELS,
} from '@/shared/utils/order-status';
import { formatPrice } from '@/shared/utils/product';
import { CheckCircle2, Coins, ShoppingBag, TrendingUp } from 'lucide-react';

export type AnalyticsRangeDays = 7 | 14 | 30;

const RANGE_OPTIONS: { days: AnalyticsRangeDays; label: string }[] = [
  { days: 7, label: '7 days' },
  { days: 14, label: '14 days' },
  { days: 30, label: '30 days' },
];

function formatShortDate(isoDate: string) {
  const [, month, day] = isoDate.split('-');
  return `${day}/${month}`;
}

function formatCompactVnd(value: number) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M ₫`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}k ₫`;
  return `${value} ₫`;
}

export function RevenueAnalyticsView({
  mode,
  days,
  onDaysChange,
  data,
  isLoading,
  error,
  onRetry,
}: {
  mode: 'admin' | 'seller';
  days: AnalyticsRangeDays;
  onDaysChange: (days: AnalyticsRangeDays) => void;
  data: OrderControllerAdminRevenueAnalytics200Data | null;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}) {
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);

  const daily = data?.daily ?? [];
  const getBarValue = (point: (typeof daily)[number]) =>
    mode === 'admin' ? point.gmv : point.netRevenue;
  const maxBarValue = Math.max(...daily.map(getBarValue), 1);
  const hoveredPoint =
    daily.find((point) => point.date === hoveredDate) ?? null;

  const totalPaymentGmv = Math.max(
    (data?.byPaymentMethod ?? []).reduce((sum, item) => sum + item.gmv, 0),
    1,
  );

  return (
    <section className="space-y-6" aria-labelledby="analytics-heading">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1
          id="analytics-heading"
          className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] sm:text-[36px] sm:leading-[42px]"
        >
          Revenue &amp; Analytics
        </h1>
        <div
          className="border-rewear-border inline-flex border bg-white"
          role="group"
          aria-label="Date range"
        >
          {RANGE_OPTIONS.map((option) => {
            const active = days === option.days;
            return (
              <button
                key={option.days}
                type="button"
                aria-pressed={active}
                onClick={() => onDaysChange(option.days)}
                className={`h-9 cursor-pointer px-3.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-rewear-text text-rewear-surface'
                    : 'text-rewear-muted hover:bg-rewear-soft hover:text-rewear-text'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {isLoading ? (
        <div
          role="status"
          className="border-rewear-border text-rewear-muted border bg-white p-8 text-sm"
        >
          Loading revenue analytics…
        </div>
      ) : error || !data ? (
        <div
          role="alert"
          className="border-rewear-border space-y-3 border bg-white p-6 text-sm"
        >
          <p className="text-destructive">
            {error ?? 'Could not load revenue analytics.'}
          </p>
          <Button type="button" variant="outline" size="sm" onClick={onRetry}>
            Retry
          </Button>
        </div>
      ) : (
        <>
          {/* 4 KPI Summary Cards */}
          <div className="border-rewear-border grid grid-cols-2 border bg-white md:grid-cols-4 md:divide-x">
            <div className="border-rewear-border flex flex-col gap-1.5 border-b p-5 md:border-b-0">
              <span className="text-rewear-muted inline-flex items-center gap-1.5 text-xs font-semibold">
                <TrendingUp size={14} aria-hidden="true" />
                {mode === 'admin' ? 'Platform GMV' : 'Gross sales'}
              </span>
              <span className="text-2xl font-semibold tabular-nums">
                {formatPrice(data.summary.grossMerchandiseValue)}
              </span>
            </div>

            <div className="border-rewear-border flex flex-col gap-1.5 border-b border-l p-5 md:border-b-0 md:border-l-0">
              <span className="text-rewear-muted inline-flex items-center gap-1.5 text-xs font-semibold">
                <Coins size={14} aria-hidden="true" />
                {mode === 'admin' ? 'Platform fee' : 'Net revenue'}
              </span>
              <span className="text-2xl font-semibold tabular-nums">
                {formatPrice(
                  mode === 'admin'
                    ? data.summary.platformFee
                    : data.summary.netSellerRevenue,
                )}
              </span>
            </div>

            <div className="border-rewear-border flex flex-col gap-1.5 p-5">
              <span className="text-rewear-muted inline-flex items-center gap-1.5 text-xs font-semibold">
                <ShoppingBag size={14} aria-hidden="true" />
                Total orders
              </span>
              <span className="text-2xl font-semibold tabular-nums">
                {data.summary.totalOrders}
              </span>
            </div>

            <div className="border-rewear-border flex flex-col gap-1.5 border-l p-5 md:border-l-0">
              <span className="text-rewear-muted inline-flex items-center gap-1.5 text-xs font-semibold">
                <CheckCircle2 size={14} aria-hidden="true" />
                Completed
              </span>
              <span className="text-2xl font-semibold tabular-nums">
                {data.summary.completedOrders}
                {data.summary.cancelledOrders > 0 && (
                  <span className="text-rewear-muted ml-2 text-xs font-normal">
                    ({data.summary.cancelledOrders} cancelled)
                  </span>
                )}
              </span>
            </div>
          </div>

          {/* Daily Revenue Bar Chart */}
          <div className="border-rewear-border space-y-4 border bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold">
                  {mode === 'admin'
                    ? `Daily GMV (last ${days} days)`
                    : `Daily net revenue (last ${days} days)`}
                </h2>
                <p className="text-rewear-muted text-xs">
                  Excludes cancelled orders · Hover a bar for exact figures
                </p>
              </div>
              {hoveredPoint && (
                <div className="bg-rewear-soft border-rewear-border border px-3 py-1.5 text-xs tabular-nums">
                  <span className="font-semibold">
                    {formatShortDate(hoveredPoint.date)}
                  </span>
                  {' · '}
                  <span className="font-semibold">
                    {formatPrice(getBarValue(hoveredPoint))}
                  </span>
                  {' · '}
                  <span className="text-rewear-muted">
                    {hoveredPoint.orders}{' '}
                    {hoveredPoint.orders === 1 ? 'order' : 'orders'}
                  </span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-[auto_1fr] gap-3">
              {/* Y-axis labels */}
              <div className="text-rewear-muted flex h-52 flex-col justify-between pb-6 text-right text-[11px] tabular-nums">
                <span>{formatCompactVnd(maxBarValue)}</span>
                <span>{formatCompactVnd(Math.round(maxBarValue / 2))}</span>
                <span>0 ₫</span>
              </div>

              {/* Bars */}
              <div className="space-y-1.5">
                <div className="border-rewear-border relative flex h-46 items-end gap-1 border-b border-l px-1.5 pt-2">
                  {daily.map((point) => {
                    const value = getBarValue(point);
                    const pct =
                      value > 0
                        ? Math.max(4, Math.round((value / maxBarValue) * 100))
                        : 0;
                    const isHovered = hoveredDate === point.date;
                    return (
                      <div
                        key={point.date}
                        onMouseEnter={() => setHoveredDate(point.date)}
                        onMouseLeave={() => setHoveredDate(null)}
                        className="group flex h-full flex-1 flex-col items-center justify-end"
                        title={`${point.date}: ${formatPrice(value)} (${point.orders} orders)`}
                      >
                        <div
                          style={{ height: `${pct}%` }}
                          className={`w-full transition-colors ${
                            value === 0
                              ? 'bg-rewear-soft h-[2px]'
                              : isHovered
                                ? 'bg-rewear-accent border-rewear-text border'
                                : 'bg-rewear-text/85 group-hover:bg-rewear-accent'
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>
                <div className="text-rewear-muted flex justify-between px-1 text-[11px] tabular-nums">
                  <span>{daily[0] ? formatShortDate(daily[0].date) : ''}</span>
                  <span>
                    {daily[Math.floor(daily.length / 2)]
                      ? formatShortDate(
                          daily[Math.floor(daily.length / 2)].date,
                        )
                      : ''}
                  </span>
                  <span>
                    {daily.at(-1) ? formatShortDate(daily.at(-1)!.date) : ''}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Method & Status Breakdown */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="border-rewear-border space-y-4 border bg-white p-6">
              <h2 className="text-sm font-semibold">By payment method</h2>
              {data.byPaymentMethod.length === 0 ? (
                <p className="text-rewear-muted text-xs">
                  No orders in this period.
                </p>
              ) : (
                <div className="space-y-3">
                  {data.byPaymentMethod.map((row) => {
                    const share = Math.round((row.gmv / totalPaymentGmv) * 100);
                    return (
                      <div key={row.method} className="space-y-1.5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold">
                            {formatPaymentMethodLabel(row.method)}
                            <span className="text-rewear-muted ml-1.5 font-normal">
                              ({row.orders}{' '}
                              {row.orders === 1 ? 'order' : 'orders'})
                            </span>
                          </span>
                          <span className="font-semibold tabular-nums">
                            {formatPrice(row.gmv)} ({share}%)
                          </span>
                        </div>
                        <div className="bg-rewear-soft h-2 w-full overflow-hidden">
                          <div
                            style={{ width: `${share}%` }}
                            className="bg-rewear-text h-full"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="border-rewear-border space-y-4 border bg-white p-6">
              <h2 className="text-sm font-semibold">Orders by status</h2>
              {data.byStatus.length === 0 ? (
                <p className="text-rewear-muted text-xs">
                  No orders in this period.
                </p>
              ) : (
                <ul className="divide-rewear-border divide-y text-xs">
                  {data.byStatus.map((row) => (
                    <li
                      key={row.status}
                      className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                    >
                      <Badge variant={getOrderStatusVariant(row.status)}>
                        {ORDER_STATUS_LABELS[
                          row.status as keyof typeof ORDER_STATUS_LABELS
                        ] ?? row.status}
                      </Badge>
                      <span className="font-semibold tabular-nums">
                        {row.orders}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
