import {
  formatIctDateTime,
  RETURN_STATE_LABELS,
  type ReturnView,
} from '@/modules/disputes/api';
import { getApiErrorMessage } from '@/shared/api/api-error';
import { PackageCheck } from 'lucide-react';

export function BuyerDisputeReturn({
  returnCase,
  handoverPending,
  handoverError,
  onViewLabel,
  onHandover,
}: {
  returnCase: ReturnView;
  handoverPending: boolean;
  handoverError: Error | null;
  onViewLabel: () => void;
  onHandover: () => void;
}) {
  return (
    <div className="border-rewear-border bg-rewear-surface space-y-4 rounded-lg border p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <PackageCheck size={18} />
          <h4 className="text-base font-semibold">Return shipping</h4>
        </div>
        <span
          className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
            returnCase.state === 'EXPIRED'
              ? 'bg-[#BA1A1A]/10 text-[#BA1A1A]'
              : returnCase.state === 'READY'
                ? 'bg-rewear-accent text-rewear-text'
                : 'bg-rewear-soft text-rewear-text'
          }`}
        >
          {RETURN_STATE_LABELS[returnCase.state]}
        </span>
      </div>

      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-rewear-muted text-xs">
            Return waybill / tracking
          </dt>
          <dd className="mt-0.5 font-mono text-xs font-bold">
            {returnCase.labelCode ?? 'Pending admin carrier booking'}
          </dd>
        </div>
        <div>
          <dt className="text-rewear-muted text-xs">Handover deadline</dt>
          <dd className="mt-0.5 font-mono text-xs">
            {formatIctDateTime(returnCase.handoverBy)}
          </dd>
        </div>
        {returnCase.handoverAt && (
          <div>
            <dt className="text-rewear-muted text-xs">
              Handed over to carrier
            </dt>
            <dd className="mt-0.5 font-mono text-xs">
              {formatIctDateTime(returnCase.handoverAt)}
            </dd>
          </div>
        )}
        {returnCase.deliveredAt && (
          <div>
            <dt className="text-rewear-muted text-xs">Delivered to seller</dt>
            <dd className="mt-0.5 font-mono text-xs">
              {formatIctDateTime(returnCase.deliveredAt)}
            </dd>
          </div>
        )}
      </dl>

      {returnCase.instructions && (
        <p className="text-rewear-muted text-sm">{returnCase.instructions}</p>
      )}

      {handoverError && (
        <p role="alert" className="text-sm text-[#BA1A1A]">
          {getApiErrorMessage(handoverError)}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onViewLabel}
          className="border-rewear-border hover:bg-rewear-soft min-h-11 rounded-lg border px-4 text-sm font-semibold"
        >
          View return shipping details
        </button>
        {returnCase.state === 'AWAITING_HANDOVER' && (
          <button
            type="button"
            disabled={handoverPending}
            onClick={onHandover}
            className="bg-rewear-accent text-rewear-text hover:bg-rewear-accent/90 min-h-11 rounded-lg px-4 text-sm font-semibold disabled:opacity-50"
          >
            {handoverPending ? 'Confirming…' : 'Confirm parcel handed over'}
          </button>
        )}
      </div>
    </div>
  );
}
