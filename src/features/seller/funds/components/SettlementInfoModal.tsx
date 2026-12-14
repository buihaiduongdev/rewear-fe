'use client';

import { Dialog, DialogContent } from '@/shared/components/ui/dialog';

export function SettlementInfoModal({ onClose }: { onClose: () => void }) {
  return (
    <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="bg-rewear-surface text-rewear-text border-rewear-border max-w-[560px] rounded-none border p-8 shadow-xl outline-none"
      >
        <div className="space-y-6">
          <button
            type="button"
            onClick={onClose}
            className="text-rewear-text hover:text-rewear-muted text-sm font-semibold"
          >
            Close ×
          </button>
          <h2 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em]">
            Settlement
          </h2>
          <div className="space-y-5 text-sm leading-6">
            <div>
              <h3 className="font-semibold">Pending → Available</h3>
              <p className="text-rewear-muted mt-1">
                Funds stay pending for 72 hours after delivery while the buyer
                inspection window is open.
              </p>
            </div>
            <div>
              <h3 className="font-semibold">Claims</h3>
              <p className="text-rewear-muted mt-1">
                An open dispute or return claim pauses settlement for the
                affected amount until resolved.
              </p>
            </div>
            <div>
              <h3 className="font-semibold">Withdrawals</h3>
              <p className="text-rewear-muted mt-1">
                Platform commission is deducted before funds become available to
                withdraw.
              </p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
