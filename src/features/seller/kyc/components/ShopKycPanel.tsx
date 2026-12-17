'use client';

import { formatIctDateTime } from '@/modules/disputes/api';

import { useShopKycPanel } from '../hooks/use-shop-kyc-panel';
import { ShopKycSubmissionBlock } from './ShopKycSubmissionBlock';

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
      {active && detail?.identity?.documentNumber && (
        <label className="grid gap-1 text-sm font-semibold">
          CCCD number
          <input
            type="text"
            value={detail.identity.documentNumber}
            disabled
            readOnly
            className="border-rewear-border bg-rewear-soft text-rewear-muted min-h-11 rounded-lg border px-3 font-normal"
          />
        </label>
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
      {!active && (
        <ShopKycSubmissionBlock
          shopId={shopId}
          isPickupPending={isPickupPending}
          isPickupError={isPickupError}
          refetchPickup={refetchPickup}
          pickupConnected={pickupConnected}
          awaitingReview={awaitingReview}
          editing={editing}
          setEditing={setEditing}
          formKey={detail?.updatedAt ?? 'new'}
          defaultDocumentNumber={detail?.identity?.documentNumber}
          onSubmitted={handleSubmitted}
        />
      )}
    </section>
  );
}
