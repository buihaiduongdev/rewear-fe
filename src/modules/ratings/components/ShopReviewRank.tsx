import { Award, Trophy } from 'lucide-react';

const ranks = {
  WELL_RATED: {
    label: 'Well rated',
    description: 'At least 5 verified buyers and an average of 4.3 stars.',
    className: 'text-emerald-700',
    icon: Award,
  },
  TOP_RATED: {
    label: 'Top rated',
    description: 'At least 10 verified buyers and an average of 4.7 stars.',
    className: 'text-amber-700',
    icon: Trophy,
  },
} as const;

export function ShopReviewRank({ summary }: { summary?: object }) {
  const rank = (summary as { rank?: unknown } | undefined)?.rank;
  if (typeof rank !== 'string' || !Object.hasOwn(ranks, rank)) return null;
  const {
    label,
    description,
    className,
    icon: Icon,
  } = ranks[rank as keyof typeof ranks];

  return (
    <span
      title={description}
      className={`inline-flex items-center gap-1 text-xs font-semibold ${className}`}
    >
      <Icon size={13} aria-hidden="true" />
      {label}
    </span>
  );
}
