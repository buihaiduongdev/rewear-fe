'use client';

import { useState } from 'react';

import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  shopFinanceControllerCancelPayout,
  shopFinanceControllerDeleteBank,
  shopFinanceControllerViewPayouts,
} from '@/shared/api/generated/shop-finance/shop-finance';
import type {
  ShopFinanceControllerViewPayouts200DataAccountsItem as ShopBankAccount,
  ShopFinanceControllerViewFinance200Data as ShopFinanceSummary,
} from '@/shared/api/models';
import { useShopFinanceControllerViewFinance } from '@/shared/api/query-generated/shop-finance/shop-finance';
import { useToastStore } from '@/shared/stores/toast.store';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { getWithdrawalBlockedReason } from '../utils/seller-funds.util';

export function useSellerFunds({
  shopId,
  enabled,
}: {
  shopId: string;
  enabled: boolean;
}) {
  const queryClient = useQueryClient();
  const addToast = useToastStore((s) => s.addToast);

  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [bankOpen, setBankOpen] = useState(false);
  const [settlementOpen, setSettlementOpen] = useState(false);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);

  const financeQuery = useShopFinanceControllerViewFinance(shopId, undefined, {
    query: {
      enabled: Boolean(enabled && shopId),
      queryKey: ['seller-finance', shopId],
    },
  });

  const payoutsQuery = useQuery({
    queryKey: ['seller-payouts', shopId],
    queryFn: () => shopFinanceControllerViewPayouts(shopId),
    enabled: Boolean(enabled && shopId),
  });

  const invalidateAll = () => {
    void queryClient.invalidateQueries({
      queryKey: ['seller-finance', shopId],
    });
    void queryClient.invalidateQueries({
      queryKey: ['seller-payouts', shopId],
    });
  };

  const cancelPayoutMutation = useMutation({
    mutationFn: (payoutId: string) =>
      shopFinanceControllerCancelPayout(shopId, payoutId),
    onSuccess: () => {
      addToast({
        type: 'info',
        title: 'Withdrawal cancelled',
        description:
          'Reserved funds have been returned to your available balance.',
        durationMs: 4000,
      });
      invalidateAll();
    },
    onError: (err) => {
      addToast({
        type: 'error',
        title: 'Could not cancel withdrawal',
        description: getApiErrorMessage(err),
        durationMs: 5000,
      });
    },
  });

  const deleteBankMutation = useMutation({
    mutationFn: (accountId: string) =>
      shopFinanceControllerDeleteBank(shopId, accountId),
    onSuccess: () => {
      setConfirmRemoveId(null);
      addToast({
        type: 'info',
        title: 'Bank account removed',
        durationMs: 3000,
      });
      invalidateAll();
    },
    onError: (err) => {
      addToast({
        type: 'error',
        title: 'Could not remove bank account',
        description: getApiErrorMessage(err),
        durationMs: 5000,
      });
    },
  });

  const finance = financeQuery.data?.data as
    Partial<ShopFinanceSummary> | undefined;
  const accounts = payoutsQuery.data?.data.accounts ?? [];
  const payouts = payoutsQuery.data?.data.payouts ?? [];
  const defaultAccount: ShopBankAccount | undefined =
    accounts.find((a) => a.isDefault) ?? accounts[0];

  const available = Number(finance?.available ?? 0);
  const held = Number(finance?.held ?? 0);
  const payoutLocked = Number(finance?.payoutLocked ?? 0);
  const paidOut = Number(finance?.paidOut ?? 0);
  const pendingCod = finance?.pendingCod ?? [];

  const withdrawalBlockedReason = getWithdrawalBlockedReason({
    payouts,
    defaultAccount,
    available,
  });

  const retryAll = () => {
    void financeQuery.refetch();
    void payoutsQuery.refetch();
  };

  const handleWithdrawalSuccess = () => {
    setWithdrawOpen(false);
    addToast({
      type: 'success',
      title: 'Withdrawal requested',
      description: 'The requested amount is reserved until transfer completes.',
      durationMs: 4000,
    });
    invalidateAll();
  };

  const handleBankSaved = () => {
    setBankOpen(false);
    addToast({
      type: 'success',
      title: 'Bank account saved',
      durationMs: 3500,
    });
    invalidateAll();
  };

  return {
    isPending: financeQuery.isPending || payoutsQuery.isPending,
    isRefreshing: financeQuery.isFetching || payoutsQuery.isFetching,
    isError: financeQuery.isError || payoutsQuery.isError,
    retryAll,
    finance,
    accounts,
    payouts,
    defaultAccount,
    available,
    held,
    payoutLocked,
    paidOut,
    pendingCod,
    withdrawalBlockedReason,
    withdrawOpen,
    setWithdrawOpen,
    bankOpen,
    setBankOpen,
    settlementOpen,
    setSettlementOpen,
    confirmRemoveId,
    setConfirmRemoveId,
    isCancellingPayout: cancelPayoutMutation.isPending,
    cancelPayout: cancelPayoutMutation.mutate,
    isDeletingBank: deleteBankMutation.isPending,
    deleteBank: deleteBankMutation.mutate,
    handleWithdrawalSuccess,
    handleBankSaved,
  };
}
