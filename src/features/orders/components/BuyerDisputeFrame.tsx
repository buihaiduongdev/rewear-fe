import type { ReactNode } from 'react';

import { ChevronDown } from 'lucide-react';

interface BuyerDisputeFrameProps {
  state?: 'OPEN' | 'CLOSED';
  headerAction?: ReactNode;
  downloadError: string;
  children: ReactNode;
}

export function BuyerDisputeFrame({
  state,
  headerAction,
  downloadError,
  children,
}: BuyerDisputeFrameProps) {
  const isOpen = state === 'OPEN';
  const disputePanel = (
    <section
      aria-label="Returns and disputes"
      className={`border-rewear-border bg-rewear-surface border ${
        isOpen ? 'border-l-4 border-l-amber-500' : ''
      }`}
    >
      <div
        className={`flex flex-wrap items-center justify-between gap-3 border-b px-6 py-4 ${
          isOpen
            ? 'border-amber-200/80 bg-amber-50/60'
            : 'border-rewear-border bg-rewear-soft/40'
        }`}
      >
        <h2 className="text-xl font-semibold tracking-[-0.02em]">
          Returns &amp; disputes
        </h2>
        {headerAction}
      </div>

      <div className="space-y-6 p-6">
        {downloadError && (
          <p role="alert" className="text-sm text-[#BA1A1A]">
            {downloadError}
          </p>
        )}

        {children}
      </div>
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
