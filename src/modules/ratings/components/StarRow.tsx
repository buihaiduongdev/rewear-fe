import { Star } from 'lucide-react';

export function StarRow({
  count,
  size = 13,
  onSelect,
}: {
  count: number;
  size?: number;
  onSelect?: (value: number) => void;
}) {
  if (!onSelect) {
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

  return (
    <div className="inline-flex items-center gap-1">
      {Array.from({ length: 5 }, (_, index) => {
        const value = index + 1;
        const filled = value <= count;
        return (
          <button
            key={value}
            type="button"
            aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`}
            aria-pressed={count === value}
            onClick={() => onSelect(value)}
            className="inline-flex size-10 cursor-pointer items-center justify-center transition hover:scale-110"
          >
            <Star
              size={size}
              fill={filled ? '#c3f832' : 'none'}
              className={filled ? 'text-[#4d7c0f]' : 'text-rewear-border'}
              aria-hidden="true"
            />
          </button>
        );
      })}
    </div>
  );
}
