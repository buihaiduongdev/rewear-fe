import type {
  CoinControllerHistory200Data,
  WalletControllerMine200Data,
} from '@/shared/api/models';

export type ActiveLedgerTab = 'wallet' | 'coins';

export type WalletLedgerRow = {
  id: string;
  orderIds: string[];
  label: string;
  amount: number;
  coinAmount: number;
  isLatePaymentRefund?: boolean;
  createdAt: string;
};

export type CoinLedgerRow = {
  id: string;
  orderId: string | null;
  kind: 'EARN' | 'SPEND' | 'REFUND';
  amount: number;
  detail: string;
  createdAt: string;
};

const WALLET_CREDIT_LABELS: Record<string, string> = {
  ORDER_CANCELLED: 'Cancelled order refund',
  LATE_PAYMENT_REFUND: 'Late payment refund credit',
};

export function formatCoins(value: number): string {
  return `${new Intl.NumberFormat('vi-VN').format(value)} coins`;
}

function formatWalletCreditLabel(reason: string): string {
  return (
    WALLET_CREDIT_LABELS[reason] ??
    String(reason).replaceAll('_', ' ').toLowerCase()
  );
}

export function buildWalletRows(
  wallet?: WalletControllerMine200Data,
): WalletLedgerRow[] {
  if (!wallet) return [];

  const credits: WalletLedgerRow[] = wallet.credits.map((entry) => ({
    id: `credit-${entry.id}`,
    orderIds: entry.orderId ? [entry.orderId] : [],
    label: formatWalletCreditLabel(entry.reason),
    amount: entry.amount,
    coinAmount: entry.coinAmount ?? 0,
    isLatePaymentRefund: entry.reason === 'LATE_PAYMENT_REFUND',
    createdAt: entry.createdAt,
  }));

  const debits: WalletLedgerRow[] = (wallet.debits ?? []).map((entry) => ({
    id: `debit-${entry.id}`,
    orderIds: entry.orderIds ?? [],
    label: 'Order payment',
    amount: -entry.amount,
    coinAmount: 0,
    createdAt: entry.createdAt,
  }));

  const refunds: WalletLedgerRow[] = wallet.disputeRefunds.map((entry) => ({
    id: `dispute-${entry.id}`,
    orderIds: entry.orderId ? [entry.orderId] : [],
    label: 'Dispute refund credit',
    amount: entry.amount - (entry.coinAmount ?? 0),
    coinAmount: entry.coinAmount ?? 0,
    createdAt: entry.createdAt,
  }));

  return [...credits, ...debits, ...refunds].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function buildCoinRows(
  coinHistory?: CoinControllerHistory200Data,
): CoinLedgerRow[] {
  if (!coinHistory) return [];

  const rows: CoinLedgerRow[] = [];

  for (const reward of coinHistory.rewards) {
    rows.push({
      id: `reward-${reward.id}`,
      orderId: reward.orderId,
      kind: 'EARN',
      amount: reward.amount,
      detail: '0.5% completed order reward',
      createdAt: reward.createdAt,
    });
  }

  for (const debit of coinHistory.debits) {
    rows.push({
      id: `debit-${debit.id}`,
      orderId: debit.orderId,
      kind: 'SPEND',
      amount: -debit.amount,
      detail: 'Applied at checkout',
      createdAt: debit.createdAt,
    });
  }

  for (const refund of coinHistory.refunds) {
    rows.push({
      id: `refund-${refund.id}`,
      orderId: refund.orderId,
      kind: 'REFUND',
      amount: refund.amount,
      detail: 'Refunded spent coins',
      createdAt: refund.createdAt,
    });
  }

  return rows.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}
