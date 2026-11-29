'use client';

import { useEffect, useRef, useState } from 'react';

import {
  adminPaymentRefundApi,
  REFUND_STATE,
  type RefundResolutionInput,
  type RefundState,
} from '@/modules/payment/admin-refunds-api';
import { getApiErrorMessage } from '@/shared/api/api-error';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

export function useAdminPaymentRefunds() {
  const { data: session, status } = useSession();
  const userId = session?.user?.id;
  const isAdmin =
    status === 'authenticated' &&
    !session?.error &&
    session?.user?.role === 'ADMIN' &&
    Boolean(userId);
  const client = useQueryClient();
  const submitRef = useRef(false);
  const currentAdmin = useRef(userId);
  useEffect(() => {
    currentAdmin.current = isAdmin ? userId : undefined;
  }, [userId, isAdmin]);
  const [filter, setFilter] = useState<RefundState | 'ALL'>(
    REFUND_STATE.REVIEW_REQUIRED,
  );
  const [selection, setSelection] = useState<{
    userId: string;
    id: string;
  } | null>(null);
  const [feedback, setFeedback] = useState<{
    userId: string;
    message: string;
    error: boolean;
  } | null>(null);
  const query = useQuery({
    queryKey: ['admin-payment-refunds', userId, filter],
    queryFn: ({ signal }) =>
      adminPaymentRefundApi.list(filter === 'ALL' ? undefined : filter, signal),
    enabled: isAdmin,
    retry: false,
    placeholderData: undefined,
    meta: { skipErrorToast: true },
  });
  const refunds = isAdmin ? (query.data?.data.refunds ?? []) : [];
  const selectedRefund =
    selection && selection.userId === userId
      ? refunds.find((row) => row.id === selection.id)
      : undefined;
  const mutation = useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: RefundResolutionInput;
      actorId: string;
    }) => adminPaymentRefundApi.resolve(id, input),
    retry: false,
    meta: { skipErrorToast: true, skipSuccessToast: true },
    onSuccess: async (_response, variables) => {
      if (currentAdmin.current === variables.actorId) {
        setSelection(null);
        setFeedback({
          userId: variables.actorId,
          error: false,
          message: 'Refund resolution saved.',
        });
      }
      await client.invalidateQueries({
        queryKey: ['admin-payment-refunds', variables.actorId],
      });
      await client.invalidateQueries({ queryKey: ['payment-status'] });
    },
    onError: async (error, variables) => {
      if (currentAdmin.current === variables.actorId)
        setFeedback({
          userId: variables.actorId,
          error: true,
          message: getApiErrorMessage(error),
        });
      // A lost resolve response may already have committed. Refresh before allowing another action.
      await client.invalidateQueries({
        queryKey: ['admin-payment-refunds', variables.actorId],
      });
    },
  });
  const canResolve =
    isAdmin &&
    selectedRefund?.state === REFUND_STATE.REVIEW_REQUIRED &&
    !query.isFetching &&
    !query.isError &&
    !mutation.isPending;
  const resolve = async (input: RefundResolutionInput) => {
    if (!canResolve || !selectedRefund || !userId || submitRef.current) return;
    submitRef.current = true;
    setFeedback(null);
    try {
      await mutation.mutateAsync({
        id: selectedRefund.id,
        input,
        actorId: userId,
      });
    } catch {
      /* Mutation feedback is shown in the dialog; never retry money actions automatically. */
    } finally {
      submitRef.current = false;
    }
  };
  return {
    query,
    refunds,
    filter,
    selectedRefund,
    canResolve,
    resolve,
    pending: mutation.isPending,
    feedback: isAdmin && feedback?.userId === userId ? feedback : null,
    setFilter: (value: RefundState | 'ALL') => {
      setFilter(value);
      setSelection(null);
      setFeedback(null);
    },
    selectRefund: (id: string) => {
      if (isAdmin && userId && !mutation.isPending) {
        setSelection({ id, userId });
        setFeedback(null);
      }
    },
    closeReview: () => {
      if (!mutation.isPending) setSelection(null);
    },
  };
}
