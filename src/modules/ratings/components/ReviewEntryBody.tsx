import Image from 'next/image';

import { formatShortDate } from '@/shared/utils/date';

import type { ReviewAttachment } from '../rating-attachments';
import { StarRow } from './StarRow';

export function ReviewEntryBody({
  stars,
  buyerName,
  updatedAt,
  comment,
  attachments,
}: {
  stars: number;
  buyerName?: string | null;
  updatedAt: string;
  comment?: string | null;
  attachments?: ReviewAttachment[];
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
      {!!attachments?.length && (
        <ul
          aria-label="Review attachments"
          className="grid grid-cols-2 gap-2 sm:grid-cols-3"
        >
          {attachments.map((attachment, index) => (
            <li key={attachment.id} className="bg-rewear-soft overflow-hidden">
              {attachment.mimeType.startsWith('video/') ? (
                <video
                  aria-label={`Review video ${index + 1}`}
                  controls
                  playsInline
                  preload="none"
                  src={attachment.url}
                  className="aspect-square w-full object-contain"
                />
              ) : (
                <a
                  href={attachment.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative block aspect-square"
                >
                  <Image
                    alt={`Review photo ${index + 1}`}
                    src={attachment.url}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 45vw, 160px"
                    className="object-cover"
                  />
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
