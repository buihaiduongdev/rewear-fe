'use client';

import {
  formatIctDateTime,
  type ReturnView,
  shortId,
} from '@/modules/disputes/api';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog';

export function BuyerReturnLabelDialog({
  labelTarget,
  shopName,
  onClose,
}: {
  labelTarget: ReturnView | null;
  shopName: string;
  onClose: () => void;
}) {
  return (
    <Dialog
      open={Boolean(labelTarget)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="border-rewear-border max-w-[520px] rounded-lg border p-8">
        <DialogTitle>Return shipping</DialogTitle>
        <DialogDescription>
          {labelTarget
            ? `Return #${shortId(labelTarget.id)} — keep your carrier drop-off receipt until the seller verifies the returned item.`
            : ''}
        </DialogDescription>
        {labelTarget && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between border-b pb-3">
              <span className="text-rewear-muted">Recipient</span>
              <span className="font-semibold">{shopName}</span>
            </div>
            <div className="flex items-center justify-between border-b pb-3">
              <span className="text-rewear-muted">Reference / Waybill</span>
              <span className="font-mono font-bold">
                {labelTarget.labelCode ?? 'Awaiting carrier booking'}
              </span>
            </div>
            <div className="flex items-center justify-between border-b pb-3">
              <span className="text-rewear-muted">Send back by</span>
              <span className="font-mono text-xs">
                {formatIctDateTime(labelTarget.handoverBy)}
              </span>
            </div>
            <p className="text-rewear-muted leading-6">
              {labelTarget.instructions ??
                'Do not ship to an unconfirmed address. Once delivered back to the seller, the seller has 48 hours to confirm receipt before refund release.'}
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
