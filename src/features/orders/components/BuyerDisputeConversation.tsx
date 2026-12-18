import type {
  DisputeEvidenceView,
  DisputeMessageView,
} from '@/modules/disputes/api';
import { DisputeMessageList } from '@/modules/disputes/components/DisputeMessageList';
import { DisputeReplyForm } from '@/modules/disputes/components/DisputeReplyForm';

export function BuyerDisputeConversation({
  orderId,
  issueMessages,
  evidence = [],
  canReply,
  replyOpen,
  replyText,
  replyFiles,
  replyError,
  replyPending,
  onToggleReply,
  onDownload,
  onSubmitReply,
  onReplyTextChange,
  onReplyFilesChange,
}: {
  orderId: string;
  issueMessages: DisputeMessageView[];
  evidence?: DisputeEvidenceView[];
  canReply: boolean;
  replyOpen: boolean;
  replyText: string;
  replyFiles: File[];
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
        <DisputeMessageList
          orderId={orderId}
          messages={issueMessages}
          evidence={evidence}
          attachmentPrefix="Attachment"
          onDownload={onDownload}
        />
      )}

      {replyOpen && (
        <DisputeReplyForm
          idPrefix="buyer-dispute-reply"
          noteLabel="Additional note"
          placeholder="Share any clarification or follow-up details for the reviewer…"
          value={replyText}
          files={replyFiles}
          error={replyError}
          pending={replyPending}
          submitLabel="Send reply"
          onChangeText={onReplyTextChange}
          onChangeFiles={onReplyFilesChange}
          onSubmit={onSubmitReply}
        />
      )}
    </div>
  );
}
