'use client';

import { shortId } from '@/modules/disputes/api';
import { DisputeCaseDrawer } from '@/modules/disputes/components/DisputeCaseDrawer';
import { DisputeCaseList } from '@/modules/disputes/components/DisputeCaseList';
import { ListPagination } from '@/shared/components/marketplace/ListPagination';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { PrivateImageLightboxDialog } from '@/shared/components/ui/private-receipt-preview';
import { Search } from 'lucide-react';

import { useSellerReturns } from '../hooks/use-seller-returns';
import { SellerReturnIssueCard } from './SellerReturnIssueCard';

interface SellerReturnsSectionProps {
  shopId: string;
  enabled: boolean;
}

export function SellerReturnsSection({
  shopId,
  enabled,
}: SellerReturnsSectionProps) {
  const {
    filter,
    setFilter,
    selectedCase,
    selectCase,
    cases,
    filteredCases,
    totalFilteredCount,
    page,
    totalPages,
    limit,
    setPage,
    setLimit,
    search,
    setSearch,
    isListPending,
    isListError,
    refetchList,
    detail,
    isDetailPending,
    isDetailError,
    refetchDetail,
    replyText,
    setReplyText,
    replyFiles,
    setReplyFiles,
    isReplying,
    submitReply,
    appealReason,
    setAppealReason,
    isAppealing,
    submitAppeal,
    isConfirmingReceipt,
    confirmReceipt,
    acceptTargetId,
    setAcceptTargetId,
    acceptReason,
    setAcceptReason,
    acceptRequireReturn,
    setAcceptRequireReturn,
    isAcceptingDispute,
    confirmSellerAccept,
    actionError,
    renderedAt,
    evidencePreviewUrl,
    closeEvidencePreview,
    handleDownload,
  } = useSellerReturns({ shopId, enabled });

  return (
    <section className="space-y-6">
      <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] sm:text-[36px] sm:leading-[42px]">
        Returns &amp; disputes
      </h1>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          className="border-rewear-border flex gap-1 overflow-x-auto border-b"
          role="tablist"
          aria-label="Filter returns"
        >
          {(['ALL', 'OPEN', 'CLOSED'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={filter === tab}
              onClick={() => setFilter(tab)}
              className={`min-h-11 shrink-0 cursor-pointer border-b-2 px-4 text-sm font-semibold transition-colors ${
                filter === tab
                  ? 'border-rewear-text text-rewear-text'
                  : 'text-rewear-muted hover:text-rewear-text border-transparent'
              }`}
            >
              {tab === 'ALL'
                ? `All (${cases.length})`
                : tab === 'OPEN'
                  ? 'Open'
                  : 'Closed'}
            </button>
          ))}
        </div>

        <div className="bg-rewear-soft border-rewear-border focus-within:border-rewear-text flex h-10 w-full items-center gap-2.5 border px-3.5 transition-colors sm:max-w-[300px]">
          <Search
            aria-hidden="true"
            className="text-rewear-muted size-4 shrink-0"
          />
          <label htmlFor="seller-returns-search" className="sr-only">
            Search returns and disputes
          </label>
          <input
            id="seller-returns-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Order code, case ID or item…"
            className="text-rewear-text placeholder:text-rewear-muted w-full bg-transparent text-sm outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="text-rewear-muted hover:text-rewear-text cursor-pointer text-xs"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {isListPending ? (
        <p role="status" className="text-rewear-muted text-sm">
          Loading shop disputes…
        </p>
      ) : isListError ? (
        <div
          role="alert"
          className="border-rewear-border bg-rewear-surface border p-6"
        >
          <p className="text-sm">Could not load shop returns and disputes.</p>
          <button
            type="button"
            onClick={refetchList}
            className="mt-3 min-h-11 text-sm font-semibold underline"
          >
            Retry
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          <DisputeCaseList
            cases={filteredCases}
            selectedCaseId={selectedCase?.id}
            dueField="sellerRespondBy"
            duePrefix="Due"
            emptyTitle="No returns or disputes found"
            onSelect={selectCase}
          />
          {totalFilteredCount > 0 && (
            <ListPagination
              page={page}
              totalPages={totalPages}
              limit={limit}
              onPageChange={setPage}
              onLimitChange={setLimit}
            />
          )}
        </div>
      )}

      <DisputeCaseDrawer
        open={Boolean(selectedCase)}
        title={
          selectedCase
            ? `Order ${detail?.orderCode ?? selectedCase.orderCode ?? shortId(selectedCase.orderId)}`
            : ''
        }
        onClose={() => selectCase(null)}
      >
        {isDetailPending ? (
          <p role="status" className="text-rewear-muted text-sm">
            Loading case details…
          </p>
        ) : isDetailError || !detail ? (
          <div role="alert" className="space-y-2 text-sm">
            <p>Could not load case details.</p>
            <button
              type="button"
              onClick={refetchDetail}
              className="min-h-11 font-semibold underline"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {actionError && (
              <p
                role="alert"
                className="bg-[#BA1A1A]/10 p-3 text-sm text-[#BA1A1A]"
              >
                {actionError}
              </p>
            )}

            {detail.issues.map((issue) => (
              <SellerReturnIssueCard
                key={issue.id}
                detail={detail}
                issue={issue}
                renderedAt={renderedAt}
                replyText={replyText}
                setReplyText={setReplyText}
                replyFiles={replyFiles}
                setReplyFiles={setReplyFiles}
                isReplying={isReplying}
                onSubmitReply={submitReply}
                appealReason={appealReason}
                setAppealReason={setAppealReason}
                isAppealing={isAppealing}
                onSubmitAppeal={submitAppeal}
                isConfirmingReceipt={isConfirmingReceipt}
                onConfirmReceipt={confirmReceipt}
                onOpenAcceptDispute={setAcceptTargetId}
                onDownload={handleDownload}
              />
            ))}
          </div>
        )}
      </DisputeCaseDrawer>

      <PrivateImageLightboxDialog
        url={evidencePreviewUrl}
        title="Dispute evidence"
        description="Private dispute evidence image"
        onClose={closeEvidencePreview}
      />

      <Dialog
        open={Boolean(acceptTargetId)}
        onOpenChange={(open) => {
          if (!open && !isAcceptingDispute) {
            setAcceptTargetId(null);
            setAcceptReason('');
            setAcceptRequireReturn(false);
          }
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Accept claim</DialogTitle>
            <DialogDescription className="sr-only">
              Choose how to resolve this dispute.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <fieldset className="space-y-2">
              <label className="border-rewear-border flex cursor-pointer items-start gap-2.5 border p-3 text-xs">
                <input
                  type="radio"
                  name="seller-accept-mode"
                  checked={!acceptRequireReturn}
                  onChange={() => setAcceptRequireReturn(false)}
                  className="mt-0.5"
                />
                <span>
                  <span className="block font-semibold">Refund now</span>
                  <span className="text-rewear-muted">No return required</span>
                </span>
              </label>
              <label
                className={`border-rewear-border flex items-start gap-2.5 border p-3 text-xs ${
                  detail?.issues.find((i) => i.id === acceptTargetId)?.kind ===
                  'MISSING_ITEM'
                    ? 'cursor-not-allowed opacity-50'
                    : 'cursor-pointer'
                }`}
              >
                <input
                  type="radio"
                  name="seller-accept-mode"
                  disabled={
                    detail?.issues.find((i) => i.id === acceptTargetId)
                      ?.kind === 'MISSING_ITEM'
                  }
                  checked={acceptRequireReturn}
                  onChange={() => setAcceptRequireReturn(true)}
                  className="mt-0.5"
                />
                <span>
                  <span className="block font-semibold">
                    Return &amp; refund
                  </span>
                  <span className="text-rewear-muted">
                    Refunds automatically once item returns
                  </span>
                </span>
              </label>
            </fieldset>

            <div className="space-y-1.5">
              <label
                htmlFor="seller-accept-dispute-reason"
                className="text-xs font-semibold"
              >
                Note (optional)
              </label>
              <input
                id="seller-accept-dispute-reason"
                type="text"
                value={acceptReason}
                onChange={(e) => setAcceptReason(e.target.value)}
                placeholder="Optional note for buyer"
                maxLength={1000}
                className="border-rewear-border bg-rewear-surface focus:border-rewear-text min-h-10 w-full border px-3 text-sm outline-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={isAcceptingDispute}
                onClick={() => {
                  setAcceptTargetId(null);
                  setAcceptReason('');
                  setAcceptRequireReturn(false);
                }}
                className="border-rewear-border min-h-10 cursor-pointer border px-4 text-xs font-semibold disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isAcceptingDispute}
                onClick={confirmSellerAccept}
                className="bg-rewear-text text-rewear-surface min-h-10 cursor-pointer px-4 text-xs font-semibold disabled:opacity-50"
              >
                {isAcceptingDispute ? 'Processing…' : 'Confirm'}
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
