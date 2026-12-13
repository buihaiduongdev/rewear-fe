import {
  type DisputeMessageView,
  formatIctDateTime,
} from '@/modules/disputes/api';

export function BuyerDisputeConversation({
  issueMessages,
  canReply,
  replyOpen,
  replyText,
  replyError,
  replyPending,
  onToggleReply,
  onDownload,
  onSubmitReply,
  onReplyTextChange,
  onReplyFilesChange,
}: {
  issueMessages: DisputeMessageView[];
  canReply: boolean;
  replyOpen: boolean;
  replyText: string;
  replyError: string;
  replyPending: boolean;
  onToggleReply: () => void;
  onDownload: (id: string) => void;
  onSubmitReply: () => void;
  onReplyTextChange: (text: string) => void;
  onReplyFilesChange: (files: File[]) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold">
          Case replies ({issueMessages.length})
        </h4>
        {canReply && (
          <button
            type="button"
            onClick={onToggleReply}
            className="min-h-11 text-sm font-semibold underline"
          >
            {replyOpen ? 'Cancel reply' : 'Add reply'}
          </button>
        )}
      </div>

      {issueMessages.length > 0 && (
        <div className="space-y-2.5">
          {issueMessages.map((msg) => (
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
                      Attachment {idx + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {replyOpen && (
        <form
          className="border-rewear-border space-y-3 rounded-lg border p-4"
          onSubmit={(event) => {
            event.preventDefault();
            onSubmitReply();
          }}
        >
          <label className="grid gap-1 text-sm font-semibold">
            Additional note
            <textarea
              rows={3}
              maxLength={2000}
              required
              value={replyText}
              onChange={(e) => onReplyTextChange(e.target.value)}
              placeholder="Share any clarification or follow-up details for the reviewer…"
              className="border-rewear-border rounded-lg border p-2.5 font-normal"
            />
          </label>
          <label className="grid gap-1 text-sm font-semibold">
            Supporting photos or video (optional)
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
              onChange={(e) =>
                onReplyFilesChange(Array.from(e.target.files ?? []))
              }
              className="text-xs font-normal"
            />
          </label>
          {replyError && (
            <p role="alert" className="text-sm text-[#BA1A1A]">
              {replyError}
            </p>
          )}
          <button
            type="submit"
            disabled={replyPending || !replyText.trim()}
            className="bg-rewear-text min-h-11 rounded-lg px-5 text-sm font-semibold text-white disabled:opacity-50"
          >
            {replyPending ? 'Sending…' : 'Send reply'}
          </button>
        </form>
      )}
    </div>
  );
}
