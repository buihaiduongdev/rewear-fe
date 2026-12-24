'use client';

import Link from 'next/link';

import { headerActionClass } from '@/shared/components/marketplace/HeaderAction';
import { useGuestCartStore } from '@/shared/stores/guest-cart.store';
import { ShoppingBag } from 'lucide-react';
import { useSession } from 'next-auth/react';

import { useCart } from '../hooks/use-cart';

export function CartLink({
  className,
  active = false,
  variant = 'header',
}: {
  className?: string;
  active?: boolean;
  variant?: 'header' | 'tile';
}) {
  const { data: session, status } = useSession();
  const isAuthenticated = status === 'authenticated' && !session?.error;
  const guestCount = useGuestCartStore((s) => s.productIds.length);
  const cart = useCart();
  const count = isAuthenticated
    ? cart.data?.data.summary.itemCount
    : guestCount;
  const isTile = variant === 'tile' || Boolean(className);

  return (
    <Link
      href="/cart"
      className={
        className ??
        (isTile
          ? `flex min-h-11 items-center justify-center px-2 text-center transition-colors ${
              active
                ? 'bg-rewear-text text-white'
                : 'bg-rewear-soft text-rewear-text'
            }`
          : headerActionClass())
      }
      aria-current={active ? 'page' : undefined}
      aria-label={
        count === undefined
          ? 'Cart'
          : `Cart, ${count} ${count === 1 ? 'item' : 'items'}`
      }
    >
      {isTile ? (
        <>Cart{count === undefined ? '' : ` (${count})`}</>
      ) : (
        <>
          <ShoppingBag size={16} strokeWidth={1.75} aria-hidden="true" />
          <span>Cart</span>
          {count !== undefined && count > 0 && (
            <span className="bg-rewear-accent text-rewear-text inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-xs leading-none font-bold">
              {count}
            </span>
          )}
        </>
      )}
    </Link>
  );
}
