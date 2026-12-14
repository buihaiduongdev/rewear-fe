'use client';

import Link from 'next/link';

import { Bookmark } from 'lucide-react';

import { useSaveToWishlist } from '../hooks/use-save-to-wishlist';

export function SaveToWishlistButton({
  productId,
  className,
}: {
  productId: string;
  className?: string;
}) {
  const { isAuthenticated, loginCallbackUrl, isSaved, isPending, toggle } =
    useSaveToWishlist(productId);

  if (!isAuthenticated) {
    return (
      <Link
        href={`/login?callbackUrl=${encodeURIComponent(loginCallbackUrl)}`}
        className={
          className ??
          'border-rewear-border text-rewear-text hover:bg-rewear-soft flex h-[52px] w-full items-center justify-center gap-2 border bg-white px-5 text-sm font-semibold'
        }
      >
        <Bookmark className="size-4" />
        <span>Save for later</span>
      </Link>
    );
  }

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={toggle}
      className={
        className ??
        `flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 border text-sm font-semibold transition-colors ${
          isSaved
            ? 'border-rewear-text bg-rewear-text hover:bg-rewear-text/90 text-white'
            : 'border-rewear-border text-rewear-text hover:bg-rewear-soft bg-white'
        } disabled:opacity-50`
      }
    >
      <Bookmark
        className={`size-4 ${isSaved ? 'fill-current text-white' : ''}`}
      />
      <span>
        {isPending
          ? 'Updating…'
          : isSaved
            ? 'Saved for later'
            : 'Save for later'}
      </span>
    </button>
  );
}
