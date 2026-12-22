'use client';

import { getApiErrorMessage } from '@/shared/api/api-error';
import { UnderlineTabs } from '@/shared/components/marketplace/UnderlineTabs';
import { WorkspaceTableShell } from '@/shared/components/marketplace/WorkspaceTableShell';
import { Button } from '@/shared/components/ui/button';
import { CopyButton } from '@/shared/components/ui/copy-button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { SearchInput } from '@/shared/components/ui/search-input';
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
    search,
    setSearch,
    offsets,
    nextOffset,
    selected,
    queue,
    history,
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
        {tab === 'queue' && (
          <div className="space-y-4">
            <WorkspaceTableShell
              toolbar={
                <SearchInput
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search order code, shop or tracking code…"
                  aria-label="Search COD receipts"
                />
              }
              headers={[
                'Order',
                'Still to reconcile',
                'Expected COD',
                'Cash received',
                'Carrier fee',
                { label: 'Actions', className: 'text-right' },
              ]}
              isLoading={queue.isPending}
              loadingText="Loading COD receipts…"
              error={queue.isError ? getApiErrorMessage(queue.error) : null}
              isEmpty={queue.isSuccess && items.length === 0}
              emptyText={
                search.trim()
                  ? `No COD receipts match "${search.trim()}".`
                  : 'No COD receipts awaiting reconciliation.'
              }
            >
              {items.map((item) => (
                <ReceiptQueueItem
                  key={item.orderId}
                  item={item}
                  isBusy={isBusy}
                  onRecord={() => handleSelectReceipt(item)}
                />
              ))}
            </WorkspaceTableShell>
          </div>
        )}
        {tab === 'history' && (
          <ReceiptHistory
            toolbar={
              <SearchInput
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search order code or bank reference…"
                aria-label="Search COD receipt history"
              />
            }
            items={historyItems}
            isLoading={history.isPending}
            error={history.isError ? getApiErrorMessage(history.error) : null}
            isEmpty={history.isSuccess && historyItems.length === 0}
            emptyText={
              search.trim()
                ? `No recorded receipts match "${search.trim()}".`
                : 'No recorded COD receipts.'
            }
          />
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
            <DialogTitle className="flex items-center gap-1.5">
              <span>Record receipt for {selected.orderCode}</span>
              <CopyButton value={selected.orderCode} label="order code" />
            </DialogTitle>
            <DialogDescription>
              {formatPrice(remainingBalance(selected))} still to reconcile
              {selected.shopName ? ` · ${selected.shopName}` : ''}
              {selected.trackingCode ? ` · ${selected.trackingCode}` : ''}.
            </DialogDescription>
            <ReceiptForm
              key={selected.orderId}
              orderCode={selected.orderCode}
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
