'use client';

import * as React from 'react';

import { WorkspaceShell } from '@/shared/components/marketplace/WorkspaceShell';
import {
  BarChart3,
  ClipboardList,
  LayoutDashboard,
  type LucideIcon,
  MessageSquare,
  RotateCcw,
  Settings,
  Shirt,
  Star,
  Wallet,
} from 'lucide-react';

import type { SellerNavKey } from '../types';

interface SellerWorkspaceLayoutProps {
  children: React.ReactNode;
  activeNav?: SellerNavKey;
  onSelectNav?: (nav: SellerNavKey) => void;
  shopId?: string;
  shopName?: string;
  shopLogo?: string | null;
  accountSubtitle?: string;
  lockedNavs?: Partial<Record<SellerNavKey, boolean>>;
  hiddenNavs?: SellerNavKey[];
}

const NAV_ITEMS: { key: SellerNavKey; label: string; icon: LucideIcon }[] = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'analytics', label: 'Analytics', icon: BarChart3 },
  { key: 'products', label: 'Products', icon: Shirt },
  { key: 'orders', label: 'Orders', icon: ClipboardList },
  { key: 'returns', label: 'Returns', icon: RotateCcw },
  { key: 'funds', label: 'Funds', icon: Wallet },
  { key: 'reviews', label: 'Reviews', icon: Star },
  { key: 'messages', label: 'Messages', icon: MessageSquare },
  { key: 'settings', label: 'Shop settings', icon: Settings },
];

export function SellerWorkspaceLayout({
  children,
  activeNav = 'overview',
  onSelectNav,
  shopId,
  shopName = 'My shop',
  shopLogo,
  accountSubtitle,
  lockedNavs,
  hiddenNavs = [],
}: SellerWorkspaceLayoutProps) {
  return (
    <WorkspaceShell
      navLabel="Seller workspace"
      activeNav={activeNav}
      mobileSubtitle={shopName}
      navItems={NAV_ITEMS.filter((item) => !hiddenNavs.includes(item.key)).map(
        (item) => ({
          ...item,
          locked: lockedNavs?.[item.key],
          href: onSelectNav ? undefined : `/selling?tab=${item.key}`,
          onSelect: onSelectNav ? () => onSelectNav(item.key) : undefined,
        }),
      )}
      identity={{
        name: shopName,
        subtitle: accountSubtitle,
        logoUrl: shopLogo,
        href: shopId ? `/shops/${shopId}` : '/account',
      }}
    >
      {children}
    </WorkspaceShell>
  );
}
