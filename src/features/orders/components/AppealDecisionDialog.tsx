'use client';

import {
  type DisputeDecisionView,
  formatIctDateTime,
} from '@/modules/disputes/api';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { MediaPickerField } from '@/shared/components/ui/media-picker-field';
import { AlertTriangle } from 'lucide-react';

import { useAppealDecision } from '../hooks/use-appeal-decision';

export function AppealDecisionDialog({
  orderId,
  decision,
  onClose,
  onSubmitted,
}: {
  orderId: string;
  decision: DisputeDecisionView;
  onClose: () => void;
  onSubmitted: () => Promise<void>;
}) {
  const {
    register,
    files,
    setFiles,
    isSubmitDisabled,
    error,
    isPending,
    handleSubmit,
  } = useAppealDecision({ orderId, decision, onSubmitted });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="border-rewear-border max-w-[520px] rounded-lg border p-8">
        <DialogTitle>Request reconsideration</DialogTitle>
        <DialogDescription>
          You can submit one appeal within 2 business days of the ruling (before{' '}
          {formatIctDateTime(decision.appealUntil)}). Explain what was missed or
          attach new evidence.
        </DialogDescription>
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <label className="grid gap-1.5 text-sm font-semibold">
            Appeal reason
            <textarea
              rows={4}
              maxLength={2000}
              {...register('reason')}
              placeholder="Explain why the ruling should be reconsidered…"
              className="border-rewear-border rounded-lg border p-3 font-normal"
            />
          </label>
          <MediaPickerField
            id="appeal-evidence-files"
            label="Additional evidence (optional)"
            labelClassName="text-sm font-semibold"
            files={files}
            onFilesChange={setFiles}
            onRemoveFile={(index) =>
              setFiles(files.filter((_, idx) => idx !== index))
            }
          />
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg bg-[#BA1A1A]/10 p-3 text-sm text-[#BA1A1A]"
            >
              <AlertTriangle size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="border-rewear-border min-h-11 rounded-lg border px-4 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitDisabled}
              className="bg-rewear-accent text-rewear-text min-h-11 rounded-lg px-5 text-sm font-semibold disabled:opacity-50"
            >
              {isPending ? 'Submitting…' : 'Submit appeal'}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
