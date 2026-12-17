'use client';

import { useState } from 'react';

import { ShopBankAccountDialog } from '@/modules/shop';
import { UnderlineTabs } from '@/shared/components/marketplace/UnderlineTabs';
import { formatPrice } from '@/shared/utils/product';
import { Building2, HelpCircle, Plus, Trash2 } from 'lucide-react';

import { SellerOrderFundHistory } from '../../orders/components/SellerOrderFundHistory';
import { SellerPendingCodSection } from '../../orders/components/SellerPendingCodSection';
import { useSellerFunds } from '../hooks/use-seller-funds';
import { maskAccountNumber } from '../utils/seller-funds.util';
import { RequestWithdrawalModal } from './RequestWithdrawalModal';
import { SellerWithdrawalHistory } from './SellerWithdrawalHistory';
import { SettlementInfoModal } from './SettlementInfoModal';

export function SellerFundsSection({
  shopId,
  enabled,
}: {
  shopId: string;
  enabled: boolean;
}) {
  const {
    isPending,
    isError,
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
    isCancellingPayout,
    cancelPayout,
    isDeletingBank,
    deleteBank,
    handleWithdrawalSuccess,
    handleBankSaved,
  } = useSellerFunds({ shopId, enabled });

  const [activeTab, setActiveTab] = useState<
    'overview' | 'orders' | 'withdrawals'
  >('overview');

  if (isPending) {
    return (
      <p role="status" className="text-rewear-muted text-sm">
        Loading shop funds…
      </p>
    );
  }

  if (isError) {
    return (
      <div role="alert" className="border-rewear-border space-y-3 border p-6">
        <p className="text-sm">Could not load your shop funds.</p>
        <button
          type="button"
          className="bg-rewear-text min-h-11 px-4 text-sm font-semibold text-white"
          onClick={retryAll}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[960px] space-y-8">
      <div className="space-y-2">
        <h1 className="text-[32px] leading-tight font-semibold tracking-[-0.02em] md:text-[40px] md:leading-[46px]">
          Funds
        </h1>
      </div>

      <UnderlineTabs
        ariaLabel="Funds sections"
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={[
          { key: 'overview', label: 'Overview' },
          { key: 'orders', label: 'Order funds' },
          {
            key: 'withdrawals',
            label:
              payouts.length > 0
                ? `Withdrawals (${payouts.length})`
                : 'Withdrawals',
          },
        ]}
      />

      {activeTab === 'overview' && (
        <>
          {/* Balance and withdrawal block — Figma 53:1502 */}
          <section className="border-rewear-border space-y-6 border bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="space-y-2">
                <p className="text-rewear-muted text-sm font-medium">
                  Available to withdraw
                </p>
                <p className="text-3xl font-semibold tracking-tight tabular-nums sm:text-[36px]">
                  {formatPrice(available)}
                </p>
              </div>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setWithdrawOpen(true)}
                  disabled={Boolean(withdrawalBlockedReason)}
                  title={withdrawalBlockedReason ?? undefined}
                  className="bg-rewear-accent text-rewear-text hover:bg-rewear-accent/90 min-h-12 w-full px-6 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:min-w-[240px]"
                >
                  Request withdrawal
                </button>
              </div>
            </div>

            <dl className="border-rewear-border grid gap-4 border-t pt-6 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-rewear-muted">Pending (escrow)</dt>
                <dd className="mt-1 font-semibold tabular-nums">
                  {formatPrice(held)}
                </dd>
              </div>
              <div>
                <dt className="text-rewear-muted">Reserved for payout</dt>
                <dd className="mt-1 font-semibold tabular-nums">
                  {formatPrice(payoutLocked)}
                </dd>
              </div>
              <div>
                <dt className="text-rewear-muted">Total paid out</dt>
                <dd className="mt-1 font-semibold tabular-nums">
                  {formatPrice(paidOut)}
                </dd>
              </div>
            </dl>

            {/* Bank account summary */}
            <div className="bg-rewear-soft flex flex-wrap items-center justify-between gap-4 p-4">
              <div className="flex items-center gap-3">
                <Building2
                  size={18}
                  className="text-rewear-muted shrink-0"
                  aria-hidden="true"
                />
                {defaultAccount ? (
                  <div className="text-sm">
                    <p className="font-semibold">
                      {defaultAccount.bankCode} ·{' '}
                      <span className="">
                        {maskAccountNumber(defaultAccount.accountNumber)}
                      </span>{' '}
                      · {defaultAccount.accountName}
                    </p>
                    <p className="text-rewear-muted text-xs">
                      Default receiving bank account
                    </p>
                  </div>
                ) : (
                  <div className="text-sm">
                    <p className="font-semibold">No bank account added</p>
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setBankOpen(true)}
                className="border-rewear-border bg-rewear-surface hover:bg-rewear-soft inline-flex min-h-11 items-center gap-1.5 border px-4 text-sm font-semibold"
              >
                <Plus size={16} aria-hidden="true" />
                Add bank account
              </button>
            </div>

            {accounts.length > 1 && (
              <div className="space-y-2">
                <p className="text-rewear-muted text-xs font-semibold uppercase">
                  Saved bank accounts
                </p>
                <ul className="divide-rewear-border border-rewear-border divide-y border">
                  {accounts.map((acc) => (
                    <li
                      key={acc.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
                    >
                      <span>
                        <span className="font-semibold">{acc.bankCode}</span> ·{' '}
                        <span className="">
                          {maskAccountNumber(acc.accountNumber)}
                        </span>{' '}
                        · {acc.accountName}
                        {acc.isDefault && (
                          <span className="bg-rewear-soft ml-2 px-2 py-0.5 text-xs font-semibold">
                            Default
                          </span>
                        )}
                      </span>
                      {confirmRemoveId === acc.id ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={isDeletingBank}
                            onClick={() => deleteBank(acc.id)}
                            className="bg-red-700 px-2.5 py-1 text-xs font-semibold text-white disabled:opacity-50"
                          >
                            Confirm remove
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmRemoveId(null)}
                            className="text-rewear-muted px-2 py-1 text-xs font-semibold underline"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          aria-label={`Remove ${acc.bankCode} ${acc.accountName}`}
                          onClick={() => setConfirmRemoveId(acc.id)}
                          className="text-rewear-muted inline-flex min-h-9 items-center gap-1 text-xs hover:text-red-700"
                        >
                          <Trash2 size={14} aria-hidden="true" />
                          Remove
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          <SellerPendingCodSection pendingCod={pendingCod} />

          <div>
            <button
              type="button"
              onClick={() => setSettlementOpen(true)}
              className="text-rewear-text inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline underline-offset-4"
            >
              <HelpCircle size={16} aria-hidden="true" />
              How settlement works
            </button>
          </div>
        </>
      )}

      {activeTab === 'orders' && (
        <SellerOrderFundHistory
          settlements={finance?.settlements ?? []}
          refunds={finance?.refunds ?? []}
          entries={finance?.entries ?? []}
        />
      )}

      {activeTab === 'withdrawals' && (
        <SellerWithdrawalHistory
          shopId={shopId}
          payouts={payouts}
          cancelling={isCancellingPayout}
          onCancel={cancelPayout}
        />
      )}

      {withdrawOpen && (
        <RequestWithdrawalModal
          shopId={shopId}
          available={available}
          accounts={accounts}
          defaultBankId={defaultAccount?.id ?? ''}
          onClose={() => setWithdrawOpen(false)}
          onSuccess={handleWithdrawalSuccess}
        />
      )}

      {bankOpen && (
        <ShopBankAccountDialog
          shopId={shopId}
          onClose={() => setBankOpen(false)}
          onSuccess={handleBankSaved}
        />
      )}

      {settlementOpen && (
        <SettlementInfoModal onClose={() => setSettlementOpen(false)} />
      )}
    </div>
  );
}
