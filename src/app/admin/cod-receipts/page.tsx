import { AdminWorkspaceLayout } from '@/features/admin/AdminWorkspaceLayout';
import { AdminCodReceiptsSection } from '@/features/admin/cod-receipts/components/AdminCodReceiptsSection';

export default function Page() {
  return (
    <AdminWorkspaceLayout activeNav="cod-receipts" title="COD Receipts">
      <AdminCodReceiptsSection />
    </AdminWorkspaceLayout>
  );
}
