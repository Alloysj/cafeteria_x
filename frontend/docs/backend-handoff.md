# Frontend handoff: remaining backend capabilities

The development previews are screen demonstrations, not an implemented backend.
Do not connect fixtures to production or silently use them when requests fail.

## Identity

- The API gateway now issues an expiring, signed HttpOnly session cookie after a
  successful login. `GET /api/session` restores its safe customer profile and
  `POST /api/logout` expires it. Production requires `SESSION_SECRET` and
  `FRONTEND_ORIGIN`; configure a 32+ character session secret and the frontend
  origin as an exact origin, not `*`.
- Login returns a safe customer profile in addition to its success/message
  fields. Password hashes are never returned. Registration still returns only
  the safe success/message response and does not sign the customer in.
- Only the customer role is currently issued by the backend. Cashier, cook, and
  administrator roles remain demo-only until verified staff-role management
  and role authorization are implemented.
- The current local email is display state only. It is not proof of identity.
- Replace preview account/session models through a validated adapter, not by
  accepting a role from browser storage.

## Menu and customer orders

- Complete live menu reads, stable menu IDs, categories, availability, and updates.
- Replace the single `item` field with a menu-linked, multi-item order contract;
  accept item IDs and quantities, and calculate totals on the server.
- Orders now have an optional `customerUserId` field with a PostgreSQL migration.
  Authenticated order creation attaches this Mongo user ID on the server;
  `GET /api/orders/me` and `GET /api/orders/:id` query only orders owned by the
  signed-in user. The legacy `customerId` integer is not used as an identity.
- Apply the orders migration before deploying code that reads or writes this
  ownership field. The backend build regenerates the orders Prisma client from
  its schema before compiling.
- Existing order rows are unlinked (`customerUserId` is null) and are therefore
  not shown in customer history. Backfill them only with a trusted mapping.
- Authorized staff order views are still to be implemented. Specify pagination
  and status/date filters for history and staff lists.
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
The real customer order-history page uses the authenticated `/api/orders/me`
endpoint. A successful empty response displays “No orders found”; network,
authorization, and contract failures remain explicit and retryable rather than
being presented as an empty history.
