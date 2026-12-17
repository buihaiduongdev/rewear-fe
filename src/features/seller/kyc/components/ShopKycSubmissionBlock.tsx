'use client';

import type { ComponentProps } from 'react';

import Link from 'next/link';

import { SellerKycForm } from './SellerKycForm';

export function ShopKycSubmissionBlock({
  shopId,
  isPickupPending,
  isPickupError,
  refetchPickup,
  pickupConnected,
  awaitingReview,
  editing,
  setEditing,
  formKey,
  defaultDocumentNumber,
  onSubmitted,
}: {
  shopId: string;
  isPickupPending: boolean;
  isPickupError: boolean;
  refetchPickup: () => void;
  pickupConnected: boolean;
  awaitingReview: boolean;
  editing: boolean;
  setEditing: (editing: boolean) => void;
  formKey: string;
  defaultDocumentNumber?: string;
  onSubmitted: ComponentProps<typeof SellerKycForm>['onSubmitted'];
}) {
  if (isPickupPending) {
    return (
      <p role="status" className="text-sm">
        Checking GHN connection…
      </p>
    );
  }
  if (isPickupError) {
    return (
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
    );
  }
  if (!pickupConnected) {
    return (
      <p className="text-sm">
        Connect your pickup address to GHN before submitting KYC.{' '}
        <Link
          className="font-semibold underline"
          href={'/selling/pickup?shopId=' + encodeURIComponent(shopId)}
        >
          Manage pickup address
        </Link>
      </p>
    );
  }
  if (awaitingReview && !editing) {
    return (
      <button
        type="button"
        className="min-h-11 text-sm font-semibold underline"
        onClick={() => setEditing(true)}
      >
        Replace submission
      </button>
    );
  }
  return (
    <SellerKycForm
      key={formKey}
      shopId={shopId}
      canSubmit={pickupConnected}
      defaultDocumentNumber={defaultDocumentNumber}
      onSubmitted={onSubmitted}
    />
  );
}
