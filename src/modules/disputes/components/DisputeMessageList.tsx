'use client';

import {
  type DisputeEvidenceView,
  type DisputeMessageView,
  formatIctDateTime,
} from '@/modules/disputes/api';
import { DisputeEvidenceList } from '@/modules/disputes/components/DisputeEvidenceList';

export function DisputeMessageList({
  messages,
  evidence = [],
  isAdmin = false,
  attachmentPrefix,
  onDownload,
}: {
  messages: DisputeMessageView[];
  evidence?: DisputeEvidenceView[];
  isAdmin?: boolean;
  attachmentPrefix: string;
  onDownload: (id: string) => void;
}) {
  return (
    <div className="space-y-2.5">
      {messages.map((msg) => {
        const msgEvidence = evidence.filter((e) =>
          msg.evidenceIds.includes(e.id),
        );
        const isSeller = msg.party === 'SELLER';
        return (
          <div
            key={msg.id}
            className={`space-y-2 p-3.5 text-sm ${
              isSeller
                ? 'border-rewear-text bg-rewear-soft border-l-2'
                : 'border-rewear-border bg-rewear-surface border'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span
                className={`inline-flex items-center px-2 py-0.5 text-[11px] font-semibold ${
                  isSeller
                    ? 'bg-rewear-text text-white'
                    : 'bg-rewear-soft text-rewear-text'
                }`}
              >
                {isSeller ? 'Seller' : 'Buyer'}
              </span>
              <span className="text-rewear-muted">
                {formatIctDateTime(msg.createdAt)}
              </span>
            </div>
            <p className="leading-6">{msg.text}</p>
            {msgEvidence.length > 0 ? (
              <div className="pt-1">
                <DisputeEvidenceList
                  evidence={msgEvidence}
                  title=""
                  isAdmin={isAdmin}
                  onDownload={onDownload}
                />
              </div>
            ) : (
              msg.evidenceIds.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {msg.evidenceIds.map((evId, idx) => (
                    <button
                      key={evId}
                      type="button"
                      onClick={() => void onDownload(evId)}
                      className="text-xs font-semibold underline"
                    >
                      {attachmentPrefix} {idx + 1}
                    </button>
                  ))}
                </div>
              )
            )}
          </div>
        );
      })}
    </div>
  );
}
