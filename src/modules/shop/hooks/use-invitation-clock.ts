import { useEffect, useState } from 'react';

import ms from 'ms';

export function useInvitationClock(hasInvitations: boolean) {
  const [now, setNow] = useState<number>();

  useEffect(() => {
    if (!hasInvitations) return;
    const initial = setTimeout(() => setNow(Date.now()), 0);
    const timer = setInterval(() => setNow(Date.now()), ms('1s'));
    return () => {
      clearTimeout(initial);
      clearInterval(timer);
    };
  }, [hasInvitations]);

  return now;
}
