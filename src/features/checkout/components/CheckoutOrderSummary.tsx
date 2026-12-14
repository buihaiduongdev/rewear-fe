'use client';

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
  onOpenPaymentModal,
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
  onOpenPaymentModal: () => void;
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
  const walletHint =
    !canCoverWithWallet && availableWalletBalance > 0
      ? ' · Full order coverage required'
      : canCoverWithWallet
        ? ' · Covers 100% of total'
        : ' · No refund balance';

  return (
    <aside
      className="bg-rewear-soft h-fit space-y-5 p-6"
      aria-label="Checkout summary"
    >
      <div className="space-y-2">
        <h2 className="text-xl leading-6 font-semibold tracking-[-0.02em] md:text-[28px] md:leading-[34px]">
          Order summary
        </h2>
        {data.status === 'HELD' && data.expiresAt && (
          <div className="text-rewear-muted font-mono text-sm">
            <CheckoutCountdown deadline={data.expiresAt} />
          </div>
        )}
      </div>

      {data.status === 'HELD' && (
        <div className="border-rewear-border space-y-3 border-y py-4">
          <label className="flex cursor-pointer items-start justify-between gap-3">
            <div className="space-y-0.5">
              <span className="text-rewear-text block text-sm font-semibold">
                Use Reward Coins
              </span>
              <span className="text-rewear-muted block text-xs">
                Available:{' '}
                <span className="font-mono">
                  {formatPrice(availableCoinBalance)}
                </span>{' '}
                · Up to 10% of items (
                <span className="font-mono">
                  {formatPrice(maxApplicableCoins)}
                </span>
                )
              </span>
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
              className="accent-rewear-text mt-1 size-4 shrink-0 cursor-pointer disabled:cursor-not-allowed"
            />
          </label>

          <label className="flex cursor-pointer items-start justify-between gap-3">
            <div className="space-y-0.5">
              <span className="text-rewear-text block text-sm font-semibold">
                Pay with Refund Wallet
              </span>
              <span className="text-rewear-muted block text-xs">
                Balance:{' '}
                <span className="font-mono">
                  {formatPrice(availableWalletBalance)}
                </span>
                {walletHint}
              </span>
            </div>
            <input
              type="checkbox"
              aria-label="Pay with Refund Wallet"
              checked={useWallet}
              disabled={
                paymentSelectionLocked || (!canCoverWithWallet && !useWallet)
              }
              onChange={(e) => onToggleWallet(e.target.checked)}
              className="accent-rewear-text mt-1 size-4 shrink-0 cursor-pointer disabled:cursor-not-allowed"
            />
          </label>
        </div>
      )}

      <div className="flex items-center justify-between text-base">
        <span className="text-rewear-muted">Items</span>
        <span className="font-mono text-sm font-semibold">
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
        onChangePaymentMethod={onOpenPaymentModal}
        coinDiscount={coinDiscount}
        useWallet={useWallet}
        payableTotal={payableTotal}
        addressPending={addressPending}
      />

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

      <p className="text-rewear-muted text-xs leading-5">
        Earn 0.5% back in Reward Coins after delivery settles. Funds stay
        escrow-protected for 72h after delivery.
      </p>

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
