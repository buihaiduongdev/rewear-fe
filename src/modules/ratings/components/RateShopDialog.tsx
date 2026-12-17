'use client';

import { MediaPickerField } from '@/shared/components/ui/media-picker-field';
import { Star } from 'lucide-react';

import { useRateShop } from '../hooks/use-rate-shop';
import { REVIEW_MIME_TYPES } from '../rating-attachments';
import { ShopReviewsDrawer } from './ShopRatingSummary';
import { StarRow } from './StarRow';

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
    retainedAttachments,
    addFiles,
    removeFile,
    removeAttachment,
    isPending,
    handleSubmit,
  } = useRateShop({ orderId, shopId, enabled });

  if (!eligible) return null;

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className="border-rewear-text text-rewear-text hover:bg-rewear-text flex min-h-12 w-full items-center justify-center gap-2 border px-4 text-sm font-semibold transition hover:text-white"
      >
        <Star size={16} aria-hidden="true" />
        {existing ? `Edit rating (${existing.stars} / 5)` : 'Rate shop'}
      </button>

      <ShopReviewsDrawer
        open={open}
        onOpenChange={(next) => {
          if (!isPending) setOpen(next);
        }}
        shopId={shopId}
        shopName={shopName}
        closeDisabled={isPending}
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-5">

          <fieldset className="space-y-2">
            <legend className="sr-only">Rating (1 to 5 stars)</legend>
            <StarRow count={stars} size={24} onSelect={setStars} />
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
            <MediaPickerField
              id={`review-media-${orderId}`}
              label="Photos and videos (optional)"
              labelClassName="block text-sm font-semibold"
              accept={REVIEW_MIME_TYPES.join(',')}
              files={files}
              onFilesChange={addFiles}
              append
              onRemoveFile={removeFile}
              savedAttachments={retainedAttachments}
              onRemoveSaved={removeAttachment}
              hint="Up to 6 public attachments. Images up to 10 MB, videos up to 50 MB."
            />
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
      </ShopReviewsDrawer>
    </>
  );
}
