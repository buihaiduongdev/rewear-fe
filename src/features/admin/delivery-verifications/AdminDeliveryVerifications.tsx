'use client';

import { type FormEvent, useState } from 'react';

import { formatIctDateTime } from '@/modules/disputes/api';
import {
  getPendingDeliveries,
  type PendingDelivery,
  verifyDelivery,
} from '@/modules/order/admin-delivery-verification-api';
import { getApiErrorMessage } from '@/shared/api/api-error';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

const fieldClass = 'border-rewear-border min-h-10 rounded-md border px-3 py-2';

export function AdminDeliveryVerifications() {
  const { data: session } = useSession();
  if (!session?.user.id || session.error || session.user.role !== 'ADMIN')
    return null;
  return <DeliveryQueue key={session.user.id} userId={session.user.id} />;
}

function DeliveryQueue({ userId }: { userId: string }) {
  const client = useQueryClient();
  const [offsets, setOffsets] = useState([0]);
  const [selected, setSelected] = useState<PendingDelivery | null>(null);
  const [notice, setNotice] = useState('');
  const offset = offsets.at(-1) ?? 0;
  const key = ['admin-delivery-verifications', userId];
  const queue = useQuery({
    queryKey: [...key, offset],
    queryFn: ({ signal }) => getPendingDeliveries(offset, signal),
    meta: { skipErrorToast: true },
  });
  const nextOffset = queue.data?.nextOffset;

  return (
    <section
      aria-labelledby="delivery-verification-heading"
      className="space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1
            id="delivery-verification-heading"
            className="text-2xl font-semibold"
          >
            Delivery verification
          </h1>
          <p className="text-rewear-muted mt-1 text-sm">
            Confirm the delivery time from GHN evidence to start the 72-hour
            claim window.
          </p>
        </div>
        <Button
          variant="outline"
          disabled={queue.isFetching}
          onClick={() => void queue.refetch()}
        >
          Refresh
        </Button>
      </div>
      {notice && <p role="status">{notice}</p>}
      {queue.isPending && <p role="status">Loading deliveries…</p>}
      {queue.isError && <p role="alert">{getApiErrorMessage(queue.error)}</p>}
      {queue.data?.items.length === 0 && (
        <p>No deliveries awaiting verification.</p>
      )}
      {Boolean(queue.data?.items.length) && (
        <ul className="border-rewear-border divide-rewear-border divide-y rounded-lg border bg-white">
          {queue.data?.items.map((delivery) => (
            <li
              key={delivery.id}
              className="flex flex-wrap items-center justify-between gap-3 p-4"
            >
              <div>
                <p className="font-semibold">
                  {delivery.orderCode} · {delivery.shopName}
                </p>
                <p className="text-rewear-muted text-sm">
                  {delivery.trackingCode ?? 'Waybill unavailable'} · Observed{' '}
                  {formatIctDateTime(delivery.observedAt)}
                </p>
              </div>
              <Button
                variant="outline"
                aria-label={`Verify ${delivery.orderCode}`}
                onClick={() => {
                  setNotice('');
                  setSelected(delivery);
                }}
              >
                Verify delivery
              </Button>
            </li>
          ))}
        </ul>
      )}
      {(offsets.length > 1 || nextOffset != null) && (
        <div className="flex gap-2">
          <Button
            variant="outline"
            disabled={offsets.length === 1 || queue.isFetching}
            onClick={() => setOffsets(offsets.slice(0, -1))}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            disabled={nextOffset == null || queue.isFetching}
            onClick={() => {
              if (nextOffset != null) setOffsets([...offsets, nextOffset]);
            }}
          >
            Next
          </Button>
        </div>
      )}
      {selected && (
        <VerificationDialog
          delivery={selected}
          onClose={() => setSelected(null)}
          onVerified={async () => {
            setNotice(`${selected.orderCode} verified.`);
            setSelected(null);
            setOffsets([0]);
            await client.invalidateQueries({ queryKey: key });
          }}
        />
      )}
    </section>
  );
}

function VerificationDialog({
  delivery,
  onClose,
  onVerified,
}: {
  delivery: PendingDelivery;
  onClose: () => void;
  onVerified: () => Promise<void>;
}) {
  const [validation, setValidation] = useState('');
  const mutation = useMutation({
    mutationFn: (input: Parameters<typeof verifyDelivery>[1]) =>
      verifyDelivery(delivery.id, input),
    onSuccess: onVerified,
    meta: { skipErrorToast: true, skipSuccessToast: true },
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mutation.isPending) return;
    const fields = new FormData(event.currentTarget);
    const time = Date.parse(`${fields.get('deliveredAt')}+07:00`);
    const reason = String(fields.get('reason') ?? '').trim();
    const evidence = String(fields.get('evidence') ?? '').trim();
    if (
      !Number.isFinite(time) ||
      time < Date.parse(delivery.createdAt) ||
      time > Date.parse(delivery.observedAt)
    ) {
      setValidation(
        'Enter a delivery time between order creation and the time Rewear observed the delivery.',
      );
      return;
    }
    if (!reason || !evidence) {
      setValidation('Enter the reason and the carrier evidence.');
      return;
    }
    setValidation('');
    mutation.mutate({
      deliveredAt: new Date(time).toISOString(),
      reason,
      evidence,
    });
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !mutation.isPending) onClose();
      }}
    >
      <DialogContent>
        <DialogTitle>Verify {delivery.orderCode}</DialogTitle>
        <DialogDescription>
          Use the delivery timestamp shown in GHN tracking or its proof of
          delivery. The recorded time determines the buyer’s claim deadline.
        </DialogDescription>
        <form className="space-y-4" onSubmit={submit}>
          <label className="grid gap-1 text-sm">
            Delivered at (Vietnam time)
            <input
              name="deliveredAt"
              type="datetime-local"
              step="1"
              required
              className={fieldClass}
            />
          </label>
          <label className="grid gap-1 text-sm">
            Reason
            <input
              name="reason"
              required
              maxLength={1000}
              className={fieldClass}
            />
          </label>
          <label className="grid gap-1 text-sm">
            Carrier evidence
            <textarea
              name="evidence"
              required
              maxLength={2000}
              rows={3}
              className={fieldClass}
            />
          </label>
          {(validation || mutation.isError) && (
            <p role="alert" className="text-sm text-red-700">
              {validation || getApiErrorMessage(mutation.error)}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={mutation.isPending}
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Saving…' : 'Save verification'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
