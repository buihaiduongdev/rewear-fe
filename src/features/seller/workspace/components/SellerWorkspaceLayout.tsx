'use client';

import * as React from 'react';

import Image from 'next/image';
import Link from 'next/link';

import {
  PolicyModals,
  type PolicyModalType,
} from '@/shared/components/marketplace/PolicyModals';
import { ShopAvatar } from '@/shared/components/marketplace/ShopAvatar';
import {
  ClipboardList,
  LayoutDashboard,
  Menu,
  MessageSquare,
  RotateCcw,
  Settings,
  Shirt,
  Star,
  Wallet,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useSession } from 'next-auth/react';

import type { SellerNavKey } from '../types';

interface SellerWorkspaceLayoutProps {
  children: React.ReactNode;
  activeNav?: SellerNavKey;
  onSelectNav?: (nav: SellerNavKey) => void;
  shopId?: string;
  shopName?: string;
  shopLogo?: string | null;
}

const NAV_ITEMS: { key: SellerNavKey; label: string; icon: LucideIcon }[] = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'products', label: 'Products', icon: Shirt },
  { key: 'orders', label: 'Orders', icon: ClipboardList },
  { key: 'returns', label: 'Returns', icon: RotateCcw },
  { key: 'funds', label: 'Funds', icon: Wallet },
  { key: 'reviews', label: 'Reviews', icon: Star },
  { key: 'settings', label: 'Shop settings', icon: Settings },
  { key: 'messages', label: 'Messages', icon: MessageSquare },
];

export function SellerWorkspaceLayout({
  children,
  activeNav = 'overview',
  onSelectNav,
  shopId,
  shopName = 'My shop',
  shopLogo,
}: SellerWorkspaceLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [policyModal, setPolicyModal] = React.useState<PolicyModalType>(null);
  const { data: session } = useSession();
  const accountName = session?.user?.name;

  return (
    <div className="bg-rewear-surface text-rewear-text flex min-h-dvh flex-col lg:flex-row">
      {/* Mobile Top App Bar */}
      <div className="border-rewear-border flex h-16 items-center justify-between border-b px-4 lg:hidden">
        <Link href="/" className="flex items-center">
          <Image
            src="/brands/rewear-wordmark.svg"
            alt="RE.WEAR"
            width={91}
            height={16}
            className="h-auto w-[68px]"
            unoptimized
          />
        </Link>
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold">{shopName}</span>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="border-rewear-border border p-1.5"
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Sidebar */}
      <aside
        className={`border-rewear-border bg-rewear-surface fixed inset-y-0 left-0 z-40 flex w-60 shrink-0 flex-col justify-between border-r px-5 pb-6 transition-transform lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="space-y-6">
          <div className="space-y-4">
            <div className="flex h-16 items-center px-1 sm:h-20">
              <Link href="/" className="inline-flex items-center">
                <Image
                  src="/brands/rewear-wordmark.svg"
                  alt="RE.WEAR"
                  width={91}
                  height={16}
                  className="h-auto w-[84px]"
                  unoptimized
                />
              </Link>
            </div>

            <Link
              href={shopId ? `/shops/${shopId}` : '/account'}
              onClick={() => setMobileMenuOpen(false)}
              className="border-rewear-border hover:bg-rewear-soft/60 flex items-center gap-3 border-b px-1.5 pb-5 pt-1 transition"
            >
              <ShopAvatar
                name={shopName}
                logoUrl={shopLogo}
                size="md"
                className="border-rewear-border shrink-0 border"
              />
              <span className="text-rewear-text min-w-0 truncate text-sm font-semibold">
                {shopName}
              </span>
            </Link>
          </div>

          {/* Navigation Items */}
          <nav className="space-y-1" aria-label="Seller workspace">
            {NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.key;
              const Icon = item.icon;
              const itemClasses = `flex h-10 w-full items-center gap-2.5 px-3.5 text-left text-sm font-semibold transition ${
                isActive
                  ? 'bg-rewear-accent text-rewear-text'
                  : 'text-rewear-text hover:bg-rewear-soft'
              }`;
              if (!onSelectNav)
                return (
                  <Link
                    key={item.key}
                    href={`/selling?tab=${item.key}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className={itemClasses}
                  >
                    <Icon size={16} aria-hidden="true" className="shrink-0" />
                    {item.label}
                  </Link>
                );
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    onSelectNav?.(item.key);
                    setMobileMenuOpen(false);
                  }}
                  className={itemClasses}
                >
                  <Icon size={16} aria-hidden="true" className="shrink-0" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* View marketplace link: Figma 48:2088 */}
        <div className="border-rewear-border border-t pt-4">
          <Link
            href="/"
            className="text-rewear-text hover:text-rewear-muted inline-flex items-center gap-1.5 px-3.5 text-sm font-semibold transition"
          >
            View marketplace ↗
          </Link>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <header className="border-rewear-border flex h-16 items-center justify-end gap-4 border-b px-6 sm:h-20 lg:px-8">
          {accountName && (
            <Link
              href="/account"
              className="text-rewear-muted hover:text-rewear-text inline-flex min-h-11 items-center px-2 text-sm font-medium transition"
            >
              {accountName}
            </Link>
          )}
        </header>

        {/* Page Content Slot */}
        <main className="flex-1 p-6 sm:p-8 lg:p-10">{children}</main>

        {/* Footer: Figma 48:982 / 53:1221 */}
        <footer className="border-rewear-border text-rewear-muted flex items-center justify-between border-t px-6 py-6 text-sm lg:px-8">
          <span>© 2026 RE.WEAR</span>
          <button
            type="button"
            onClick={() => setPolicyModal('help')}
            className="hover:text-rewear-text cursor-pointer hover:underline"
          >
            Help &amp; returns
          </button>
        </footer>
      </div>
      <PolicyModals
        openType={policyModal}
        onClose={() => setPolicyModal(null)}
      />
    </div>
  );
}
