'use client';

import Link from 'next/link';

import { CartLink } from '@/modules/cart/components/CartLink';
import { getApiErrorMessage } from '@/shared/api/api-error';
import { MarketplaceHeader } from '@/shared/components/marketplace/MarketplaceHeader';

import { useShippingPackagesPage } from '../hooks/use-shipping-packages-page';
import { PackageForm } from './PackageForm';
import { PackageListingSelector } from './PackageListingSelector';

const STATUS_LABELS: Record<string, string> = {
  DRAFT: 'Draft',
  PENDING_REVIEW: 'Pending review',
  ACTIVE: 'Published',
  INACTIVE: 'Inactive',
  HELD: 'Reserved',
  SOLD: 'Sold',
  SUSPENDED: 'Suspended',
};

export function ShippingPackagesPage() {
  const {
    shopId,
    page,
    id,
    saving,
    setSaving,
    dirty,
    message,
    error,
    noShop,
    isLoadingListings,
    isListingsPending,
    listingsData,
    isDetailsPending,
    product,
    isSubmitting,
    selectListing,
    retryAll,
    handlePageChange,
    handlePackageDirty,
    handleBeforeSave,
    handlePackageSaved,
    handleRefreshDetails,
    handleSubmitForReview,
    handleSearch,
  } = useShippingPackagesPage();

  return (
    <div className="bg-rewear-surface text-rewear-text min-h-dvh">
      <MarketplaceHeader
        search=""
        cartAction={<CartLink />}
        onSearch={handleSearch}
      />
      <main
        id="main-content"
        className="mx-auto max-w-[1280px] space-y-6 px-4 py-6 md:space-y-8 md:px-12 md:py-12"
      >
        <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] md:text-[40px] md:leading-[46px]">
          Listing packages
        </h1>
        <Link
          href="/selling/pickup"
          className="inline-flex min-h-11 items-center text-sm font-semibold underline"
        >
          Pickup address
        </Link>
        <p>
          Choose a listing you own, then enter its packed weight and outer
          dimensions.
        </p>
        {!!error && (
          <div role="alert">
            <p>{getApiErrorMessage(error)}</p>
            <button
              type="button"
              className="min-h-11 underline"
              onClick={retryAll}
            >
              Try again
            </button>
          </div>
        )}
        {noShop && <p>Open a shop before managing listing packages.</p>}
        {isLoadingListings && (
          <p role="status">Loading your listings…</p>
        )}
        <PackageListingSelector
          id={id}
          page={page}
          disabled={saving || isSubmitting}
          isPending={isListingsPending}
          listingsData={listingsData}
          statusLabels={STATUS_LABELS}
          onSelect={selectListing}
          onPageChange={handlePageChange}
        />
        {message && <p role="status">{message}</p>}
        {isDetailsPending && <p role="status">Loading package details…</p>}
        {product && shopId && (
          <section className="space-y-6">
            <div>
              <h2 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em]">
                {product.title ?? 'Untitled listing'}
              </h2>
              <p className="mt-2">Status: {STATUS_LABELS[product.status]}</p>
            </div>
            <PackageForm
              key={`${product.id}:${product.status}`}
              product={product}
              shopId={shopId}
              onDirty={handlePackageDirty}
              disabled={isSubmitting}
              onBeforeSave={handleBeforeSave}
              onSaving={setSaving}
              onSaved={handlePackageSaved}
              onRefresh={handleRefreshDetails}
            />
            {product.status === 'DRAFT' && (
              <div className="space-y-3">
                <p>
                  Once the listing details and photos are complete, submit it
                  for review.
                </p>
                <button
                  type="button"
                  className="bg-rewear-soft min-h-12 px-5 text-sm font-semibold disabled:opacity-50"
                  disabled={
                    saving ||
                    dirty ||
                    isSubmitting ||
                    !product.shippingPackage
                  }
                  onClick={handleSubmitForReview}
                >
                  {isSubmitting ? 'Submitting…' : 'Submit listing for review'}
                </button>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
