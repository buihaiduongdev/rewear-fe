'use client';

import Link from 'next/link';

import { CartLink } from '@/modules/cart/components/CartLink';
import { getApiErrorMessage } from '@/shared/api/api-error';
import { MarketplaceFooter } from '@/shared/components/marketplace/MarketplaceFooter';
import { MarketplaceHeader } from '@/shared/components/marketplace/MarketplaceHeader';
import { MobileNavigation } from '@/shared/components/marketplace/MobileNavigation';

import { useFollowedShops } from '../hooks/use-followed-shops';

const BUTTON_CLASS =
  'border-rewear-border hover:bg-rewear-soft min-h-11 border px-4 text-sm font-semibold disabled:opacity-50';

export function FollowedShopsContent({
  userId,
  enabled,
  loadingSession,
}: {
  userId: string | undefined;
  enabled: boolean;
  loadingSession: boolean;
}) {
  const {
    pageNumber,
    setPageNumber,
    query,
    unfollow,
    page,
    total,
    handleSearch,
  } = useFollowedShops({ userId, enabled });

  return (
    <div className="bg-rewear-surface text-rewear-text flex min-h-dvh flex-col">
      <MarketplaceHeader
        cartAction={<CartLink />}
        search=""
        onSearch={handleSearch}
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
                  className={BUTTON_CLASS}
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
                            className={BUTTON_CLASS}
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
                        className={BUTTON_CLASS}
                        disabled={
                          pageNumber === 1 ||
                          query.isFetching ||
                          unfollow.isPending
                        }
                        onClick={() =>
                          setPageNumber((current) => Math.max(1, current - 1))
                        }
                      >
                        Previous
                      </button>
                      <span className="text-sm">Page {pageNumber}</span>
                      <button
                        type="button"
                        className={BUTTON_CLASS}
                        disabled={
                          !page.links.next ||
                          query.isFetching ||
                          unfollow.isPending
                        }
                        onClick={() => setPageNumber((current) => current + 1)}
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
