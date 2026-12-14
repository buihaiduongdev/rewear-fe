'use client';

import Link from 'next/link';

import { useShopMemberships } from '@/modules/shop/hooks/use-shop-memberships';
import { useSession } from 'next-auth/react';

import { SellerWorkspaceLayout } from '../../workspace/components/SellerWorkspaceLayout';
import { ShopKycPanel } from './ShopKycPanel';

export function SellerKycPage() {
  const { data: session, status } = useSession();
  const enabled = status === 'authenticated' && !session?.error;
  const userId = session?.user.id;
  const memberships = useShopMemberships(enabled, userId);
  const membership = memberships.data?.data;
  const shop = membership?.memberRole === 'OWNER' ? membership.shop : undefined;

  return (
    <SellerWorkspaceLayout
      activeNav="settings"
      shopName={shop?.name ?? 'Seller workspace'}
    >
      <div className="mx-auto max-w-[960px] space-y-6">
        <Link
          href="/selling"
          className="text-rewear-muted text-sm font-semibold hover:underline"
        >
          Back to seller workspace
        </Link>
        <h1 className="text-[28px] leading-[36px] font-semibold">
          Identity verification (KYC)
        </h1>
        {memberships.isError ? (
          <p role="alert">
            Could not load shop membership.{' '}
            <button
              className="underline"
              onClick={() => void memberships.refetch()}
            >
              Retry
            </button>
          </p>
        ) : shop ? (
          <ShopKycPanel
            key={shop.id}
            shopId={shop.id}
            userId={userId}
            active={shop.status === 'ACTIVE'}
          />
        ) : enabled && memberships.isPending ? (
          <p role="status">Loading shop membership…</p>
        ) : (
          <p>Only a shop owner can submit identity verification.</p>
        )}
      </div>
    </SellerWorkspaceLayout>
  );
}
