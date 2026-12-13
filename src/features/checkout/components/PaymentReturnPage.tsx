'use client';
import { useEffect, useRef, useState } from 'react';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

import { CartLink } from '@/modules/cart/components/CartLink';
import { usePaymentStatus } from '@/modules/payment/hooks/use-payment-status';
import {
  isPendingPayment,
  readPaymentSession,
  resolvePaymentReturnId,
  savePaymentSession,
} from '@/modules/payment/payment-session';
import { MarketplaceHeader } from '@/shared/components/marketplace/MarketplaceHeader';
import { MobileNavigation } from '@/shared/components/marketplace/MobileNavigation';
import {
  PolicyModals,
  type PolicyModalType,
} from '@/shared/components/marketplace/PolicyModals';
import { formatPrice } from '@/shared/utils/product';
import { useSession } from 'next-auth/react';

const actionClass =
  'bg-rewear-accent text-rewear-text flex min-h-12 w-full items-center justify-center px-4 text-sm font-semibold disabled:opacity-50';
export function PaymentReturnPage({
  cancellationReturn = false,
}: {
  cancellationReturn?: boolean;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const { data: session, status } = useSession();
  const [policyModal, setPolicyModal] = useState<PolicyModalType>(null);
  const stored =
    status === 'authenticated' && !session?.error
      ? readPaymentSession(
          session?.user?.id,
          params.get('checkoutId') || undefined,
        )
      : null;
  // PayOS `id` is its payment-link identifier, not Rewear's payment UUID.
  const paymentId = resolvePaymentReturnId(
    params.get('paymentId'),
    stored?.paymentId,
  );
  const { payment, query, reconcile, authenticated, authLoading } =
    usePaymentStatus(paymentId, cancellationReturn);
  const state = authenticated ? payment?.state : undefined;
  const checkoutId =
    payment?.checkoutId ||
    (stored?.paymentId === paymentId ? stored.checkoutId : '');
  const pending = Boolean(state && isPendingPayment(state));
  const checkedCancellation = useRef('');
  const userId = session?.user?.id;
  useEffect(() => {
    if (!cancellationReturn || !authenticated || !userId || !paymentId) return;
    const key = `${userId}:${paymentId}`;
    if (checkedCancellation.current === key) return;
    checkedCancellation.current = key;

    const saved = readPaymentSession(userId);
    if (saved?.paymentId === paymentId && saved.provider === 'PAYOS') {
      try {
        savePaymentSession(userId, { ...saved, verifyBeforeResume: true });
      } catch {
        // The return link still carries the instruction to verify this attempt.
      }
    }
  }, [authenticated, cancellationReturn, paymentId, userId]);
  const error = authenticated && query.isError;
  const title = authLoading
    ? 'Loading your account'
    : !authenticated
      ? 'Sign in to verify payment'
      : !paymentId
        ? 'Find your payment'
        : error
          ? 'Unable to verify payment'
          : state === 'PAID'
            ? 'Payment confirmed'
            : state === 'FAILED'
              ? 'Payment was not completed'
              : state === 'REFUND_REQUIRED'
                ? 'Payment needs review'
                : state === 'REFUNDED'
                  ? 'Payment refunded'
                  : pending
                    ? cancellationReturn
                      ? 'Checking cancellation with PayOS'
                      : 'Confirming your payment'
                    : 'Checking payment status';
  return (
    <div className="bg-rewear-surface text-rewear-text flex min-h-dvh flex-col">
      <MarketplaceHeader
        cartAction={<CartLink />}
        search=""
        onSearch={(value) =>
          router.push(`/products?search=${encodeURIComponent(value)}`)
        }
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
                <Link
                  className={actionClass}
                  href={`/login?callbackUrl=${encodeURIComponent(`${cancellationReturn ? '/payment-cancel' : '/payment-result'}${paymentId ? `?paymentId=${encodeURIComponent(paymentId)}` : ''}`)}`}
                >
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
                {state === 'PAID' && (
                  <p>
                    Your payment is verified. View your orders for the latest
                    order details.
                  </p>
                )}
                {pending && (
                  <p role="status">
                    Your payment is still being confirmed. Please wait before
                    paying again. Automatic checks stop after a short period;
                    you can check again below.
                  </p>
                )}
                {state === 'FAILED' && (
                  <p>
                    The payment service reported this payment as failed. Check
                    your orders before starting another payment.
                  </p>
                )}
                {state === 'REFUND_REQUIRED' && (
                  <p role="status">
                    This payment needs review and a refund may be pending. Check
                    your orders or contact support for the refund destination
                    and progress.
                  </p>
                )}
                {state === 'REFUNDED' && (
                  <p role="status">
                    The payment service reports this payment as refunded. Check
                    your payment account and orders for details.
                  </p>
                )}
                {(state === 'REFUND_REQUIRED' || state === 'REFUNDED') &&
                  (
                    payment as {
                      refunds?: Array<{
                        id: string;
                        state: string;
                        amount: number;
                      }>;
                    }
                  ).refunds?.map((refund) => (
                    <p key={refund.id} className="font-mono text-xs">
                      Refund status: {refund.state} ·{' '}
                      {formatPrice(refund.amount)}
                    </p>
                  ))}
              </>
            )}
            {authenticated && paymentId && (pending || error || !payment) && (
              <button
                type="button"
                className={actionClass}
                disabled={query.isFetching || reconcile.isPending}
                onClick={() => reconcile.mutate({ id: paymentId })}
              >
                {reconcile.isPending
                  ? 'Checking payment status...'
                  : 'Check payment status'}
              </button>
            )}
            {authenticated && reconcile.isError && (
              <p role="alert">The status check failed. Please try again.</p>
            )}
            <Link className={actionClass} href="/orders">
              {state === 'PAID' ? 'View your orders' : 'Go to orders'}
            </Link>
            {authenticated && checkoutId && state !== 'PAID' && (
              <Link
                className="flex min-h-11 items-center justify-center text-sm font-semibold hover:underline"
                href={`/checkout?id=${encodeURIComponent(checkoutId)}${cancellationReturn ? `&checkPayment=${encodeURIComponent(paymentId)}` : ''}`}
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
