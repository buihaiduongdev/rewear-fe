'use client';

import { useState } from 'react';

import { ReviewEntryBody } from '@/modules/ratings/components/ReviewEntryBody';
import { ShopReviewRank } from '@/modules/ratings/components/ShopReviewRank';
import { getReviewAttachments } from '@/modules/ratings/rating-attachments';
import { ListPagination } from '@/shared/components/marketplace/ListPagination';
import { Star } from 'lucide-react';

import { useSellerReviews } from '../hooks/use-seller-reviews';

export function SellerReviewsSection({
  shopId,
  enabled,
  canReply = true,
}: {
  shopId?: string;
  enabled: boolean;
  canReply?: boolean;
}) {
  const {
    query,
    page,
    setPage,
    pageSize,
    editingId,
    setEditingId,
    drafts,
    setDraft,
    error,
    isSubmitting,
    startReply,
    submitReply,
  } = useSellerReviews(shopId, enabled);

  const [filter, setFilter] = useState<'all' | 'unreplied' | 'replied'>('all');

  if (!shopId) {
    return (
      <p className="text-rewear-muted text-sm">
        No shop is available for review management.
      </p>
    );
  }

  if (query.isPending) {
    return (
      <p className="text-rewear-muted text-sm" role="status">
        Loading reviews…
      </p>
    );
  }

  if (query.isError) {
    return (
      <div role="alert" className="space-y-2 text-sm">
        <p>Could not load shop reviews.</p>
        <button
          type="button"
          className="cursor-pointer font-semibold underline"
          onClick={() => void query.refetch()}
        >
          Retry
        </button>
      </div>
    );
  }

  const { summary, ratings } = query.data.data;
  const totalPages = Math.max(1, Math.ceil(summary.count / pageSize));
  const unrepliedCount = ratings.filter((item) => !item.reply).length;
  const repliedCount = ratings.length - unrepliedCount;
  const filteredRatings =
    filter === 'unreplied'
      ? ratings.filter((item) => !item.reply)
      : filter === 'replied'
        ? ratings.filter((item) => Boolean(item.reply))
        : ratings;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em]">
            Reviews
          </h2>
          <ShopReviewRank summary={summary} />
        </div>
        <div className="bg-rewear-soft flex items-center gap-3 px-4 py-2 text-sm">
          <Star
            size={15}
            fill="#c3f832"
            className="text-[#4d7c0f]"
            aria-hidden="true"
          />
          <span className="font-semibold">
            {summary.average !== null ? summary.average.toFixed(1) : '—'}
          </span>
          <span className="text-rewear-muted text-xs font-semibold">
            ({summary.count} {summary.count === 1 ? 'review' : 'reviews'})
          </span>
        </div>
      </div>

      <div
        className="border-rewear-border flex gap-1 overflow-x-auto border-b"
        role="tablist"
        aria-label="Filter reviews"
      >
        {(
          [
            { key: 'all', label: `All (${ratings.length})` },
            { key: 'unreplied', label: `Needs reply (${unrepliedCount})` },
            { key: 'replied', label: `Replied (${repliedCount})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={filter === tab.key}
            onClick={() => setFilter(tab.key)}
            className={`min-h-11 shrink-0 cursor-pointer border-b-2 px-4 text-sm font-semibold transition-colors ${
              filter === tab.key
                ? 'border-rewear-text text-rewear-text'
                : 'text-rewear-muted hover:text-rewear-text border-transparent'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filteredRatings.length === 0 ? (
        <p className="text-rewear-muted border-rewear-border border p-6 text-sm">
          {filter === 'unreplied'
            ? 'No reviews waiting for a reply on this page.'
            : filter === 'replied'
              ? 'No replied reviews on this page.'
              : 'No buyer reviews yet.'}
        </p>
      ) : (
        <ul className="divide-rewear-border border-rewear-border divide-y border">
          {filteredRatings.map((item) => {
            const isEditing = editingId === item.id;
            const draft = drafts[item.id] ?? '';
            return (
              <li key={item.id} className="space-y-3 p-5">
                <ReviewEntryBody
                  stars={item.stars}
                  buyerName={item.buyerName}
                  updatedAt={item.updatedAt}
                  comment={item.comment}
                  attachments={getReviewAttachments(item)}
                />

                {item.reply && !isEditing && (
                  <div className="border-rewear-text bg-rewear-soft/70 flex items-start justify-between gap-4 border-l-2 py-2.5 pr-3 pl-3.5 text-xs leading-5">
                    <p className="text-rewear-muted">{item.reply}</p>
                    {canReply && (
                      <button
                        type="button"
                        onClick={() => startReply(item.id, item.reply)}
                        className="text-rewear-text shrink-0 cursor-pointer font-semibold hover:underline"
                      >
                        Edit
                      </button>
                    )}
                  </div>
                )}

                {canReply && !item.reply && !isEditing && (
                  <button
                    type="button"
                    onClick={() => startReply(item.id, null)}
                    className="border-rewear-border hover:bg-rewear-soft inline-flex min-h-9 cursor-pointer items-center border px-3 text-xs font-semibold transition"
                  >
                    Reply
                  </button>
                )}

                {canReply && isEditing && (
                  <div className="space-y-2 pt-1">
                    <textarea
                      rows={3}
                      maxLength={1000}
                      value={draft}
                      onChange={(e) => setDraft(item.id, e.target.value)}
                      placeholder="Write a reply to this buyer…"
                      className="border-rewear-border bg-rewear-surface focus:border-rewear-text w-full border p-3 text-sm outline-none"
                    />
                    {error && (
                      <p role="alert" className="text-destructive text-xs">
                        {error}
                      </p>
                    )}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isSubmitting || !draft.trim()}
                        onClick={() => submitReply(item.id)}
                        className="bg-rewear-accent text-rewear-text hover:bg-rewear-accent/90 inline-flex min-h-9 cursor-pointer items-center px-4 text-xs font-semibold disabled:opacity-50"
                      >
                        {isSubmitting ? 'Sending…' : 'Send reply'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="border-rewear-border hover:bg-rewear-soft inline-flex min-h-9 cursor-pointer items-center border px-3 text-xs font-semibold"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {summary.count > 0 && (
        <ListPagination
          page={page}
          totalPages={totalPages}
          isFetching={query.isFetching}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
