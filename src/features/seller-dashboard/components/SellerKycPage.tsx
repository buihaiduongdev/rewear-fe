'use client';

import { useState } from 'react';

import Link from 'next/link';

import { formatIctDateTime } from '@/modules/disputes/api';
import {
  downloadMyKycDocument,
  getMyApplicationDetail,
  isKycAwaitingReview,
  listMyApplications,
  type ShopKycDetail,
} from '@/modules/kyc/api';
import { useShopMemberships } from '@/modules/shop/hooks/use-shop-memberships';
import { getApiErrorMessage } from '@/shared/api/api-error';
import { usePickupLocationControllerFindShop } from '@/shared/api/query-generated/pickup-locations/pickup-locations';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

import { SellerKycForm } from './SellerKycForm';
import { SellerWorkspaceLayout } from './SellerWorkspaceLayout';

export function SellerKycPage() {
  const { data: session, status } = useSession();
  const enabled = status === 'authenticated' && !session?.error;
  const userId = session?.user.id;
  const memberships = useShopMemberships(enabled, userId);
  const membership = memberships.data?.data;
  const shop = membership?.memberRole === 'OWNER' ? membership.shop : undefined;

  return (
    <SellerWorkspaceLayout
      activeNav="settings"
      shopName={shop?.name ?? 'Seller workspace'}
    >
      <div className="mx-auto max-w-[960px] space-y-6">
        <Link
          href="/selling"
          className="text-rewear-muted text-sm font-semibold hover:underline"
        >
          Back to seller workspace
        </Link>
        <h1 className="text-[28px] leading-[36px] font-semibold">
          Identity verification (KYC)
        </h1>
        {memberships.isError ? (
          <p role="alert">
            Could not load shop membership.{' '}
            <button
              className="underline"
              onClick={() => void memberships.refetch()}
            >
              Retry
            </button>
          </p>
        ) : shop ? (
          <ShopKycPanel
            key={shop.id}
            shopId={shop.id}
            userId={userId}
            active={shop.status === 'ACTIVE'}
          />
        ) : enabled && memberships.isPending ? (
          <p role="status">Loading shop membership…</p>
        ) : (
          <p>Only a shop owner can submit identity verification.</p>
        )}
      </div>
    </SellerWorkspaceLayout>
  );
}

function ShopKycPanel({
  shopId,
  userId,
  active,
}: {
  shopId: string;
  userId?: string;
  active: boolean;
}) {
  const client = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [downloadError, setDownloadError] = useState('');
  const listKey = ['seller-kyc-applications', userId, shopId] as const;
  const list = useQuery({
    queryKey: listKey,
    queryFn: ({ signal }) =>
      listMyApplications({ page: 1, limit: 20 }, { signal }),
    retry: false,
  });
  const latest = list.data?.data.data.find(
    (application) => application.shopId === shopId,
  );
  const detailKey = ['seller-kyc-detail', userId, shopId, latest?.id] as const;
  const detailQuery = useQuery({
    queryKey: detailKey,
    queryFn: () => getMyApplicationDetail(shopId, latest!.id),
    enabled: Boolean(latest),
    retry: false,
    gcTime: 0,
  });
  const detail = detailQuery.data?.data;
  const awaitingReview = isKycAwaitingReview(latest);
  const pickup = usePickupLocationControllerFindShop(shopId, {
    query: {
      queryKey: ['pickup-location', userId, 'shop', shopId],
      enabled: !active,
      retry: false,
    },
    request: { headers: { 'X-Shop-Id': shopId } },
  });
  const pickupConnected =
    pickup.data?.data.location?.ghnSyncStatus === 'CONNECTED';

  const handleSubmitted = (application: ShopKycDetail) => {
    setEditing(false);
    const { id, submittedAt, reviewedAt, reason, createdAt, updatedAt } =
      application;
    const summary = {
      id,
      shopId,
      submittedAt,
      reviewedAt,
      reason,
      createdAt,
      updatedAt,
    };
    client.setQueryData<typeof list.data>(
      listKey,
      (existing) =>
        existing && {
          ...existing,
          data: {
            ...existing.data,
            data: [
              summary,
              ...existing.data.data.filter(({ id }) => id !== summary.id),
            ],
          },
        },
    );
    void client.invalidateQueries({
      queryKey: ['seller-kyc-detail', userId, shopId, application.id],
    });
    void client.invalidateQueries({ queryKey: listKey });
  };

  if (list.isError || (latest && detailQuery.isError)) {
    return (
      <p role="alert" className="text-sm">
        Could not load verification details.{' '}
        <button
          className="font-semibold underline"
          onClick={() =>
            void (list.isError ? list.refetch() : detailQuery.refetch())
          }
        >
          Retry
        </button>
      </p>
    );
  }

  if (list.isPending || (latest && detailQuery.isPending)) {
    return (
      <p role="status" className="text-sm">
        Loading verification…
      </p>
    );
  }

  return (
    <section className="border-rewear-border space-y-5 rounded-lg border bg-white p-6">
      <h2 className="text-lg font-semibold">
        {active
          ? 'Shop verified'
          : awaitingReview
            ? 'KYC in review'
            : 'Verify shop owner identity'}
      </h2>
      {detail?.submittedAt && (
        <p className="text-rewear-muted text-sm">
          Submitted {formatIctDateTime(detail.submittedAt)}
        </p>
      )}
      {!active && !awaitingReview && detail?.reason && (
        <div className="bg-rewear-soft rounded-lg p-4 text-sm">
          <p className="font-semibold">Reviewer feedback</p>
          <p>{detail.reason}</p>
        </div>
      )}
      {detail && detail.documents.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {detail.documents.map(({ id, slot }) => (
            <button
              key={id}
              type="button"
              className="border-rewear-border hover:bg-rewear-soft min-h-11 rounded-lg border px-3 text-sm font-semibold"
              onClick={() => {
                setDownloadError('');
                void downloadMyKycDocument(shopId, id).catch((error) =>
                  setDownloadError(getApiErrorMessage(error)),
                );
              }}
            >
              Download {slot === 'FRONT' ? 'front' : 'back'} of CCCD
            </button>
          ))}
        </div>
      )}
      {downloadError && (
        <p role="alert" className="text-destructive text-sm">
          {downloadError}
        </p>
      )}
      {!active &&
        (pickup.isPending ? (
          <p role="status" className="text-sm">
            Checking GHN connection…
          </p>
        ) : pickup.isError ? (
          <p role="alert" className="text-sm">
            Could not check the pickup address.{' '}
            <button
              type="button"
              className="font-semibold underline"
              onClick={() => void pickup.refetch()}
            >
              Retry
            </button>
          </p>
        ) : !pickupConnected ? (
          <p className="text-sm">
            Connect your pickup address to GHN before submitting KYC.{' '}
            <Link
              className="font-semibold underline"
              href={'/selling/pickup?shopId=' + encodeURIComponent(shopId)}
            >
              Manage pickup address
            </Link>
          </p>
        ) : awaitingReview && !editing ? (
          <button
            type="button"
            className="min-h-11 text-sm font-semibold underline"
            onClick={() => setEditing(true)}
          >
            Replace submission
          </button>
        ) : (
          <SellerKycForm
            key={detail?.updatedAt ?? 'new'}
            shopId={shopId}
            canSubmit={pickupConnected}
            defaultDocumentNumber={detail?.identity?.documentNumber}
            onSubmitted={handleSubmitted}
          />
        ))}
    </section>
  );
}
