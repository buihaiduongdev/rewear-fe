import { AdminWorkspaceLayout } from '@/features/admin/AdminWorkspaceLayout';
import { AdminDeliveryVerifications } from '@/features/admin/delivery-verifications/AdminDeliveryVerifications';

export default function Page() {
  return (
    <AdminWorkspaceLayout
      activeNav="delivery-verifications"
      title="Delivery verification"
    >
      <AdminDeliveryVerifications />
    </AdminWorkspaceLayout>
  );
}
