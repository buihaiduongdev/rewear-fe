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
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

const NOTIFICATION_ROUTES: Array<[string, (id: string) => string]> = [
  ['ORDER', (id) => `/orders/${id}`],
  ['CHAT', () => '/messages'],
  ['CONVERSATION', () => '/messages'],
  ['PAYOUT', () => '/selling?tab=funds'],
  ['PRODUCT', (id) => `/products/${id}`],
];

function resolveNotificationHref(item: NotificationItem): string | null {
  const entityType = item.entityType.toUpperCase();
  const match = NOTIFICATION_ROUTES.find(([key]) => entityType.includes(key));
  return match ? match[1](item.entityId) : null;
}

export function useNotificationBell() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const enabled = status === 'authenticated' && !session?.error;
  const queryClient = useQueryClient();

  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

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

  const unreadQuery = useQuery({
    queryKey: ['notifications', 'unread-count', session?.user.id],
    queryFn: () => notificationControllerGetUnreadCount(),
    enabled,
    refetchInterval: 30_000,
  });

  const listQuery = useQuery({
    queryKey: ['notifications', 'list', session?.user.id],
    queryFn: () => notificationControllerFindAll({ page: 1, limit: 10 }),
    enabled: enabled && open,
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
    handleSelectItem,
  };
}
