'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

import {
  chatControllerList,
  chatControllerMessages,
  chatControllerOpen,
  chatControllerRead,
  chatControllerSend,
} from '@/shared/api/generated/buyer–shop-chat/buyer–shop-chat';
import { orderControllerBuyerDetail } from '@/shared/api/generated/orders/orders';
import { productControllerFindOne } from '@/shared/api/generated/products/products';
import type {
  ChatControllerList200DataItemsItem as ChatConversation,
  ChatControllerList200DataItemsItemSide as ChatSide,
} from '@/shared/api/models';
import { playSound } from '@/shared/utils/sound.util';
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

export type MessageWorkspaceProps = {
  side: ChatSide;
  shopId?: string;
  initialShopId?: string;
  initialProductId?: string;
  initialOrderId?: string;
};

export function useMessageWorkspace({
  side,
  shopId,
  initialShopId,
  initialProductId,
  initialOrderId,
}: MessageWorkspaceProps) {
  const { data: session, status } = useSession();
  const enabled = status === 'authenticated' && !session?.error;
  const queryClient = useQueryClient();

  const [selectedId, setSelectedId] = useState<string>();
  const [text, setText] = useState('');
  const [dismissedProduct, setDismissedProduct] = useState(false);
  const [dismissedOrder, setDismissedOrder] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);
  const openedShopRef = useRef<string | null>(null);

  const productContextQuery = useQuery({
    queryKey: ['chat', 'context-product', session?.user.id, initialProductId],
    queryFn: () =>
      productControllerFindOne(encodeURIComponent(initialProductId!)),
    enabled: enabled && Boolean(initialProductId) && !dismissedProduct,
  });

  const orderContextQuery = useQuery({
    queryKey: ['chat', 'context-order', session?.user.id, initialOrderId],
    queryFn: () =>
      orderControllerBuyerDetail(encodeURIComponent(initialOrderId!)),
    enabled: enabled && Boolean(initialOrderId) && !dismissedOrder,
  });

  const conversationsQuery = useInfiniteQuery({
    queryKey: ['chat', 'conversations', session?.user.id],
    queryFn: ({ pageParam }) =>
      chatControllerList({ limit: 50, offset: pageParam }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((sum, p) => sum + p.data.items.length, 0);
      return loaded < lastPage.data.total ? loaded : undefined;
    },
    enabled,
    refetchInterval: 10_000,
  });

  const openMutation = useMutation({
    meta: { skipSuccessToast: true },
    mutationFn: (targetShopId: string) =>
      chatControllerOpen({ shopId: targetShopId }),
    onSuccess: (response) => {
      setSelectedId(response.data.id);
      void queryClient.invalidateQueries({
        queryKey: ['chat', 'conversations'],
      });
    },
  });

  useEffect(() => {
    if (
      enabled &&
      side === 'BUYER' &&
      initialShopId &&
      openedShopRef.current !== initialShopId
    ) {
      openedShopRef.current = initialShopId;
      openMutation.mutate(initialShopId);
    }
  }, [enabled, side, initialShopId]); // eslint-disable-line react-hooks/exhaustive-deps

  const conversations = useMemo(() => {
    const all =
      conversationsQuery.data?.pages.flatMap((page) => page.data.items) ?? [];
    return all.filter(
      (item) => item.side === side && (!shopId || item.shopId === shopId),
    );
  }, [conversationsQuery.data, side, shopId]);

  const activeConversation: ChatConversation | undefined = conversations.find(
    (c) => c.id === selectedId,
  );

  const messagesQuery = useInfiniteQuery({
    queryKey: ['chat', 'messages', session?.user.id, selectedId],
    queryFn: ({ pageParam }) =>
      chatControllerMessages(selectedId!, { limit: 50, offset: pageParam }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((sum, p) => sum + p.data.items.length, 0);
      return loaded < lastPage.data.total ? loaded : undefined;
    },
    enabled: enabled && Boolean(selectedId),
    refetchInterval: 5_000,
  });

  const messages = useMemo(() => {
    const pages = messagesQuery.data?.pages ?? [];
    return [...pages].reverse().flatMap((p) => p.data.items);
  }, [messagesQuery.data]);

  const latestMessageId = messages.at(-1)?.id;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' });
  }, [selectedId, latestMessageId]);

  useEffect(() => {
    if (
      !selectedId ||
      !activeConversation ||
      activeConversation.unreadCount <= 0
    ) {
      return;
    }
    void chatControllerRead(selectedId)
      .then(() =>
        queryClient.invalidateQueries({ queryKey: ['chat', 'conversations'] }),
      )
      .catch(() => {});
  }, [selectedId, activeConversation?.unreadCount, queryClient]); // eslint-disable-line react-hooks/exhaustive-deps

  const sendMutation = useMutation({
    mutationFn: (payload: {
      conversationId: string;
      text: string;
      attachedOrder?: boolean;
      attachedProduct?: boolean;
    }) => chatControllerSend(payload.conversationId, { text: payload.text }),
    onSuccess: (_data, variables) => {
      playSound('message');
      setText('');
      if (variables.attachedOrder) setDismissedOrder(true);
      if (variables.attachedProduct) setDismissedProduct(true);
      void queryClient.invalidateQueries({ queryKey: ['chat'] });
    },
  });
  const canSend =
    Boolean(selectedId) && !sendMutation.isPending && Boolean(text.trim());

  const rawProduct = dismissedProduct
    ? undefined
    : productContextQuery.data?.data;
  const rawOrder = dismissedOrder ? undefined : orderContextQuery.data?.data;
  const productContext =
    rawProduct &&
    activeConversation &&
    rawProduct.shopId === activeConversation.shopId
      ? rawProduct
      : undefined;
  const orderContext =
    rawOrder &&
    activeConversation &&
    rawOrder.shopId === activeConversation.shopId
      ? rawOrder
      : undefined;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = text.trim();
    if (!canSend || !selectedId || !trimmed) return;
    const tags: string[] = [];
    if (orderContext) {
      tags.push(`[Order ${orderContext.orderCode}:${orderContext.id}]`);
    }
    if (productContext) {
      const safeTitle = (productContext.title ?? 'Item').replace(/[\[\]]/g, '');
      tags.push(`[Product ${productContext.id}|${safeTitle}]`);
    }
    const messageText = tags.length > 0 ? `${tags.join('\n')}\n${trimmed}` : trimmed;
    sendMutation.mutate({
      conversationId: selectedId,
      text: messageText,
      attachedOrder: Boolean(orderContext),
      attachedProduct: Boolean(productContext),
    });
  };

  return {
    isSessionLoading: status === 'loading',
    enabled,
    currentUserId: session?.user.id,
    conversationsQuery,
    conversations,
    selectedId,
    setSelectedId,
    activeConversation,
    messagesQuery,
    messages,
    bottomRef,
    text,
    setText,
    canSend,
    handleSubmit,
    isSending: sendMutation.isPending,
    sendError: sendMutation.isError ? sendMutation.error : null,
    openFailed: openMutation.isError,
    productContext,
    orderContext,
    dismissProduct: () => setDismissedProduct(true),
    dismissOrder: () => setDismissedOrder(true),
  };
}
