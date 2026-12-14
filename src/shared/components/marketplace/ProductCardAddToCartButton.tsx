'use client';

import type { MouseEvent } from 'react';

import { Check, Loader2, ShoppingBag } from 'lucide-react';

export function ProductCardAddToCartButton({
  isInCart,
  isPending,
  onClick,
}: {
  isInCart: boolean;
  isPending: boolean;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
}) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-center bg-gradient-to-t from-black/45 via-black/10 to-transparent p-3 pt-10 opacity-0 transition-all duration-200 md:group-hover:pointer-events-auto md:group-hover:opacity-100 md:focus-within:pointer-events-auto md:focus-within:opacity-100">
      <button
        type="button"
        disabled={isInCart || isPending}
        onClick={onClick}
        aria-label={isInCart ? 'In cart' : 'Add to cart'}
        className="bg-rewear-surface text-rewear-text hover:bg-rewear-text disabled:hover:bg-rewear-surface disabled:hover:text-rewear-text flex h-9 w-full translate-y-2 cursor-pointer items-center justify-center gap-1.5 px-3 text-xs font-semibold tracking-wide transition-all duration-200 hover:text-white disabled:cursor-default disabled:opacity-90 md:group-hover:translate-y-0 md:focus-within:translate-y-0"
      >
        {isPending ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            <span>Adding...</span>
          </>
        ) : isInCart ? (
          <>
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>In cart</span>
          </>
        ) : (
          <>
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>+ Add to cart</span>
          </>
        )}
      </button>
    </div>
  );
}
