'use client';

import { Star } from 'lucide-react';

import { useSellerReviews } from '../hooks/use-seller-reviews';

export function SellerReviewsSection({
  shopId,
  enabled,
}: {
  shopId?: string;
  enabled: boolean;
}) {
  const {
    query,
    editingId,
    setEditingId,
    drafts,
    setDraft,
    error,
    isSubmitting,
    startReply,
    submitReply,
  } = useSellerReviews(shopId, enabled);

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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em]">
          Reviews
        </h2>
        <div className="bg-rewear-soft flex items-center gap-3 px-4 py-2 text-sm">
          <Star
            size={15}
            fill="#c3f832"
            className="text-[#4d7c0f]"
            aria-hidden="true"
          />
          <span className="font-mono font-semibold">
            {summary.average !== null ? summary.average.toFixed(1) : '—'}
          </span>
          <span className="text-rewear-muted text-xs font-semibold">
            ({summary.count} {summary.count === 1 ? 'review' : 'reviews'})
          </span>
        </div>
      </div>

      {ratings.length === 0 ? (
        <p className="text-rewear-muted border-rewear-border border p-6 text-sm">
          No buyer reviews yet.
        </p>
      ) : (
        <ul className="divide-rewear-border border-rewear-border divide-y border">
          {ratings.map((item) => {
            const isEditing = editingId === item.id;
            const draft = drafts[item.id] ?? '';
            return (
              <li key={item.id} className="space-y-3 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex items-center gap-0.5">
                      {Array.from({ length: 5 }, (_, index) => {
                        const filled = index < item.stars;
                        return (
                          <Star
                            key={index}
                            size={13}
                            fill={filled ? '#c3f832' : 'none'}
                            className={
                              filled ? 'text-[#4d7c0f]' : 'text-rewear-border'
                            }
                            aria-hidden="true"
                          />
                        );
                      })}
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

                {item.reply && !isEditing && (
                  <div className="border-rewear-text bg-rewear-soft/70 flex items-start justify-between gap-4 border-l-2 py-2.5 pr-3 pl-3.5 text-xs leading-5">
                    <p className="text-rewear-muted">{item.reply}</p>
                    <button
                      type="button"
                      onClick={() => startReply(item.id, item.reply)}
                      className="text-rewear-text shrink-0 cursor-pointer font-semibold hover:underline"
                    >
                      Edit
                    </button>
                  </div>
                )}

                {!item.reply && !isEditing && (
                  <button
                    type="button"
                    onClick={() => startReply(item.id, null)}
                    className="border-rewear-border hover:bg-rewear-soft inline-flex min-h-9 cursor-pointer items-center border px-3 text-xs font-semibold transition"
                  >
                    Reply
                  </button>
                )}

                {isEditing && (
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
    </div>
  );
}
