import { Suspense } from 'react';

import { BuyerOrdersPage } from '@/features/orders/components/BuyerOrdersPage';

export default function Page() {
  return (
    <Suspense fallback={null}>
      <BuyerOrdersPage />
    </Suspense>
  );
}
