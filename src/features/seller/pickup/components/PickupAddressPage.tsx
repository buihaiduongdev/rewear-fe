'use client';

import Image from 'next/image';
import Link from 'next/link';

import { getApiErrorMessage } from '@/shared/api/api-error';

import { usePickupAddressPage } from '../hooks/use-pickup-address-page';
import { PickupAddressForm } from './PickupAddressForm';
import { PickupOnboardingStepper } from './PickupOnboardingStepper';
import { PickupReadyView } from './PickupReadyView';

export function PickupAddressPage() {
  const {
    session,
    saving,
    setSaving,
    isReady,
    enabled,
    memberships,
    shopId,
    currentShop,
    selected,
    error,
    shopInitials,
    shopSlug,
    activeAddress,
    hasExistingLocation,
    isSettingsMode,
    canUpdatePickup,
    permissionsPending,
    openSettings,
    handleSaved,
    handleBeforeSave,
  } = usePickupAddressPage();
  const isShopActive = currentShop?.status === 'ACTIVE';
  const isGhnConnected = activeAddress?.ghnSyncStatus === 'CONNECTED';
  const showWorkspaceLink = isSettingsMode || isReady;

  return (
    <div className="bg-rewear-surface text-rewear-text min-h-dvh">
      {/* Top Header (Figma 63:2256 / 63:2291 / 63:2315) */}
      <header className="mx-auto flex min-h-20 w-full max-w-[1280px] items-center justify-between gap-6 px-4 text-sm leading-5 font-semibold md:px-8">
        <Link
          href="/"
          aria-label="RE.WEAR home"
          className="flex min-h-11 items-center"
        >
          <Image
            src="/brands/rewear-wordmark.svg"
            alt="RE.WEAR"
            width={91}
            height={16}
            className="h-auto w-[60px]"
            unoptimized
          />
        </Link>
        <span className="text-rewear-muted hidden sm:block">
          {showWorkspaceLink ? 'Seller workspace' : 'Shop setup'}
        </span>
        {!isSettingsMode ? (
          <Link
            href={showWorkspaceLink ? '/selling' : '/'}
            className="inline-flex min-h-11 items-center"
          >
            {showWorkspaceLink ? 'Back to workspace' : 'Back to marketplace'}
          </Link>
        ) : (
          <span className="hidden sm:block" />
        )}
      </header>

      <main
        id="main-content"
        className="mx-auto w-full max-w-[1280px] space-y-8 px-4 py-6 md:p-12"
      >
        {/* Stepper Timeline (Only during initial onboarding: Figma 63:2256 / 63:2291) */}
        {!isSettingsMode && <PickupOnboardingStepper isReady={isReady} />}

        {/* Pickup saved (Figma 63:2291) */}
        {isReady ? (
          <PickupReadyView
            shopId={shopId}
            shopName={currentShop?.name}
            shopDescription={currentShop?.description}
            shopInitials={shopInitials}
            shopSlug={shopSlug}
            isShopActive={isShopActive}
            isGhnConnected={isGhnConnected}
            activeAddress={activeAddress}
            onManagePickup={openSettings}
          />
        ) : (
          /* Set / Update pickup address Screen (Figma 63:2256 / 63:2315) */
          <div className="space-y-8">
            <div className="space-y-1">
              {isSettingsMode && (
                <p className="text-rewear-muted text-xs font-semibold tracking-wider uppercase">
                  Shop settings / Pickup
                </p>
              )}
              <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] md:text-[40px] md:leading-[46px]">
                {isSettingsMode
                  ? 'Update pickup address'
                  : 'Set your pickup address'}
              </h1>
            </div>

            {/* Error banner */}
            {!!error && (
              <div
                role="alert"
                className="border-destructive/30 bg-destructive/10 text-destructive border p-4 text-sm"
              >
                <p>{getApiErrorMessage(error)}</p>
                <button
                  type="button"
                  disabled={saving}
                  className="mt-2 text-xs font-semibold underline"
                  onClick={() => {
                    void memberships.refetch();
                    void selected.refetch();
                  }}
                >
                  Try again
                </button>
              </div>
            )}

            {/* Zero State if User has no shop */}
            {!memberships.isPending && !shopId && (
              <div className="border-rewear-border space-y-4 border p-8 text-center">
                <p className="text-rewear-muted text-base">
                  You need to open a shop before configuring a pickup address.
                </p>
                <Link
                  href="/selling/open"
                  className="bg-rewear-accent text-rewear-text inline-flex min-h-11 items-center px-6 text-sm font-semibold"
                >
                  Open your shop
                </Link>
              </div>
            )}

            {/* Loading placeholder */}
            {shopId && (selected.isPending || memberships.isPending) && (
              <p role="status" className="text-rewear-muted text-sm">
                Loading pickup address…
              </p>
            )}

            {/* Read-only notice */}
            {enabled &&
              !!shopId &&
              !selected.error &&
              !permissionsPending &&
              !canUpdatePickup && (
                <p
                  role="status"
                  className="border-rewear-border bg-rewear-soft text-rewear-muted border px-4 py-3 text-sm"
                >
                  You have view-only access to the pickup address. Contact the
                  shop owner if you need to make changes.
                </p>
              )}

            {/* Main Form + Preview Grid (Figma 63:2256 / 63:2315) */}
            {enabled && !!shopId && !selected.error && (
              <PickupAddressForm
                key={`${session?.user.id}:${shopId}:${hasExistingLocation ? 'edit' : 'new'}`}
                initial={selected.data?.data.location}
                shopId={shopId}
                isEditing={isSettingsMode}
                readOnly={!canUpdatePickup}
                onBeforeSave={handleBeforeSave}
                onSaving={setSaving}
                onSaved={handleSaved}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}
