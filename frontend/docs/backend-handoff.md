# Frontend handoff: remaining backend capabilities

The development previews are screen demonstrations, not an implemented backend.
Do not connect fixtures to production or silently use them when requests fail.

## Identity

- Add server-issued sessions, expiry/restoration/logout, verified roles, and
  authorization for customer, cashier, cook, and administrator routes.
- Preserve signup/login's safe success/message response contract; retrieve a safe
  account summary separately when a real session exists. Never return password hashes.
- The current local email is display state only. It is not proof of identity.
- Replace preview account/session models through a validated adapter, not by
  accepting a role from browser storage.

## Menu and customer orders

- Complete live menu reads, stable menu IDs, categories, availability, and updates.
- Replace the single `item` field with a menu-linked, multi-item order contract;
  accept item IDs and quantities, and calculate totals on the server.
- Align MongoDB user string IDs with order customer identifiers. Do not coerce
  the current integer customer ID into a user identity.
- Scope order history and detail reads to the authenticated customer, with
  authorized staff views separately. Specify pagination and status/date filters.
- Revalidate prices and availability at checkout; give explicit conflict feedback
  without deleting the customer's cart. Define duplicate-submission protection.

## Cashier and kitchen

- Support cashier-confirmed cash payments first; M-Pesa is a later integration.
- Separate payment state from preparation state. Confirmed payment makes an
  order eligible for the kitchen. Unpaid orders must never enter the queue.
- Add authoritative cash confirmation, receipt retrieval, assignment, start,
  ready, and collection operations with role checks and transition validation.
- Confirm payment exactly once; avoid duplicate receipts and handle repeated
  requests/events safely. Collection requires a paid, ready order.
- Synchronize kitchen progress back to the order service. Reconcile missing or
  duplicate events so the customer and staff views agree after reconnecting.

## Administration and notifications

- Add menu changes, verified staff-role management, sales and order reports.
- Define monetary values using integer minor units (KES cents) or an exact
  decimal representation; paid sales must exclude unpaid orders.
- Provide notification history/read operations plus authenticated live updates,
  reconnect/resume behavior, and per-user access. Email/SMS require a separate
  delivery integration; the frontend sends neither.
- Define reporting timezone and date semantics. Current previews filter order
  dates in Africa/Nairobi; agree the real sales-recognition date before connecting.

## Integration gate

Connect services through typed, runtime-validated adapters to the screen models.
Do not replace the existing API DTOs with fixture models. Add live integration
tests for ownership, permissions, duplicate requests, payment-before-preparation,
status synchronization, and reconnect behavior before enabling mutation buttons.
