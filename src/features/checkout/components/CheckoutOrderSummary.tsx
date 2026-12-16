'use client';

import { useState } from 'react';

import { ChevronDown, Coins, Wallet } from 'lucide-react';

import type { CheckoutControllerFind200 } from '@/shared/api/models';
import { formatPrice } from '@/shared/utils/product';

import type { PaymentMethodId } from '../types';
import type {
  getShippingEstimateState,
  ShippingQuote,
} from '../utils/shipping-estimate-state';
import { CheckoutCancelDialog } from './CheckoutCancelDialog';
import { CheckoutCountdown } from './CheckoutCountdown';
import { ShippingEstimateSummary } from './ShippingEstimateSummary';

type CheckoutData = CheckoutControllerFind200['data'];
type ShippingState = ReturnType<typeof getShippingEstimateState>;

export function CheckoutOrderSummary({
  data,
  quoteRevision,
  shippingState,
  quote,
  onQuote,
  paymentMethod,
  onSelectPaymentMethod,
  coinDiscount,
  useWallet,
  onToggleWallet,
  availableWalletBalance,
  canCoverWithWallet,
  useCoins,
  onToggleCoins,
  coinPending,
  availableCoinBalance,
  maxApplicableCoins,
  payableTotal,
  addressPending,
  paymentError,
  paymentNotice,
  canPlaceOrder,
  placingPayment,
  placeOrderLabel,
  onPlaceOrder,
  paymentSelectionLocked,
  onCancelAndReturnToCart,
  cancelPending,
  cancelError,
  cancelOpen,
  setCancelOpen,
  onCancelCheckout,
  isCypress,
  actionClass,
}: {
  data: CheckoutData;
  quoteRevision: number;
  shippingState: ShippingState;
  quote: ShippingQuote | undefined;
  onQuote: (quote: ShippingQuote) => void;
  paymentMethod: PaymentMethodId;
  onSelectPaymentMethod: (method: PaymentMethodId) => void;
  coinDiscount: number;
  useWallet: boolean;
  onToggleWallet: (checked: boolean) => void;
  availableWalletBalance: number;
  canCoverWithWallet: boolean;
  useCoins: boolean;
  onToggleCoins: (checked: boolean) => Promise<void>;
  coinPending: boolean;
  availableCoinBalance: number;
  maxApplicableCoins: number;
  payableTotal: number;
  addressPending: boolean;
  paymentError: string;
  paymentNotice: string;
  canPlaceOrder: boolean;
  placingPayment: boolean;
  placeOrderLabel: string;
  onPlaceOrder: () => Promise<void>;
  paymentSelectionLocked: boolean;
  onCancelAndReturnToCart: () => void;
  cancelPending: boolean;
  cancelError: unknown;
  cancelOpen: boolean;
  setCancelOpen: (value: boolean) => void;
  onCancelCheckout: () => void;
  isCypress: boolean;
  actionClass: string;
}) {
  const [coinsDetailOpen, setCoinsDetailOpen] = useState(false);
  const [walletDetailOpen, setWalletDetailOpen] = useState(false);

  const walletHint = canCoverWithWallet
    ? 'Covers 100%'
    : availableWalletBalance > 0
      ? 'Full order required'
      : 'Empty';

  return (
    <aside
      className="bg-rewear-soft h-fit space-y-5 rounded-xl p-6"
      aria-label="Checkout summary"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl leading-6 font-semibold tracking-[-0.02em] md:text-2xl">
          Order summary
        </h2>
        {data.status === 'HELD' && data.expiresAt && (
          <div className="bg-rewear-surface flex items-center rounded-full px-2.5 py-1">
            <CheckoutCountdown deadline={data.expiresAt} />
          </div>
        )}
      </div>

      {data.status === 'HELD' && (
        <div className="bg-rewear-surface divide-rewear-border/60 divide-y overflow-hidden rounded-lg">
          <div className="px-3.5 py-3">
            <label className="flex cursor-pointer items-center justify-between gap-3 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-55">
              <div className="flex min-w-0 items-center gap-3">
                <span className="bg-rewear-soft text-rewear-muted flex size-8 shrink-0 items-center justify-center rounded-md">
                  <Coins size={15} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-rewear-text text-sm font-medium">
                      Reward Coins
                    </span>
                    <button
                      type="button"
                      aria-expanded={coinsDetailOpen}
                      aria-label="Reward Coins details"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setCoinsDetailOpen((prev) => !prev);
                      }}
                      className="text-rewear-muted hover:text-rewear-text inline-flex size-5 cursor-pointer items-center justify-center rounded transition-colors"
                    >
                      <ChevronDown
                        size={14}
                        className={`transition-transform ${coinsDetailOpen ? 'rotate-180' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                  <p className="text-rewear-muted text-xs tabular-nums">
                    {formatPrice(availableCoinBalance)}
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                aria-label="Use Reward Coins"
                checked={useCoins}
                disabled={
                  coinPending ||
                  paymentSelectionLocked ||
                  placingPayment ||
                  (!useCoins && maxApplicableCoins <= 0)
                }
                onChange={(e) => void onToggleCoins(e.target.checked)}
                className="accent-rewear-text size-4 shrink-0 cursor-pointer disabled:cursor-not-allowed"
              />
            </label>
            {coinsDetailOpen && (
              <p className="text-rewear-muted mt-1.5 pl-11 text-xs">
                Up to 10% of items ({formatPrice(maxApplicableCoins)})
              </p>
            )}
          </div>

          <div className="px-3.5 py-3">
            <label className="flex cursor-pointer items-center justify-between gap-3 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-55">
              <div className="flex min-w-0 items-center gap-3">
                <span className="bg-rewear-soft text-rewear-muted flex size-8 shrink-0 items-center justify-center rounded-md">
                  <Wallet size={15} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-rewear-text text-sm font-medium">
                      Refund Wallet
                    </span>
                    <button
                      type="button"
                      aria-expanded={walletDetailOpen}
                      aria-label="Refund Wallet details"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setWalletDetailOpen((prev) => !prev);
                      }}
                      className="text-rewear-muted hover:text-rewear-text inline-flex size-5 cursor-pointer items-center justify-center rounded transition-colors"
                    >
                      <ChevronDown
                        size={14}
                        className={`transition-transform ${walletDetailOpen ? 'rotate-180' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                  <p className="text-rewear-muted text-xs tabular-nums">
                    {formatPrice(availableWalletBalance)}
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                aria-label="Pay with Refund Wallet"
                checked={useWallet}
                disabled={
                  paymentSelectionLocked || (!canCoverWithWallet && !useWallet)
                }
                onChange={(e) => onToggleWallet(e.target.checked)}
                className="accent-rewear-text size-4 shrink-0 cursor-pointer disabled:cursor-not-allowed"
              />
            </label>
            {walletDetailOpen && (
              <p className="text-rewear-muted mt-1.5 pl-11 text-xs">
                {walletHint}
              </p>
            )}
          </div>
        </div>
      )}

      <div className="border-rewear-border/70 space-y-3 border-t pt-4">
        <div className="flex items-center justify-between text-base">
          <span className="text-rewear-muted">Items</span>
          <span className="text-sm font-semibold tabular-nums">
            {formatPrice(data.subtotal)}
          </span>
        </div>

        <ShippingEstimateSummary
          key={`${data.id}:${quoteRevision}`}
          checkout={data}
          state={shippingState}
          quote={quote}
          onQuote={onQuote}
          selectedPaymentMethod={paymentMethod}
          onSelectPaymentMethod={onSelectPaymentMethod}
          coinDiscount={coinDiscount}
          useWallet={useWallet}
          payableTotal={payableTotal}
          addressPending={addressPending}
        />
      </div>

      {paymentError && (
        <p
          role="alert"
          className="border border-[#BA1A1A]/30 bg-red-50 px-3 py-2 text-xs text-[#BA1A1A]"
        >
          {paymentError}
        </p>
      )}

      {paymentNotice && (
        <p role="status" className="text-rewear-muted text-xs leading-5">
          {paymentNotice}
        </p>
      )}

      <button
        type="button"
        disabled={!canPlaceOrder}
        onClick={() => void onPlaceOrder()}
        className={actionClass}
      >
        {placeOrderLabel}
      </button>

      <div className="flex flex-col gap-2 pt-1">
        {data.status === 'HELD' && (
          <button
            type="button"
            disabled={paymentSelectionLocked}
            onClick={onCancelAndReturnToCart}
            className="text-rewear-text flex min-h-8 cursor-pointer items-center justify-center text-center text-sm font-semibold hover:underline disabled:opacity-50"
          >
            {cancelPending ? 'Cancelling…' : 'Cancel checkout'}
          </button>
        )}
        {isCypress && data.status === 'HELD' && (
          <CheckoutCancelDialog
            open={cancelOpen}
            onOpenChange={setCancelOpen}
            cancelPending={cancelPending}
            cancelError={cancelError}
            paymentSelectionLocked={paymentSelectionLocked}
            onConfirmCancel={onCancelCheckout}
            actionClass={actionClass}
          />
        )}
      </div>
    </aside>
  );
}
