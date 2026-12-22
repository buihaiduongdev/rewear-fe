'use client';

import type { DisputeDecisionOutcome } from '@/modules/disputes/api';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { Select } from '@/shared/components/ui/select';
import { ChevronDown, ShieldAlert } from 'lucide-react';

import {
  type DisputeRulingTarget,
  useDisputeDecisionDialog,
} from '../hooks/use-dispute-decision-dialog';

const OUTCOME_OPTIONS: {
  value: DisputeDecisionOutcome;
  title: string;
  hint: string;
}[] = [
  {
    value: 'UPHOLD_CLAIM',
    title: 'Refund buyer (no return)',
    hint: 'Buyer keeps the item and receives a refund.',
  },
  {
    value: 'REQUIRE_RETURN',
    title: 'Return & refund',
    hint: 'Buyer returns the item first; full refund on delivery.',
  },
  {
    value: 'REJECT_CLAIM',
    title: 'Reject claim',
    hint: 'No refund; order funds remain with the shop.',
  },
];

export function DisputeDecisionDialog({
  target,
  onClose,
  onDone,
}: {
  target: DisputeRulingTarget;
  onClose: () => void;
  onDone: () => Promise<void>;
}) {
  const {
    register,
    outcome,
    selectOutcome,
    isSubmitDisabled,
    isPending,
    error,
    clearRefundError,
    handleSubmit,
  } = useDisputeDecisionDialog({ target, onDone });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="border-rewear-border max-w-[520px] rounded-none border p-7">
        <DialogTitle>
          {target.mode === 'APPEAL'
            ? 'Conclude appeal'
            : 'Record dispute ruling'}
        </DialogTitle>
        <DialogDescription>
          Choose an outcome and confirm. Fault and reason are pre-filled.
        </DialogDescription>
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <div className="grid gap-2">
            {OUTCOME_OPTIONS.map((opt) => {
              const selected = outcome === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => selectOutcome(opt.value)}
                  className={`cursor-pointer border p-3 text-left transition ${
                    selected
                      ? 'border-rewear-text bg-rewear-soft/60'
                      : 'border-rewear-border hover:border-rewear-text/50 bg-white'
                  }`}
                >
                  <p className="text-sm font-semibold">{opt.title}</p>
                  <p className="text-rewear-muted text-xs">{opt.hint}</p>
                </button>
              );
            })}
          </div>

          <label className="grid gap-1.5 text-sm font-semibold">
            Ruling note
            <textarea
              rows={2}
              maxLength={2000}
              {...register('reason')}
              className="border-rewear-border rounded-none border p-3 text-sm font-normal"
            />
          </label>

          <details className="group border-rewear-border border-t pt-3 text-xs">
            <summary className="text-rewear-muted hover:text-rewear-text inline-flex cursor-pointer list-none items-center gap-1 font-medium transition [&::-webkit-details-marker]:hidden">
              <span>Advanced options (fault / partial refund)</span>
              <ChevronDown
                size={14}
                aria-hidden="true"
                className="transition-transform group-open:rotate-180"
              />
            </summary>
            <div className="mt-3 space-y-3">
              <label className="grid gap-1.5 text-xs font-semibold">
                Fault / responsibility
                <Select
                  icon={<ShieldAlert size={14} aria-hidden="true" />}
                  {...register('responsibility')}
                  className="rounded-none bg-white font-normal"
                >
                  <option value="SELLER">Seller</option>
                  <option value="BUYER">Buyer</option>
                  <option value="CARRIER">Carrier</option>
                  <option value="UNDETERMINED">Undetermined</option>
                </Select>
              </label>
              {outcome === 'UPHOLD_CLAIM' && (
                <label className="grid gap-1.5 text-xs font-semibold">
                  Partial refund in VND (leave blank for full item price)
                  <input
                    inputMode="numeric"
                    {...register('refundAmount', {
                      onChange: clearRefundError,
                    })}
                    placeholder="e.g. 40000"
                    className="border-rewear-border min-h-10 rounded-none border px-3 font-normal"
                  />
                </label>
              )}
            </div>
          </details>

          {error && (
            <p role="alert" className="text-sm text-[#BA1A1A]">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="border-rewear-border min-h-11 cursor-pointer rounded-none border px-4 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitDisabled}
              className="bg-rewear-accent text-rewear-text min-h-11 cursor-pointer rounded-none px-5 text-sm font-semibold disabled:opacity-50"
            >
              {isPending ? 'Saving…' : 'Confirm ruling'}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
