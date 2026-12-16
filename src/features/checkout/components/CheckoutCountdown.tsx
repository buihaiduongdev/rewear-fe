'use client';

import { useEffect, useState } from 'react';

import { Clock } from 'lucide-react';

export function CheckoutCountdown({ deadline }: { deadline: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const seconds = Math.max(
    0,
    Math.ceil((new Date(deadline).getTime() - now) / 1000),
  );
  const mins = Math.floor(seconds / 60)
    .toString()
    .padStart(2, '0');
  const secs = (seconds % 60).toString().padStart(2, '0');

  return (
    <span
      aria-label={`Reservation time remaining ${mins}:${secs}`}
      className="text-rewear-muted inline-flex items-center gap-1.5 text-xs font-medium tabular-nums"
    >
      <Clock size={12} strokeWidth={2} aria-hidden="true" />
      <span>
        {mins}:{secs}
      </span>
    </span>
  );
}
