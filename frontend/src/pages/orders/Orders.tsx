import { PageHeader } from '../../components/ui';
import { UnavailableState } from '../../components/feedback';
export default function Orders() {
  return (
    <>
      <PageHeader
        title="Orders"
        description="Manage the cafeteria's active orders."
      />
      <UnavailableState
        title="The order workspace is coming next"
        description="Live orders, kitchen assignments, and preparation actions will appear here when staff access is ready."
      />
    </>
  );
}
