'use client';

import type { ShopFinanceControllerAdminViewPayouts200DataPayoutsItem as AdminShopPayout } from '@/shared/api/models';

import { useFailPayoutModal } from '../hooks/use-payout-modals';
import { PayoutDangerDialog } from './PayoutDangerDialog';

export function FailPayoutModal({
  payout,
  onClose,
  onSuccess,
}: {
  payout: AdminShopPayout;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const { register, error, isPending, handleSubmit } = useFailPayoutModal({
    payoutId: payout.id,
    onSuccess,
  });

  return (
    <PayoutDangerDialog
      title="Reconcile failed transfer"
      error={error}
      isPending={isPending}
      pendingLabel="Recording failure…"
      submitLabel="Mark transfer failed"
      onClose={onClose}
      onSubmit={handleSubmit}
    >
      <div className="space-y-3">
        <div className="bg-rewear-soft space-y-1 p-3.5">
          <label
            htmlFor="fail-reason"
            className="text-rewear-muted block text-xs font-semibold"
          >
            Failure reason
          </label>
          <input
            id="fail-reason"
            type="text"
            {...register('reason')}
            placeholder="Bank rejected beneficiary account"
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>
        <div className="bg-rewear-soft space-y-1 p-3.5">
          <label
            htmlFor="fail-evidence"
            className="text-rewear-muted block text-xs font-semibold"
          >
            Reconciliation evidence
          </label>
          <textarea
            id="fail-evidence"
            rows={3}
            {...register('evidence')}
            placeholder="Bank statement reversal reference…"
            className="w-full resize-none bg-transparent text-sm outline-none"
          />
        </div>
      </div>
    </PayoutDangerDialog>
  );
}
