import { PageHeader } from '../../components/ui';
import { UnavailableState } from '../../components/feedback';
export default function OrderHistory() {
  return (
    <>
      <PageHeader
        title="Your order history"
        description="A place for your past orders and favourites."
      />
      <UnavailableState
        title="Personal order history is coming next"
        description="Your account's order history will appear here once secure account access is connected. We will not show other customers' orders."
      />
    </>
  );
}
