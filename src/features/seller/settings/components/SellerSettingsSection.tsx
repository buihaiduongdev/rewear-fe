'use client';

import { useState } from 'react';

import Link from 'next/link';

import { getApiErrorMessage } from '@/shared/api/api-error';
import { IMAGE_UPLOAD_MIME_TYPES } from '@/shared/api/media-upload';
import { ShopAvatar } from '@/shared/components/marketplace/ShopAvatar';
import { UnderlineTabs } from '@/shared/components/marketplace/UnderlineTabs';
import { ExternalLink, MapPin, ShieldCheck, Truck } from 'lucide-react';

import { useSellerSettings } from '../hooks/use-seller-settings';
import { SellerTeamSection } from './SellerTeamSection';

export type SellerSettingsSectionProps = {
  shopId: string;
  initialName: string;
  initialDescription: string;
  shopLogo?: string | null;
  isOwner: boolean;
};

export function SellerSettingsSection({
  shopId,
  initialName,
  initialDescription,
  shopLogo,
  isOwner,
}: SellerSettingsSectionProps) {
  const {
    register,
    clearProfileErrors,
    logoError,
    logoUploading,
    validationError,
    updateError,
    isSavingProfile,
    handleSaveProfile,
    handleLogoChange,
  } = useSellerSettings({ shopId, initialName, initialDescription });

  const [activeTab, setActiveTab] = useState<'profile' | 'shipping' | 'team'>(
    'profile',
  );

  return (
    <div className="max-w-[960px] space-y-6">
      {/* Header (Figma 48:1079) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] md:text-[32px] md:leading-[38px]">
          Shop settings
        </h1>
        <Link
          href={`/shops/${encodeURIComponent(shopId)}`}
          className="border-rewear-border hover:bg-rewear-soft inline-flex min-h-11 items-center gap-2 border px-4 text-sm font-semibold transition"
        >
          View storefront
          <ExternalLink size={14} aria-hidden="true" />
        </Link>
      </div>

      <UnderlineTabs
        ariaLabel="Shop settings sections"
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={[
          { key: 'profile', label: 'Shop profile' },
          { key: 'shipping', label: 'Shipping & KYC' },
          ...(isOwner ? [{ key: 'team' as const, label: 'Team & roles' }] : []),
        ]}
      />

      {/* Shop Profile Form */}
      {activeTab === 'profile' && (
        <section
          aria-labelledby="shop-profile-heading"
          className="border-rewear-border space-y-6 border bg-white p-6"
        >
          <h2 id="shop-profile-heading" className="text-lg font-semibold">
            Shop profile
          </h2>

          <div className="flex flex-wrap items-center gap-4">
            <ShopAvatar name={initialName} logoUrl={shopLogo} size="lg" />
            <div className="space-y-1">
              <input
                id="settings-shop-logo"
                type="file"
                accept={IMAGE_UPLOAD_MIME_TYPES.join(',')}
                disabled={logoUploading}
                onChange={(e) => void handleLogoChange(e)}
                className="sr-only"
              />
              <label
                htmlFor="settings-shop-logo"
                className="border-rewear-border hover:bg-rewear-soft inline-flex min-h-11 cursor-pointer items-center border px-4 text-sm font-semibold"
              >
                {logoUploading ? 'Uploading logo…' : 'Update logo'}
              </label>
              <p className="text-rewear-muted text-xs">
                JPG, PNG, WebP or AVIF.
              </p>
              {logoError && (
                <p role="alert" className="text-destructive text-xs">
                  {logoError}
                </p>
              )}
            </div>
          </div>

          <form onSubmit={handleSaveProfile} noValidate className="space-y-4">
            <div className="space-y-1">
              <div className="bg-rewear-soft space-y-1.5 rounded-lg px-4 py-3">
                <label
                  htmlFor="shop-settings-name"
                  className="block text-sm font-semibold"
                >
                  Shop name
                </label>
                <input
                  id="shop-settings-name"
                  type="text"
                  maxLength={100}
                  disabled={isSavingProfile}
                  {...register('name', { onChange: clearProfileErrors })}
                  className="h-6 w-full bg-transparent text-base focus:outline-none"
                />
              </div>
              {validationError && (
                <p role="alert" className="text-destructive text-xs">
                  {validationError}
                </p>
              )}
            </div>

            <div className="bg-rewear-soft space-y-1.5 rounded-lg px-4 py-3">
              <label
                htmlFor="shop-settings-description"
                className="block text-sm font-semibold"
              >
                About your shop
              </label>
              <textarea
                id="shop-settings-description"
                rows={3}
                maxLength={1000}
                disabled={isSavingProfile}
                {...register('description')}
                placeholder="Tell buyers what you curate and where you ship from."
                className="w-full resize-y bg-transparent text-base focus:outline-none"
              />
            </div>

            {!!updateError && (
              <p role="alert" className="text-destructive text-sm">
                {getApiErrorMessage(updateError)}
              </p>
            )}

            <button
              type="submit"
              disabled={isSavingProfile}
              className="bg-rewear-accent text-rewear-text hover:bg-rewear-accent/90 inline-flex min-h-11 cursor-pointer items-center px-6 text-sm font-semibold transition disabled:opacity-50"
            >
              {isSavingProfile ? 'Saving…' : 'Save shop profile'}
            </button>
          </form>
        </section>
      )}

      {/* Shipping & Fulfillment Shortcuts */}
      {activeTab === 'shipping' && (
        <section
          aria-labelledby="shop-logistics-heading"
          className="grid gap-4 md:grid-cols-2"
        >
          <h2 id="shop-logistics-heading" className="sr-only">
            Shipping and packaging settings
          </h2>
          <Link
            href={`/selling/pickup?shopId=${encodeURIComponent(shopId)}`}
            aria-label="Manage pickup address"
            className="border-rewear-border hover:bg-rewear-soft/40 flex items-center justify-between gap-4 border bg-white p-6 transition"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-semibold">
                <MapPin size={16} aria-hidden="true" />
                <h3>Pickup address</h3>
              </div>
              <p className="text-rewear-muted text-sm">
                Contact, Vietnam address &amp; GHN connection
              </p>
            </div>
            <span aria-hidden="true" className="text-sm font-semibold">
              →
            </span>
          </Link>

          <Link
            href="/selling/kyc"
            aria-label="View KYC status"
            className="border-rewear-border hover:bg-rewear-soft/40 flex items-center justify-between gap-4 border bg-white p-6 transition"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-semibold">
                <ShieldCheck size={16} aria-hidden="true" />
                <h3>Identity verification (KYC)</h3>
              </div>
              <p className="text-rewear-muted text-sm">
                Owner verification required for listings &amp; payouts
              </p>
            </div>
            <span aria-hidden="true" className="text-sm font-semibold">
              →
            </span>
          </Link>

          <a
            href="https://5sao.ghn.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="border-rewear-border hover:bg-rewear-soft/40 flex items-center justify-between gap-4 border bg-white p-6 transition"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-semibold">
                <ExternalLink size={16} aria-hidden="true" />
                <h3>GHN Sandbox Portal</h3>
              </div>
              <p className="text-rewear-muted text-sm">
                Inspect connected GHN shops &amp; booked shipments
              </p>
            </div>
            <span aria-hidden="true" className="text-sm font-semibold">
              ↗
            </span>
          </a>

          <Link
            href="/demo/shipper"
            target="_blank"
            rel="noopener noreferrer"
            className="border-rewear-border hover:bg-rewear-soft/40 flex items-center justify-between gap-4 border bg-white p-6 transition"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-semibold">
                <Truck size={16} aria-hidden="true" />
                <h3>Shipper Simulator</h3>
              </div>
              <p className="text-rewear-muted text-sm">
                Simulate pickup, delivery &amp; proof photo webhooks
              </p>
            </div>
            <span aria-hidden="true" className="text-sm font-semibold">
              ↗
            </span>
          </Link>
        </section>
      )}

      {/* Team & RBAC Permissions */}
      {isOwner && activeTab === 'team' && (
        <SellerTeamSection shopId={shopId} isOwner={isOwner} />
      )}
    </div>
  );
}
