'use client';

import { Dialog, DialogContent } from '@/shared/components/ui/dialog';
import { Star } from 'lucide-react';

import { useRateShop } from '../hooks/use-rate-shop';
import { REVIEW_MIME_TYPES } from '../rating-attachments';

export function RateShopDialog({
  orderId,
  shopId,
  shopName,
  enabled,
}: {
  orderId: string;
  shopId: string;
  shopName: string;
  enabled: boolean;
}) {
  const {
    open,
    eligible,
    setOpen,
    handleOpen,
    stars,
    setStars,
    register,
    error,
    existing,
    files,
    retainedIds,
    addFiles,
    removeFile,
    removeAttachment,
    isPending,
    handleSubmit,
  } = useRateShop({ orderId, shopId, enabled });

  if (!eligible) return null;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!isPending) setOpen(next);
      }}
    >
      <button
        type="button"
        onClick={handleOpen}
        className="border-rewear-text text-rewear-text hover:bg-rewear-text flex min-h-12 w-full items-center justify-center gap-2 border px-4 text-sm font-semibold transition hover:text-white"
      >
        <Star size={16} aria-hidden="true" />
        {existing ? `Edit rating (${existing.stars} / 5)` : 'Rate shop'}
      </button>

      <DialogContent
        showCloseButton={false}
        className="bg-rewear-surface text-rewear-text border-rewear-border max-h-[90dvh] max-w-[480px] overflow-y-auto rounded-none border p-8 shadow-xl outline-none"
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          <button
            type="button"
            onClick={() => setOpen(false)}
            disabled={isPending}
            className="text-rewear-text hover:text-rewear-muted text-sm font-semibold"
          >
            Close ×
          </button>

          <div className="space-y-1">
            <h2 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em]">
              Rate {shopName}
            </h2>
            <p className="text-rewear-muted text-sm">
              Share your experience with item condition and packing.
            </p>
          </div>

          <fieldset className="space-y-2">
            <legend className="text-rewear-muted text-xs font-semibold">
              Rating (1 to 5 stars)
            </legend>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((value) => {
                const active = value <= stars;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`}
                    aria-pressed={stars === value}
                    onClick={() => setStars(value)}
                    className={`flex size-11 items-center justify-center border transition ${
                      active
                        ? 'border-rewear-text bg-rewear-accent text-rewear-text'
                        : 'border-rewear-border bg-rewear-soft text-rewear-muted'
                    }`}
                  >
                    <Star
                      size={18}
                      fill={active ? 'currentColor' : 'none'}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="bg-rewear-soft space-y-1 p-3.5">
            <label
              htmlFor="shop-review-comment"
              className="text-rewear-muted block text-xs font-semibold"
            >
              Review comment (optional)
            </label>
            <textarea
              id="shop-review-comment"
              rows={3}
              maxLength={5000}
              {...register('comment')}
              placeholder="Accurate measurements, clean condition, fast dispatch…"
              className="w-full resize-none bg-transparent text-sm outline-none"
            />
          </div>

          <fieldset disabled={isPending} className="space-y-2">
            <label
              htmlFor={`review-media-${orderId}`}
              className="block text-sm font-semibold"
            >
              Photos and videos (optional)
            </label>
            <input
              id={`review-media-${orderId}`}
              type="file"
              accept={REVIEW_MIME_TYPES.join(',')}
              multiple
              className="block w-full text-sm"
              onChange={(event) => {
                addFiles(Array.from(event.currentTarget.files ?? []));
                event.currentTarget.value = '';
              }}
            />
            <p className="text-rewear-muted text-xs">
              Up to 6 public attachments. Images up to 10 MB, videos up to 50
              MB.
            </p>
            {retainedIds.length + files.length > 0 && (
              <ul className="space-y-1 text-sm">
                {retainedIds.map((id, index) => (
                  <li
                    key={id}
                    className="flex items-center justify-between gap-3"
                  >
                    <span>Saved attachment {index + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeAttachment(id)}
                      className="underline"
                    >
                      Remove{' '}
                      <span className="sr-only">
                        saved attachment {index + 1}
                      </span>
                    </button>
                  </li>
                ))}
                {files.map((file, index) => (
                  <li
                    key={`${file.name}-${index}`}
                    className="flex items-center justify-between gap-3"
                  >
                    <span className="min-w-0 truncate">{file.name}</span>
                    <button
                      type="button"
                      onClick={() => removeFile(index)}
                      className="underline"
                    >
                      Remove <span className="sr-only">{file.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </fieldset>

          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="bg-rewear-accent text-rewear-text hover:bg-rewear-accent/90 h-12 w-full text-sm font-semibold transition disabled:opacity-50"
          >
            {isPending
              ? 'Saving rating…'
              : existing
                ? 'Update rating'
                : 'Submit rating'}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
