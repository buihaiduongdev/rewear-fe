export function clearActiveCheckout(checkoutId: string): void {
  if (
    typeof window === 'undefined' ||
    !checkoutId ||
    window.sessionStorage.getItem('activeCheckoutId') !== checkoutId
  ) {
    return;
  }

  window.sessionStorage.removeItem('activeCheckoutId');
  window.dispatchEvent(new Event('storage'));
}
