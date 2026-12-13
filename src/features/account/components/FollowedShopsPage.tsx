'use client';

import { useState } from 'react';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { CartLink } from '@/modules/cart/components/CartLink';
import {
  followedShopsQueryKey,
  shopFollowQueryKey,
} from '@/modules/shop-follows/query-keys';
import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  shopControllerFindFollowedShops,
  shopControllerUnfollow,
} from '@/shared/api/generated/shops/shops';
import { MarketplaceFooter } from '@/shared/components/marketplace/MarketplaceFooter';
import { MarketplaceHeader } from '@/shared/components/marketplace/MarketplaceHeader';
import { MobileNavigation } from '@/shared/components/marketplace/MobileNavigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

const PAGE_SIZE = 20;

export function FollowedShopsPage() {
  const { data: session, status } = useSession();
  const enabled = status === 'authenticated' && !session?.error;
  // Remount pagination and mutation state whenever the authenticated account changes.
  return (
    <FollowedShopsContent
      key={session?.user.id ?? status}
      userId={session?.user.id}
      enabled={enabled}
      loadingSession={status === 'loading'}
    />
  );
}

function FollowedShopsContent({
  userId,
  enabled,
  loadingSession,
}: {
  userId: string | undefined;
  enabled: boolean;
  loadingSession: boolean;
}) {
  const router = useRouter();
  const client = useQueryClient();
  const [pageNumber, setPageNumber] = useState(1);
  const query = useQuery({
    queryKey: [...followedShopsQueryKey(userId), pageNumber],
    queryFn: () =>
      shopControllerFindFollowedShops({ limit: PAGE_SIZE, page: pageNumber }),
    enabled,
  });
  const unfollow = useMutation({
    meta: { skipSuccessToast: true, skipErrorToast: true },
    mutationFn: (shopId: string) => shopControllerUnfollow(shopId),
    onSuccess: async (response, shopId) => {
      await client.cancelQueries({
        queryKey: shopFollowQueryKey(userId, shopId),
      });
      client.setQueryData(shopFollowQueryKey(userId, shopId), response);
      if (query.data?.data.data.length === 1 && pageNumber > 1)
        setPageNumber(pageNumber - 1);
      await client.invalidateQueries({
        queryKey: followedShopsQueryKey(userId),
      });
    },
  });
  const page = query.data?.data;
  const total = page?.meta.totalItems ?? page?.data.length ?? 0;
  const buttonClass =
    'border-rewear-border hover:bg-rewear-soft min-h-11 border px-4 text-sm font-semibold disabled:opacity-50';
  return (
    <div className="bg-rewear-surface text-rewear-text flex min-h-dvh flex-col">
      <MarketplaceHeader
        cartAction={<CartLink />}
        search=""
        onSearch={(value) =>
          router.push(`/products?search=${encodeURIComponent(value)}`)
        }
      />
      <main
        id="main-content"
        className="mx-auto w-full max-w-[1280px] flex-1 space-y-6 px-4 py-8 md:px-12 md:py-12"
      >
        <Link href="/account" className="text-sm underline underline-offset-4">
          Back to your account
        </Link>
        <div className="border-rewear-border space-y-2 border-b pb-6">
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
            Followed shops
          </h1>
          <p className="text-rewear-muted text-sm">
            Keep your favourite shops close. Visit a shop or manage who you
            follow.
          </p>
        </div>
        {loadingSession ? (
          <p role="status">Loading your account…</p>
        ) : !enabled ? (
          <p>
            Please{' '}
            <Link
              href="/login?callbackUrl=%2Faccount%2Ffollowed-shops"
              className="underline"
            >
              Sign in
            </Link>{' '}
            to view your followed shops.
          </p>
        ) : (
          <>
            {query.isPending ? (
              <p role="status">Loading followed shops…</p>
            ) : query.isError ? (
              <div role="alert" className="space-y-3">
                <p>Could not load your followed shops.</p>
                <button
                  type="button"
                  className={buttonClass}
                  onClick={() => void query.refetch()}
                >
                  Try again
                </button>
              </div>
            ) : (
              page && (
                <>
                  <p className="text-rewear-muted text-sm">
                    {total} {total === 1 ? 'shop' : 'shops'} followed
                  </p>
                  {page.data.length === 0 ? (
                    <div className="bg-rewear-soft space-y-4 p-8">
                      <p>You are not following any shops yet.</p>
                      <Link
                        href="/products"
                        className="inline-flex min-h-11 items-center underline"
                      >
                        Explore pieces
                      </Link>
                    </div>
                  ) : (
                    <ul className="grid gap-4 md:grid-cols-2">
                      {page.data.map((item) => (
                        <li
                          key={item.shopId}
                          className="border-rewear-border flex min-w-0 flex-wrap items-center justify-between gap-4 border p-5"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              aria-hidden="true"
                              className="bg-rewear-soft flex size-12 shrink-0 items-center justify-center text-xl font-semibold"
                            >
                              {item.shop.name.slice(0, 1).toUpperCase()}
                            </span>
                            <div className="min-w-0">
                              <Link
                                href={`/shops/${item.shopId}`}
                                className="font-semibold break-words underline-offset-4 hover:underline"
                              >
                                {item.shop.name}
                              </Link>
                              {item.shop.status !== 'ACTIVE' && (
                                <p className="text-rewear-muted text-xs">
                                  Shop currently unavailable
                                </p>
                              )}
                            </div>
                          </div>
                          <button
                            type="button"
                            aria-label={`Unfollow ${item.shop.name}`}
                            disabled={unfollow.isPending}
                            onClick={() => unfollow.mutate(item.shopId)}
                            className={buttonClass}
                          >
                            {unfollow.isPending &&
                            unfollow.variables === item.shopId
                              ? 'Unfollowing…'
                              : 'Unfollow'}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  {(pageNumber > 1 || page.links.next) && (
                    <nav
                      aria-label="Followed shops pagination"
                      className="flex flex-wrap items-center gap-3"
                    >
                      <button
                        type="button"
                        className={buttonClass}
                        disabled={
                          pageNumber === 1 ||
                          query.isFetching ||
                          unfollow.isPending
                        }
                        onClick={() =>
                          setPageNumber((page) => Math.max(1, page - 1))
                        }
                      >
                        Previous
                      </button>
                      <span className="text-sm">Page {pageNumber}</span>
                      <button
                        type="button"
                        className={buttonClass}
                        disabled={
                          !page.links.next ||
                          query.isFetching ||
                          unfollow.isPending
                        }
                        onClick={() => setPageNumber((page) => page + 1)}
                      >
                        Next
                      </button>
                    </nav>
                  )}
                </>
              )
            )}
            {unfollow.isError && (
              <p role="alert">
                Could not unfollow this shop.{' '}
                {getApiErrorMessage(unfollow.error)}
              </p>
            )}
          </>
        )}
      </main>
      <MarketplaceFooter showOnMobile />
      <MobileNavigation cartAction={<CartLink variant="tile" />} />
    </div>
  );
}
