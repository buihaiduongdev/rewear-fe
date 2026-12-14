'use client';

import { Dialog, DialogContent } from '@/shared/components/ui/dialog';

export function SubmittedForReviewModal({
  open,
  onOpenChange,
  onViewProducts,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onViewProducts?: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="bg-rewear-surface text-rewear-text border-rewear-border max-w-[440px] rounded-none border p-6 shadow-xl outline-none"
      >
        <div className="flex flex-col space-y-6">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="text-rewear-text hover:text-rewear-muted self-start text-sm font-semibold transition"
          >
            Close ×
          </button>

          <div className="space-y-3">
            <h2 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em]">
              Submitted for review
            </h2>

            <p className="text-rewear-text text-base leading-6">
              Your listing appears in Products.
              <br />
              It becomes visible after approval.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              onOpenChange(false);
              onViewProducts?.();
            }}
            className="bg-rewear-accent text-rewear-text hover:bg-rewear-accent/90 flex h-12 w-full items-center justify-center text-sm font-semibold transition"
          >
            View products
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
