'use client';

import type {
  DisputeDecisionOutcome,
  DisputeResponsibility,
} from '@/modules/disputes/api';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog';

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
    outcome,
    setOutcome,
    responsibility,
    setResponsibility,
    refundAmount,
    reason,
    setReason,
    error,
    mutation,
    handleRefundAmountChange,
    handleSubmit,
  } = useDisputeDecisionDialog({ target, onDone });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="border-rewear-border max-w-[540px] rounded-lg border p-8">
        <DialogTitle>
          {target.mode === 'APPEAL'
            ? 'Conclude reconsideration appeal'
            : 'Record dispute ruling'}
        </DialogTitle>
        <DialogDescription>
          Select the adjudication outcome, responsible party, and concise ruling
          reason visible to buyer and seller.
        </DialogDescription>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="grid gap-1.5 text-sm font-semibold">
            Outcome
            <select
              value={outcome}
              onChange={(e) =>
                setOutcome(e.target.value as DisputeDecisionOutcome)
              }
              className="border-rewear-border min-h-11 rounded-lg border bg-white px-3 font-normal"
            >
              <option value="UPHOLD_CLAIM">Approve refund (no return)</option>
              <option value="REQUIRE_RETURN">
                Require return before refund
              </option>
              <option value="REJECT_CLAIM">Reject claim</option>
            </select>
          </label>
          <label className="grid gap-1.5 text-sm font-semibold">
            Fault / responsibility
            <select
              value={responsibility}
              onChange={(e) =>
                setResponsibility(e.target.value as DisputeResponsibility)
              }
              className="border-rewear-border min-h-11 rounded-lg border bg-white px-3 font-normal"
            >
              <option value="SELLER">Seller</option>
              <option value="BUYER">Buyer</option>
              <option value="CARRIER">Carrier</option>
              <option value="UNDETERMINED">Undetermined</option>
            </select>
          </label>
          {outcome !== 'REJECT_CLAIM' && (
            <label className="grid gap-1.5 text-sm font-semibold">
              Refund amount in VND (leave blank for full item price)
              <input
                inputMode="numeric"
                value={refundAmount}
                onChange={(e) => handleRefundAmountChange(e.target.value)}
                placeholder="e.g. 40000"
                className="border-rewear-border min-h-11 rounded-lg border px-3 font-mono font-normal"
              />
            </label>
          )}
          <label className="grid gap-1.5 text-sm font-semibold">
            Ruling reason
            <textarea
              required
              rows={4}
              maxLength={2000}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Document evidence findings and refund/return terms…"
              className="border-rewear-border rounded-lg border p-3 font-normal"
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
              className="border-rewear-border min-h-11 rounded-lg border px-4 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={mutation.isPending || !reason.trim()}
              className="bg-rewear-accent text-rewear-text min-h-11 rounded-lg px-5 text-sm font-semibold disabled:opacity-50"
            >
              {mutation.isPending ? 'Saving…' : 'Confirm ruling'}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
