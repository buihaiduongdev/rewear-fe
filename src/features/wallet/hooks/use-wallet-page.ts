'use client';

import { useMemo } from 'react';

import { useRouter } from 'next/navigation';

import {
  coinControllerBalance,
  coinControllerHistory,
} from '@/shared/api/generated/coins/coins';
import { walletControllerMine } from '@/shared/api/generated/wallet/wallet';
import { useQuery } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { parseAsStringLiteral, useQueryState } from 'nuqs';

import {
  type ActiveLedgerTab,
  buildCoinRows,
  buildWalletRows,
} from '../utils/wallet-ledger.util';

const WALLET_TABS = [
  'wallet',
  'coins',
] as const satisfies readonly ActiveLedgerTab[];

export function useWalletPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const enabled = status === 'authenticated' && !session?.error;
  const [activeTab, setActiveTab] = useQueryState(
    'tab',
    parseAsStringLiteral(WALLET_TABS).withDefault('wallet'),
  );

  const walletQuery = useQuery({
    queryKey: ['wallet', 'mine', session?.user.id],
    queryFn: () => walletControllerMine({ limit: 50, offset: 0 }),
    enabled,
  });

  const coinBalanceQuery = useQuery({
    queryKey: ['coins', 'balance', session?.user.id],
    queryFn: () => coinControllerBalance(),
    enabled,
  });

  const coinHistoryQuery = useQuery({
    queryKey: ['coins', 'history', session?.user.id],
    queryFn: () => coinControllerHistory({ limit: 50, offset: 0 }),
    enabled,
  });

  const wallet = walletQuery.data?.data;
  const coinBalance = coinBalanceQuery.data?.data;
  const coinHistory = coinHistoryQuery.data?.data;

  const orderCodes = useMemo(
    () => ({
      ...(coinHistory?.orderCodes ?? {}),
      ...(wallet?.orderCodes ?? {}),
    }),
    [coinHistory?.orderCodes, wallet?.orderCodes],
  );

  const walletRows = useMemo(() => buildWalletRows(wallet), [wallet]);
  const coinRows = useMemo(() => buildCoinRows(coinHistory), [coinHistory]);

  const isLoading =
    status === 'loading' ||
    (enabled && (walletQuery.isPending || coinBalanceQuery.isPending));
  const hasError = walletQuery.isError || coinBalanceQuery.isError;

  const retryAll = () => {
    void walletQuery.refetch();
    void coinBalanceQuery.refetch();
    void coinHistoryQuery.refetch();
  };

  const retryCoinHistory = () => {
    void coinHistoryQuery.refetch();
  };

  const handleSearch = (value: string) => {
    router.push(`/products?search=${encodeURIComponent(value)}`);
  };

  return {
    enabled,
    activeTab,
    setActiveTab,
    walletBalance: wallet?.balance ?? 0,
    walletHeldBalance:
      (wallet as { heldBalance?: number } | undefined)?.heldBalance ?? 0,
    coinAvailableBalance: coinBalance?.balance ?? 0,
    walletRows,
    coinRows,
    orderCodes,
    isLoading,
    hasError,
    isCoinHistoryPending: coinHistoryQuery.isPending,
    isCoinHistoryError: coinHistoryQuery.isError,
    retryAll,
    retryCoinHistory,
    handleSearch,
  };
}
