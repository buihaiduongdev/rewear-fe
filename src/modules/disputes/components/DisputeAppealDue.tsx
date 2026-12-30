import { formatIctDateTime } from '@/modules/disputes/api';
import { Clock, Info } from 'lucide-react';

const APPEAL_DUE_HINT =
  'Either party can submit 1 appeal within 2 business days of the initial ruling before it becomes final.';

export function DisputeAppealDue({
  decidedAt,
  appealUntil,
}: {
  decidedAt?: string;
  appealUntil?: string | null;
}) {
  if (!decidedAt && !appealUntil) return null;

  return (
    <dl className="text-rewear-muted border-rewear-border space-y-1 border-l pl-3 text-xs">
      {decidedAt && (
        <div className="flex flex-wrap gap-x-2">
          <dt className="w-32 shrink-0">Decided</dt>
          <dd className="text-rewear-text tabular-nums">
            {formatIctDateTime(decidedAt)}
          </dd>
        </div>
      )}
      {appealUntil && (
        <div className="flex flex-wrap gap-x-2">
          <dt className="inline-flex w-32 shrink-0 items-center gap-1.5">
            <Clock size={12} aria-hidden="true" className="shrink-0" />
            <span>Appeal due</span>
            <span className="group/tip relative inline-flex items-center">
              <button
                type="button"
                aria-label={APPEAL_DUE_HINT}
                className="text-rewear-muted hover:text-rewear-text inline-flex cursor-help items-center"
              >
                <Info size={12} aria-hidden="true" />
              </button>
              <span
                role="tooltip"
                className="bg-rewear-text pointer-events-none invisible absolute bottom-full left-0 z-50 mb-1.5 w-64 p-2.5 text-[11px] leading-4 font-normal text-white opacity-0 shadow-lg transition-opacity group-focus-within/tip:visible group-focus-within/tip:opacity-100 group-hover/tip:visible group-hover/tip:opacity-100"
              >
                {APPEAL_DUE_HINT}
              </span>
            </span>
          </dt>
          <dd className="text-rewear-text tabular-nums">
            {formatIctDateTime(appealUntil)}
          </dd>
        </div>
      )}
    </dl>
  );
}
