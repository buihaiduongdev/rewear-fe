'use client';

import { useState } from 'react';

import { ratingsControllerShop } from '@/shared/api/generated/shop-ratings/shop-ratings';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { useQuery } from '@tanstack/react-query';
import { Star } from 'lucide-react';

function StarRow({ count, size = 13 }: { count: number; size?: number }) {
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

export function ShopRatingSummary({
  shopId,
  shopName,
}: {
  shopId: string;
  shopName: string;
}) {
  const [reviewsOpen, setReviewsOpen] = useState(false);

  const query = useQuery({
    queryKey: ['ratings', 'shop', shopId],
    queryFn: () => ratingsControllerShop(shopId, { offset: 0 }),
    enabled: Boolean(shopId),
  });

  if (query.isPending || query.isError || !query.data) return null;

  const { summary, ratings } = query.data.data;

  if (summary.count === 0) {
    return <p className="text-rewear-muted text-xs">0 reviews</p>;
  }

  const formattedAverage =
    summary.average !== null ? summary.average.toFixed(1) : '—';

  return (
    <>
      <button
        type="button"
        onClick={() => setReviewsOpen(true)}
        className="text-rewear-text inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold hover:underline"
      >
        <Star
          size={14}
          fill="#c3f832"
          className="text-[#4d7c0f]"
          aria-hidden="true"
        />
        <span className="font-mono">{formattedAverage}</span>
        <span className="text-rewear-muted font-normal">
          ({summary.count} {summary.count === 1 ? 'review' : 'reviews'})
        </span>
      </button>

      <Dialog open={reviewsOpen} onOpenChange={setReviewsOpen}>
        <DialogContent
          showCloseButton={false}
          className="bg-rewear-surface text-rewear-text border-rewear-border data-open:slide-in-from-left data-closed:slide-out-to-left data-open:zoom-in-100 data-closed:zoom-out-100 top-0 left-0 flex h-dvh max-h-dvh w-full max-w-[440px] translate-x-0 translate-y-0 flex-col gap-0 rounded-none border-0 border-r p-0 shadow-2xl duration-200 outline-none sm:max-w-[440px]"
        >
          <div className="border-rewear-border shrink-0 space-y-5 border-b p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setReviewsOpen(false)}
                className="text-rewear-muted hover:text-rewear-text inline-flex min-h-11 cursor-pointer items-center gap-1 text-sm font-semibold transition"
              >
                <span>Close</span>
                <span aria-hidden="true">×</span>
              </button>
            </div>

            <DialogHeader className="gap-1">
              <DialogTitle className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em]">
                {shopName} reviews
              </DialogTitle>
              <DialogDescription className="sr-only">
                Verified buyer reviews for {shopName}.
              </DialogDescription>
            </DialogHeader>

            <div className="bg-rewear-soft flex items-center justify-between gap-4 p-4">
              <div className="flex items-center gap-3">
                <span className="font-mono text-3xl leading-none font-semibold">
                  {formattedAverage}
                </span>
                <StarRow count={Math.round(summary.average ?? 0)} size={15} />
              </div>
              <span className="text-rewear-muted text-xs font-semibold">
                {summary.count} {summary.count === 1 ? 'review' : 'reviews'}
              </span>
            </div>
          </div>

          <ul className="divide-rewear-border flex-1 divide-y overflow-y-auto px-6 py-2 sm:px-8">
            {ratings.map((item) => (
              <li key={item.id} className="space-y-2.5 py-5">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-flex items-center gap-2"
                      aria-label={`${item.stars} out of 5 stars`}
                    >
                      <StarRow count={item.stars} />
                    </span>
                    {item.buyerName && (
                      <span className="text-rewear-text text-xs font-semibold">
                        {item.buyerName}
                      </span>
                    )}
                  </div>
                  <time className="text-rewear-muted text-xs">
                    {new Date(item.updatedAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </time>
                </div>
                {item.comment && (
                  <p className="text-rewear-text text-sm leading-6">
                    {item.comment}
                  </p>
                )}
                {item.reply && (
                  <p className="border-rewear-text bg-rewear-soft/70 text-rewear-muted border-l-2 py-2.5 pr-3 pl-3.5 text-xs leading-5">
                    {item.reply}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </>
  );
}
