'use client';

import Link from 'next/link';

import { CartLink } from '@/modules/cart/components/CartLink';
import { ShopReviewRank } from '@/modules/ratings/components/ShopReviewRank';
import { ReportViolationDialog } from '@/modules/reports/components/ReportViolationDialog';
import { FollowShopButton } from '@/modules/shop-follows/components/FollowShopButton';
import { MarketplaceFooter } from '@/shared/components/marketplace/MarketplaceFooter';
import { MarketplaceHeader } from '@/shared/components/marketplace/MarketplaceHeader';
import { MobileNavigation } from '@/shared/components/marketplace/MobileNavigation';
import { ProductCard } from '@/shared/components/marketplace/ProductCard';
import { ShopAvatar } from '@/shared/components/marketplace/ShopAvatar';
import { BadgeCheck, Star, Store } from 'lucide-react';

import { useShopStorefront } from '../hooks/use-shop-storefront';
import { ShopReviewsSection } from './ShopReviewsSection';

export function ShopStorefrontPage({ shopId }: { shopId: string }) {
  const {
    page,
    setPage,
    shop,
    shopLogo,
    ownerVerified,
    joinedLabel,
    isShopPending,
    isShopError,
    products,
    totalItems,
    totalPages,
    isProductsPending,
    isProductsError,
    isProductsFetching,
    refetchProducts,
    ratingSummary,
    isRatingsError,
    reviews,
    handleSearch,
  } = useShopStorefront(shopId);

  return (
    <div className="bg-rewear-surface text-rewear-text flex min-h-dvh flex-col">
      <MarketplaceHeader
        cartAction={<CartLink />}
        search=""
        onSearch={handleSearch}
      />

      <main
        id="main-content"
        className="mx-auto w-full max-w-[1536px] flex-1 space-y-12 px-4 py-8 md:px-12 md:py-12"
      >
        {isShopPending ? (
          <div className="space-y-6" role="status">
            <div className="bg-rewear-soft h-36 w-full animate-pulse" />
            <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="bg-rewear-soft aspect-[278/348] w-full animate-pulse"
                />
              ))}
            </div>
          </div>
        ) : isShopError || !shop ? (
          <div className="mx-auto max-w-xl py-16 text-center">
            <div className="bg-rewear-soft text-rewear-muted mx-auto mb-4 inline-flex size-16 items-center justify-center rounded-full">
              <Store size={28} />
            </div>
            <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em]">
              Shop not found
            </h1>
            <p className="text-rewear-muted mt-2 text-sm">
              This boutique may be closed or the link is no longer valid.
            </p>
            <div className="mt-6">
              <Link
                href="/products"
                className="bg-rewear-accent text-rewear-text hover:bg-rewear-accent/90 inline-flex min-h-11 items-center px-6 text-sm font-semibold"
              >
                Explore catalog
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Editorial Shop Header */}
            <section
              aria-labelledby="shop-name-heading"
              className="border-rewear-border flex flex-col justify-between gap-8 border-b pb-10 md:flex-row md:items-end"
            >
              <div className="flex items-start gap-5">
                <ShopAvatar name={shop.name} logoUrl={shopLogo} size="xl" />

                <div className="min-w-0 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-3">
                    <h1
                      id="shop-name-heading"
                      className="text-[32px] leading-[38px] font-semibold tracking-[-0.02em] md:text-[40px] md:leading-[46px]"
                    >
                      {shop.name}
                    </h1>
                    {ownerVerified && (
                      <details className="relative shrink-0">
                        <summary
                          aria-label="Shop owner verified"
                          className="flex size-9 cursor-pointer list-none items-center justify-center rounded-full bg-sky-50 text-sky-800 hover:bg-sky-100 focus-visible:ring-2 focus-visible:ring-sky-600 [&::-webkit-details-marker]:hidden"
                        >
                          <BadgeCheck size={20} aria-hidden="true" />
                        </summary>
                        <p className="border-rewear-border bg-rewear-surface text-rewear-text absolute top-full left-0 z-10 mt-2 w-max rounded-md border px-3 py-2 text-xs font-semibold shadow-sm max-sm:right-0 max-sm:left-auto">
                          Shop owner verified
                        </p>
                      </details>
                    )}
                  </div>

                  {shop.description && (
                    <p className="text-rewear-muted max-w-[65ch] text-base leading-6">
                      {shop.description}
                    </p>
                  )}

                  <div className="text-rewear-muted flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                    <span>
                      <strong className="text-rewear-text font-semibold">
                        {totalItems}
                      </strong>{' '}
                      {totalItems === 1 ? 'listing' : 'listings'}
                    </span>
                    {ratingSummary && ratingSummary.count > 0 ? (
                      <span className="inline-flex flex-wrap items-center gap-2">
                        <Star
                          size={14}
                          className="fill-rewear-text text-rewear-text"
                          aria-hidden="true"
                        />
                        <strong className="text-rewear-text font-semibold">
                          {ratingSummary.average?.toFixed(1)}
                        </strong>
                        <span>
                          ({ratingSummary.count}{' '}
                          {ratingSummary.count === 1 ? 'review' : 'reviews'})
                        </span>
                        <ShopReviewRank summary={ratingSummary} />
                      </span>
                    ) : (
                      <span>
                        {ratingSummary
                          ? 'No reviews yet'
                          : isRatingsError
                            ? 'Reviews unavailable'
                            : 'Loading reviews...'}
                      </span>
                    )}
                    {joinedLabel && <span>Joined {joinedLabel}</span>}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <FollowShopButton
                  shopId={shop.id}
                  shopName={shop.name}
                  variant="accent"
                />
                <ReportViolationDialog shopId={shop.id} />
              </div>
            </section>

            {/* Active Listings Grid */}
            <section
              aria-labelledby="shop-listings-heading"
              className="space-y-6"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <h2
                  id="shop-listings-heading"
                  className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em]"
                >
                  Available pieces
                </h2>
                <span className="text-rewear-muted font-mono text-xs">
                  {totalItems} {totalItems === 1 ? 'piece' : 'pieces'}
                </span>
              </div>

              {isProductsPending ? (
                <div
                  className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4 md:gap-x-6 md:gap-y-8"
                  role="status"
                >
                  {Array.from({ length: 4 }).map((_, index) => (
                    <div
                      key={index}
                      className="bg-rewear-soft aspect-[278/348] w-full animate-pulse"
                    />
                  ))}
                </div>
              ) : isProductsError ? (
                <div
                  role="alert"
                  className="bg-rewear-soft space-y-3 p-8 text-center text-sm"
                >
                  <p className="font-semibold">
                    Could not load this shop&apos;s pieces.
                  </p>
                  <button
                    type="button"
                    onClick={refetchProducts}
                    className="min-h-11 cursor-pointer font-semibold underline"
                  >
                    Retry
                  </button>
                </div>
              ) : products.length === 0 ? (
                <div className="bg-rewear-soft space-y-2 p-8 text-center">
                  <p className="text-base font-semibold">
                    No active pieces right now
                  </p>
                  <p className="text-rewear-muted text-sm">
                    Follow this shop to catch new arrivals when they drop.
                  </p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4 md:gap-x-6 md:gap-y-8">
                    {products.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>

                  {totalPages > 1 && (
                    <nav
                      aria-label="Shop listings pagination"
                      className="border-rewear-border flex items-center justify-between border-t pt-6 text-sm font-semibold"
                    >
                      <button
                        type="button"
                        disabled={page <= 1 || isProductsFetching}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className="min-h-11 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Previous
                      </button>
                      <span className="text-rewear-muted font-mono text-xs">
                        Page {page} of {totalPages}
                      </span>
                      <button
                        type="button"
                        disabled={page >= totalPages || isProductsFetching}
                        onClick={() =>
                          setPage((p) => Math.min(totalPages, p + 1))
                        }
                        className="min-h-11 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Next
                      </button>
                    </nav>
                  )}
                </>
              )}
            </section>

            <ShopReviewsSection
              shopName={shop.name}
              reviews={reviews}
              ratingSummary={ratingSummary}
            />
          </>
        )}
      </main>

      <MarketplaceFooter showOnMobile />
      <MobileNavigation
        cartAction={
          <CartLink className="bg-rewear-soft flex min-h-11 items-center justify-center px-2 text-center" />
        }
      />
    </div>
  );
}
