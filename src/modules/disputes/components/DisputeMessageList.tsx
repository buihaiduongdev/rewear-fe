'use client';

import {
  type DisputeMessageView,
  formatIctDateTime,
} from '@/modules/disputes/api';

export function DisputeMessageList({
  messages,
  attachmentPrefix,
  onDownload,
}: {
  messages: DisputeMessageView[];
  attachmentPrefix: string;
  onDownload: (id: string) => void;
}) {
  return (
    <div className="space-y-2.5">
      {messages.map((msg) => (
        <div
          key={msg.id}
          className="bg-rewear-soft space-y-1.5 rounded-lg p-3.5 text-sm"
        >
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold">{msg.party}</span>
            <span className="text-rewear-muted font-mono">
              {formatIctDateTime(msg.createdAt)}
            </span>
          </div>
          <p>{msg.text}</p>
          {msg.evidenceIds.length > 0 && (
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
          )}
        </div>
      ))}
    </div>
  );
}
