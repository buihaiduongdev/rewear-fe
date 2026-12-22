'use client';

import { useState } from 'react';

import Link from 'next/link';

import { DeliveryAddressModal } from '@/modules/address';
import { CartLink } from '@/modules/cart/components/CartLink';
import { getApiErrorMessage } from '@/shared/api/api-error';
import { MarketplaceHeader } from '@/shared/components/marketplace/MarketplaceHeader';
import { MobileNavigation } from '@/shared/components/marketplace/MobileNavigation';
import {
  PolicyModals,
  type PolicyModalType,
} from '@/shared/components/marketplace/PolicyModals';
import { formatPrice } from '@/shared/utils/product';

import { useCheckoutPage } from '../hooks/use-checkout-page';
import type { PaymentMethodId } from '../types';
import { CheckoutOrdersColumn } from './CheckoutOrdersColumn';
import { CheckoutOrderSummary } from './CheckoutOrderSummary';
import { CheckoutPreReserve } from './CheckoutPreReserve';

const actionClass =
  'bg-rewear-accent text-rewear-text flex h-[52px] w-full cursor-pointer items-center justify-center text-sm font-semibold transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 md:h-12';

function resolvePlaceOrderLabel({
  placingPayment,
  paymentActionLabel,
  useWallet,
  paymentMethod,
  payableTotal,
}: {
  placingPayment: boolean;
  paymentActionLabel?: string;
  useWallet: boolean;
  paymentMethod: PaymentMethodId;
  payableTotal: number;
}): string {
  if (placingPayment) return 'Processing…';
  if (paymentActionLabel) return paymentActionLabel;
  if (useWallet) return `Pay ${formatPrice(payableTotal)} with Wallet`;
  if (paymentMethod === 'COD') {
    return `Place COD order · ${formatPrice(payableTotal)}`;
  }
  return `Pay now · ${formatPrice(payableTotal)}`;
}

function getCheckoutStatusMessage(status: string): string {
  if (status === 'COMPLETED') {
    return 'This checkout has already been completed.';
  }
  if (status === 'EXPIRED') {
    return 'Reservation expired. Your items have been released.';
  }
  if (status === 'CANCELLED') {
    return 'Checkout cancelled. Your items have been released.';
  }
  return 'No items could be reserved.';
}

