'use client';

import { Dialog, DialogContent } from '@/shared/components/ui/dialog';

export function PayoutDangerDialog({
  title,
  error,
  isPending,
  pendingLabel,
  submitLabel,
  onClose,
  onSubmit,
  children,
}: {
  title: string;
  error: string | null;
  isPending: boolean;
  pendingLabel: string;
  submitLabel: string;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  children: React.ReactNode;
}) {
  return (
    <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="bg-rewear-surface text-rewear-text border-rewear-border max-w-[480px] rounded-none border p-8 shadow-xl outline-none"
      >
        <form onSubmit={onSubmit} className="space-y-5">
          <button
            type="button"
            onClick={onClose}
            className="text-rewear-text hover:text-rewear-muted text-sm font-semibold"
          >
            Close ×
          </button>
          <h2 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em]">
            {title}
          </h2>
          {children}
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
            {isPending ? pendingLabel : submitLabel}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
