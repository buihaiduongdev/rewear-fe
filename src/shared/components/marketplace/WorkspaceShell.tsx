'use client';

import * as React from 'react';

import Image from 'next/image';
import Link from 'next/link';

import {
  PolicyModals,
  type PolicyModalType,
} from '@/shared/components/marketplace/PolicyModals';
import { ShopAvatar } from '@/shared/components/marketplace/ShopAvatar';
import { type LucideIcon, Lock, Menu, X } from 'lucide-react';
import { signOut } from 'next-auth/react';

export interface WorkspaceNavItem {
  key: string;
  label: string;
  icon: LucideIcon;
  href?: string;
  onSelect?: () => void;
  locked?: boolean;
}

export interface WorkspaceIdentity {
  name: string;
  subtitle?: string;
  logoUrl?: string | null;
  href?: string;
}

interface WorkspaceShellProps {
  navId?: string;
  navLabel: string;
  navItems: WorkspaceNavItem[];
  activeNav: string;
  brandHref?: string;
  mobileSubtitle?: string;
  mobileMenuAriaLabel?: string;
  identity?: WorkspaceIdentity;
  children: React.ReactNode;
}

export function WorkspaceShell({
  navId,
  navLabel,
  navItems,
  activeNav,
  brandHref = '/',
  mobileSubtitle,
  mobileMenuAriaLabel = 'Toggle navigation',
  identity,
  children,
}: WorkspaceShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [policyModal, setPolicyModal] = React.useState<PolicyModalType>(null);

  return (
    <div className="bg-rewear-surface text-rewear-text flex min-h-dvh flex-col lg:flex-row">
      {/* Mobile Top App Bar */}
      <div className="border-rewear-border flex h-16 items-center justify-between border-b px-4 lg:hidden">
        <Link href={brandHref} className="flex items-center">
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
          {mobileSubtitle && (
            <span className="text-xs font-semibold">{mobileSubtitle}</span>
          )}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="border-rewear-border border p-1.5"
            aria-label={mobileMenuAriaLabel}
            aria-controls={navId}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Sidebar */}
      <aside
        id={navId}
        className={`border-rewear-border bg-rewear-surface fixed inset-y-0 left-0 z-40 flex w-60 shrink-0 flex-col justify-between overflow-y-auto border-r px-5 pb-6 transition-transform lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="space-y-6">
          <div className="space-y-4">
            <div className="flex h-16 items-center px-1 sm:h-20">
              <Link href={brandHref} className="inline-flex items-center">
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

            {identity && (
              <div onClick={() => setMobileMenuOpen(false)}>
                {identity.href ? (
                  <Link
                    href={identity.href}
                    className="border-rewear-border hover:bg-rewear-soft/60 flex items-center gap-3 border-b px-1.5 pt-1 pb-5 transition"
                  >
                    <ShopAvatar
                      name={identity.name}
                      logoUrl={identity.logoUrl}
                      size="md"
                      className="border-rewear-border shrink-0 border"
                    />
                    <span className="min-w-0 flex-1">
                      <span
                        title={identity.name}
                        className="text-rewear-text block truncate text-sm font-semibold"
                      >
                        {identity.name}
                      </span>
                      {identity.subtitle && (
                        <span
                          title={identity.subtitle}
                          className="text-rewear-muted block whitespace-pre-line break-words text-xs leading-4"
                        >
                          {identity.subtitle}
                        </span>
                      )}
                    </span>
                  </Link>
                ) : (
                  <div className="border-rewear-border flex items-center gap-3 border-b px-1.5 pt-1 pb-5">
                    <ShopAvatar
                      name={identity.name}
                      logoUrl={identity.logoUrl}
                      size="md"
                      className="border-rewear-border shrink-0 border"
                    />
                    <span className="min-w-0 flex-1">
                      <span
                        title={identity.name}
                        className="text-rewear-text block truncate text-sm font-semibold"
                      >
                        {identity.name}
                      </span>
                      {identity.subtitle && (
                        <span
                          title={identity.subtitle}
                          className="text-rewear-muted block whitespace-pre-line break-words text-xs leading-4"
                        >
                          {identity.subtitle}
                        </span>
                      )}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          <nav className="space-y-1" aria-label={navLabel}>
            {navItems.map((item) => {
              const isActive = activeNav === item.key;
              const Icon = item.icon;
              const itemClasses = `flex h-10 w-full cursor-pointer items-center gap-2.5 px-3.5 text-left text-sm font-semibold transition ${
                isActive
                  ? 'bg-rewear-accent text-rewear-text'
                  : item.locked
                    ? 'text-rewear-muted hover:bg-rewear-soft/60'
                    : 'text-rewear-text hover:bg-rewear-soft'
              }`;
              const content = (
                <>
                  <Icon size={16} aria-hidden="true" className="shrink-0" />
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  {item.locked && (
                    <Lock
                      size={13}
                      aria-label="Restricted"
                      className="shrink-0 opacity-70"
                    />
                  )}
                </>
              );
              if (item.href && !item.onSelect) {
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-current={isActive ? 'page' : undefined}
                    className={itemClasses}
                  >
                    {content}
                  </Link>
                );
              }
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    item.onSelect?.();
                    setMobileMenuOpen(false);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={itemClasses}
                >
                  {content}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-rewear-border mt-6 shrink-0 border-t pt-4">
          <Link
            href="/"
            className="text-rewear-text hover:text-rewear-muted inline-flex items-center gap-1.5 px-3.5 text-sm font-semibold transition"
          >
            View marketplace ↗
          </Link>
        </div>
      </aside>

      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-rewear-border bg-rewear-surface sticky top-0 z-20 flex h-16 items-center justify-end gap-4 border-b px-6 sm:h-20 lg:px-8">
          <button
            type="button"
            onClick={() => void signOut({ redirectTo: '/' })}
            className="text-rewear-muted hover:text-rewear-text min-h-11 cursor-pointer text-sm font-semibold underline-offset-4 hover:underline"
          >
            Sign out
          </button>
        </header>

        <main className="flex-1 p-6 sm:p-8 lg:p-10">{children}</main>

        <footer className="border-rewear-border text-rewear-muted flex items-center justify-between border-t px-6 py-6 text-sm lg:px-8">
          <span>© 2026 RE.WEAR</span>
          <button
            type="button"
            onClick={() => setPolicyModal('help')}
            className="hover:text-rewear-text min-h-11 cursor-pointer underline-offset-4 hover:underline"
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