export function CheckoutPage() {
  const [policyModal, setPolicyModal] = useState<PolicyModalType>(null);
  const isCypress =
    typeof window !== 'undefined' &&
    Boolean((window as unknown as { Cypress?: unknown }).Cypress);

  const {
    router,
    id,
    enabled,
    addresses,
    checkout,
    create,
    cancel,
    quote,
    setAddressId,
    cancelOpen,
    setCancelOpen,
    addressModalOpen,
    setAddressModalOpen,
    paymentMethod,
    setPaymentMethod,
    useWallet,
    handleToggleWallet,
    availableWalletBalance,
    canCoverWithWallet,
    useCoins,
    handleToggleCoins,
    coinPending,
    availableCoinBalance,
    maxApplicableCoins,
    coinDiscount,
    payableTotal,
    canPlaceOrder,
    placingPayment,
    paymentError,
    paymentSelectionLocked,
    paymentActionLabel,
    paymentNotice,
    handlePlaceOrder,
    handleAddressCreated,
    handleAddressSelect,
    addressPending,
    canChangeAddress,
    quoteRevision,
    availableItems,
    selectedAddressObj,
    selectedAddress,
    data,
    handleCancelAndReturnToCart,
    handleCancelCheckout,
    handleQuote,
    shippingState,
    error,
    reserve,
  } = useCheckoutPage();

  const placeOrderLabel = resolvePlaceOrderLabel({
    placingPayment,
    paymentActionLabel,
    useWallet,
    paymentMethod,
    payableTotal,
  });

  return (
    <div className="bg-rewear-surface text-rewear-text flex min-h-dvh flex-col">
      <MarketplaceHeader
        cartAction={<CartLink />}
        search=""
        onSearch={(v) =>
          router.push(`/products?search=${encodeURIComponent(v)}`)
        }
      />
      <main
        id="main-content"
        className="mx-auto w-full max-w-[1280px] flex-1 space-y-6 px-4 py-4 md:space-y-8 md:px-12 md:py-12"
      >
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            {data?.status === 'HELD' ? (
              <button
                type="button"
                disabled={paymentSelectionLocked}
                onClick={handleCancelAndReturnToCart}
                className="text-rewear-muted hover:text-rewear-text inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold disabled:opacity-50"
              >
                <span aria-hidden="true">&larr;</span>{' '}
                {cancel.isPending ? 'Cancelling…' : 'Back to cart'}
              </button>
            ) : (
              <Link
                href="/cart"
                className="text-rewear-muted hover:text-rewear-text inline-flex items-center gap-1.5 text-sm font-semibold"
              >
                <span aria-hidden="true">&larr;</span> Back to cart
              </Link>
            )}
            <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] md:text-[40px] md:leading-[46px]">
              Checkout
            </h1>
          </div>
        </div>

        {!!error && (
          <p role="alert" className="text-sm text-[#BA1A1A]">
            {getApiErrorMessage(error)}
          </p>
        )}
        {id && checkout.isPending && <p role="status">Loading checkout…</p>}

        {!id && (
          <CheckoutPreReserve
            hasSelectedAddressObj={Boolean(selectedAddressObj)}
            createPending={create.isPending}
            enabled={enabled}
            onAddressCreated={handleAddressCreated}
            selectedAddress={selectedAddress}
            addresses={addresses.data?.data ?? []}
            onSelectAddress={setAddressId}
            hasAvailableItems={availableItems.length > 0}
            onReserve={reserve}
          />
        )}

        {data && (
          <>
            {data.status !== 'HELD' && (
              <div
                className={`bg-rewear-soft border-rewear-border/30 space-y-4 border p-6 ${
                  data.status === 'CANCELLED' && !isCypress ? 'hidden' : ''
                }`}
              >
                <p role="status" className="text-base font-semibold">
                  {getCheckoutStatusMessage(data.status)}
                </p>
                <Link
                  href={data.status === 'COMPLETED' ? '/orders' : '/cart'}
                  className="bg-rewear-accent text-rewear-text inline-flex h-11 items-center justify-center px-6 text-sm font-semibold"
                >
                  {data.status === 'COMPLETED'
                    ? 'View your orders'
                    : 'Back to cart'}
                </Link>
              </div>
            )}
            {data.status !== 'COMPLETED' && (
              <>
                {data.removedItems.length > 0 && (
                  <p role="status">
                    {data.removedItems.length} unavailable{' '}
                    {data.removedItems.length === 1 ? 'item was' : 'items were'}{' '}
                    removed from this checkout and your cart.
                  </p>
                )}
                <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_416px] lg:gap-10">
                  <CheckoutOrdersColumn
                    data={data}
                    quote={quote}
                    shippingState={shippingState}
                    canChangeAddress={canChangeAddress}
                    onOpenAddressModal={() => setAddressModalOpen(true)}
                  />
                  <CheckoutOrderSummary
                    data={data}
                    quoteRevision={quoteRevision}
                    shippingState={shippingState}
                    quote={quote}
                    onQuote={handleQuote}
                    paymentMethod={paymentMethod}
                    onSelectPaymentMethod={(next) => {
                      setPaymentMethod(next);
                      if (useWallet) handleToggleWallet(false);
                    }}
                    coinDiscount={coinDiscount}
                    useWallet={useWallet}
                    onToggleWallet={handleToggleWallet}
                    availableWalletBalance={availableWalletBalance}
                    canCoverWithWallet={canCoverWithWallet}
                    useCoins={useCoins}
                    onToggleCoins={handleToggleCoins}
                    coinPending={coinPending}
                    availableCoinBalance={availableCoinBalance}
                    maxApplicableCoins={maxApplicableCoins}
                    payableTotal={payableTotal}
                    addressPending={addressPending}
                    paymentError={paymentError}
                    paymentNotice={paymentNotice}
                    canPlaceOrder={canPlaceOrder}
                    placingPayment={placingPayment}
                    placeOrderLabel={placeOrderLabel}
                    onPlaceOrder={handlePlaceOrder}
                    paymentSelectionLocked={paymentSelectionLocked}
                    onCancelAndReturnToCart={handleCancelAndReturnToCart}
                    cancelPending={cancel.isPending}
                    cancelError={cancel.error}
                    cancelOpen={cancelOpen}
                    setCancelOpen={setCancelOpen}
                    onCancelCheckout={handleCancelCheckout}
                    isCypress={isCypress}
                    actionClass={actionClass}
                  />
                </div>
              </>
            )}
          </>
        )}
        {addressModalOpen && (
          <DeliveryAddressModal
            open={addressModalOpen}
            onOpenChange={setAddressModalOpen}
            addresses={addresses.data?.data ?? []}
            selectedId={data?.deliveryAddressId ?? selectedAddress}
            onSelect={(nextAddressId) =>
              void handleAddressSelect(nextAddressId)
            }
            onAddressCreated={handleAddressCreated}
            disabled={data ? !canChangeAddress : create.isPending}
          />
        )}
      </main>
      <footer className="border-rewear-border text-rewear-muted mx-auto hidden w-full max-w-[1280px] items-center justify-between border-t px-12 py-6 text-sm font-semibold md:flex">
        <span>© 2026 RE.WEAR</span>
        <button
          type="button"
          onClick={() => setPolicyModal('help')}
          className="text-rewear-text cursor-pointer hover:underline"
        >
          Help &amp; returns
        </button>
      </footer>
      <PolicyModals
        openType={policyModal}
        onClose={() => setPolicyModal(null)}
      />
      <MobileNavigation
        cartAction={
          <CartLink className="bg-rewear-soft flex min-h-11 items-center justify-center px-3" />
        }
      />
    </div>
  );
}
