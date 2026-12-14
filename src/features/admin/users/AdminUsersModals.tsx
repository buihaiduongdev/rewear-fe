'use client';

import { useState } from 'react';

import { shortId } from '@/modules/disputes/api';
import {
  downloadAdminKycDocument,
  isKycAwaitingReview,
} from '@/modules/kyc/api';
import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  shopKycControllerAdminDetail,
  shopKycControllerDecide,
} from '@/shared/api/generated/shop-kyc/shop-kyc';
import type {
  ShopKycControllerDecideBody,
  UserControllerFindAll200DataDataItem,
  UserControllerUpdateBodyRole,
  UserControllerUpdateBodyStatus,
} from '@/shared/api/models';
import { useUserControllerUpdate } from '@/shared/api/query-generated/users/users';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { useMutation, useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { FileText } from 'lucide-react';

export function UserAccountModal({
  user,
  onClose,
  onSaved,
}: {
  user: UserControllerFindAll200DataDataItem;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const [role, setRole] = useState<UserControllerUpdateBodyRole>(user.role);
  const [status, setStatus] = useState<UserControllerUpdateBodyStatus>(
    user.status,
  );
  const [error, setError] = useState('');

  const updateMutation = useUserControllerUpdate({
    mutation: {
      meta: { skipSuccessToast: true, skipErrorToast: true },
      onSuccess: () => void onSaved(),
      onError: (err) => setError(getApiErrorMessage(err)),
    },
  });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="border-rewear-border max-w-[480px] rounded-lg border p-8">
        <DialogTitle>Account details</DialogTitle>
        <DialogDescription>
          {user.fullName} ({user.email})
        </DialogDescription>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setError('');
            updateMutation.mutate({
              id: user.id,
              data: { role, status },
            });
          }}
        >
          <label className="grid gap-1.5 text-sm font-semibold">
            Account status
            <select
              value={status ?? 'ACTIVE'}
              onChange={(e) =>
                setStatus(e.target.value as UserControllerUpdateBodyStatus)
              }
              className="border-rewear-border min-h-11 rounded-lg border bg-white px-3 font-normal"
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Suspended / Inactive</option>
            </select>
          </label>
          <label className="grid gap-1.5 text-sm font-semibold">
            Role
            <select
              value={role ?? 'USER'}
              onChange={(e) =>
                setRole(e.target.value as UserControllerUpdateBodyRole)
              }
              className="border-rewear-border min-h-11 rounded-lg border bg-white px-3 font-normal"
            >
              <option value="USER">User</option>
              <option value="ADMIN">Admin</option>
            </select>
          </label>
          {error && (
            <p role="alert" className="text-sm text-[#BA1A1A]">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="border-rewear-border min-h-11 rounded-lg border px-4 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updateMutation.isPending}
              className="bg-rewear-accent text-rewear-text min-h-11 rounded-lg px-5 text-sm font-semibold disabled:opacity-50"
            >
              {updateMutation.isPending ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function KycReviewModal({
  applicationId,
  onClose,
  onDecided,
  onStale,
}: {
  applicationId: string;
  onClose: () => void;
  onDecided: () => Promise<void>;
  onStale: () => Promise<void>;
}) {
  const [outcome, setOutcome] =
    useState<ShopKycControllerDecideBody['outcome']>('APPROVED');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [stale, setStale] = useState(false);

  const detailQuery = useQuery({
    queryKey: ['admin-kyc-detail', applicationId],
    queryFn: ({ signal }) =>
      shopKycControllerAdminDetail(applicationId, { signal }),
    retry: false,
    gcTime: 0,
  });

  const decideMutation = useMutation({
    mutationFn: (decision: ShopKycControllerDecideBody) =>
      shopKycControllerDecide(applicationId, decision),
    onSuccess: onDecided,
    onError: (error) => {
      if (isAxiosError(error) && error.response?.status === 404) {
        setStale(true);
        return;
      }
      setError(getApiErrorMessage(error));
    },
  });

  const detail = detailQuery.data?.data;
  const unavailable =
    stale ||
    (isAxiosError(detailQuery.error) &&
      detailQuery.error.response?.status === 404);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="border-rewear-border max-h-[90dvh] max-w-[600px] overflow-y-auto rounded-lg border p-8">
        <DialogTitle>Review owner KYC</DialogTitle>
        <DialogDescription>
          Check both sides of the submitted CCCD before deciding.
        </DialogDescription>
        {unavailable ? (
          <div role="alert" className="space-y-2 text-sm">
            <p>This application is no longer available for review.</p>
            <button
              type="button"
              className="min-h-11 font-semibold underline"
              onClick={() => void onStale()}
            >
              Refresh KYC queue
            </button>
          </div>
        ) : detailQuery.isPending ? (
          <p role="status" className="text-rewear-muted text-sm">
            Loading application…
          </p>
        ) : detailQuery.isError || !detail ? (
          <p role="alert" className="text-destructive text-sm">
            Could not load KYC application.{' '}
            <button
              type="button"
              className="font-semibold underline"
              onClick={() => void detailQuery.refetch()}
            >
              Retry
            </button>
          </p>
        ) : (
          <div className="space-y-5 text-sm">
            <dl className="bg-rewear-soft grid gap-3 rounded-lg p-4 sm:grid-cols-2">
              <div>
                <dt className="text-rewear-muted text-xs">Shop ID</dt>
                <dd className="font-mono">{shortId(detail.shopId)}</dd>
              </div>
              {detail.identity && (
                <div>
                  <dt className="text-rewear-muted text-xs">CCCD number</dt>
                  <dd className="font-mono font-semibold">
                    {detail.identity.documentNumber}
                  </dd>
                </div>
              )}
            </dl>
            {detail.documents.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {detail.documents.map(({ id, slot }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setError('');
                      void downloadAdminKycDocument(id).catch((error) =>
                        setError(getApiErrorMessage(error)),
                      );
                    }}
                    className="border-rewear-border hover:bg-rewear-soft inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 text-xs font-semibold"
                  >
                    <FileText size={14} aria-hidden="true" />
                    Download {slot === 'FRONT' ? 'front' : 'back'} of CCCD
                  </button>
                ))}
              </div>
            )}
            {error && (
              <p role="alert" className="text-destructive text-sm">
                {error}
              </p>
            )}
            {isKycAwaitingReview(detail) && (
              <form
                className="border-rewear-border space-y-4 border-t pt-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  const trimmedReason = reason.trim();
                  if (
                    decideMutation.isPending ||
                    trimmedReason.length < 3 ||
                    trimmedReason.length > 2000
                  )
                    return;
                  setError('');
                  decideMutation.mutate({ outcome, reason: trimmedReason });
                }}
              >
                <label className="grid gap-1.5 font-semibold">
                  Decision
                  <select
                    value={outcome}
                    onChange={(event) =>
                      setOutcome(
                        event.target.value === 'APPROVED'
                          ? 'APPROVED'
                          : 'REJECTED',
                      )
                    }
                    className="border-rewear-border min-h-11 rounded-lg border bg-white px-3 font-normal"
                  >
                    <option value="APPROVED">Approve KYC</option>
                    <option value="REJECTED">Reject application</option>
                  </select>
                </label>
                <label className="grid gap-1.5 font-semibold">
                  Reason shown to the seller
                  <textarea
                    required
                    minLength={3}
                    maxLength={2000}
                    rows={2}
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    placeholder="Reason shown to the seller"
                    className="border-rewear-border rounded-lg border p-2.5 font-normal"
                  />
                </label>
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="border-rewear-border min-h-11 rounded-lg border px-4 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={
                      decideMutation.isPending || reason.trim().length < 3
                    }
                    className="bg-rewear-accent text-rewear-text min-h-11 rounded-lg px-5 font-semibold disabled:opacity-50"
                  >
                    {decideMutation.isPending ? 'Saving…' : 'Submit decision'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
