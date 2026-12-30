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
      <DialogContent className="border-rewear-border max-w-[480px] rounded-none border p-6">
        <DialogTitle>Appeal ruling</DialogTitle>
        <DialogDescription className="text-rewear-muted text-xs tabular-nums">
          Appeal due: {formatIctDateTime(decision.appealUntil)}
        </DialogDescription>
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <label className="grid gap-1.5 text-xs font-semibold">
            Appeal reason
            <textarea
              rows={4}
              maxLength={2000}
              {...register('reason')}
              placeholder="Explain why the ruling should be appealed…"
              className="border-rewear-border focus:border-rewear-text rounded-none border p-3 text-sm font-normal outline-none"
            />
          </label>
          <MediaPickerField
            id="appeal-evidence-files"
            label="Additional evidence (optional)"
            labelClassName="text-xs font-semibold"
            files={files}
            onFilesChange={setFiles}
            onRemoveFile={(index) =>
              setFiles(files.filter((_, idx) => idx !== index))
            }
          />
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 bg-[#BA1A1A]/10 p-3 text-sm text-[#BA1A1A]"
            >
              <AlertTriangle size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="border-rewear-border min-h-10 cursor-pointer rounded-none border px-4 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitDisabled}
              className="bg-rewear-accent text-rewear-text min-h-10 cursor-pointer rounded-none px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending ? 'Submitting…' : 'Submit appeal'}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
