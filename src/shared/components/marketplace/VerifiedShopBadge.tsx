'use client';

import { BadgeCheck } from 'lucide-react';

export function VerifiedShopBadge({ size = 20 }: { size?: number }) {
  return (
    <details className="relative inline-flex shrink-0">
      <summary
        aria-label="Shop owner verified"
        className="inline-flex cursor-pointer list-none items-center justify-center rounded-full p-0.5 text-emerald-600 transition hover:text-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-600 [&::-webkit-details-marker]:hidden"
      >
        <BadgeCheck
          size={size}
          className="fill-emerald-600 text-white"
          aria-hidden="true"
        />
      </summary>
      <p className="border-rewear-border bg-rewear-surface text-rewear-text absolute top-full left-0 z-20 mt-2 w-max rounded-md border px-3 py-2 text-xs font-semibold shadow-sm max-sm:right-0 max-sm:left-auto">
        Shop owner verified
      </p>
    </details>
  );
}
