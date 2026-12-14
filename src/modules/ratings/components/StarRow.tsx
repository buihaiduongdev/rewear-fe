import { Star } from 'lucide-react';

export function StarRow({
  count,
  size = 13,
}: {
  count: number;
  size?: number;
}) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => {
        const filled = index < count;
        return (
          <Star
            key={index}
            size={size}
            fill={filled ? '#c3f832' : 'none'}
            className={filled ? 'text-[#4d7c0f]' : 'text-rewear-border'}
          />
        );
      })}
    </span>
  );
}
