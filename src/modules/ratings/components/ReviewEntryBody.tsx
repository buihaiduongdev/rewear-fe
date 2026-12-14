import { formatShortDate } from '@/shared/utils/date';

import { StarRow } from './StarRow';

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
          {formatShortDate(updatedAt)}
        </time>
      </div>
      {comment && (
        <p className="text-rewear-text text-sm leading-6">{comment}</p>
      )}
    </>
  );
}
