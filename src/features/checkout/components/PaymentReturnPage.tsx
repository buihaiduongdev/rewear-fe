'use client';

import Link from 'next/link';

import { CartLink } from '@/modules/cart/components/CartLink';
import { MarketplaceHeader } from '@/shared/components/marketplace/MarketplaceHeader';
import { MobileNavigation } from '@/shared/components/marketplace/MobileNavigation';
import { PolicyModals } from '@/shared/components/marketplace/PolicyModals';
import { formatPrice } from '@/shared/utils/product';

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
          <h1 className="text-center text-[32px] leading-[38px] font-semibold tracking-[-0.02em] md:text-[40px] md:leading-[46px]">
            {title}
          </h1>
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
                  <span className="font-mono text-[28px] font-semibold tabular-nums">
                    {formatPrice(payment.amount)}
                  </span>
                </div>
                {stateInfo && (
                  <p role={stateInfo.isStatus ? 'status' : undefined}>
                    {stateInfo.message}
                  </p>
                )}
                {pending && (
                  <p role="status">
                    Your payment is still being confirmed. Please wait before
                    paying again. Automatic checks stop after a short period;
                    you can check again below.
                  </p>
                )}
                {refunds.map((refund) => (
                  <p key={refund.id} className="font-mono text-xs">
                    Refund status: {refund.state} · {formatPrice(refund.amount)}
                  </p>
                ))}
              </>
            )}
            {showCheckButton && (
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
            )}
            {reconcileError && (
              <p role="alert">The status check failed. Please try again.</p>
            )}
            <Link className={actionClass} href="/orders">
              {state === 'PAID' ? 'View your orders' : 'Go to orders'}
            </Link>
            {showReturnToCheckout && (
              <Link
                className="flex min-h-11 items-center justify-center text-sm font-semibold hover:underline"
                href={returnToCheckoutUrl}
              >
                Return to checkout
              </Link>
            )}
            <Link
              className="text-rewear-muted flex min-h-11 items-center justify-center text-sm font-semibold hover:underline"
              href="/cart"
            >
              Back to cart
            </Link>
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
