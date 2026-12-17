'use client';

import { PrivateImageLightboxDialog } from '@/shared/components/ui/private-receipt-preview';

import { formatIctDateTime, shortId } from '@/modules/disputes/api';
import { DisputeCaseDrawer } from '@/modules/disputes/components/DisputeCaseDrawer';
import { DisputeCaseList } from '@/modules/disputes/components/DisputeCaseList';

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
        <DisputeCaseList
          cases={filteredCases}
          selectedCaseId={selectedCase?.id}
          dueField="sellerRespondBy"
          duePrefix="Due"
          emptyTitle="No returns or disputes found"
          onSelect={selectCase}
        />
      )}

      <DisputeCaseDrawer
        open={Boolean(selectedCase)}
        title={selectedCase ? `Case #${shortId(selectedCase.id)}` : ''}
        subtitle={
          selectedCase
            ? `Opened ${formatIctDateTime(selectedCase.createdAt)}`
            : undefined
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
    </section>
  );
}
