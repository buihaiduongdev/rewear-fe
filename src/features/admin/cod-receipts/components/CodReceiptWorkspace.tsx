'use client';

import { getApiErrorMessage } from '@/shared/api/api-error';
import { UnderlineTabs } from '@/shared/components/marketplace/UnderlineTabs';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { formatPrice } from '@/shared/utils/product';

import { useCodReceiptWorkspace } from '../hooks/use-cod-receipt-workspace';
import { remainingBalance } from '../utils/cod-receipt.util';
import { ReceiptForm } from './ReceiptForm';
import { ReceiptHistory } from './ReceiptHistory';
import { ReceiptQueueItem } from './ReceiptQueueItem';

const COD_RECEIPT_TAB_OPTIONS = [
  { key: 'queue', label: 'Awaiting reconciliation' },
  { key: 'history', label: 'History' },
] as const;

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
    <section className="space-y-6" aria-labelledby="cod-receipts-heading">
      <h1
        id="cod-receipts-heading"
        className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] sm:text-[36px] sm:leading-[42px]"
      >
        COD receipt reconciliation
      </h1>
      <div className="space-y-4">
        <UnderlineTabs
          ariaLabel="COD receipt views"
          tabs={COD_RECEIPT_TAB_OPTIONS}
          activeTab={tab}
          onChange={handleTabChange}
        />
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
        {tab === 'queue' && (
          <div className="space-y-4">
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
              <div className="border-rewear-border overflow-hidden border bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-rewear-border text-rewear-muted border-b bg-transparent text-sm font-semibold">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Order</th>
                        <th className="px-4 py-3 font-semibold">
                          Still to reconcile
                        </th>
                        <th className="px-4 py-3 font-semibold">
                          Expected COD
                        </th>
                        <th className="px-4 py-3 font-semibold">
                          Cash received
                        </th>
                        <th className="px-4 py-3 font-semibold">Carrier fee</th>
                        <th className="px-4 py-3 text-right font-semibold">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-rewear-border divide-y">
                      {items.map((item) => (
                        <ReceiptQueueItem
                          key={item.orderId}
                          item={item}
                          isBusy={isBusy}
                          onRecord={() => handleSelectReceipt(item)}
                        />
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
        {tab === 'history' && (
          <div>
            {history.isSuccess && historyItems.length === 0 && (
              <p className="text-rewear-muted text-sm">
                No recorded COD receipts.
              </p>
            )}
            {historyItems.length > 0 && <ReceiptHistory items={historyItems} />}
          </div>
        )}
      </div>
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
      <Dialog open={Boolean(selected)} onOpenChange={handleDialogOpenChange}>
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
