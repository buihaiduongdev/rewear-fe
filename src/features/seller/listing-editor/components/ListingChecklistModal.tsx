'use client';

import { Dialog, DialogContent } from '@/shared/components/ui/dialog';

export function ListingChecklistModal({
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
        className="bg-rewear-surface text-rewear-text border-rewear-border max-w-[520px] rounded-none border p-8 shadow-xl outline-none"
      >
        <div className="flex flex-col space-y-6">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="text-rewear-text hover:text-rewear-muted self-start text-sm font-semibold transition"
          >
            Close ×
          </button>

          <h2 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em]">
            Listing checklist
          </h2>

          <div className="space-y-4 text-base leading-6">
            <p className="text-rewear-text">
              Add front, back and label photos.
            </p>
            <p className="text-rewear-text">Show every defect in a close-up.</p>
            <p className="text-rewear-text">
              Include size, measurements and repairs.
            </p>
            <p className="text-rewear-text">
              Submit for content review before publishing.
            </p>
            <p className="text-rewear-muted">
              Held items cannot be edited or hidden.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
