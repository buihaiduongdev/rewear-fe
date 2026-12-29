'use client';

import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';

export function TeamAccessDialogShell({
  title,
  description,
  error,
  isPending,
  pendingLabel,
  submitLabel,
  noValidate,
  onClose,
  onSubmit,
  children,
}: {
  title: string;
  description?: string;
  error: unknown;
  isPending: boolean;
  pendingLabel: string;
  submitLabel: string;
  noValidate?: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  children: React.ReactNode;
}) {
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        showCloseButton={false}
        {...(!description ? { 'aria-describedby': undefined } : {})}
        className="border-rewear-border bg-rewear-surface max-w-[520px] rounded-none border p-6 sm:max-w-[520px] sm:p-8"
      >
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="text-rewear-muted hover:text-rewear-text min-h-11 cursor-pointer text-sm font-semibold"
          >
            Close ×
          </button>
        </div>
        <DialogHeader className="gap-2">
          <DialogTitle className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em]">
            {title}
          </DialogTitle>
          {description && (
            <DialogDescription className="text-rewear-muted text-sm leading-5">
              {description}
            </DialogDescription>
          )}
        </DialogHeader>

        <form
          onSubmit={onSubmit}
          noValidate={noValidate}
          className="mt-2 space-y-5"
        >
          {children}

          {!!error && (
            <p role="alert" className="text-destructive text-sm">
              {getApiErrorMessage(error)}
            </p>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="bg-rewear-accent text-rewear-text hover:bg-rewear-accent/90 flex min-h-12 w-full cursor-pointer items-center justify-center text-sm font-semibold transition disabled:opacity-50"
          >
            {isPending ? pendingLabel : submitLabel}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
