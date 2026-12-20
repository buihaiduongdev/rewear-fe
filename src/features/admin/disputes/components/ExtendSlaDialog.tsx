'use client';

import {
  type DisputeIssueView,
  formatIctDateTime,
} from '@/modules/disputes/api';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog';

import { useExtendSlaDialog } from '../hooks/use-extend-sla-dialog';

export function ExtendSlaDialog({
  issue,
  onClose,
  onDone,
}: {
  issue: DisputeIssueView;
  onClose: () => void;
  onDone: () => Promise<void>;
}) {
  const { reason, setReason, error, mutation, handleSubmit } =
    useExtendSlaDialog({ issue, onDone });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="border-rewear-border max-w-[480px] rounded-none border p-8">
        <DialogTitle>Extend review SLA</DialogTitle>
        <DialogDescription>
          Extend this issue&apos;s review window from 3 to 5 business days (max{' '}
          {formatIctDateTime(issue.maxReviewDueAt)}).
        </DialogDescription>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="grid gap-1.5 text-sm font-semibold">
            Reason for extension
            <textarea
              required
              rows={3}
              maxLength={1000}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Waiting for carrier transit investigation report…"
              className="border-rewear-border rounded-none border p-3 font-normal"
            />
          </label>
          {error && (
            <p role="alert" className="text-sm text-[#BA1A1A]">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="border-rewear-border min-h-11 rounded-none border px-4 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={mutation.isPending || !reason.trim()}
              className="bg-rewear-text min-h-11 rounded-none px-5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {mutation.isPending ? 'Extending…' : 'Extend SLA'}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
