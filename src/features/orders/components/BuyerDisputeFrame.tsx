import type { ReactNode } from 'react';

import { ChevronDown } from 'lucide-react';

interface BuyerDisputeFrameProps {
  state?: 'OPEN' | 'CLOSED';
  downloadError: string;
  children: ReactNode;
}

export function BuyerDisputeFrame({
  state,
  downloadError,
  children,
}: BuyerDisputeFrameProps) {
  const disputePanel = (
    <section
      aria-label="Returns and disputes"
      className="border-rewear-border bg-rewear-surface space-y-6 border p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold tracking-[-0.02em]">
            Returns &amp; disputes
          </h2>
          {state && (
            <p className="text-rewear-muted mt-1 font-mono text-xs">
              {state === 'OPEN' ? 'Cases under review' : 'Previous cases'}
            </p>
          )}
        </div>
        {state && (
          <span
            className={`inline-flex items-center rounded-lg px-3 py-1 text-xs font-semibold ${
              state === 'OPEN'
                ? 'bg-rewear-accent text-rewear-text'
                : 'bg-rewear-soft text-rewear-muted'
            }`}
          >
            {state === 'OPEN' ? 'Open case' : 'Closed case'}
          </span>
        )}
      </div>

      {downloadError && (
        <p role="alert" className="text-sm text-[#BA1A1A]">
          {downloadError}
        </p>
      )}

      {children}
    </section>
  );

  if (state !== 'CLOSED') return disputePanel;

  return (
    <details className="group border-rewear-border bg-rewear-surface border">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 text-sm font-semibold [&::-webkit-details-marker]:hidden">
        <span>Returns &amp; disputes history</span>
        <span className="text-rewear-muted flex items-center gap-2 text-xs">
          Closed case
          <ChevronDown
            size={16}
            aria-hidden="true"
            className="group-open:rotate-180"
          />
        </span>
      </summary>
      {disputePanel}
    </details>
  );
}
