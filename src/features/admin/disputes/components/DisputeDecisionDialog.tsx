'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { Select } from '@/shared/components/ui/select';
import { Gavel, ShieldAlert } from 'lucide-react';

import {
  type DisputeRulingTarget,
  useDisputeDecisionDialog,
} from '../hooks/use-dispute-decision-dialog';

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
    isSubmitDisabled,
    isPending,
    error,
    clearRefundError,
    handleSubmit,
  } = useDisputeDecisionDialog({ target, onDone });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="border-rewear-border max-w-[540px] rounded-none border p-8">
        <DialogTitle>
          {target.mode === 'APPEAL'
            ? 'Conclude reconsideration appeal'
            : 'Record dispute ruling'}
        </DialogTitle>
        <DialogDescription>
          Select the adjudication outcome, responsible party, and concise ruling
          reason visible to buyer and seller.
        </DialogDescription>
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <label className="grid gap-1.5 text-sm font-semibold">
            Outcome
            <Select
              icon={<Gavel size={14} aria-hidden="true" />}
              {...register('outcome')}
              className="rounded-none bg-white font-normal"
            >
              <option value="UPHOLD_CLAIM">Approve refund (no return)</option>
              <option value="REQUIRE_RETURN">
                Require return before refund
              </option>
              <option value="REJECT_CLAIM">Reject claim</option>
            </Select>
          </label>
          <label className="grid gap-1.5 text-sm font-semibold">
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
          {outcome !== 'REJECT_CLAIM' && (
            <label className="grid gap-1.5 text-sm font-semibold">
              Refund amount in VND (leave blank for full item price)
              <input
                inputMode="numeric"
                {...register('refundAmount', { onChange: clearRefundError })}
                placeholder="e.g. 40000"
                className="border-rewear-border min-h-11 rounded-none border px-3 font-normal"
              />
            </label>
          )}
          <label className="grid gap-1.5 text-sm font-semibold">
            Ruling reason
            <textarea
              rows={4}
              maxLength={2000}
              {...register('reason')}
              placeholder="Document evidence findings and refund/return terms…"
              className="border-rewear-border rounded-none border p-3 font-normal"
            />
          </label>
          {error && (
            <p role="alert" className="text-sm text-[#BA1A1A]">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="border-rewear-border min-h-11 rounded-none border px-4 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitDisabled}
              className="bg-rewear-accent text-rewear-text min-h-11 rounded-none px-5 text-sm font-semibold disabled:opacity-50"
            >
              {isPending ? 'Saving…' : 'Confirm ruling'}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
