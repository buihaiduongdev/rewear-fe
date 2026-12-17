'use client';

import * as React from 'react';

import Link from 'next/link';

import { WorkspaceShell } from '@/shared/components/marketplace/WorkspaceShell';
import {
  Receipt,
  RotateCcw,
  Scale,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Tags,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import { signOut, useSession } from 'next-auth/react';

type AdminNavKey =
  | 'products'
  | 'categories'
  | 'disputes'
  | 'users'
  | 'cod-receipts'
  | 'payouts'
  | 'refunds'
  | 'settings';

const ADMIN_NAV_ITEMS: {
  key: AdminNavKey;
  label: string;
  href: string;
  icon: LucideIcon;
}[] = [
  {
    key: 'products',
    label: 'Moderation',
    href: '/admin/products',
    icon: ShieldCheck,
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
  {
    key: 'settings',
    label: 'COD & Settings',
    href: '/admin/settings',
    icon: Settings,
  },
];

interface AdminWorkspaceLayoutProps {
  activeNav: AdminNavKey;
  title: string;
  children: React.ReactNode;
}

export function AdminWorkspaceLayout({
  activeNav,
  title,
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

  const adminName = session.user.fullName || session.user.email || 'Admin';

  return (
    <WorkspaceShell
      navId="admin-navigation"
      navLabel="Admin workspace"
      navItems={ADMIN_NAV_ITEMS}
      activeNav={activeNav}
      brandHref="/admin/disputes"
      mobileSubtitle="Admin"
      mobileMenuAriaLabel="Toggle admin navigation"
      sidebarIdentity={
        <div className="border-rewear-border flex items-center gap-3 border-b px-1.5 pt-1 pb-5">
          <div className="bg-rewear-text text-rewear-accent flex size-9 shrink-0 items-center justify-center text-xs font-bold">
            {adminName.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-rewear-text truncate text-sm font-semibold">
              Admin workspace
            </p>
            <p className="text-rewear-muted truncate text-xs">{adminName}</p>
          </div>
        </div>
      }
      headerLeft={
        <>
          <span className="text-rewear-muted hidden sm:inline">Admin /</span>
          <span className="font-semibold">{title}</span>
        </>
      }
      headerRight={
        <>
          <span className="text-rewear-muted hidden text-sm font-medium sm:inline">
            {adminName}
          </span>
          <button
            type="button"
            onClick={() => void signOut({ redirectTo: '/' })}
            className="text-rewear-muted hover:text-rewear-text min-h-11 cursor-pointer text-sm font-semibold underline-offset-4 hover:underline"
          >
            Sign out
          </button>
        </>
      }
    >
      {children}
    </WorkspaceShell>
  );
}
