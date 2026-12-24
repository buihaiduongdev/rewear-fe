'use client';

import Link from 'next/link';

import { getApiErrorMessage } from '@/shared/api/api-error';
import { ShopAvatar } from '@/shared/components/marketplace/ShopAvatar';

import {
  type MessageWorkspaceProps,
  useMessageWorkspace,
} from '../hooks/use-message-workspace';
import { ConversationList } from './ConversationList';
import { MessageComposer } from './MessageComposer';
import { MessageContext } from './MessageContext';
import { MessageList } from './MessageList';

export function AccountMessageWorkspace(props: MessageWorkspaceProps) {
  const { side, initialShopId } = props;
  const workspace = useMessageWorkspace(props);
  const { activeConversation, selectedId } = workspace;

  if (workspace.isSessionLoading) {
    return (
      <p
        role="status"
        className="text-rewear-muted flex flex-1 items-center justify-center p-6 text-sm"
      >
        Loading messages…
      </p>
    );
  }

  if (!workspace.enabled) {
    const callbackUrl =
      side === 'SHOP'
        ? '/selling?tab=messages'
        : initialShopId
          ? `/messages?shopId=${encodeURIComponent(initialShopId)}`
          : '/messages';
    return (
      <p className="flex flex-1 items-center justify-center p-6 text-sm">
        Please{' '}
        <Link
          href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}
          className="mx-1 underline"
        >
          sign in
        </Link>{' '}
        to view messages.
      </p>
    );
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <h1 className="sr-only">Messages</h1>

      <div
        className={`border-rewear-border grid min-h-0 flex-1 grid-rows-[minmax(0,auto)_minmax(0,1fr)] overflow-hidden bg-white md:grid-cols-[300px_minmax(0,1fr)] md:grid-rows-1 ${
          side === 'SHOP' ? 'border' : ''
        }`}
      >
        <ConversationList
          side={side}
          query={workspace.conversationsQuery}
          conversations={workspace.conversations}
          selectedId={selectedId}
          disabled={workspace.isSending}
          onSelect={workspace.setSelectedId}
        />

        <div className="flex min-h-0 min-w-0 flex-col">
          {!selectedId ? (
            <p className="text-rewear-muted m-auto p-6 text-sm">
              Select a conversation to start messaging.
            </p>
          ) : (
            <>
              <div className="border-rewear-border flex shrink-0 items-center justify-between border-b px-5 py-3.5">
                <div className="flex min-w-0 items-center gap-3">
                  {activeConversation && side === 'BUYER' && (
                    <ShopAvatar
                      name={activeConversation.shopName}
                      logoUrl={activeConversation.shopLogoUrl}
                      size="md"
                    />
                  )}
                  <h2 className="truncate text-base font-semibold">
                    {activeConversation
                      ? side === 'BUYER'
                        ? activeConversation.shopName
                        : activeConversation.buyerName
                      : 'Conversation'}
                  </h2>
                </div>
                {activeConversation && side === 'BUYER' && (
                  <Link
                    href={`/shops/${encodeURIComponent(activeConversation.shopId)}`}
                    className="text-rewear-muted hover:text-rewear-text shrink-0 text-xs font-semibold underline underline-offset-4"
                  >
                    Visit shop
                  </Link>
                )}
              </div>

              <MessageContext
                productContext={workspace.productContext}
                orderContext={workspace.orderContext}
                onDismissProduct={workspace.dismissProduct}
                onDismissOrder={workspace.dismissOrder}
              />

              <MessageList
                query={workspace.messagesQuery}
                messages={workspace.messages}
                currentUserId={workspace.currentUserId}
                bottomRef={workspace.bottomRef}
                side={side}
              />

              <MessageComposer
                text={workspace.text}
                isSending={workspace.isSending}
                canSend={workspace.canSend}
                onTextChange={workspace.setText}
                onSubmit={workspace.handleSubmit}
              />

              {workspace.sendError && (
                <p
                  role="alert"
                  className="shrink-0 px-5 pb-3 text-sm text-red-700"
                >
                  {getApiErrorMessage(workspace.sendError)}
                </p>
              )}
            </>
          )}

          {workspace.openFailed && (
            <p role="alert" className="shrink-0 px-5 pb-3 text-sm text-red-700">
              Could not open this conversation.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
