import { Award, Trophy } from 'lucide-react';

const ranks = {
  WELL_RATED: {
    label: 'Well rated',
    description: 'At least 5 verified buyers and an average of 4.3 stars.',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    icon: Award,
  },
  TOP_RATED: {
    label: 'Top rated',
    description: 'At least 10 verified buyers and an average of 4.7 stars.',
    className: 'border-amber-200 bg-amber-50 text-amber-900',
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
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${className}`}
    >
      <Icon size={14} aria-hidden="true" />
      {label}
    </span>
  );
}
