import { Star } from 'lucide-react';

export function StarRow({ count, size = 13 }: { count: number; size?: number }) {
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

export function ReviewEntryBody({
  stars,
  buyerName,
  updatedAt,
  comment,
}: {
  stars: number;
  buyerName?: string | null;
  updatedAt: string;
  comment?: string | null;
}) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span
            className="inline-flex items-center gap-2"
            aria-label={`${stars} out of 5 stars`}
          >
            <StarRow count={stars} />
          </span>
          {buyerName && (
            <span className="text-rewear-text text-xs font-semibold">
              {buyerName}
            </span>
          )}
        </div>
        <time className="text-rewear-muted text-xs">
          {new Date(updatedAt).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })}
        </time>
      </div>
      {comment && (
        <p className="text-rewear-text text-sm leading-6">{comment}</p>
      )}
    </>
  );
}
