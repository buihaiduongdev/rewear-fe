'use client';

import { AdminWorkspaceLayout } from '@/features/admin/AdminWorkspaceLayout';
import { formatIctDateTime } from '@/modules/disputes/api';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { Search } from 'lucide-react';

import {
  type DirectoryTab,
  useAdminUsersShops,
} from '../hooks/use-admin-users-shops';
import { AdminKycQueueTable } from './AdminKycQueueTable';
import { AdminShopsTable } from './AdminShopsTable';
import { AdminUsersTable } from './AdminUsersTable';
import { KycReviewModal } from './KycReviewModal';
import { UserAccountModal } from './UserAccountModal';

const DIRECTORY_TABS: readonly (readonly [DirectoryTab, string])[] = [
  ['users', 'Users'],
  ['shops', 'Shops'],
  ['kyc', 'Owner KYC'],
];

export function AdminUsersShopsPage() {
  const {
    tab,
    handleTabChange,
    search,
    handleSearchChange,
    userPage,
    setUserPage,
    kycPage,
    setKycPage,
    selectedUser,
    setSelectedUser,
    selectedShop,
    setSelectedShop,
    selectedKycId,
    setSelectedKycId,
    feedbackSuccess,
    users,
    totalUsers,
    hasNextUsers,
    isUsersPending,
    isUsersError,
    refetchUsers,
    shops,
    isShopsPending,
    isShopsError,
    refetchShops,
    kycItems,
    hasNextKyc,
    isKycPending,
    isKycError,
    isKycFetching,
    refetchKyc,
    handleUserSaved,
    handleKycStale,
    handleKycDecided,
  } = useAdminUsersShops();

  return (
    <AdminWorkspaceLayout activeNav="users" title="Users & Shops">
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[28px] leading-[36px] font-semibold tracking-[-0.02em]">
              Users, shops &amp; KYC
            </h1>
            <p className="text-rewear-muted mt-1 text-sm">
              Manage marketplace accounts, active shops, and owner identity
              verification applications.
            </p>
          </div>
          <div className="flex gap-2" role="tablist">
            {DIRECTORY_TABS.map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                onClick={() => handleTabChange(key)}
                className={`min-h-11 rounded-lg px-4 text-sm font-semibold transition-colors ${
                  tab === key
                    ? 'bg-rewear-text text-white'
                    : 'bg-rewear-soft text-rewear-text hover:bg-rewear-border/60'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {feedbackSuccess && (
          <p
            role="status"
            className="bg-rewear-accent/40 text-rewear-text rounded-lg p-3.5 text-sm font-medium"
          >
            {feedbackSuccess}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3">
          {tab !== 'kyc' && (
            <div className="border-rewear-border flex min-h-11 flex-1 items-center gap-2 rounded-lg border bg-white px-3 sm:max-w-sm">
              <Search size={16} className="text-rewear-muted shrink-0" />
              <input
                type="search"
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder={
                  tab === 'users'
                    ? 'Search name or email…'
                    : 'Search shop name…'
                }
                aria-label="Search accounts"
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>
          )}
        </div>

        {tab === 'users' && (
          <AdminUsersTable
            users={users}
            totalUsers={totalUsers}
            userPage={userPage}
            hasNextUsers={hasNextUsers}
            isPending={isUsersPending}
            isError={isUsersError}
            onRetry={refetchUsers}
            onSelectUser={setSelectedUser}
            onPageChange={setUserPage}
          />
        )}

        {tab === 'shops' && (
          <AdminShopsTable
            shops={shops}
            isPending={isShopsPending}
            isError={isShopsError}
            onRetry={refetchShops}
            onSelectShop={setSelectedShop}
          />
        )}

        {tab === 'kyc' && (
          <AdminKycQueueTable
            kycItems={kycItems}
            kycPage={kycPage}
            hasNextKyc={hasNextKyc}
            isPending={isKycPending}
            isError={isKycError}
            isFetching={isKycFetching}
            onRetry={refetchKyc}
            onSelectKyc={setSelectedKycId}
            onPageChange={setKycPage}
          />
        )}
      </div>

      {selectedUser && (
        <UserAccountModal
          user={selectedUser}
          onClose={() => setSelectedUser(null)}
          onSaved={handleUserSaved}
        />
      )}

      <Dialog
        open={Boolean(selectedShop)}
        onOpenChange={(open) => !open && setSelectedShop(null)}
      >
        <DialogContent className="border-rewear-border max-w-[480px] rounded-lg border p-8">
          <DialogTitle>{selectedShop?.name ?? 'Shop details'}</DialogTitle>
          <DialogDescription>
            Shop directory snapshot and verification cross-reference.
          </DialogDescription>
          {selectedShop && (
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-4 border-b pb-2">
                <dt className="text-rewear-muted">Shop ID</dt>
                <dd className="font-mono text-xs">{selectedShop.id}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b pb-2">
                <dt className="text-rewear-muted">Status</dt>
                <dd className="font-semibold">{selectedShop.status}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b pb-2">
                <dt className="text-rewear-muted">Created</dt>
                <dd className="font-mono text-xs">
                  {formatIctDateTime(selectedShop.createdAt)}
                </dd>
              </div>
              <div>
                <dt className="text-rewear-muted text-xs">Description</dt>
                <dd className="mt-1">
                  {selectedShop.description || 'No description provided.'}
                </dd>
              </div>
            </dl>
          )}
        </DialogContent>
      </Dialog>

      {selectedKycId && (
        <KycReviewModal
          applicationId={selectedKycId}
          onClose={() => setSelectedKycId(null)}
          onStale={handleKycStale}
          onDecided={handleKycDecided}
        />
      )}
    </AdminWorkspaceLayout>
  );
}
