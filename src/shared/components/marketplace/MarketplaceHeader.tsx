'use client';

import { useRef, useState } from 'react';
import type { ReactNode } from 'react';

import Image from 'next/image';
import Link from 'next/link';

import { shopControllerFindMine } from '@/shared/api/generated/shops/shops';
import { useQuery } from '@tanstack/react-query';
import {
  ChevronDown,
  Compass,
  Heart,
  LogOut,
  MessageSquare,
  Package,
  Search,
  Shield,
  Store,
  User,
  Wallet,
} from 'lucide-react';
import { signOut, useSession } from 'next-auth/react';

import { headerActionClass } from './HeaderAction';
import { NotificationBell } from './NotificationBell';

const dropdownItemClass =
  'hover:bg-rewear-soft flex min-h-10 w-full items-center gap-2.5 rounded-md px-2.5 text-sm font-medium transition-colors';

export function MarketplaceHeader({
  search,
  onSearch,
  cartAction,
}: {
  search: string;
  onSearch: (value: string) => void;
  cartAction: ReactNode;
}) {
  const { data: session, status } = useSession();
  const enabled = status === 'authenticated' && !session?.error;
  const memberships = useQuery({
    queryKey: ['shop-memberships', session?.user.id ?? null],
    queryFn: ({ signal }) => shopControllerFindMine({ signal }),
    enabled,
    retry: false,
    meta: { skipErrorToast: true },
  });
  const hasShop = Boolean(memberships.data?.data?.shopId);
  const [searchOpen, setSearchOpen] = useState(false);
  const mobileInput = useRef<HTMLInputElement>(null);

  const searchForm = (mobile: boolean) => (
    <form
      role="search"
      aria-label={mobile ? 'Search clothing on mobile' : 'Search clothing'}
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        onSearch(String(form.get('search') ?? '').trim());
        if (mobile) setSearchOpen(false);
      }}
      className={
        mobile
          ? 'bg-rewear-soft flex h-[46px] w-full items-center gap-2.5 px-3.5'
          : 'bg-rewear-soft hidden h-[46px] w-[360px] shrink items-center gap-2.5 px-3.5 lg:flex'
      }
    >
      <Search
        size={16}
        strokeWidth={1.75}
        className="text-rewear-muted shrink-0"
        aria-hidden="true"
      />
      <input
        key={search}
        ref={mobile ? mobileInput : undefined}
        type="search"
        name="search"
        maxLength={150}
        defaultValue={search}
        placeholder="Search clothing, brands…"
        aria-label="Search clothing and brands"
        className="placeholder:text-rewear-muted w-full min-w-0 bg-transparent text-sm leading-5 font-normal outline-none"
      />
      <button type="submit" className="sr-only focus:not-sr-only">
        Search
      </button>
    </form>
  );

  return (
    <>
      <a
        href="#main-content"
        className="bg-rewear-accent fixed top-2 left-4 z-50 -translate-y-20 px-4 py-3 text-sm focus:translate-y-0"
      >
        Skip to content
      </a>
      <header className="mx-auto flex h-16 w-full max-w-[1536px] items-center justify-between gap-4 px-4 text-sm leading-5 font-semibold md:h-20 md:gap-6 md:px-12">
        <Link
          href="/"
          aria-label="RE.WEAR home"
          className="flex min-h-11 w-[106px] shrink-0 items-center md:w-auto"
        >
          <Image
            src="/brands/rewear-wordmark.svg"
            alt="RE.WEAR"
            width={91}
            height={16}
            className="h-auto w-[60px] md:w-[94px]"
            unoptimized
          />
        </Link>
        <Link
          href="/products"
          className={headerActionClass({ className: 'hidden md:inline-flex' })}
        >
          <Compass size={16} strokeWidth={1.75} aria-hidden="true" />
          <span>Explore</span>
        </Link>
        {searchForm(false)}
        <button
          type="button"
          aria-expanded={searchOpen}
          aria-controls="mobile-search"
          className="min-h-11 w-[90px] cursor-pointer text-left lg:hidden"
          onClick={() => {
            setSearchOpen(!searchOpen);
            requestAnimationFrame(() => mobileInput.current?.focus());
          }}
        >
          Search
        </button>
        <nav
          aria-label="Account navigation"
          className="hidden items-center gap-1.5 whitespace-nowrap md:flex"
        >
          <Link href="/wishlist" className={headerActionClass()}>
            <Heart size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>Wishlist</span>
          </Link>
          <Link href="/messages" className={headerActionClass()}>
            <MessageSquare size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>Messages</span>
          </Link>
          {cartAction}
          {session?.user && !session?.error && <NotificationBell />}
          {session?.user && !session?.error ? (
            <details className="relative ml-1">
              <summary
                className={headerActionClass({
                  variant: 'pill',
                  className: 'list-none',
                })}
              >
                <User size={15} strokeWidth={1.75} aria-hidden="true" />
                <span className="max-w-32 truncate">
                  {session.user.fullName || 'Account'}
                </span>
                <ChevronDown
                  size={14}
                  strokeWidth={2}
                  className="text-rewear-muted"
                  aria-hidden="true"
                />
              </summary>
              <div className="bg-rewear-surface border-rewear-border absolute top-full right-0 z-20 mt-2 min-w-56 rounded-lg border p-2 shadow-md">
                <div className="border-rewear-border mb-1 border-b px-2.5 py-2">
                  <p className="max-w-48 truncate text-sm font-semibold">
                    {session.user.fullName}
                  </p>
                </div>
                <Link href="/account" className={dropdownItemClass}>
                  <User size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>Profile &amp; addresses</span>
                </Link>
                <Link href="/wishlist" className={dropdownItemClass}>
                  <Heart size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>Wishlist</span>
                </Link>
                <Link href="/orders" className={dropdownItemClass}>
                  <Package size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>Orders</span>
                </Link>
                <Link href="/wallet" className={dropdownItemClass}>
                  <Wallet size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>Wallet &amp; Coins</span>
                </Link>
                <Link href="/messages" className={dropdownItemClass}>
                  <MessageSquare
                    size={16}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>Messages</span>
                </Link>
                {hasShop && (
                  <Link href="/selling" className={dropdownItemClass}>
                    <Store size={16} strokeWidth={1.75} aria-hidden="true" />
                    <span>Seller workspace</span>
                  </Link>
                )}
                {session.user.role === 'ADMIN' && (
                  <Link href="/admin/products" className={dropdownItemClass}>
                    <Shield size={16} strokeWidth={1.75} aria-hidden="true" />
                    <span>Admin workspace</span>
                  </Link>
                )}
                <div className="border-rewear-border my-1 border-t" />
                <button
                  type="button"
                  className={`${dropdownItemClass} text-rewear-muted hover:bg-destructive/10 hover:text-destructive cursor-pointer`}
                  onClick={() => void signOut({ redirectTo: '/' })}
                >
                  <LogOut size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>Sign out</span>
                </button>
              </div>
            </details>
          ) : (
            <Link
              href="/login"
              className={headerActionClass({
                variant: 'pill',
                className: 'ml-1',
              })}
            >
              <User size={15} strokeWidth={1.75} aria-hidden="true" />
              <span>Account</span>
            </Link>
          )}
        </nav>
        <Link
          href="/orders"
          className="flex min-h-11 w-[90px] items-center text-left md:hidden"
        >
          Orders
        </Link>
      </header>
      <div
        id="mobile-search"
        hidden={!searchOpen}
        className="px-4 pb-4 lg:hidden"
      >
        {searchForm(true)}
      </div>
    </>
  );
}
