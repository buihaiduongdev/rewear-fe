'use client';

import * as React from 'react';

import { WorkspaceShell } from '@/shared/components/marketplace/WorkspaceShell';
import {
  ClipboardList,
  LayoutDashboard,
  MessageSquare,
  RotateCcw,
  Settings,
  Shirt,
  Star,
  Wallet,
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
}: SellerWorkspaceLayoutProps) {
  const { data: session } = useSession();
  const accountName = session?.user?.fullName || session?.user?.email;

  return (
    <WorkspaceShell
      navLabel="Seller workspace"
      activeNav={activeNav}
      mobileSubtitle={shopName}
      navItems={NAV_ITEMS.map((item) => ({
        ...item,
        href: onSelectNav ? undefined : `/selling?tab=${item.key}`,
        onSelect: onSelectNav ? () => onSelectNav(item.key) : undefined,
      }))}
      identity={{
        name: shopName,
        logoUrl: shopLogo,
        href: shopId ? `/shops/${shopId}` : '/account',
      }}
      accountName={accountName}
    >
      {children}
    </WorkspaceShell>
  );
}
