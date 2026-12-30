'use client';

import type { DisputeDecisionOutcome } from '@/modules/disputes/api';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { RotateCcw, Wallet, XCircle } from 'lucide-react';

import {
  type DisputeRulingTarget,
  useDisputeDecisionDialog,
} from '../hooks/use-dispute-decision-dialog';

const OUTCOME_OPTIONS: {
  value: DisputeDecisionOutcome;
  label: string;
  effect: string;
  Icon: typeof Wallet;
  activeClass: string;
}[] = [
  {
    value: 'UPHOLD_CLAIM',
    label: 'Refund',
    effect: 'Buyer keeps the item and receives a 100% refund to wallet.',
    Icon: Wallet,
    activeClass: 'border-rewear-accent bg-rewear-accent/25 text-[#3f6212]',
  },
  {
    value: 'REQUIRE_RETURN',
    label: 'Return & refund',
    effect:
      'Buyer returns the item first; 100% refund is issued on delivery (seller fault, shop covers return shipping).',
    Icon: RotateCcw,
    activeClass: 'border-rewear-text bg-rewear-soft text-rewear-text',
  },
  {
    value: 'REJECT_CLAIM',
    label: 'Reject',
    effect: 'No refund is issued; order funds stay with the shop.',
    Icon: XCircle,
    activeClass: 'border-destructive bg-destructive/10 text-destructive',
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
    handleSubmit,
  } = useDisputeDecisionDialog({ target, onDone });

  const isMissingItem = target.issue.kind === 'MISSING_ITEM';
  const activeOption =
    OUTCOME_OPTIONS.find((opt) => opt.value === outcome) ?? OUTCOME_OPTIONS[0];

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="border-rewear-border max-w-[460px] rounded-none border p-6">
        <DialogTitle>
          {target.mode === 'APPEAL' ? 'Conclude appeal' : 'Record ruling'}
        </DialogTitle>
        <DialogDescription className="sr-only">
          Choose a dispute ruling outcome and note.
        </DialogDescription>
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <div className="space-y-2">
            <span className="block text-xs font-semibold">Outcome</span>
            <div className="grid grid-cols-3 gap-2">
              {OUTCOME_OPTIONS.map(({ value, label, Icon, activeClass }) => {
                const selected = outcome === value;
                const disabled = value === 'REQUIRE_RETURN' && isMissingItem;
                return (
                  <button
                    key={value}
                    type="button"
                    disabled={disabled}
                    aria-pressed={selected}
                    onClick={() => selectOutcome(value)}
                    className={`flex min-h-11 flex-col items-center justify-center gap-1 border px-2 py-2.5 text-center text-xs font-semibold transition ${
                      disabled
                        ? 'border-rewear-border bg-rewear-soft/40 text-rewear-muted cursor-not-allowed opacity-50'
                        : selected
                          ? `cursor-pointer ${activeClass}`
                          : 'border-rewear-border text-rewear-muted hover:border-rewear-text/50 hover:text-rewear-text cursor-pointer bg-white'
                    }`}
                  >
                    <Icon size={15} aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
            <p className="border-rewear-border bg-rewear-soft/60 text-rewear-muted border px-3 py-2 text-xs leading-5">
              {activeOption.effect}
            </p>
          </div>

          <label className="grid gap-1.5 text-xs font-semibold">
            Ruling note
            <textarea
              rows={2}
              maxLength={2000}
              {...register('reason')}
              className="border-rewear-border focus:border-rewear-text rounded-none border p-2.5 text-sm font-normal outline-none"
            />
          </label>

          {error && (
            <p role="alert" className="text-sm text-[#BA1A1A]">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="border-rewear-border min-h-10 cursor-pointer rounded-none border px-4 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitDisabled}
              className={`min-h-10 cursor-pointer rounded-none px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${
                outcome === 'REJECT_CLAIM'
                  ? 'bg-destructive hover:bg-destructive/90 text-white'
                  : 'bg-rewear-accent text-rewear-text hover:bg-rewear-accent/90'
              }`}
            >
              {isPending ? 'Saving…' : 'Confirm ruling'}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
