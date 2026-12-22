# Frontend preview data and local simulation

The development-only `/preview/*` workspaces use seeded browser-local state.
They demonstrate sample records and UI interactions; they do not call the
backend or process real payments.

## Seed data and ownership

- `src/preview/fixtures.ts` is the canonical seed for sample customers, staff,
  menu items, orders, and notifications.
- `src/preview/data-state.tsx` provides the preview data context. Preview
  screens read current records from this provider instead of importing static
  fixture arrays.
- Payments are stored on their order as `order.payment`. The provider exposes
  a derived payment list so payment and order status cannot drift into separate
  copies.
- The provider exposes local mutations for orders, payments, menu items, users,
  and notification read state. Workspace actions update these methods without
  introducing API requests.
- Customer checkout creates a browser-local order from the preview cart. The
  payment screen records a simulated cash success and moves it to the kitchen
  queue.
- The customer dashboard shows active order progress and links to order
  history. Customers can record a simulated payment and track status, while
  cook controls advance paid orders through preparation and ready for pickup.
- Cashiers can record a simulated cash payment and confirm collection. Both
  actions update the same persisted order data shown to the customer.
- The administrator overview summarizes order progress, recent orders, and menu
  availability. Menu and staff edits remain drafts.

## Persistence and reset

- Preview records use the versioned `cafeteriax.preview.data.v1` local-storage
  key. Unread/read notification changes and other provider updates persist
  across refreshes.
- The preview cart uses `cafeteriax.preview.cart.v1`, separate from the
  regular `cafeteriax.cart.v1` cart.
- The **Reset demo data** button restores fixture data, clears the preview cart,
  and returns the screen-state selector to its populated state. It does not
  modify the regular cart or sign the user out.
- Invalid or unsupported saved data falls back to fresh fixture data. If
  browser storage is unavailable, the preview remains usable in memory.

## Integration boundary

- Preview data is demonstration content, not an API DTO or verified account.
  Keep it isolated from production requests and do not treat local roles or
  payment records as authoritative.
- The customer payment step only writes a sample payment and receipt to local
  storage. No money is taken and no backend state changes.
- Cook, cashier, and collection actions update only the local preview records;
  they do not send staff notifications or call backend services.
- Cook assignment selections remain drafts; preparation status changes are
  persisted locally.
- Menu and staff administration controls remain drafts and do not change saved
  access or menu records.
