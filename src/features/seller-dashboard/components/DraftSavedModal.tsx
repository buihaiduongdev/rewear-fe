'use client';

import { Dialog, DialogContent } from '@/shared/components/ui/dialog';

export function DraftSavedModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="bg-rewear-surface text-rewear-text border-rewear-border max-w-[440px] rounded-none border p-6 shadow-xl outline-none"
      >
        <div className="flex flex-col space-y-4">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="text-rewear-text hover:text-rewear-muted self-start text-sm font-semibold transition"
          >
            Close ×
          </button>

          <h2 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em]">
            Draft saved
          </h2>

          <p className="text-rewear-text text-base leading-6">
            Your listing stays private.
            <br />
            Continue editing from Products.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
