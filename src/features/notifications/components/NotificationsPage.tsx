'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { CartLink } from '@/modules/cart/components/CartLink';
import { MarketplaceFooter } from '@/shared/components/marketplace/MarketplaceFooter';
import { MarketplaceHeader } from '@/shared/components/marketplace/MarketplaceHeader';
import { MobileNavigation } from '@/shared/components/marketplace/MobileNavigation';
import { resolveNotificationHref } from '@/shared/utils/notification.util';
import { Bell, CheckCheck } from 'lucide-react';

import {
  type NotificationFilter,
  useNotificationsPage,
} from '../hooks/use-notifications-page';

export function NotificationsPage() {
  const router = useRouter();
  const {
    enabled,
    authLoading,
    filter,
    setFilter,
    page,
    setPage,
    totalPages,
    unreadCount,
    items,
    isPending,
    isError,
    isFetching,
    refetch,
    isMarkingAll,
    markAllRead,
    markAsRead,
    handleSelectItem,
  } = useNotificationsPage();

  const filters: { value: NotificationFilter; label: string }[] = [
    { value: 'all', label: 'All' },
    {
      value: 'unread',
      label: unreadCount > 0 ? `Unread (${unreadCount})` : 'Unread',
    },
  ];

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
        className="mx-auto w-full max-w-[960px] flex-1 px-4 pt-6 pb-12 md:px-12 md:py-12"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Bell size={24} className="text-rewear-text" aria-hidden="true" />
            <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] md:text-[36px] md:leading-[42px]">
              Notifications
            </h1>
          </div>
          {unreadCount > 0 && (
            <button
              type="button"
              disabled={isMarkingAll}
              onClick={markAllRead}
              className="bg-rewear-soft hover:bg-rewear-border/60 inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-md px-3.5 text-sm font-semibold transition-colors disabled:opacity-50"
            >
              <CheckCheck size={16} aria-hidden="true" />
              Mark all read
            </button>
          )}
        </div>

        <nav
          aria-label="Filter notifications"
          className="mt-6 flex items-center gap-2"
        >
          {filters.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={filter === option.value}
              onClick={() => setFilter(option.value)}
              className={`min-h-10 cursor-pointer rounded-md px-4 text-sm font-semibold transition-colors ${
                filter === option.value
                  ? 'bg-rewear-text text-white'
                  : 'bg-rewear-soft text-rewear-text hover:opacity-80'
              }`}
            >
              {option.label}
            </button>
          ))}
        </nav>

        <div className="mt-6">
          {authLoading ? (
            <p role="status" className="text-rewear-muted py-10 text-sm">
              Loading notifications…
            </p>
          ) : !enabled ? (
            <p role="alert" className="py-10 text-sm">
              Your session has expired.{' '}
              <Link href="/login?callbackUrl=%2Fnotifications" className="underline">
                Sign in again
              </Link>{' '}
              to view notifications.
            </p>
          ) : isPending ? (
            <p role="status" className="text-rewear-muted py-10 text-sm">
              Loading notifications…
            </p>
          ) : isError ? (
            <div role="alert" className="space-y-3 py-10 text-sm">
              <p>Could not load notifications.</p>
              <button
                type="button"
                className="cursor-pointer font-semibold underline"
                onClick={refetch}
              >
                Try again
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="bg-rewear-soft rounded-lg p-8 text-sm">
              <p className="font-medium">
                {filter === 'unread'
                  ? 'You are all caught up — no unread notifications.'
                  : 'No notifications yet.'}
              </p>
            </div>
          ) : (
            <ul className="border-rewear-border divide-rewear-border divide-y overflow-hidden rounded-lg border">
              {items.map((item) => {
                const hasLink = Boolean(resolveNotificationHref(item));
                return (
                  <li
                    key={item.id}
                    className={`transition-colors ${
                      item.isRead ? 'bg-rewear-surface' : 'bg-rewear-soft/50'
                    }`}
                  >
                    <div className="flex items-start gap-3 px-4 py-4 sm:px-6">
                      <span
                        aria-hidden="true"
                        className={`mt-1.5 size-2.5 shrink-0 rounded-full ${
                          item.isRead ? 'bg-transparent' : 'bg-rewear-text'
                        }`}
                      />
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <button
                          type="button"
                          onClick={() => handleSelectItem(item)}
                          className={`block w-full text-left ${
                            hasLink ? 'cursor-pointer hover:underline' : 'cursor-default'
                          }`}
                        >
                          <p className="text-sm font-semibold">{item.title}</p>
                        </button>
                        <p className="text-rewear-muted text-sm leading-relaxed whitespace-pre-line">
                          {item.body}
                        </p>
                        <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
                          <time className="text-rewear-muted">
                            {new Date(item.createdAt).toLocaleString()}
                          </time>
                          {!item.isRead && (
                            <button
                              type="button"
                              onClick={() => markAsRead(item.id)}
                              className="text-rewear-text cursor-pointer font-semibold hover:underline"
                            >
                              Mark read
                            </button>
                          )}
                          {hasLink && (
                            <button
                              type="button"
                              onClick={() => handleSelectItem(item)}
                              className="text-rewear-muted hover:text-rewear-text cursor-pointer font-semibold hover:underline"
                            >
                              Open details →
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {enabled && !isPending && !isError && totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between gap-4 text-sm">
            <button
              type="button"
              disabled={page <= 1 || isFetching}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="border-rewear-border hover:bg-rewear-soft min-h-10 cursor-pointer rounded-md border px-4 font-semibold disabled:cursor-not-allowed disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-rewear-muted">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages || isFetching}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="border-rewear-border hover:bg-rewear-soft min-h-10 cursor-pointer rounded-md border px-4 font-semibold disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </main>
      <MarketplaceFooter />
      <MobileNavigation active="home" cartAction={<CartLink />} />
    </div>
  );
}
