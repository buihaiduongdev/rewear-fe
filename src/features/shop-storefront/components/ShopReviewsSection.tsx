'use client';

import type { ratingsControllerShop } from '@/shared/api/generated/shop-ratings/shop-ratings';
import { Star } from 'lucide-react';

type ShopRatingsData = Awaited<
  ReturnType<typeof ratingsControllerShop>
>['data'];

export function ShopReviewsSection({
  shopName,
  reviews,
  ratingSummary,
}: {
  shopName: string;
  reviews: ShopRatingsData['ratings'];
  ratingSummary?: ShopRatingsData['summary'];
}) {
  if (reviews.length === 0) return null;

  return (
    <section
      aria-labelledby="shop-reviews-heading"
      className="border-rewear-border space-y-6 border-t pt-10"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="shop-reviews-heading"
          className="text-[24px] leading-[30px] font-semibold tracking-[-0.02em]"
        >
          Verified buyer reviews
        </h2>
        {ratingSummary && (
          <span className="text-rewear-muted text-sm">
            {ratingSummary.average?.toFixed(1)} / 5 from {ratingSummary.count}{' '}
            {ratingSummary.count === 1 ? 'review' : 'reviews'}
          </span>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {reviews.map((review) => (
          <article
            key={review.id}
            className="border-rewear-border space-y-3 border p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold">
                <Star
                  size={13}
                  className="fill-rewear-text text-rewear-text"
                  aria-hidden="true"
                />
                {review.stars}.0
              </span>
              <span className="text-rewear-muted text-xs">
                {review.verifiedTransaction
                  ? 'Verified purchase'
                  : 'Buyer review'}
              </span>
            </div>
            {review.comment && (
              <p className="text-sm leading-6">{review.comment}</p>
            )}
            {review.reply && (
              <div className="bg-rewear-soft space-y-1 p-3 text-xs leading-5">
                <span className="font-semibold">Reply from {shopName}</span>
                <p className="text-rewear-muted">{review.reply}</p>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
