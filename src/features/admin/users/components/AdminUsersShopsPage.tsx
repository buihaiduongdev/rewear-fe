'use client';

import Link from 'next/link';

import { AdminWorkspaceLayout } from '@/features/admin/AdminWorkspaceLayout';
import { formatIctDateTime } from '@/modules/disputes/api';
import { ShopAvatar } from '@/shared/components/marketplace/ShopAvatar';
import { UnderlineTabs } from '@/shared/components/marketplace/UnderlineTabs';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { CopyButton } from '@/shared/components/ui/copy-button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { SearchInput } from '@/shared/components/ui/search-input';
import { ExternalLink } from 'lucide-react';

import {
  type DirectoryTab,
  useAdminUsersShops,
} from '../hooks/use-admin-users-shops';
import { AdminKycQueueTable } from './AdminKycQueueTable';
import { AdminShopsTable } from './AdminShopsTable';
import { AdminUsersTable } from './AdminUsersTable';
import { KycReviewModal } from './KycReviewModal';
import { UserAccountModal } from './UserAccountModal';

const DIRECTORY_TABS: readonly { key: DirectoryTab; label: string }[] = [
  { key: 'users', label: 'Users' },
  { key: 'shops', label: 'Shops' },
  { key: 'kyc', label: 'Owner KYC' },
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
    shopDetail,
    isShopDetailPending,
    isShopDetailError,
    selectedKycId,
    setSelectedKycId,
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
    handleToggleShopStatus,
    isUpdatingShopStatus,
  } = useAdminUsersShops();

  return (
    <AdminWorkspaceLayout activeNav="users" title="Users & Shops">
      <div className="space-y-6">
        <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] sm:text-[36px] sm:leading-[42px]">
          Users, shops &amp; KYC
        </h1>

        <UnderlineTabs
          ariaLabel="Directory sections"
          tabs={DIRECTORY_TABS}
          activeTab={tab}
          onChange={handleTabChange}
        />

        <div className="flex flex-wrap items-center gap-3">
          {tab !== 'kyc' && (
            <SearchInput
              wrapperClassName="flex-1 sm:max-w-sm"
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder={
                tab === 'users' ? 'Search name or email…' : 'Search shop name…'
              }
              aria-label="Search accounts"
            />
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
        <DialogContent
          side="left"
          showCloseButton={false}
          className="max-w-[480px] sm:max-w-[480px]"
        >
          {selectedShop && (
            <>
              <div className="border-rewear-border shrink-0 space-y-4 border-b p-6">
                <div className="flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => setSelectedShop(null)}
                    className="text-rewear-muted hover:text-rewear-text inline-flex min-h-11 cursor-pointer items-center gap-1 text-sm font-semibold transition"
                  >
                    <span>Close</span>
                    <span aria-hidden="true">×</span>
                  </button>
                  <Badge
                    variant={
                      selectedShop.status === 'ACTIVE' ? 'success' : 'secondary'
                    }
                  >
                    {selectedShop.status === 'ACTIVE' ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                <DialogHeader className="gap-1">
                  <DialogTitle className="flex items-center gap-3 text-[24px] leading-[30px] font-semibold tracking-[-0.02em]">
                    <ShopAvatar
                      name={selectedShop.name}
                      logoUrl={selectedShop.logoUrl}
                      size="sm"
                      className="border-rewear-border shrink-0 border"
                    />
                    <span>{selectedShop.name}</span>
                  </DialogTitle>
                  <DialogDescription className="sr-only">
                    Shop directory snapshot and verification cross-reference.
                  </DialogDescription>
                </DialogHeader>
              </div>

              <div className="flex-1 space-y-6 overflow-y-auto p-6 text-sm">
                <dl className="bg-rewear-soft/50 space-y-2.5 p-4 text-xs">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-rewear-muted">Shop ID</dt>
                    <dd className="inline-flex items-center gap-1 font-mono font-medium">
                      <span>{selectedShop.id}</span>
                      <CopyButton
                        value={selectedShop.id}
                        label="shop ID"
                        className="h-5 w-5"
                      />
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-rewear-muted">Created</dt>
                    <dd className="tabular-nums">
                      {formatIctDateTime(selectedShop.createdAt)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-rewear-muted">Updated</dt>
                    <dd className="tabular-nums">
                      {formatIctDateTime(
                        shopDetail?.updatedAt ?? selectedShop.updatedAt,
                      )}
                    </dd>
                  </div>
                </dl>

                {isShopDetailPending ? (
                  <p role="status" className="text-rewear-muted text-xs">
                    Loading shop details…
                  </p>
                ) : isShopDetailError ? (
                  <p role="alert" className="text-destructive text-xs">
                    Could not load additional shop details.
                  </p>
                ) : (
                  shopDetail && (
                    <>
                      <div className="border-rewear-border grid grid-cols-3 divide-x divide-y border bg-white text-center text-xs">
                        <div className="p-3">
                          <p className="text-rewear-muted">Listings</p>
                          <p className="mt-1 text-base font-semibold tabular-nums">
                            {shopDetail.stats.productCount}
                          </p>
                        </div>
                        <div className="p-3">
                          <p className="text-rewear-muted">Orders</p>
                          <p className="mt-1 text-base font-semibold tabular-nums">
                            {shopDetail.stats.orderCount}
                          </p>
                        </div>
                        <div className="p-3">
                          <p className="text-rewear-muted">Disputes</p>
                          <p className="mt-1 text-base font-semibold tabular-nums">
                            {shopDetail.stats.disputeCount}
                          </p>
                        </div>
                        <div className="p-3">
                          <p className="text-rewear-muted">Members</p>
                          <p className="mt-1 text-base font-semibold tabular-nums">
                            {shopDetail.stats.memberCount}
                          </p>
                        </div>
                        <div className="p-3">
                          <p className="text-rewear-muted">Followers</p>
                          <p className="mt-1 text-base font-semibold tabular-nums">
                            {shopDetail.stats.followerCount}
                          </p>
                        </div>
                        <div className="p-3">
                          <p className="text-rewear-muted">Rating</p>
                          <p className="mt-1 text-base font-semibold tabular-nums">
                            {shopDetail.stats.ratingAverage !== null
                              ? `${shopDetail.stats.ratingAverage.toFixed(1)} (${shopDetail.stats.reviewCount})`
                              : '—'}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <p className="text-rewear-muted text-xs font-semibold uppercase">
                          Owner
                        </p>
                        <dl className="border-rewear-border space-y-2 border bg-white p-4 text-xs">
                          {shopDetail.owner ? (
                            <>
                              <div className="flex items-center justify-between gap-4">
                                <dt className="text-rewear-muted">Name</dt>
                                <dd className="font-medium">
                                  {shopDetail.owner.fullName}
                                </dd>
                              </div>
                              <div className="flex items-center justify-between gap-4">
                                <dt className="text-rewear-muted">Email</dt>
                                <dd>{shopDetail.owner.email}</dd>
                              </div>
                            </>
                          ) : (
                            <p className="text-rewear-muted">
                              No owner recorded.
                            </p>
                          )}
                        </dl>
                      </div>

                      <div className="space-y-1.5">
                        <p className="text-rewear-muted text-xs font-semibold uppercase">
                          Verification (KYC)
                        </p>
                        <dl className="border-rewear-border space-y-2 border bg-white p-4 text-xs">
                          {shopDetail.kyc ? (
                            <>
                              <div className="flex items-center justify-between gap-4">
                                <dt className="text-rewear-muted">Status</dt>
                                <dd className="font-medium">
                                  {shopDetail.status === 'ACTIVE' &&
                                  shopDetail.kyc.reviewedAt
                                    ? 'Verified'
                                    : shopDetail.kyc.reviewedAt
                                      ? 'Reviewed'
                                      : shopDetail.kyc.submittedAt
                                        ? 'Pending review'
                                        : 'Draft'}
                                </dd>
                              </div>
                              <div className="flex items-center justify-between gap-4">
                                <dt className="text-rewear-muted">CCCD</dt>
                                <dd className="font-mono">
                                  {shopDetail.kyc.documentNumber}
                                </dd>
                              </div>
                              {shopDetail.kyc.submittedAt && (
                                <div className="flex items-center justify-between gap-4">
                                  <dt className="text-rewear-muted">
                                    Submitted
                                  </dt>
                                  <dd className="tabular-nums">
                                    {formatIctDateTime(
                                      shopDetail.kyc.submittedAt,
                                    )}
                                  </dd>
                                </div>
                              )}
                              {shopDetail.kyc.reviewedAt && (
                                <div className="flex items-center justify-between gap-4">
                                  <dt className="text-rewear-muted">
                                    Reviewed
                                  </dt>
                                  <dd className="tabular-nums">
                                    {formatIctDateTime(
                                      shopDetail.kyc.reviewedAt,
                                    )}
                                  </dd>
                                </div>
                              )}
                            </>
                          ) : (
                            <p className="text-rewear-muted">
                              KYC not submitted yet.
                            </p>
                          )}
                        </dl>
                      </div>

                      <div className="space-y-1.5">
                        <p className="text-rewear-muted text-xs font-semibold uppercase">
                          Pickup &amp; GHN
                        </p>
                        <dl className="border-rewear-border space-y-2 border bg-white p-4 text-xs">
                          {shopDetail.pickupLocation ? (
                            <>
                              <div className="flex items-center justify-between gap-4">
                                <dt className="text-rewear-muted">Contact</dt>
                                <dd>
                                  {shopDetail.pickupLocation.contactName} ·{' '}
                                  {shopDetail.pickupLocation.phone}
                                </dd>
                              </div>
                              <div className="flex items-start justify-between gap-4">
                                <dt className="text-rewear-muted shrink-0">
                                  Address
                                </dt>
                                <dd className="text-right">
                                  {[
                                    shopDetail.pickupLocation.addressLine1,
                                    shopDetail.pickupLocation.wardName,
                                    shopDetail.pickupLocation.districtName,
                                    shopDetail.pickupLocation.provinceName,
                                  ]
                                    .filter(Boolean)
                                    .join(', ')}
                                </dd>
                              </div>
                              <div className="flex items-center justify-between gap-4">
                                <dt className="text-rewear-muted">GHN</dt>
                                <dd className="font-medium">
                                  {shopDetail.pickupLocation.ghnSyncStatus}
                                  {shopDetail.pickupLocation.ghnShopId
                                    ? ` (#${shopDetail.pickupLocation.ghnShopId})`
                                    : ''}
                                </dd>
                              </div>
                            </>
                          ) : (
                            <p className="text-rewear-muted">
                              No pickup address configured.
                            </p>
                          )}
                        </dl>
                      </div>
                    </>
                  )
                )}

                <div className="space-y-1.5">
                  <p className="text-rewear-muted text-xs font-semibold uppercase">
                    Description
                  </p>
                  <p className="border-rewear-border border bg-white p-4 text-xs leading-5 whitespace-pre-line">
                    {selectedShop.description || 'No description provided.'}
                  </p>
                </div>
              </div>

              <div className="border-rewear-border flex items-center justify-between gap-3 border-t px-6 py-4">
                <Button
                  type="button"
                  size="lg"
                  variant={
                    selectedShop.status === 'ACTIVE' ? 'destructive' : 'outline'
                  }
                  disabled={isUpdatingShopStatus}
                  onClick={() => handleToggleShopStatus(selectedShop)}
                >
                  {isUpdatingShopStatus
                    ? 'Saving…'
                    : selectedShop.status === 'ACTIVE'
                      ? 'Suspend shop'
                      : 'Reactivate shop'}
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  render={
                    <Link
                      href={`/shops/${selectedShop.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    />
                  }
                  nativeButton={false}
                >
                  <span>View public shop</span>
                  <ExternalLink size={14} aria-hidden="true" />
                </Button>
              </div>
            </>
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
