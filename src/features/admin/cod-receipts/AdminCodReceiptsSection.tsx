'use client';

import { type FormEvent, useState } from 'react';

import {
  type CodReceiptHistoryEntry,
  type CodReceiptInput,
  codReceiptInputSchema,
  type CodReceiptSummary,
  listCodReceiptHistory,
  listCodReceipts,
  recordCodReceipt,
} from '@/modules/cod/admin-cod-receipts-api';
import { getApiErrorMessage } from '@/shared/api/api-error';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { Input } from '@/shared/components/ui/input';
import { Textarea } from '@/shared/components/ui/textarea';
import { formatPrice } from '@/shared/utils/product';
import { Tabs } from '@base-ui/react/tabs';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

function remainingBalance(order: CodReceiptSummary) {
  return order.expectedAmount - order.cashReceived - order.feeDeducted;
}

const historyDate = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Ho_Chi_Minh',
});

export function AdminCodReceiptsSection() {
  const { data: session, status } = useSession();
  const userId = session?.user.id;

  if (
    status !== 'authenticated' ||
    session?.error ||
    session?.user.role !== 'ADMIN' ||
    !userId
  ) {
    return null;
  }

  return <CodReceiptWorkspace key={userId} userId={userId} />;
}

function CodReceiptWorkspace({ userId }: { userId: string }) {
  const client = useQueryClient();
  const queryKey = ['admin-cod-receipts', userId];
  const [tab, setTab] = useState<'queue' | 'history'>('queue');
  const [pageOffsets, setPageOffsets] = useState({ queue: [0], history: [0] });
  const [selected, setSelected] = useState<CodReceiptSummary | null>(null);
  const [notice, setNotice] = useState('');
  const offsets = pageOffsets[tab];
  const queueOffset = pageOffsets.queue.at(-1) ?? 0;
  const historyOffset = pageOffsets.history.at(-1) ?? 0;

  const queue = useQuery({
    queryKey: [...queryKey, 'queue', queueOffset],
    queryFn: ({ signal }) => listCodReceipts(queueOffset, signal),
    enabled: tab === 'queue',
    meta: { skipErrorToast: true },
  });
  const history = useQuery({
    queryKey: [...queryKey, 'history', historyOffset],
    queryFn: ({ signal }) => listCodReceiptHistory(historyOffset, signal),
    enabled: tab === 'history',
    meta: { skipErrorToast: true },
  });
  const activeQuery = tab === 'queue' ? queue : history;
  const items = queue.data?.items ?? [];
  const historyItems = history.data?.items ?? [];
  const nextOffset = activeQuery.data?.nextOffset;

  const receipt = useMutation({
    mutationFn: ({ id, input }: { id: string; input: CodReceiptInput }) =>
      recordCodReceipt(id, input),
    meta: { skipErrorToast: true, skipSuccessToast: true },
    onSuccess: async (updated) => {
      const remaining = remainingBalance(updated);
      setNotice(
        remaining > 0
          ? `Receipt recorded for ${updated.orderCode}. ${formatPrice(remaining)} remains.`
          : `${updated.orderCode} is fully reconciled.`,
      );
      setSelected(null);
      setPageOffsets({ queue: [0], history: [0] });
      await client.invalidateQueries({ queryKey });
    },
  });

  const isBusy = activeQuery.isFetching || receipt.isPending;

  return (
    <section className="space-y-4" aria-labelledby="cod-receipts-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 id="cod-receipts-heading" className="text-xl font-semibold">
          COD receipt reconciliation
        </h1>
        <Button
          variant="outline"
          disabled={isBusy}
          onClick={() => void activeQuery.refetch()}
        >
          Refresh
        </Button>
      </div>
      <Tabs.Root
        value={tab}
        onValueChange={(value) => {
          if (value === 'queue' || value === 'history') setTab(value);
        }}
        className="space-y-4"
      >
        <Tabs.List
          aria-label="COD receipt views"
          className="border-rewear-border flex gap-4 border-b"
        >
          <ReceiptTab value="queue">Awaiting reconciliation</ReceiptTab>
          <ReceiptTab value="history">History</ReceiptTab>
        </Tabs.List>
        {activeQuery.isPending && (
          <p role="status">
            {tab === 'queue'
              ? 'Loading COD receipts…'
              : 'Loading receipt history…'}
          </p>
        )}
        {activeQuery.isError && (
          <p role="alert">{getApiErrorMessage(activeQuery.error)}</p>
        )}
        <Tabs.Panel value="queue" className="space-y-4">
          {notice && (
            <p role="status" className="text-sm">
              {notice}
            </p>
          )}
          {queue.isSuccess && items.length === 0 && (
            <p className="text-rewear-muted text-sm">
              No COD receipts awaiting reconciliation.
            </p>
          )}
          {items.length > 0 && (
            <ul className="border-rewear-border divide-rewear-border divide-y rounded-lg border bg-white">
              {items.map((item) => (
                <li key={item.orderId} className="space-y-3 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-semibold">{item.orderCode}</h2>
                    <Button
                      variant="outline"
                      disabled={isBusy}
                      aria-label={`Record receipt for ${item.orderCode}`}
                      onClick={() => {
                        receipt.reset();
                        setNotice('');
                        setSelected(item);
                      }}
                    >
                      Record receipt
                    </Button>
                  </div>
                  <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                    {(
                      [
                        ['Expected COD', item.expectedAmount],
                        ['Cash received', item.cashReceived],
                        ['Carrier fee recorded', item.feeDeducted],
                        ['Remaining balance', remainingBalance(item)],
                      ] as const
                    ).map(([label, amount]) => (
                      <div key={label}>
                        <dt className="text-rewear-muted">{label}</dt>
                        <dd className="font-medium tabular-nums">
                          {formatPrice(amount)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </li>
              ))}
            </ul>
          )}
        </Tabs.Panel>
        <Tabs.Panel value="history">
          {history.isSuccess && historyItems.length === 0 && (
            <p className="text-rewear-muted text-sm">
              No recorded COD receipts.
            </p>
          )}
          {historyItems.length > 0 && <ReceiptHistory items={historyItems} />}
        </Tabs.Panel>
      </Tabs.Root>
      {(offsets.length > 1 || nextOffset != null) && (
        <div className="flex gap-2">
          <Button
            variant="outline"
            disabled={offsets.length === 1 || isBusy}
            onClick={() =>
              setPageOffsets({ ...pageOffsets, [tab]: offsets.slice(0, -1) })
            }
          >
            Previous
          </Button>
          <Button
            variant="outline"
            disabled={nextOffset == null || isBusy}
            onClick={() => {
              if (nextOffset != null) {
                setPageOffsets({
                  ...pageOffsets,
                  [tab]: [...offsets, nextOffset],
                });
              }
            }}
          >
            Next
          </Button>
        </div>
      )}
      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open && !receipt.isPending) setSelected(null);
        }}
      >
        {selected && (
          <DialogContent showCloseButton={!receipt.isPending}>
            <DialogTitle>Record receipt for {selected.orderCode}</DialogTitle>
            <DialogDescription>
              {formatPrice(remainingBalance(selected))} remaining. Enter the
              cash received and any carrier fee deducted for this transfer.
              Evidence should show both amounts.
            </DialogDescription>
            <ReceiptForm
              key={selected.orderId}
              remaining={remainingBalance(selected)}
              isPending={receipt.isPending}
              serverError={receipt.error}
              onCancel={() => setSelected(null)}
              onSave={(input) =>
                receipt.mutate({ id: selected.orderId, input })
              }
            />
          </DialogContent>
        )}
      </Dialog>
    </section>
  );
}

function ReceiptTab({ value, children }: { value: string; children: string }) {
  return (
    <Tabs.Tab
      value={value}
      className="text-rewear-muted hover:text-rewear-text focus-visible:ring-ring data-active:border-rewear-text data-active:text-rewear-text min-h-11 cursor-pointer border-b-2 border-transparent px-1 text-sm font-semibold focus-visible:ring-2 focus-visible:outline-none"
    >
      {children}
    </Tabs.Tab>
  );
}

function ReceiptHistory({ items }: { items: CodReceiptHistoryEntry[] }) {
  return (
    <ul className="border-rewear-border divide-rewear-border divide-y rounded-lg border bg-white">
      {items.map((item) => (
        <li key={item.id} className="space-y-3 p-4">
          <h2 className="font-semibold">{item.orderCode}</h2>
          <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
            <div className="col-span-2">
              <dt className="text-rewear-muted">Bank reference</dt>
              <dd className="font-medium wrap-anywhere">
                {item.bankReference}
              </dd>
            </div>
            <div>
              <dt className="text-rewear-muted">Cash received</dt>
              <dd className="font-medium tabular-nums">
                {formatPrice(item.cashAmount)}
              </dd>
            </div>
            <div>
              <dt className="text-rewear-muted">Carrier fee deducted</dt>
              <dd className="font-medium tabular-nums">
                {formatPrice(item.feeDeducted)}
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-rewear-muted">Recorded at (ICT)</dt>
              <dd>
                <time dateTime={item.recordedAt}>
                  {historyDate.format(new Date(item.recordedAt))}
                </time>
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-rewear-muted">Recorded by</dt>
              <dd className="wrap-anywhere">
                {item.actorName || item.actorId}
              </dd>
            </div>
            <div className="col-span-2 sm:col-span-4">
              <dt className="text-rewear-muted">Evidence</dt>
              <dd className="wrap-anywhere whitespace-pre-wrap">
                {item.evidence}
              </dd>
            </div>
          </dl>
        </li>
      ))}
    </ul>
  );
}

function ReceiptForm({
  remaining,
  isPending,
  serverError,
  onCancel,
  onSave,
}: {
  remaining: number;
  isPending: boolean;
  serverError: Error | null;
  onCancel: () => void;
  onSave: (input: CodReceiptInput) => void;
}) {
  const [validationError, setValidationError] = useState('');

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending) return;

    const fields = new FormData(event.currentTarget);
    const parsed = codReceiptInputSchema.safeParse({
      cashAmount: Number(fields.get('cashAmount')),
      feeDeducted: Number(fields.get('feeDeducted')),
      bankReference: fields.get('bankReference'),
      evidence: fields.get('evidence'),
    });
    if (!parsed.success) {
      setValidationError(getApiErrorMessage(parsed.error));
      return;
    }
    if (parsed.data.cashAmount + parsed.data.feeDeducted > remaining) {
      setValidationError(
        'Cash and carrier fee together cannot exceed the remaining balance.',
      );
      return;
    }

    setValidationError('');
    onSave(parsed.data);
  }

  const error =
    validationError || (serverError && getApiErrorMessage(serverError));

  return (
    <form onSubmit={submit} className="space-y-4">
      <fieldset disabled={isPending} className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1.5 text-sm font-medium">
            Cash received (VND)
            <Input
              className="min-h-10"
              name="cashAmount"
              type="number"
              min={1}
              step={1}
              required
            />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            Carrier fee deducted (VND)
            <Input
              className="min-h-10"
              name="feeDeducted"
              type="number"
              min={0}
              step={1}
              defaultValue="0"
              required
            />
          </label>
        </div>
        <label className="grid gap-1.5 text-sm font-medium">
          Bank reference
          <Input
            className="min-h-10"
            name="bankReference"
            maxLength={200}
            required
          />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Evidence
          <Textarea name="evidence" maxLength={2000} required />
        </label>
      </fieldset>
      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Saving receipt…' : 'Save receipt'}
        </Button>
      </div>
    </form>
  );
}
