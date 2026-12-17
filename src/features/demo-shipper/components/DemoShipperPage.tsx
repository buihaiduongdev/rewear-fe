'use client';

import Link from 'next/link';

import { Badge } from '@/shared/components/ui/badge';
import { ArrowLeft, Search, Truck } from 'lucide-react';

import {
  SAMPLE_POD_PHOTO_URL,
  SHIPPER_STATUS_ACTIONS,
  useDemoShipper,
} from '../hooks/use-demo-shipper';

export function DemoShipperPage() {
  const {
    orderCode,
    setOrderCode,
    evidenceUrl,
    setEvidenceUrl,
    logQuery,
    setLogQuery,
    appliedLogQuery,
    applyLogSearch,
    clearLogSearch,
    logs,
    totalLogCount,
    triggerStatus,
    isPending,
    pendingStatus,
    errorMessage,
  } = useDemoShipper();

  return (
    <div className="bg-rewear-surface text-rewear-text min-h-dvh">
      <header className="border-rewear-border border-b">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Truck size={18} aria-hidden="true" />
            <span>GHN Shipper Simulator</span>
          </div>
          <Link
            href="/selling?tab=orders"
            className="text-rewear-muted hover:text-rewear-text inline-flex items-center gap-1.5 text-sm font-semibold transition"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            Seller orders
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-8 px-4 py-10 sm:px-6">
        <div className="space-y-2">
          <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em]">
            Simulate carrier delivery
          </h1>
          <p className="text-rewear-muted text-sm">
            Trigger GHN webhook events locally to advance booked shipments
            through pickup and delivery.
          </p>
        </div>

        <section className="border-rewear-border space-y-5 border bg-white p-6">
          <div className="space-y-1.5">
            <label
              htmlFor="shipper-order-code"
              className="block text-sm font-semibold"
            >
              GHN tracking code
            </label>
            <input
              id="shipper-order-code"
              type="text"
              value={orderCode}
              onChange={(e) => setOrderCode(e.target.value)}
              placeholder="e.g. GY3K..."
              className="border-rewear-border bg-rewear-soft/50 text-rewear-text placeholder:text-rewear-muted focus:border-rewear-text h-11 w-full border px-3.5 text-sm font-medium outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="shipper-pod-url"
                className="block text-sm font-semibold"
              >
                Delivery proof photo URL (optional, sent on Delivered)
              </label>
              <button
                type="button"
                onClick={() => setEvidenceUrl(SAMPLE_POD_PHOTO_URL)}
                className="text-rewear-muted hover:text-rewear-text cursor-pointer text-xs font-semibold underline"
              >
                Use sample photo
              </button>
            </div>
            <input
              id="shipper-pod-url"
              type="url"
              value={evidenceUrl}
              onChange={(e) => setEvidenceUrl(e.target.value)}
              placeholder="https://..."
              className="border-rewear-border bg-rewear-soft/50 text-rewear-text placeholder:text-rewear-muted focus:border-rewear-text h-11 w-full border px-3.5 text-sm outline-none"
            />
            {/^https?:\/\//i.test(evidenceUrl.trim()) && (
              <div className="pt-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={evidenceUrl.trim()}
                  alt="Delivery proof preview"
                  className="border-rewear-border h-24 w-36 border object-cover"
                />
              </div>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {SHIPPER_STATUS_ACTIONS.map((action) => {
              const isBusy = isPending && pendingStatus === action.status;
              return (
                <button
                  key={action.status}
                  type="button"
                  disabled={!orderCode.trim() || isPending}
                  onClick={() => triggerStatus(action.status)}
                  className="border-rewear-border hover:bg-rewear-soft/60 flex cursor-pointer flex-col items-start gap-1 border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className="text-sm font-semibold">
                    {isBusy ? 'Sending…' : action.label}
                  </span>
                  <span className="text-rewear-muted text-xs leading-4">
                    {action.description}
                  </span>
                </button>
              );
            })}
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
            >
              {errorMessage}
            </p>
          )}
        </section>

        {totalLogCount > 0 && (
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-semibold">
                Webhook log ({logs.length})
              </h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  applyLogSearch();
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="search"
                  aria-label="Search webhook logs"
                  value={logQuery}
                  onChange={(e) => setLogQuery(e.target.value)}
                  placeholder="Tracking code or status"
                  className="border-rewear-border bg-white px-3 py-1.5 text-xs outline-none focus:border-rewear-text border"
                />
                <button
                  type="submit"
                  className="bg-rewear-text text-rewear-surface inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
                >
                  <Search size={12} aria-hidden="true" />
                  Search
                </button>
                {appliedLogQuery && (
                  <button
                    type="button"
                    onClick={clearLogSearch}
                    className="text-rewear-muted hover:text-rewear-text cursor-pointer text-xs underline"
                  >
                    Clear
                  </button>
                )}
              </form>
            </div>
            {logs.length === 0 ? (
              <p className="border-rewear-border text-rewear-muted border bg-white px-4 py-4 text-xs">
                No log entries match &ldquo;{appliedLogQuery}&rdquo;.
              </p>
            ) : (
              <ul className="divide-rewear-border border-rewear-border divide-y border bg-white">
                {logs.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex items-center justify-between gap-4 px-4 py-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setOrderCode(entry.orderCode)}
                        className="cursor-pointer font-semibold underline-offset-4 hover:underline"
                      >
                        {entry.orderCode}
                      </button>
                      <Badge variant={entry.synced ? 'success' : 'warning'}>
                        {entry.status}
                      </Badge>
                      {!entry.synced && (
                        <span className="text-rewear-muted">
                          Shipment not found
                        </span>
                      )}
                    </div>
                    <span className="text-rewear-muted tabular-nums">
                      {entry.at}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
