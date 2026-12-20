'use client';

import * as React from 'react';

import Link from 'next/link';

import { WorkspaceShell } from '@/shared/components/marketplace/WorkspaceShell';
import {
  BarChart3,
  Flag,
  Package,
  Receipt,
  RotateCcw,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Tags,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import { useSession } from 'next-auth/react';

type AdminNavKey =
  | 'analytics'
  | 'products'
  | 'orders'
  | 'reports'
  | 'categories'
  | 'disputes'
  | 'users'
  | 'cod-receipts'
  | 'payouts'
  | 'refunds';

const ADMIN_NAV_ITEMS: {
  key: AdminNavKey;
  label: string;
  href: string;
  icon: LucideIcon;
}[] = [
  {
    key: 'analytics',
    label: 'Analytics',
    href: '/admin/analytics',
    icon: BarChart3,
  },
  {
    key: 'products',
    label: 'Moderation',
    href: '/admin/products',
    icon: ShieldCheck,
  },
  {
    key: 'orders',
    label: 'Orders',
    href: '/admin/orders',
    icon: Package,
  },
  {
    key: 'reports',
    label: 'Reports',
    href: '/admin/reports',
    icon: Flag,
  },
  {
    key: 'categories',
    label: 'Categories',
    href: '/admin/categories',
    icon: Tags,
  },
  {
    key: 'disputes',
    label: 'Disputes',
    href: '/admin/disputes',
    icon: Scale,
  },
  {
    key: 'users',
    label: 'Users & Shops',
    href: '/admin/users',
    icon: Users,
  },
  {
    key: 'cod-receipts',
    label: 'COD Receipts',
    href: '/admin/cod-receipts',
    icon: Receipt,
  },
  {
    key: 'payouts',
    label: 'Withdrawals',
    href: '/admin/payouts',
    icon: Wallet,
  },
  {
    key: 'refunds',
    label: 'Refunds',
    href: '/admin/refunds',
    icon: RotateCcw,
  },
];

interface AdminWorkspaceLayoutProps {
  activeNav: AdminNavKey;
  title?: string;
  children: React.ReactNode;
}

export function AdminWorkspaceLayout({
  activeNav,
  children,
}: AdminWorkspaceLayoutProps) {
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return (
      <div className="bg-rewear-surface text-rewear-text flex min-h-dvh items-center justify-center p-8">
        <p className="text-rewear-muted text-sm" role="status">
          Loading admin workspace…
        </p>
      </div>
    );
  }

  if (!session?.user || session.error) {
    return (
      <div className="bg-rewear-surface text-rewear-text flex min-h-dvh items-center justify-center p-6">
        <div className="border-rewear-border w-full max-w-md space-y-4 border bg-white p-8">
          <h1 className="text-2xl font-semibold">Sign in required</h1>
          <p className="text-rewear-muted text-sm">
            Sign in with an administrator account to access the RE.WEAR admin
            workspace.
          </p>
          <Link
            href="/login"
            className="bg-rewear-accent text-rewear-text inline-flex min-h-11 items-center px-5 text-sm font-semibold"
          >
            Go to sign in
          </Link>
        </div>
      </div>
    );
  }

  if (session.user.role !== 'ADMIN') {
    return (
      <div className="bg-rewear-surface text-rewear-text flex min-h-dvh items-center justify-center p-6">
        <div
          role="alert"
          className="border-rewear-border w-full max-w-md space-y-4 border bg-white p-8"
        >
          <div className="bg-rewear-soft text-rewear-text inline-flex size-11 items-center justify-center">
            <ShieldAlert size={20} />
          </div>
          <h1 className="text-2xl font-semibold">Access denied</h1>
          <p className="text-rewear-muted text-sm leading-6">
            Your account does not have administrator permissions to view this
            workspace.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/"
              className="bg-rewear-accent text-rewear-text inline-flex min-h-11 items-center px-5 text-sm font-semibold"
            >
              Back to marketplace
            </Link>
            <Link
              href="/selling"
              className="border-rewear-border inline-flex min-h-11 items-center border px-5 text-sm font-semibold"
            >
              Seller workspace
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <WorkspaceShell
      navId="admin-navigation"
      navLabel="Admin workspace"
      navItems={ADMIN_NAV_ITEMS}
      activeNav={activeNav}
      brandHref="/admin/disputes"
      mobileSubtitle="Admin"
      mobileMenuAriaLabel="Toggle admin navigation"
      identity={{ name: 'Admin workspace', href: '/account' }}
    >
      {children}
    </WorkspaceShell>
  );
}
