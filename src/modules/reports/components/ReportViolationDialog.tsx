'use client';

import Link from 'next/link';

import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { Select } from '@/shared/components/ui/select';
import { Flag } from 'lucide-react';

import { REPORT_REASON_OPTIONS } from '../constants/report-reasons';
import { useReportViolation } from '../hooks/use-report-violation';

export function ReportViolationDialog({
  productId,
  shopId,
}: {
  productId?: string;
  shopId?: string;
}) {
  const {
    enabled,
    open,
    setOpen,
    openDialog,
    targetType,
    selectTarget,
    register,
    error,
    reportLabel,
    callbackUrl,
    isPending,
    handleSubmit,
  } = useReportViolation({ productId, shopId });

  if (!productId && !shopId) return null;

  if (!enabled) {
    return (
      <Link
        href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}
        aria-label={productId ? 'Report' : reportLabel}
        title={productId ? 'Report' : reportLabel}
        className="text-rewear-muted hover:text-rewear-text inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 text-xs font-semibold"
      >
        <Flag size={15} aria-hidden="true" />
        {productId ? 'Report' : null}
      </Link>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <button
        type="button"
        aria-label={reportLabel}
        title={reportLabel}
        onClick={openDialog}
        className="text-rewear-muted hover:text-rewear-text inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 text-xs font-semibold whitespace-nowrap"
      >
        <Flag size={15} aria-hidden="true" />
        {productId ? 'Report' : null}
      </button>

      <DialogContent
        showCloseButton={false}
        className="bg-rewear-surface text-rewear-text border-rewear-border max-w-[500px] rounded-none border p-8 shadow-xl outline-none"
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="text-rewear-text hover:text-rewear-muted text-sm font-semibold"
          >
            Close ×
          </button>

          <div className="space-y-1">
            <DialogTitle className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em]">
              Report violation
            </DialogTitle>
          </div>

          {productId && shopId && (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={targetType === 'PRODUCT'}
                onClick={() => selectTarget('PRODUCT')}
                className={`min-h-11 border text-xs font-semibold transition ${
                  targetType === 'PRODUCT'
                    ? 'border-rewear-text bg-rewear-text text-white'
                    : 'border-rewear-border bg-rewear-soft text-rewear-text'
                }`}
              >
                This listing
              </button>
              <button
                type="button"
                aria-pressed={targetType === 'SHOP'}
                onClick={() => selectTarget('SHOP')}
                className={`min-h-11 border text-xs font-semibold transition ${
                  targetType === 'SHOP'
                    ? 'border-rewear-text bg-rewear-text text-white'
                    : 'border-rewear-border bg-rewear-soft text-rewear-text'
                }`}
              >
                This shop
              </button>
            </div>
          )}

          <div className="bg-rewear-soft space-y-1 p-3.5">
            <label
              htmlFor="report-reason"
              className="text-rewear-muted block text-xs font-semibold"
            >
              Reason
            </label>
            <Select
              id="report-reason"
              icon={<Flag size={14} aria-hidden="true" />}
              {...register('reason')}
              className="min-h-0 border-0 bg-transparent px-0 pl-6 font-semibold focus:bg-transparent"
            >
              {REPORT_REASON_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>

          <div className="bg-rewear-soft space-y-1 p-3.5">
            <label
              htmlFor="report-description"
              className="text-rewear-muted block text-xs font-semibold"
            >
              Details (at least 10 characters)
            </label>
            <textarea
              id="report-description"
              rows={3}
              maxLength={4000}
              {...register('description')}
              placeholder="Explain what looks counterfeit, misleading, or violates policy…"
              className="w-full resize-none bg-transparent text-sm outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="h-12 w-full bg-red-700 text-sm font-semibold text-white transition hover:bg-red-800 disabled:opacity-50"
          >
            {isPending ? 'Submitting report…' : 'Submit report'}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
