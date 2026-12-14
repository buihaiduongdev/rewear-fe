'use client';

import Link from 'next/link';

import { formatIctDateTime } from '@/modules/disputes/api';

import { useShopKycPanel } from '../hooks/use-shop-kyc-panel';
import { SellerKycForm } from './SellerKycForm';

export function ShopKycPanel({
  shopId,
  userId,
  active,
}: {
  shopId: string;
  userId?: string;
  active: boolean;
}) {
  const {
    detail,
    heading,
    awaitingReview,
    editing,
    setEditing,
    downloadError,
    isDetailPending,
    isDetailError,
    refetchDetail,
    isPickupPending,
    isPickupError,
    refetchPickup,
    pickupConnected,
    handleSubmitted,
    handleDownload,
  } = useShopKycPanel({ shopId, userId, active });

  if (isDetailError) {
    return (
      <p role="alert" className="text-sm">
        Could not load verification details.{' '}
        <button className="font-semibold underline" onClick={refetchDetail}>
          Retry
        </button>
      </p>
    );
  }

  if (isDetailPending) {
    return (
      <p role="status" className="text-sm">
        Loading verification…
      </p>
    );
  }

  const showFeedback = !active && !awaitingReview && Boolean(detail?.reason);
  const documents = detail?.documents ?? [];

  return (
    <section className="border-rewear-border space-y-5 rounded-lg border bg-white p-6">
      <h2 className="text-lg font-semibold">{heading}</h2>
      {detail?.submittedAt && (
        <p className="text-rewear-muted text-sm">
          Submitted {formatIctDateTime(detail.submittedAt)}
        </p>
      )}
      {showFeedback && (
        <div className="bg-rewear-soft rounded-lg p-4 text-sm">
          <p className="font-semibold">Reviewer feedback</p>
          <p>{detail?.reason}</p>
        </div>
      )}
      {documents.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {documents.map(({ id, slot }) => (
            <button
              key={id}
              type="button"
              className="border-rewear-border hover:bg-rewear-soft min-h-11 rounded-lg border px-3 text-sm font-semibold"
              onClick={() => handleDownload(id)}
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
        (isPickupPending ? (
          <p role="status" className="text-sm">
            Checking GHN connection…
          </p>
        ) : isPickupError ? (
          <p role="alert" className="text-sm">
            Could not check the pickup address.{' '}
            <button
              type="button"
              className="font-semibold underline"
              onClick={refetchPickup}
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
