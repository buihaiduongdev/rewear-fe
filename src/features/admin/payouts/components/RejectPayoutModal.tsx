'use client';

import type { ShopFinanceControllerAdminViewPayouts200DataPayoutsItem as AdminShopPayout } from '@/shared/api/models';

import { useRejectPayoutModal } from '../hooks/use-payout-modals';
import { PayoutDangerDialog } from './PayoutDangerDialog';

export function RejectPayoutModal({
  payout,
  onClose,
  onSuccess,
}: {
  payout: AdminShopPayout;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const { reason, setReason, error, isPending, handleSubmit } =
    useRejectPayoutModal({ payoutId: payout.id, onSuccess });

  return (
    <PayoutDangerDialog
      title="Reject withdrawal"
      error={error}
      isPending={isPending}
      pendingLabel="Rejecting…"
      submitLabel="Confirm rejection"
      onClose={onClose}
      onSubmit={handleSubmit}
    >
      <div className="bg-rewear-soft space-y-1 p-3.5">
        <label
          htmlFor="reject-reason"
          className="text-rewear-muted block text-xs font-semibold"
        >
          Rejection reason
        </label>
        <textarea
          id="reject-reason"
          rows={3}
          required
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Account name mismatch or verification issue…"
          className="w-full resize-none bg-transparent text-sm outline-none"
        />
      </div>
    </PayoutDangerDialog>
  );
}
