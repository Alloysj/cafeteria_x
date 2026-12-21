import { CartContents } from '../../components/cart';
import { PageHeader, Card } from '../../components/ui';
import { UnavailableState } from '../../components/feedback';
export default function PlaceOrder() {
  return (
    <>
      <PageHeader
        title="Review your order"
        description="Make it just right. Your cart is saved on this browser."
      />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card>
          <CartContents />
        </Card>
        <UnavailableState
          title="Checkout is coming next"
          description="You can explore the sample menu and save your selection. Online ordering will be available once live menu and checkout services are connected. No order has been placed."
        />
      </div>
    </>
  );
}
