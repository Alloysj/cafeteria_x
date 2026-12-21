import { PageHeader } from '../../components/ui';
import { UnavailableState } from '../../components/feedback';
export default function StaffDashboard() {
  return (
    <>
      <PageHeader
        title="Your workspace"
        description="Keep the cafeteria day running smoothly."
      />
      <div className="grid gap-5 md:grid-cols-2">
        <UnavailableState
          title="Kitchen queue"
          description="Assigned orders and preparation controls will be available when staff access is connected."
        />
        <UnavailableState
          title="Cashier workspace"
          description="Confirmed payments and collections will be available in the operations stage."
        />
      </div>
    </>
  );
}
