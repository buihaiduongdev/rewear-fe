'use client';

import { useEffect, useRef, useState } from 'react';

import { useRouter } from 'next/navigation';

import {
  notificationControllerFindAll,
  notificationControllerGetUnreadCount,
  notificationControllerMarkAllAsRead,
  notificationControllerMarkAsRead,
} from '@/shared/api/generated/notifications/notifications';
import type { NotificationControllerFindAll200DataDataItem as NotificationItem } from '@/shared/api/models';
import { env } from '@/shared/config/env';
import { resolveNotificationHref } from '@/shared/utils/notification.util';
import {
  isSoundMuted,
  playSound,
  setSoundMuted,
} from '@/shared/utils/sound.util';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

export function useNotificationBell() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const enabled = status === 'authenticated' && !session?.error;
  const queryClient = useQueryClient();

  const [open, setOpen] = useState(false);
  const [soundMuted, setSoundMutedState] = useState(() => isSoundMuted());
  const containerRef = useRef<HTMLDivElement>(null);

  const toggleSound = () => {
    const next = !soundMuted;
    setSoundMuted(next);
    setSoundMutedState(next);
    if (!next) playSound('copy');
  };

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const accessToken = session?.user.accessToken;

  useEffect(() => {
    if (!enabled || !accessToken) return;

    const controller = new AbortController();
    let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
    const streamUrl = `${env.NEXT_PUBLIC_API_URL.replace(/\/$/, '')}/notifications/stream`;

    const connect = async () => {
      try {
        const response = await fetch(streamUrl, {
          headers: {
            Accept: 'text/event-stream',
            Authorization: `Bearer ${accessToken}`,
          },
          signal: controller.signal,
        });
        if (response.status === 401 || response.status === 403) return;
        if (!response.ok || !response.body) {
          throw new Error(`SSE HTTP ${response.status}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (!controller.signal.aborted) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const frames = buffer.split('\n\n');
          buffer = frames.pop() ?? '';
          if (frames.some((frame) => frame.includes('data:'))) {
            playSound('notify');
            void queryClient.invalidateQueries({ queryKey: ['notifications'] });
          }
        }
      } catch {
        // Reconnect below unless aborted
      }

      if (!controller.signal.aborted) {
        reconnectTimer = setTimeout(() => void connect(), 3_000);
      }
    };

    void connect();

    return () => {
      controller.abort();
      if (reconnectTimer) clearTimeout(reconnectTimer);
    };
  }, [enabled, accessToken, queryClient]);

  const unreadQuery = useQuery({
    queryKey: ['notifications', 'unread-count', session?.user.id],
    queryFn: () => notificationControllerGetUnreadCount(),
    enabled,
    refetchInterval: 60_000,
  });

  const listQuery = useQuery({
    queryKey: ['notifications', 'list', session?.user.id],
    queryFn: () => notificationControllerFindAll({ page: 1, limit: 10 }),
    enabled: enabled && open,
    staleTime: 0,
  });

  const invalidateNotifications = () =>
    void queryClient.invalidateQueries({ queryKey: ['notifications'] });

  const markReadMutation = useMutation({
    mutationFn: (id: string) => notificationControllerMarkAsRead(id),
    onSuccess: invalidateNotifications,
  });

  const markAllMutation = useMutation({
    mutationFn: () => notificationControllerMarkAllAsRead(),
    onSuccess: invalidateNotifications,
  });

  const handleSelectItem = (item: NotificationItem) => {
    if (!item.isRead) markReadMutation.mutate(item.id);
    const href = resolveNotificationHref(item);
    setOpen(false);
    if (href) router.push(href);
  };

  return {
    enabled,
    open,
    setOpen,
    containerRef,
    unreadCount: unreadQuery.data?.data.count ?? 0,
    items: listQuery.data?.data.data ?? [],
    isListPending: listQuery.isPending,
    isListError: listQuery.isError,
    refetchList: () => void listQuery.refetch(),
    isMarkingAll: markAllMutation.isPending,
    markAllRead: () => markAllMutation.mutate(),
    soundMuted,
    toggleSound,
    handleSelectItem,
  };
}
