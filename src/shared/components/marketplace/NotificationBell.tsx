'use client';

import Link from 'next/link';

import { useNotificationBell } from '@/shared/hooks/use-notification-bell';
import { Bell, CheckCheck, Volume2, VolumeX } from 'lucide-react';

export function NotificationBell() {
  const {
    enabled,
    open,
    setOpen,
    containerRef,
    unreadCount,
    items,
    isListPending,
    isListError,
    refetchList,
    isMarkingAll,
    markAllRead,
    soundMuted,
    toggleSound,
    handleSelectItem,
  } = useNotificationBell();

  if (!enabled) return null;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label={
          unreadCount > 0
            ? `Notifications (${unreadCount} unread)`
            : 'Notifications'
        }
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((prev) => !prev)}
        className="hover:bg-rewear-soft relative inline-flex min-h-10 min-w-10 cursor-pointer items-center justify-center rounded-md transition-colors"
      >
        <Bell size={18} aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="bg-rewear-accent text-rewear-text absolute top-1 right-1 flex min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] leading-[16px] font-bold">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Notifications"
          className="bg-rewear-surface border-rewear-border absolute top-full right-0 z-30 mt-2 w-80 rounded-lg border shadow-lg sm:w-96"
        >
          <div className="border-rewear-border flex items-center justify-between border-b px-4 py-3">
            <h2 className="text-sm font-semibold">Notifications</h2>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={toggleSound}
                aria-label={soundMuted ? 'Unmute sounds' : 'Mute sounds'}
                title={soundMuted ? 'Unmute sounds' : 'Mute sounds'}
                className="text-rewear-muted hover:text-rewear-text cursor-pointer"
              >
                {soundMuted ? (
                  <VolumeX size={15} aria-hidden="true" />
                ) : (
                  <Volume2 size={15} aria-hidden="true" />
                )}
              </button>
              {unreadCount > 0 && (
                <button
                  type="button"
                  disabled={isMarkingAll}
                  onClick={markAllRead}
                  className="text-rewear-muted hover:text-rewear-text inline-flex cursor-pointer items-center gap-1 text-xs font-semibold disabled:opacity-50"
                >
                  <CheckCheck size={14} aria-hidden="true" />
                  Mark all read
                </button>
              )}
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {isListPending ? (
              <p className="text-rewear-muted px-4 py-6 text-xs">
                Loading notifications…
              </p>
            ) : isListError ? (
              <div className="px-4 py-6 text-xs">
                <p>Could not load notifications.</p>
                <button
                  type="button"
                  className="mt-2 font-semibold underline"
                  onClick={refetchList}
                >
                  Retry
                </button>
              </div>
            ) : items.length === 0 ? (
              <p className="text-rewear-muted px-4 py-6 text-xs">
                No notifications yet.
              </p>
            ) : (
              <ul className="divide-rewear-border divide-y">
                {items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectItem(item)}
                      className={`hover:bg-rewear-soft/70 flex w-full items-start gap-3 px-4 py-3 text-left transition ${
                        item.isRead ? '' : 'bg-rewear-soft/40'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-1.5 size-2 shrink-0 rounded-full ${
                          item.isRead ? 'bg-transparent' : 'bg-rewear-text'
                        }`}
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="text-xs leading-4 font-semibold">
                          {item.title}
                        </p>
                        <p className="text-rewear-muted text-xs leading-4 font-normal whitespace-pre-line">
                          {item.body}
                        </p>
                        <time className="text-rewear-muted block text-[11px] font-normal">
                          {new Date(item.createdAt).toLocaleString()}
                        </time>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="border-rewear-border border-t px-4 py-2.5 text-center">
            <Link
              href="/notifications"
              onClick={() => setOpen(false)}
              className="text-rewear-text text-xs font-semibold hover:underline"
            >
              View all notifications
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
