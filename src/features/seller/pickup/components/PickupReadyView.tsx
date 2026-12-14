'use client';

import Link from 'next/link';

export function PickupReadyView({
  shopId,
  shopName,
  shopDescription,
  shopInitials,
  shopSlug,
  isShopActive,
  isGhnConnected,
  activeAddress,
  onManagePickup,
}: {
  shopId: string;
  shopName?: string;
  shopDescription?: string | null;
  shopInitials: string;
  shopSlug: string;
  isShopActive: boolean;
  isGhnConnected: boolean;
  activeAddress?: {
    addressLine1: string;
    contactName: string;
    phone: string;
  } | null;
  onManagePickup: () => void;
}) {
  return (
    <div className="space-y-8">
      <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] md:text-[40px] md:leading-[46px]">
        {isShopActive ? 'Your shop is ready' : 'Pickup address saved'}
      </h1>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="bg-rewear-soft border-rewear-border space-y-6 border p-8 lg:col-span-7 xl:col-span-7">
          <div className="flex items-center gap-4">
            <div className="bg-rewear-text text-rewear-accent flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl text-xl font-bold">
              <span>{shopInitials}</span>
            </div>
            <div className="min-w-0 space-y-1">
              <p className="text-rewear-text truncate text-xl font-semibold">
                {shopName || 'My shop'}
              </p>
              <span className="text-rewear-muted block truncate font-mono text-xs">
                rewear.vn/shops/{shopSlug}
              </span>
            </div>
          </div>

          <p className="text-rewear-muted text-sm leading-6">
            {shopDescription || 'Curated pre-owned clothing, based in Hanoi.'}
          </p>

          {activeAddress && (
            <div className="border-rewear-border border-t pt-4 text-xs leading-5">
              <p className="text-rewear-text font-semibold">
                {activeAddress.addressLine1}
              </p>
              <p className="text-rewear-muted">
                {activeAddress.contactName} · {activeAddress.phone}
              </p>
            </div>
          )}

          <div className="space-y-4 pt-2">
            <Link
              href={
                !isShopActive && isGhnConnected ? '/selling/kyc' : '/selling'
              }
              className="bg-rewear-accent text-rewear-text hover:bg-rewear-accent/90 flex min-h-12 w-full items-center justify-center text-sm font-semibold transition"
            >
              {!isShopActive && isGhnConnected
                ? 'Continue to identity verification'
                : 'Open seller workspace'}
            </Link>
            <Link
              href={`/selling/pickup?shopId=${encodeURIComponent(shopId)}`}
              onClick={onManagePickup}
              className="text-rewear-muted hover:text-rewear-text block text-center text-xs font-semibold underline"
            >
              Manage pickup address
            </Link>
          </div>
        </div>

        <aside className="lg:col-span-5 xl:col-span-5">
          <div className="bg-rewear-soft border-rewear-border space-y-6 border p-8">
            <h2 className="text-[24px] leading-[30px] font-semibold tracking-[-0.02em]">
              {isShopActive ? 'Setup complete' : 'Shop setup'}
            </h2>
            <ul className="text-rewear-text space-y-4 text-sm font-medium">
              <li className="flex items-center gap-3">
                <span className="text-rewear-accent font-bold">✓</span>
                <span>Shop profile saved</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="text-rewear-accent font-bold">✓</span>
                <span>Pickup point registered</span>
              </li>
              {isGhnConnected && (
                <li className="flex items-center gap-3">
                  <span className="text-rewear-accent font-bold">✓</span>
                  <span>GHN connected</span>
                </li>
              )}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
