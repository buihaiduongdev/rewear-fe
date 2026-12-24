'use client';

import Link from 'next/link';

import type { ChatControllerList200DataItemsItemSide as ChatSide } from '@/shared/api/models';
import { ReceiptText, ShoppingBag } from 'lucide-react';

import type { useMessageWorkspace } from '../hooks/use-message-workspace';

type Workspace = ReturnType<typeof useMessageWorkspace>;

const ORDER_TAG_REGEX =
  /^\[Order\s+(RW-[0-9A-F]{10})(?::([0-9a-f-]{36}))?\]\s*/i;
const PRODUCT_TAG_REGEX =
  /^\[Product\s+([0-9a-f-]{36})\|([^\]]+)\]\s*/i;

function parseMessageTags(text: string) {
  let remaining = text;
  let order: { code: string; id: string | null } | null = null;
  let product: { id: string; title: string } | null = null;

  while (remaining.length > 0) {
    const orderMatch = ORDER_TAG_REGEX.exec(remaining);
    if (orderMatch && !order) {
      order = { code: orderMatch[1].toUpperCase(), id: orderMatch[2] ?? null };
      remaining = remaining.slice(orderMatch[0].length);
      continue;
    }
    const productMatch = PRODUCT_TAG_REGEX.exec(remaining);
    if (productMatch && !product) {
      product = { id: productMatch[1], title: productMatch[2].trim() };
      remaining = remaining.slice(productMatch[0].length);
      continue;
    }
    break;
  }

  return { order, product, body: remaining };
}

export function MessageList({
  query,
  messages,
  currentUserId,
  bottomRef,
  side,
}: {
  query: Workspace['messagesQuery'];
  messages: Workspace['messages'];
  currentUserId?: string;
  bottomRef: Workspace['bottomRef'];
  side?: ChatSide;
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
        const parsed = message.text ? parseMessageTags(message.text) : null;
        const orderHref =
          parsed?.order && side === 'SHOP'
            ? parsed.order.id
              ? `/selling?tab=orders&orderId=${encodeURIComponent(parsed.order.id)}`
              : '/selling?tab=orders'
            : parsed?.order?.id
              ? `/orders/${encodeURIComponent(parsed.order.id)}`
              : '/orders';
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
              {(parsed?.order || parsed?.product) && (
                <div className="flex flex-wrap gap-1.5">
                  {parsed.order && (
                    <Link
                      href={orderHref}
                      className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-semibold hover:underline ${
                        isMine
                          ? 'bg-white/15 text-white'
                          : 'bg-rewear-surface text-rewear-text border-rewear-border border'
                      }`}
                    >
                      <ReceiptText size={13} aria-hidden="true" />
                      Order {parsed.order.code}
                    </Link>
                  )}
                  {parsed.product && (
                    <Link
                      href={`/products/${encodeURIComponent(parsed.product.id)}`}
                      className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-semibold hover:underline ${
                        isMine
                          ? 'bg-white/15 text-white'
                          : 'bg-rewear-surface text-rewear-text border-rewear-border border'
                      }`}
                    >
                      <ShoppingBag size={13} aria-hidden="true" />
                      <span className="max-w-52 truncate">
                        {parsed.product.title}
                      </span>
                    </Link>
                  )}
                </div>
              )}
              {parsed?.body && (
                <p className="text-sm leading-6 break-words whitespace-pre-wrap">
                  {parsed.body}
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
