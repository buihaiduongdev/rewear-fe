'use client';

import type {
  ChatControllerList200DataItemsItem as ChatConversation,
  ChatControllerList200DataItemsItemSide as ChatSide,
} from '@/shared/api/models';
import { ShopAvatar } from '@/shared/components/marketplace/ShopAvatar';
import type { UseInfiniteQueryResult } from '@tanstack/react-query';

export function ConversationList({
  side,
  query,
  conversations,
  selectedId,
  disabled,
  onSelect,
}: {
  side: ChatSide;
  query: Pick<
    UseInfiniteQueryResult,
    | 'isPending'
    | 'isError'
    | 'refetch'
    | 'hasNextPage'
    | 'isFetchingNextPage'
    | 'fetchNextPage'
  >;
  conversations: ChatConversation[];
  selectedId?: string;
  disabled: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <aside className="border-rewear-border flex flex-col border-b p-4 md:border-r md:border-b-0">
      <h2 className="mb-3 text-sm font-semibold">Conversations</h2>
      {query.isPending ? (
        <p className="text-rewear-muted text-sm">Loading…</p>
      ) : query.isError ? (
        <button
          type="button"
          onClick={() => void query.refetch()}
          className="text-left text-sm underline"
        >
          Could not load conversations. Retry
        </button>
      ) : conversations.length === 0 ? (
        <p className="text-rewear-muted text-sm">No conversations yet.</p>
      ) : (
        <ul className="divide-rewear-border divide-y">
          {conversations.map((item) => {
            const isSelected = selectedId === item.id;
            const title = side === 'BUYER' ? item.shopName : item.buyerName;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onSelect(item.id)}
                  className={`flex min-h-12 w-full items-center justify-between gap-3 px-3 py-3 text-left text-sm transition ${
                    isSelected
                      ? 'bg-rewear-soft font-semibold'
                      : 'hover:bg-rewear-soft/60'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    {side === 'BUYER' && (
                      <ShopAvatar
                        name={item.shopName}
                        logoUrl={item.shopLogoUrl}
                        size="sm"
                      />
                    )}
                    <span className="truncate">{title}</span>
                  </span>
                  {item.unreadCount > 0 && (
                    <span
                      aria-label={`${item.unreadCount} unread`}
                      className="bg-rewear-accent text-rewear-text shrink-0 px-2 py-0.5 font-mono text-xs font-bold"
                    >
                      {item.unreadCount}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {query.hasNextPage && (
        <button
          type="button"
          className="mt-3 text-left text-xs font-semibold underline"
          disabled={query.isFetchingNextPage}
          onClick={() => void query.fetchNextPage()}
        >
          Load more conversations
        </button>
      )}
    </aside>
  );
}
