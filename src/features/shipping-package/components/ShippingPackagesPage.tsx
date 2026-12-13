'use client';

import { useState } from 'react';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { CartLink } from '@/modules/cart/components/CartLink';
import { useShopMemberships } from '@/modules/shop/hooks/use-shop-memberships';
import { getApiErrorMessage } from '@/shared/api/api-error';
import { useModerationControllerSubmit } from '@/shared/api/query-generated/moderation/moderation';
import {
  useProductControllerFindManaged,
  useProductControllerFindMine,
} from '@/shared/api/query-generated/products/products';
import { MarketplaceHeader } from '@/shared/components/marketplace/MarketplaceHeader';
import { useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

import { PackageForm } from './PackageForm';

const labels: Record<string, string> = {
  DRAFT: 'Draft',
  PENDING_REVIEW: 'Pending review',
  ACTIVE: 'Published',
  INACTIVE: 'Inactive',
  HELD: 'Reserved',
  SOLD: 'Sold',
  SUSPENDED: 'Suspended',
};
export function ShippingPackagesPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const client = useQueryClient();
  const [page, setPage] = useState(1);
  const [id, setId] = useState('');
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState('');
  const authenticated = status === 'authenticated' && !session?.error;
  const memberships = useShopMemberships(authenticated, session?.user.id);
  const shopId = memberships.data?.data?.shopId;
  const enabled = authenticated && Boolean(shopId);
  const request = { headers: { 'X-Shop-Id': shopId } };
  const listingsKey = ['seller-my-products', shopId];
  const listings = useProductControllerFindMine(
    { page, limit: 20 },
    {
      request,
      query: { enabled, queryKey: [...listingsKey, page] },
    },
  );
  const detailKey = ['seller-package', shopId, id];
  const details = useProductControllerFindManaged(id, {
    request,
    query: { enabled: enabled && !!id, queryKey: detailKey, retry: false },
  });
  const submit = useModerationControllerSubmit({
    request,
    mutation: {
      onMutate: () => client.cancelQueries({ queryKey: detailKey }),
      onError: () => {
        void details.refetch();
      },
      meta: { skipSuccessToast: true, skipErrorToast: true },
    },
  });
  const product = details.data?.data;
  const error =
    memberships.error || listings.error || details.error || submit.error;
  const select = (next: string) => {
    setId(next);
    setDirty(false);
    setMessage('');
    submit.reset();
  };
  return (
    <div className="bg-rewear-surface text-rewear-text min-h-dvh">
      <MarketplaceHeader
        search=""
        cartAction={<CartLink />}
        onSearch={(value) =>
          router.push(`/products?search=${encodeURIComponent(value)}`)
        }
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
              onClick={() => {
                if (!shopId) void memberships.refetch();
                if (enabled) void listings.refetch();
                if (enabled && id) void details.refetch();
              }}
            >
              Try again
            </button>
          </div>
        )}
        {authenticated && memberships.isSuccess && !shopId && (
          <p>Open a shop before managing listing packages.</p>
        )}
        {authenticated &&
          (memberships.isPending || (enabled && listings.isPending)) && (
            <p role="status">Loading your listings…</p>
          )}
        {listings.data?.data.data.length === 0 && (
          <p>No listings on this page.</p>
        )}
        <label className="bg-rewear-soft block space-y-2 rounded-lg px-4 py-3">
          <span className="block text-sm font-semibold">Your listing</span>
          <select
            aria-label="Your listing"
            className="h-6 w-full min-w-0 bg-transparent text-base leading-6"
            value={id}
            onChange={(e) => select(e.target.value)}
            disabled={saving || submit.isPending || listings.isPending}
          >
            <option value="">Choose a listing</option>
            {listings.data?.data.data.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title ?? 'Untitled listing'} · {labels[item.status]}
              </option>
            ))}
          </select>
        </label>
        {listings.data && (
          <nav aria-label="Listing pages" className="flex items-center gap-6">
            <button
              type="button"
              className="min-h-11 font-semibold disabled:opacity-40"
              disabled={saving || submit.isPending || page <= 1}
              onClick={() => {
                select('');
                setPage(page - 1);
              }}
            >
              Previous
            </button>
            <span>
              Page {page} of{' '}
              {Math.max(1, listings.data.data.meta.totalPages ?? 1)}
            </span>
            <button
              type="button"
              className="min-h-11 font-semibold disabled:opacity-40"
              disabled={
                saving ||
                submit.isPending ||
                page >= (listings.data.data.meta.totalPages ?? 1)
              }
              onClick={() => {
                select('');
                setPage(page + 1);
              }}
            >
              Next
            </button>
          </nav>
        )}
        {message && <p role="status">{message}</p>}
        {id && details.isPending && (
          <p role="status">Loading package details…</p>
        )}
        {product && shopId && (
          <section className="space-y-6">
            <div>
              <h2 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em]">
                {product.title ?? 'Untitled listing'}
              </h2>
              <p className="mt-2">Status: {labels[product.status]}</p>
            </div>
            <PackageForm
              key={`${product.id}:${product.status}`}
              product={product}
              shopId={shopId}
              onDirty={() => {
                setDirty(true);
                setMessage('');
              }}
              disabled={submit.isPending}
              onBeforeSave={() => client.cancelQueries({ queryKey: detailKey })}
              onSaving={setSaving}
              onSaved={(response) => {
                client.setQueryData(detailKey, response);
                void client.invalidateQueries({
                  queryKey: listingsKey,
                });
                setDirty(false);
                setMessage('Package details saved.');
              }}
              onRefresh={() => {
                void details.refetch();
              }}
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
                    submit.isPending ||
                    !product.shippingPackage
                  }
                  onClick={() =>
                    submit.mutate(
                      { productId: id },
                      {
                        onSuccess: () => {
                          void details.refetch();
                          void client.invalidateQueries({
                            queryKey: listingsKey,
                          });
                          setMessage('Listing submitted for review.');
                        },
                      },
                    )
                  }
                >
                  {submit.isPending
                    ? 'Submitting…'
                    : 'Submit listing for review'}
                </button>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
