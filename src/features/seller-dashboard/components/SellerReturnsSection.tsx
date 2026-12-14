'use client';

import {
  DISPUTE_KIND_LABELS,
  formatIctDateTime,
  shortId,
} from '@/modules/disputes/api';
import { Clock } from 'lucide-react';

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
    actionSuccess,
    renderedAt,
    handleDownload,
  } = useSellerReturns({ shopId, enabled });

  return (
    <section className="mx-auto max-w-[960px] space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-[36px] font-semibold tracking-[-0.02em]">
            Returns &amp; disputes
          </h1>
          <p className="text-rewear-muted mt-1 text-sm">
            Respond to buyer claims within 1 business day and confirm returned
            parcels upon arrival.
          </p>
        </div>

        <div className="flex gap-2" role="tablist" aria-label="Filter returns">
          {(['ALL', 'OPEN', 'CLOSED'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={filter === tab}
              onClick={() => setFilter(tab)}
              className={`min-h-11 rounded-lg px-4 text-sm font-semibold transition-colors ${
                filter === tab
                  ? 'bg-rewear-text text-white'
                  : 'bg-rewear-soft text-rewear-text hover:bg-rewear-border/60'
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
      </div>

      {isListPending ? (
        <p role="status" className="text-rewear-muted text-sm">
          Loading shop disputes…
        </p>
      ) : isListError ? (
        <div role="alert" className="border-rewear-border border bg-white p-6">
          <p className="text-sm">Could not load shop returns and disputes.</p>
          <button
            type="button"
            onClick={refetchList}
            className="mt-3 min-h-11 text-sm font-semibold underline"
          >
            Retry
          </button>
        </div>
      ) : filteredCases.length === 0 ? (
        <div className="border-rewear-border rounded-lg border bg-white p-8 text-center">
          <p className="font-semibold">No returns or disputes found</p>
          <p className="text-rewear-muted mt-1 text-sm">
            Buyer issue reports and return requests for your shop will appear
            here.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          {/* Case Queue */}
          <div className="space-y-3">
            {filteredCases.map((item) => {
              const primaryIssue = item.issues[0];
              const isSelected = selectedCase?.id === item.id;
              const isOverdue = item.issues.some((i) => i.reviewOverdue);
              const sellerDueSoon =
                primaryIssue &&
                primaryIssue.status === 'ACTIVE' &&
                new Date(primaryIssue.sellerRespondBy).getTime() <=
                  renderedAt + 24 * 60 * 60 * 1000;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectCase(item)}
                  className={`w-full rounded-lg border p-4 text-left transition-colors ${
                    isSelected
                      ? 'border-rewear-text bg-white'
                      : 'border-rewear-border hover:bg-rewear-soft/60 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold">
                      CASE #{shortId(item.id)}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        isOverdue
                          ? 'bg-[#BA1A1A]/10 text-[#BA1A1A]'
                          : sellerDueSoon
                            ? 'bg-rewear-accent text-rewear-text'
                            : 'bg-rewear-soft text-rewear-muted'
                      }`}
                    >
                      {isOverdue
                        ? 'SLA overdue'
                        : sellerDueSoon
                          ? 'Response due'
                          : item.state}
                    </span>
                  </div>
                  {primaryIssue && (
                    <>
                      <p className="mt-2 text-sm font-semibold">
                        {primaryIssue.productTitle ??
                          DISPUTE_KIND_LABELS[primaryIssue.kind]}
                      </p>
                      <p className="text-rewear-muted mt-1 line-clamp-2 text-xs">
                        {primaryIssue.description}
                      </p>
                      <div className="text-rewear-muted mt-2.5 flex items-center gap-1.5 font-mono text-[11px]">
                        <Clock size={12} />
                        <span>
                          Due {formatIctDateTime(primaryIssue.sellerRespondBy)}
                        </span>
                      </div>
                    </>
                  )}
                </button>
              );
            })}
          </div>

          {/* Selected Case Detail */}
          <div className="border-rewear-border rounded-lg border bg-white p-6">
            {!selectedCase ? (
              <p className="text-rewear-muted text-sm">
                Select a return or dispute case from the list to inspect buyer
                evidence and submit your response.
              </p>
            ) : isDetailPending ? (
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
                <div className="border-rewear-border flex flex-wrap items-center justify-between gap-2 border-b pb-4">
                  <div>
                    <h2 className="text-xl font-semibold">
                      Case #{shortId(detail.id)}
                    </h2>
                    <p className="text-rewear-muted font-mono text-xs">
                      Order #{shortId(detail.orderId)} · Opened{' '}
                      {formatIctDateTime(detail.createdAt)}
                    </p>
                  </div>
                  <span className="bg-rewear-soft rounded-lg px-3 py-1 text-xs font-semibold">
                    {detail.state}
                  </span>
                </div>

                {actionError && (
                  <p
                    role="alert"
                    className="rounded-lg bg-[#BA1A1A]/10 p-3 text-sm text-[#BA1A1A]"
                  >
                    {actionError}
                  </p>
                )}
                {actionSuccess && (
                  <p
                    role="status"
                    className="bg-rewear-accent/40 text-rewear-text rounded-lg p-3 text-sm font-medium"
                  >
                    {actionSuccess}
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
          </div>
        </div>
      )}
    </section>
  );
}
