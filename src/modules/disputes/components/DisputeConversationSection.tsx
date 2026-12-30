import type {
  DisputeEvidenceView,
  DisputeMessageView,
} from '@/modules/disputes/api';
import { DisputeMessageList } from '@/modules/disputes/components/DisputeMessageList';
import { DisputeReplyForm } from '@/modules/disputes/components/DisputeReplyForm';
import { ChevronDown } from 'lucide-react';

export function DisputeConversationSection({
  orderId,
  messages,
  evidence = [],
  attachmentPrefix = 'Attachment',
  canReply,
  replyOpen,
  idPrefix,
  noteLabel = 'Reply',
  placeholder,
  fileLabel,
  replyText,
  replyFiles,
  replyError,
  replyPending,
  submitLabel = 'Send reply',
  pendingLabel = 'Sending…',
  onToggleReply,
  onDownload,
  onSubmitReply,
  onReplyTextChange,
  onReplyFilesChange,
}: {
  orderId: string;
  messages: DisputeMessageView[];
  evidence?: DisputeEvidenceView[];
  attachmentPrefix?: string;
  canReply: boolean;
  replyOpen: boolean;
  idPrefix: string;
  noteLabel?: string;
  placeholder: string;
  fileLabel?: string;
  replyText: string;
  replyFiles: File[];
  replyError?: string;
  replyPending: boolean;
  submitLabel?: string;
  pendingLabel?: string;
  onToggleReply: () => void;
  onDownload: (id: string) => void;
  onSubmitReply: () => void;
  onReplyTextChange: (text: string) => void;
  onReplyFilesChange: (files: File[]) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        {messages.length > 0 ? (
          <details className="group min-w-0 flex-1">
            <summary className="hover:text-rewear-text inline-flex cursor-pointer list-none items-center gap-1.5 text-sm font-semibold transition [&::-webkit-details-marker]:hidden">
              <span>Replies ({messages.length})</span>
              <ChevronDown
                size={15}
                aria-hidden="true"
                className="text-rewear-muted transition-transform group-open:rotate-180"
              />
            </summary>
            <div className="mt-3">
              <DisputeMessageList
                orderId={orderId}
                messages={messages}
                evidence={evidence}
                attachmentPrefix={attachmentPrefix}
                onDownload={onDownload}
              />
            </div>
          </details>
        ) : (
          <h4 className="text-sm font-semibold">Replies (0)</h4>
        )}
        {canReply && (
          <button
            type="button"
            onClick={onToggleReply}
            className="shrink-0 cursor-pointer text-sm font-semibold underline"
          >
            {replyOpen ? 'Cancel reply' : 'Add reply'}
          </button>
        )}
      </div>

      {replyOpen && (
        <DisputeReplyForm
          idPrefix={idPrefix}
          noteLabel={noteLabel}
          placeholder={placeholder}
          fileLabel={fileLabel}
          value={replyText}
          files={replyFiles}
          error={replyError}
          pending={replyPending}
          submitLabel={submitLabel}
          pendingLabel={pendingLabel}
          onChangeText={onReplyTextChange}
          onChangeFiles={onReplyFilesChange}
          onSubmit={onSubmitReply}
        />
      )}
    </div>
  );
}
