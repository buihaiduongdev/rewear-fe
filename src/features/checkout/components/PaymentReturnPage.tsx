'use client';

import Link from 'next/link';

import { CartLink } from '@/modules/cart/components/CartLink';
import { MarketplaceHeader } from '@/shared/components/marketplace/MarketplaceHeader';
import { MobileNavigation } from '@/shared/components/marketplace/MobileNavigation';
import { PolicyModals } from '@/shared/components/marketplace/PolicyModals';
import { formatPrice } from '@/shared/utils/product';
import { CheckCircle2, Loader2 } from 'lucide-react';

import { usePaymentReturn } from '../hooks/use-payment-return';

const actionClass =
  'bg-rewear-accent text-rewear-text flex min-h-12 w-full items-center justify-center px-4 text-sm font-semibold disabled:opacity-50';

export function PaymentReturnPage({
  cancellationReturn = false,
}: {
  cancellationReturn?: boolean;
}) {
  const {
    title,
    authLoading,
    authenticated,
    paymentId,
    error,
    payment,
    state,
    pending,
    stateInfo,
    refunds,
    showCheckButton,
    isCheckingStatus,
    isReconcilePending,
    reconcileError,
    showReturnToCheckout,
    loginUrl,
    returnToCheckoutUrl,
    policyModal,
    setPolicyModal,
    handleSearch,
    handleCheckStatus,
  } = usePaymentReturn(cancellationReturn);

  return (
    <div className="bg-rewear-surface text-rewear-text flex min-h-dvh flex-col">
      <MarketplaceHeader
        cartAction={<CartLink />}
        search=""
        onSearch={handleSearch}
      />
      <main
        id="main-content"
        className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col items-center px-4 py-12 md:px-12 md:py-20"
      >
        <div className="w-full max-w-[600px] space-y-6">
          <div className="flex flex-col items-center gap-3 text-center">
            {state === 'PAID' && (
              <div className="flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 size={30} aria-hidden="true" />
              </div>
            )}
            <h1 className="text-[32px] leading-[38px] font-semibold tracking-[-0.02em] md:text-[40px] md:leading-[46px]">
              {title}
            </h1>
          </div>
          <section className="border-rewear-border bg-rewear-soft space-y-6 border p-6 md:p-8">
            {authLoading ? (
              <p role="status">
                Loading your account before verifying this payment.
              </p>
            ) : !authenticated ? (
              <>
                <p>
                  Sign in to verify your payment status and view your orders.
                </p>
                <Link className={actionClass} href={loginUrl}>
                  Sign in to check payment
                </Link>
              </>
            ) : !paymentId ? (
              <p>
                We could not find a payment reference for your account. Check
                your orders to recover your payment.
              </p>
            ) : error ? (
              <p role="alert">
                We could not reach the payment service. Your payment status is
                still unverified. Please check again before paying again.
              </p>
            ) : !payment ? (
              <p role="status">
                Verifying your payment with the server. Please wait before
                paying again.
              </p>
            ) : (
              <>
                <div className="border-rewear-border flex items-baseline justify-between border-b pb-4">
                  <span className="text-rewear-muted text-sm">Amount</span>
                  <span className="text-[28px] font-semibold tabular-nums">
                    {formatPrice(payment.amount)}
                  </span>
                </div>
                {stateInfo && (
                  <p role={stateInfo.isStatus ? 'status' : undefined}>
                    {stateInfo.message}
                  </p>
                )}
                {pending && (
                  <p
                    role="status"
                    className="text-rewear-muted flex items-center gap-2 text-sm"
                  >
                    <Loader2
                      size={16}
                      aria-hidden="true"
                      className="shrink-0 animate-spin"
                    />
                    <span>
                      Checking payment status automatically. Please wait before
                      paying again.
                    </span>
                  </p>
                )}
                {refunds.map((refund) => (
                  <p key={refund.id} className="text-xs">
                    Refund status: {refund.state} · {formatPrice(refund.amount)}
                  </p>
                ))}
              </>
            )}
            <div className="space-y-3">
              {state === 'PAID' ? (
                <Link className={actionClass} href="/orders">
                  View your orders
                </Link>
              ) : showCheckButton ? (
                <button
                  type="button"
                  className={actionClass}
                  disabled={isCheckingStatus}
                  onClick={handleCheckStatus}
                >
                  {isReconcilePending
                    ? 'Checking payment status...'
                    : 'Check payment status'}
                </button>
              ) : showReturnToCheckout ? (
                <Link className={actionClass} href={returnToCheckoutUrl}>
                  Return to checkout
                </Link>
              ) : (
                <Link className={actionClass} href="/orders">
                  Go to orders
                </Link>
              )}
              {reconcileError && (
                <p role="alert" className="text-sm text-red-700">
                  The status check failed. Please try again.
                </p>
              )}
              <div className="text-rewear-muted flex flex-wrap items-center justify-center gap-x-5 gap-y-2 pt-1 text-sm font-semibold">
                {showReturnToCheckout &&
                  (state === 'PAID' || showCheckButton) && (
                    <Link
                      className="text-rewear-text hover:underline"
                      href={returnToCheckoutUrl}
                    >
                      Return to checkout
                    </Link>
                  )}
                {state !== 'PAID' &&
                  (showCheckButton || showReturnToCheckout) && (
                    <Link className="hover:underline" href="/orders">
                      Go to orders
                    </Link>
                  )}
                {state === 'PAID' ? (
                  <Link className="hover:underline" href="/products">
                    Continue shopping
                  </Link>
                ) : (
                  <Link className="hover:underline" href="/cart">
                    Back to cart
                  </Link>
                )}
              </div>
            </div>
          </section>
        </div>
      </main>
      <footer className="border-rewear-border text-rewear-muted mx-auto hidden w-full max-w-[1280px] items-center justify-between border-t px-12 py-6 text-sm font-semibold md:flex">
        <span>© 2026 RE.WEAR</span>
        <button
          type="button"
          className="text-rewear-text cursor-pointer hover:underline"
          onClick={() => setPolicyModal('help')}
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
