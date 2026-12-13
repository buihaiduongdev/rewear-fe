'use client';

import { useRef, useState } from 'react';

import {
  codControllerDownloadReceiptEvidence,
  codControllerListReceiptHistory,
  codControllerListReceipts,
  codControllerRecordReceipt,
} from '@/shared/api/generated/cod/cod';
import type {
  CodControllerListReceiptHistory200DataItemsItem as CodReceiptHistoryEntry,
  CodControllerListReceipts200DataItemsItem as CodReceiptSummary,
  CodControllerRecordReceiptBody as CodReceiptInput,
} from '@/shared/api/models';
import { getApiErrorMessage } from '@/shared/api/api-error';
import { uploadPrivateMedia } from '@/shared/api/private-media';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { PrivateReceiptPreview } from '@/shared/components/ui/private-receipt-preview';
import { formatPrice } from '@/shared/utils/product';
import { Tabs } from '@base-ui/react/tabs';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

import { ReceiptForm } from './ReceiptForm';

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
  const uploadedImage = useRef<{ file: File; mediaId: string } | null>(null);
  const offsets = pageOffsets[tab];
  const queueOffset = pageOffsets.queue.at(-1) ?? 0;
  const historyOffset = pageOffsets.history.at(-1) ?? 0;

  const queue = useQuery({
    queryKey: [...queryKey, 'queue', queueOffset],
    queryFn: ({ signal }) =>
      codControllerListReceipts({ offset: queueOffset }, { signal }).then(
        (response) => response.data,
      ),
    enabled: tab === 'queue',
    meta: { skipErrorToast: true },
  });
  const history = useQuery({
    queryKey: [...queryKey, 'history', historyOffset],
    queryFn: ({ signal }) =>
      codControllerListReceiptHistory(
        { offset: historyOffset },
        { signal },
      ).then((response) => response.data),
    enabled: tab === 'history',
    meta: { skipErrorToast: true },
  });
  const activeQuery = tab === 'queue' ? queue : history;
  const items = queue.data?.items ?? [];
  const historyItems = history.data?.items ?? [];
  const nextOffset = activeQuery.data?.nextOffset;

  const receipt = useMutation({
    mutationFn: async ({
      id,
      input,
      image,
    }: {
      id: string;
      input: CodReceiptInput;
      image?: File;
    }) => {
      if (!image) {
        return codControllerRecordReceipt(id, input).then(
          (response) => response.data,
        );
      }
      if (uploadedImage.current?.file !== image) {
        uploadedImage.current = {
          file: image,
          mediaId: await uploadPrivateMedia(image),
        };
      }
      return codControllerRecordReceipt(id, {
        ...input,
        evidenceMediaId: uploadedImage.current.mediaId,
      }).then((response) => response.data);
    },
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
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 id="cod-receipts-heading" className="text-xl font-semibold">
            COD receipt reconciliation
          </h1>
          <p className="text-rewear-muted max-w-xl text-sm">
            Record confirmed transfers using your bank statement and carrier fee
            evidence. Incomplete reconciliation keeps the seller payout on hold.
          </p>
        </div>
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
            <ul className="space-y-3">
              {items.map((item) => (
                <ReceiptQueueItem
                  key={item.orderId}
                  item={item}
                  isBusy={isBusy}
                  onRecord={() => {
                    receipt.reset();
                    uploadedImage.current = null;
                    setNotice('');
                    setSelected(item);
                  }}
                />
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
              {formatPrice(remainingBalance(selected))} still to reconcile. Use
              the bank reference and the amounts shown in the supporting
              documents for this transfer.
            </DialogDescription>
            <ReceiptForm
              key={selected.orderId}
              remaining={remainingBalance(selected)}
              isPending={receipt.isPending}
              serverError={receipt.error}
              onCancel={() => setSelected(null)}
              onSave={(input, image) =>
                receipt.mutate({ id: selected.orderId, input, image })
              }
            />
          </DialogContent>
        )}
      </Dialog>
    </section>
  );
}

function ReceiptQueueItem({
  item,
  isBusy,
  onRecord,
}: {
  item: CodReceiptSummary;
  isBusy: boolean;
  onRecord: () => void;
}) {
  const partiallyReconciled = item.cashReceived + item.feeDeducted > 0;

  return (
    <li className="border-rewear-border space-y-4 rounded-lg border bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-semibold">{item.orderCode}</h2>
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
              partiallyReconciled
                ? 'bg-amber-100 text-amber-950'
                : 'bg-rewear-soft text-rewear-text'
            }`}
          >
            {partiallyReconciled ? 'Partial receipt' : 'Awaiting first receipt'}
          </span>
        </div>
        <Button
          variant="outline"
          disabled={isBusy}
          aria-label={`Record receipt for ${item.orderCode}`}
          onClick={onRecord}
        >
          Record receipt
        </Button>
      </div>
      <dl className="grid grid-cols-2 items-start gap-3 text-sm sm:grid-cols-4">
        <div className="col-span-2 rounded-md bg-amber-50 px-3 py-2 text-amber-950 sm:col-span-1">
          <dt>Still to reconcile</dt>
          <dd className="text-base font-semibold tabular-nums">
            {formatPrice(remainingBalance(item))}
          </dd>
        </div>
        {(
          [
            ['Expected COD', item.expectedAmount],
            ['Cash received', item.cashReceived],
            ['Carrier fee recorded', item.feeDeducted],
          ] as const
        ).map(([label, amount]) => (
          <div key={label} className="py-2">
            <dt className="text-rewear-muted">{label}</dt>
            <dd className="font-medium tabular-nums">{formatPrice(amount)}</dd>
          </div>
        ))}
      </dl>
      <p className="text-rewear-muted text-sm">
        {partiallyReconciled
          ? 'Check the bank statement and carrier fees for the remaining balance.'
          : 'Waiting for evidence of the first transfer.'}
      </p>
    </li>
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
                {item.hasEvidenceImage && (
                  <div>
                    <PrivateReceiptPreview
                      label="View COD evidence image"
                      getUrl={() =>
                        codControllerDownloadReceiptEvidence(item.id).then(
                          (response) => response.data.url,
                        )
                      }
                    />
                  </div>
                )}
              </dd>
            </div>
          </dl>
        </li>
      ))}
    </ul>
  );
}
