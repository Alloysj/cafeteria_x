import { PageHeader } from '../../components/ui';
import { UnavailableState } from '../../components/feedback';
export default function AdminDashboard() {
  return (
    <>
      <PageHeader
        title="Cafeteria overview"
        description="Your menu, team, and operations in one place."
      />
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {[
          [
            'Menu management',
            'Menu pricing and availability controls are coming next.',
          ],
          [
            'Team access',
            'Staff accounts and verified role management are coming next.',
          ],
          [
            'Sales and orders',
            'Reports will show confirmed data once reporting is connected.',
          ],
        ].map(([title, description]) => (
          <UnavailableState
            key={title}
            title={title}
            description={description}
          />
        ))}
      </div>
    </>
  );
}
