'use client';

import { useState } from 'react';

import { useRouter } from 'next/navigation';

import {
  notificationControllerFindAll,
  notificationControllerGetUnreadCount,
  notificationControllerMarkAllAsRead,
  notificationControllerMarkAsRead,
} from '@/shared/api/generated/notifications/notifications';
import type { NotificationControllerFindAll200DataDataItem as NotificationItem } from '@/shared/api/models';
import { resolveNotificationHref } from '@/shared/utils/notification.util';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

export type NotificationFilter = 'all' | 'unread';

const NOTIFICATIONS_PAGE_SIZE = 20;

export function useNotificationsPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const enabled = status === 'authenticated' && !session?.error;
  const queryClient = useQueryClient();

  const [filter, setFilterState] = useState<NotificationFilter>('all');
  const [page, setPage] = useState(1);

  const setFilter = (next: NotificationFilter) => {
    setFilterState(next);
    setPage(1);
  };

  const unreadQuery = useQuery({
    queryKey: ['notifications', 'unread-count', session?.user.id],
    queryFn: () => notificationControllerGetUnreadCount(),
    enabled,
  });

  const listQuery = useQuery({
    queryKey: ['notifications', 'page', session?.user.id, filter, page],
    queryFn: () =>
      notificationControllerFindAll({
        page,
        limit: NOTIFICATIONS_PAGE_SIZE,
        ...(filter === 'unread' ? { 'filter.isRead': ['$eq:false'] } : {}),
      }),
    enabled,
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
    if (href) router.push(href);
  };

  const meta = listQuery.data?.data.meta;

  return {
    enabled,
    authLoading: status === 'loading',
    filter,
    setFilter,
    page,
    setPage,
    totalPages: meta?.totalPages ?? 1,
    totalItems: meta?.totalItems ?? 0,
    unreadCount: unreadQuery.data?.data.count ?? 0,
    items: listQuery.data?.data.data ?? [],
    isPending: listQuery.isPending,
    isError: listQuery.isError,
    isFetching: listQuery.isFetching,
    refetch: () => void listQuery.refetch(),
    isMarkingAll: markAllMutation.isPending,
    markAllRead: () => markAllMutation.mutate(),
    markAsRead: (id: string) => markReadMutation.mutate(id),
    handleSelectItem,
  };
}
