'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { CartLink } from '@/modules/cart/components/CartLink';
import { MarketplaceFooter } from '@/shared/components/marketplace/MarketplaceFooter';
import { MarketplaceHeader } from '@/shared/components/marketplace/MarketplaceHeader';
import { MobileNavigation } from '@/shared/components/marketplace/MobileNavigation';

import { useBuyerOrderDetail } from '../hooks/use-buyer-order-detail';
import { OrderDetailSkeleton } from '../skeletons/OrderDetailSkeleton';
import { BuyerOrderDetailContent } from './BuyerOrderDetailContent';

export function BuyerOrderDetailPage({ id }: { id: string }) {
  const router = useRouter();
  const detail = useBuyerOrderDetail(id);
  const { enabled, authLoading, order: query } = detail;
  const order = query.data?.data;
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
        <button
          type="button"
          onClick={() => {
            if (window.history.length > 1) {
              router.back();
            } else {
              router.push('/orders');
            }
          }}
          className="inline-block cursor-pointer text-sm font-semibold hover:underline"
        >
          ← Back to orders
        </button>
        {authLoading ? (
          <OrderDetailSkeleton />
        ) : !enabled ? (
          <p role="alert">
            Your session has expired.{' '}
            <Link href="/login" className="underline">
              Sign in again
            </Link>{' '}
            to view your order.
          </p>
        ) : query.isPending ? (
          <OrderDetailSkeleton />
        ) : query.isError || !order ? (
          <div role="alert" className="space-y-3">
            <p>Could not load this order.</p>
            <button
              type="button"
              className="underline"
              onClick={() => void query.refetch()}
            >
              Retry
            </button>
          </div>
        ) : (
          <BuyerOrderDetailContent order={order} detail={detail} />
        )}
      </main>
      <MarketplaceFooter />
      <MobileNavigation cartAction={<CartLink variant="tile" />} />
    </div>
  );
}
