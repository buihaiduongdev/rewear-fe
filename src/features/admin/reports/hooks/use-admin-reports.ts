'use client';

import { useMemo, useState } from 'react';

import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  reportControllerAdminDetail,
  reportControllerClaim,
  reportControllerQueue,
  reportControllerResolve,
} from '@/shared/api/generated/violation-reports/violation-reports';
import type {
  ReportControllerQueueParams,
  ReportControllerResolveBodyAction,
  ReportControllerResolveBodyOutcome,
} from '@/shared/api/models';
import { useToastStore } from '@/shared/stores/toast.store';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export type AdminReportTab =
  'ALL' | NonNullable<ReportControllerQueueParams['status']>;

const DEFAULT_LIMIT = 20;

export function useAdminReports() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<AdminReportTab>('OPEN');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [outcome, setOutcome] =
    useState<ReportControllerResolveBodyOutcome>('DISMISSED');
  const [action, setAction] =
    useState<ReportControllerResolveBodyAction>('NONE');
  const [reason, setReason] = useState('');
  const [adminNote, setAdminNote] = useState('');

  const offset = (page - 1) * limit;
  const queryKey = ['admin-reports', tab, limit, offset];

  const queueQuery = useQuery({
    queryKey,
    queryFn: ({ signal }) =>
      reportControllerQueue(
        {
          status: tab === 'ALL' ? undefined : tab,
          limit,
          offset,
        },
        { signal },
      ).then((res) => res.data),
  });

  const detailQuery = useQuery({
    queryKey: ['admin-report-detail', selectedId],
    queryFn: ({ signal }) =>
      reportControllerAdminDetail(selectedId!, { signal }).then(
        (res) => res.data,
      ),
    enabled: Boolean(selectedId),
  });

  const items = useMemo(() => {
    const rows = queueQuery.data?.items ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (row) =>
        row.target.label.toLowerCase().includes(q) ||
        row.reason.toLowerCase().includes(q) ||
        row.description.toLowerCase().includes(q),
    );
  }, [queueQuery.data?.items, search]);

  const totalCount = queueQuery.data?.totalCount ?? 0;
  const hasNext = offset + (queueQuery.data?.items.length ?? 0) < totalCount;

  const claimMutation = useMutation({
    mutationFn: (id: string) =>
      reportControllerClaim(id).then((res) => res.data),
    onSuccess: async () => {
      useToastStore.getState().addToast({
        type: 'success',
        title: 'Report claimed for review.',
      });
      await queryClient.invalidateQueries({ queryKey: ['admin-reports'] });
      await queryClient.invalidateQueries({
        queryKey: ['admin-report-detail', selectedId],
      });
    },
  });

  const resolveMutation = useMutation({
    mutationFn: (id: string) => {
      const detail = detailQuery.data;
      const moderationVersion = detail?.targetState.moderationVersion;
      const finalAction: ReportControllerResolveBodyAction =
        outcome === 'DISMISSED' ? 'NONE' : action;
      return reportControllerResolve(id, {
        outcome,
        action: finalAction,
        reason: reason.trim(),
        adminNote: adminNote.trim(),
        ...(finalAction === 'SUSPEND_PRODUCT' && moderationVersion != null
          ? { expectedTargetVersion: moderationVersion }
          : {}),
      }).then((res) => res.data);
    },
    onSuccess: async () => {
      useToastStore.getState().addToast({
        type: 'success',
        title: 'Report resolved.',
      });
      setSelectedId(null);
      setReason('');
      setAdminNote('');
      await queryClient.invalidateQueries({ queryKey: ['admin-reports'] });
      await queryClient.invalidateQueries({
        queryKey: ['admin-report-detail'],
      });
    },
  });

  const openReport = (id: string) => {
    claimMutation.reset();
    resolveMutation.reset();
    setOutcome('DISMISSED');
    setAction('NONE');
    setReason('');
    setAdminNote('');
    setSelectedId(id);
  };

  const handleTabChange = (next: AdminReportTab) => {
    setTab(next);
    setPage(1);
  };

  const handleLimitChange = (next: number) => {
    setLimit(next);
    setPage(1);
  };

  const mutationError = claimMutation.error
    ? getApiErrorMessage(claimMutation.error)
    : resolveMutation.error
      ? getApiErrorMessage(resolveMutation.error)
      : null;

  return {
    tab,
    handleTabChange,
    search,
    setSearch,
    page,
    setPage,
    limit,
    handleLimitChange,
    hasNext,
    items,
    queueQuery,
    selectedId,
    setSelectedId,
    openReport,
    detail: detailQuery.data ?? null,
    detailQuery,
    outcome,
    setOutcome,
    action,
    setAction,
    reason,
    setReason,
    adminNote,
    setAdminNote,
    claimReport: (id: string) => claimMutation.mutate(id),
    isClaiming: claimMutation.isPending,
    resolveReport: (id: string) => resolveMutation.mutate(id),
    isResolving: resolveMutation.isPending,
    mutationError,
  };
}
