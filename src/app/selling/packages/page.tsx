import { Suspense } from 'react';

import { ShippingPackagesPage } from '@/features/seller/shipping-package/components/ShippingPackagesPage';

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ShippingPackagesPage />
    </Suspense>
  );
}
