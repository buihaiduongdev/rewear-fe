import { Suspense } from 'react';

import { DemoShipperPage } from '@/features/demo-shipper/components/DemoShipperPage';

export default function ShipperSimulatorRoute() {
  return (
    <Suspense>
      <DemoShipperPage />
    </Suspense>
  );
}
