'use client';

import type { useMessageWorkspace } from '../hooks/use-message-workspace';

type Workspace = ReturnType<typeof useMessageWorkspace>;

export function MessageList({
  query,
  messages,
  currentUserId,
  bottomRef,
}: {
  query: Workspace['messagesQuery'];
  messages: Workspace['messages'];
  currentUserId?: string;
  bottomRef: Workspace['bottomRef'];
}) {
  return (
    <div
      className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5"
      aria-live="polite"
    >
      {query.hasNextPage && (
        <button
          type="button"
          disabled={query.isFetchingNextPage}
          onClick={() => void query.fetchNextPage()}
          className="text-xs font-semibold underline"
        >
          Load earlier messages
        </button>
      )}
      {query.isPending && (
        <p className="text-rewear-muted text-sm">Loading messages…</p>
      )}
      {query.isError && (
        <button
          type="button"
          onClick={() => void query.refetch()}
          className="text-sm underline"
        >
          Could not load messages. Retry
        </button>
      )}

      {messages.map((message) => {
        const isMine = message.senderId === currentUserId;
        return (
          <div
            key={message.id}
            className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[82%] space-y-2 p-4 ${
                isMine
                  ? 'bg-rewear-text text-white'
                  : 'bg-rewear-soft text-rewear-text'
              }`}
            >
              {message.text && (
                <p className="text-sm leading-6 break-words whitespace-pre-wrap">
                  {message.text}
                </p>
              )}

              {message.media.length > 0 && (
                <p className="text-xs opacity-75">
                  {message.media.length} image{' '}
                  {message.media.length === 1 ? 'attachment' : 'attachments'}
                </p>
              )}

              <time className="block text-[11px] opacity-70">
                {new Date(message.createdAt).toLocaleString()}
              </time>
            </div>
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}
