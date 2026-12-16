'use client';

import { useState } from 'react';

import { VerifiedShopBadge } from '@/shared/components/marketplace/VerifiedShopBadge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { Star } from 'lucide-react';

import { useShopRatings } from '../hooks/use-shop-ratings';
import { getReviewAttachments } from '../rating-attachments';
import { ReviewEntryBody } from './ReviewEntryBody';
import { ReviewReplyQuote } from './ReviewReplyQuote';
import { ShopReviewRank } from './ShopReviewRank';
import { StarRow } from './StarRow';

export function ShopRatingSummary({
  shopId,
  shopName,
  ownerVerified = false,
}: {
  shopId: string;
  shopName: string;
  ownerVerified?: boolean;
}) {
  const [reviewsOpen, setReviewsOpen] = useState(false);

  const query = useShopRatings(shopId);

  if (query.isPending) return null;
  if (query.isError || !query.data) {
    return (
      <span className="text-rewear-muted text-xs">Reviews unavailable</span>
    );
  }

  const { summary, ratings } = query.data.data;

  if (summary.count === 0) {
    return <p className="text-rewear-muted text-xs">No reviews yet</p>;
  }

  const formattedAverage =
    summary.average !== null ? summary.average.toFixed(1) : '—';

  return (
    <>
      <span className="inline-flex flex-wrap items-center gap-2.5">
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
          <span>{formattedAverage}</span>
          <span className="text-rewear-muted font-normal">
            ({summary.count} {summary.count === 1 ? 'review' : 'reviews'})
          </span>
        </button>
        <ShopReviewRank summary={summary} />
      </span>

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
              <DialogTitle className="flex items-center gap-1.5 text-[28px] leading-[34px] font-semibold tracking-[-0.02em]">
                <span>{shopName} reviews</span>
                {ownerVerified && <VerifiedShopBadge size={20} />}
              </DialogTitle>
              <DialogDescription className="sr-only">
                Verified buyer reviews for {shopName}.
              </DialogDescription>
            </DialogHeader>

            <div className="bg-rewear-soft flex items-center justify-between gap-4 p-4">
              <div className="flex items-center gap-3">
                <span className="text-3xl leading-none font-semibold">
                  {formattedAverage}
                </span>
                <StarRow count={Math.round(summary.average ?? 0)} size={15} />
              </div>
              <div className="flex flex-col items-end gap-0.5">
                <ShopReviewRank summary={summary} />
                <span className="text-rewear-muted text-xs font-semibold">
                  {summary.count} {summary.count === 1 ? 'review' : 'reviews'}
                </span>
              </div>
            </div>
          </div>

          <ul className="divide-rewear-border flex-1 divide-y overflow-y-auto px-6 py-2 sm:px-8">
            {ratings.map((item) => (
              <li key={item.id} className="space-y-2.5 py-5">
                <ReviewEntryBody
                  stars={item.stars}
                  buyerName={item.buyerName}
                  updatedAt={item.updatedAt}
                  comment={item.comment}
                  attachments={getReviewAttachments(item)}
                />
                {item.reply && <ReviewReplyQuote reply={item.reply} />}
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </>
  );
}
