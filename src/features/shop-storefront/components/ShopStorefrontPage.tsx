'use client';

import { useState } from 'react';

import Link from 'next/link';

import { CartLink } from '@/modules/cart/components/CartLink';
import { ShopRatingSummary } from '@/modules/ratings/components/ShopRatingSummary';
import { ReportViolationDialog } from '@/modules/reports/components/ReportViolationDialog';
import { FollowShopButton } from '@/modules/shop-follows/components/FollowShopButton';
import { ListPagination } from '@/shared/components/marketplace/ListPagination';
import { MarketplaceFooter } from '@/shared/components/marketplace/MarketplaceFooter';
import { MarketplaceHeader } from '@/shared/components/marketplace/MarketplaceHeader';
import { MobileNavigation } from '@/shared/components/marketplace/MobileNavigation';
import { ProductCard } from '@/shared/components/marketplace/ProductCard';
import { ShopAvatar } from '@/shared/components/marketplace/ShopAvatar';
import { VerifiedShopBadge } from '@/shared/components/marketplace/VerifiedShopBadge';
import { MapPin, Store } from 'lucide-react';

import { useShopStorefront } from '../hooks/use-shop-storefront';

export function ShopStorefrontPage({ shopId }: { shopId: string }) {
  const [activeTab, setActiveTab] = useState<'listings' | 'about'>('listings');
  const {
    page,
    setPage,
    shop,
    shopLogo,
    ownerVerified,
    followerCount,
    location,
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

                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1
                      id="shop-name-heading"
                      className="text-[32px] leading-[38px] font-semibold tracking-[-0.02em] md:text-[40px] md:leading-[46px]"
                    >
                      {shop.name}
                    </h1>
                    {ownerVerified && <VerifiedShopBadge size={22} />}
                  </div>

                  <div className="text-rewear-muted flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                    <span>
                      <strong className="text-rewear-text font-semibold">
                        {followerCount}
                      </strong>{' '}
                      {followerCount === 1 ? 'follower' : 'followers'}
                    </span>
                    <ShopRatingSummary
                      shopId={shop.id}
                      shopName={shop.name}
                      ownerVerified={ownerVerified}
                    />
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

            {/* Storefront Tabs */}
            <div className="space-y-6">
              <div
                role="tablist"
                aria-label="Shop sections"
                className="border-rewear-border flex items-center gap-6 border-b"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'listings'}
                  onClick={() => setActiveTab('listings')}
                  className={`-mb-px cursor-pointer border-b-2 pb-3 text-sm font-semibold transition ${
                    activeTab === 'listings'
                      ? 'border-rewear-text text-rewear-text'
                      : 'text-rewear-muted hover:text-rewear-text border-transparent'
                  }`}
                >
                  Listings ({totalItems})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'about'}
                  onClick={() => setActiveTab('about')}
                  className={`-mb-px cursor-pointer border-b-2 pb-3 text-sm font-semibold transition ${
                    activeTab === 'about'
                      ? 'border-rewear-text text-rewear-text'
                      : 'text-rewear-muted hover:text-rewear-text border-transparent'
                  }`}
                >
                  About
                </button>
              </div>

              {activeTab === 'listings' ? (
                <section aria-label="Shop listings" className="space-y-6">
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
                        <ListPagination
                          page={page}
                          totalPages={totalPages}
                          isFetching={isProductsFetching}
                          onPageChange={setPage}
                          className="border-rewear-border border-t pt-6"
                        />
                      )}
                    </>
                  )}
                </section>
              ) : (
                <section
                  aria-label={`About ${shop.name}`}
                  className="bg-rewear-soft/60 max-w-2xl space-y-5 p-6"
                >
                  {shop.description ? (
                    <p className="text-rewear-text text-sm leading-6">
                      {shop.description}
                    </p>
                  ) : (
                    <p className="text-rewear-muted text-sm">
                      No shop description provided yet.
                    </p>
                  )}
                  <dl className="border-rewear-border grid gap-3 border-t pt-4 text-xs sm:grid-cols-2">
                    {location && (
                      <div className="space-y-1">
                        <dt className="text-rewear-muted font-semibold">
                          Ships from
                        </dt>
                        <dd className="text-rewear-text inline-flex items-center gap-1.5 font-medium">
                          <MapPin size={13} aria-hidden="true" />
                          {location}
                        </dd>
                      </div>
                    )}
                    {joinedLabel && (
                      <div className="space-y-1">
                        <dt className="text-rewear-muted font-semibold">
                          Joined
                        </dt>
                        <dd className="text-rewear-text font-medium">
                          {joinedLabel}
                        </dd>
                      </div>
                    )}
                  </dl>
                </section>
              )}
            </div>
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
