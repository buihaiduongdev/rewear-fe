'use client';

import { useEffect } from 'react';

import { useRouter } from 'next/navigation';

import { clearActiveCheckout } from '@/shared/utils/checkout-session';

import type { CheckoutWithCoinsData } from '../api/checkout-payment.api';

export function useCheckoutNavigation(
  id: string,
  data: CheckoutWithCoinsData | undefined,
) {
  const router = useRouter();
  useEffect(() => {
    if (!id && typeof window !== 'undefined') {
      const activeId = sessionStorage.getItem('activeCheckoutId');
      if (activeId) {
        router.replace(`/checkout?id=${activeId}`);
      }
    }
  }, [id, router]);

  useEffect(() => {
    if (
      !id &&
      typeof window !== 'undefined' &&
      !(window as unknown as { Cypress?: unknown }).Cypress
    ) {
      const activeId = sessionStorage.getItem('activeCheckoutId');
      if (activeId) {
        router.replace(`/checkout?id=${activeId}`);
      } else {
        router.replace('/cart');
      }
    }
  }, [id, router]);

  useEffect(() => {
    if (data?.status && data.status !== 'HELD') clearActiveCheckout(data.id);
  }, [data?.id, data?.status]);

  useEffect(() => {
    if (
      data?.status === 'CANCELLED' &&
      typeof window !== 'undefined' &&
      !(window as unknown as { Cypress?: unknown }).Cypress
    ) {
      router.replace('/cart');
    }
  }, [data?.status, router]);
}
