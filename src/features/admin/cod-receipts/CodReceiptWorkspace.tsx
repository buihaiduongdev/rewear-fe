'use client';

import { getApiErrorMessage } from '@/shared/api/api-error';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { formatPrice } from '@/shared/utils/product';
import { Tabs } from '@base-ui/react/tabs';

import { remainingBalance } from './cod-receipt.util';
import { ReceiptForm } from './ReceiptForm';
import { ReceiptHistory } from './ReceiptHistory';
import { ReceiptQueueItem } from './ReceiptQueueItem';
import { ReceiptTab } from './ReceiptTab';
import { useCodReceiptWorkspace } from './use-cod-receipt-workspace';

export function CodReceiptWorkspace({ userId }: { userId: string }) {
  const {
    tab,
    offsets,
    nextOffset,
    selected,
    notice,
    queue,
    history,
    activeQuery,
    items,
    historyItems,
    receipt,
    isBusy,
    setSelected,
    handleTabChange,
    handleSelectReceipt,
    handleDialogOpenChange,
    handlePreviousPage,
    handleNextPage,
    handleSaveReceipt,
  } = useCodReceiptWorkspace(userId);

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
        onValueChange={handleTabChange}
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
                  onRecord={() => handleSelectReceipt(item)}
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
            onClick={handlePreviousPage}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            disabled={nextOffset == null || isBusy}
            onClick={handleNextPage}
          >
            Next
          </Button>
        </div>
      )}
      <Dialog
        open={Boolean(selected)}
        onOpenChange={handleDialogOpenChange}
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
              onSave={handleSaveReceipt}
            />
          </DialogContent>
        )}
      </Dialog>
    </section>
  );
}
