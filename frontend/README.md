# CafeteriaX frontend

React, TypeScript, Vite, Tailwind, React Router, and Axios.

## Run locally

From this directory:

```powershell
npm install
npm run dev -- --port 5173 --strictPort
```

Open http://localhost:5173. The API gateway allows that origin. Copy
`.env.example` to `.env` to change `VITE_API_BASE_URL`; its default is
`http://localhost:3002`. Restart Vite after environment changes.
See the root README for gateway, users-service, database, and RabbitMQ startup.

## Foundation

- Public, customer, and operations layouts share CafeteriaX navigation and styles.
- Cart state is shared through CartProvider, persisted under
  `cafeteriax.cart.v1`, retained through login, and cleared on logout.
- The menu is explicitly sample data. It does not silently replace a failed API response.
- Checkout is intentionally unavailable until the backend supports menu-linked,
  multi-item orders and authoritative prices. Reviewing a cart places no order.
- Payment views show server status; no payment is simulated or submitted.
- Personal history and operations remain unavailable until verified identity,
  role authorization, and customer-scoped queries exist.
- Local `authUser` contains display email only, not a session or verified role.
  Client route guards are presentation controls, not backend authorization.
- Signup/login keep the existing `{ success, message }` contract.
- Notifications are a typed, presentational component and are not mounted.

## Development screen previews

With the Vite development server running, open **http://localhost:5173/preview**.
These routes are excluded from production builds:

| Workspace | Entry route | Screens |
| --- | --- | --- |
| Customer | `/preview/customer/menu` | Sample menu, isolated cart, checkout review, confirmation, tracking, history |
| Cashier | `/preview/cashier/payments` | Payment search, cash drafts, sample receipts, collection |
| Cook | `/preview/kitchen/queue` | Paid-order queue, assignment drafts, workload |
| Administrator | `/preview/admin/overview` | Overview, menu drafts, staff/role drafts, reports |

Each workspace also has `account` and `notifications` pages. The screen-state
selector demonstrates populated, loading, empty, error, and unavailable views.
Account previews include signed-out, checking, expired, and forbidden states.
Notifications show static data; reconnecting is a display state, not a connection.

All previews display **Preview — sample data; no real transactions.** They use
separate in-memory state and do not mount the real authentication/cart providers.
They make no business API requests, read no saved account/cart, and persist no
drafts. Reloading clears the preview cart and local notification read states.
Existing signup/login and normal application routes keep their current behavior.

Only local interactions work: navigation, filters, cart quantities, draft fields,
validation, and notification read state. Place order, cash confirmation, kitchen
assignment/preparation, collection, menu saves, and role changes remain disabled.
The fixture dates are 20–21 December 2026, using Africa/Nairobi for reports.
Cash payment must precede kitchen entry; unpaid records do not count as sales.
M-Pesa, email/SMS, real sessions, and server authorization are not implemented.

See [backend handoff](docs/backend-handoff.md) for the APIs and contracts still needed.

## Code boundaries

- `src/components`: layouts, navigation, accessible UI and feedback primitives.
- `src/context`: cart reducer/provider and authentication display state.
- `src/services`: typed endpoint calls and runtime response checks.
- `src/hooks/useRequest.ts`: cancellable reads and duplicate-safe mutations.
- `src/types`: API DTOs and cart types. Legacy orders have a single `item`;
  they must not be cast into a multi-item checkout response.
- `src/utils/api.ts`: one Axios client, 15-second timeout, safe errors, no automatic
  mutation retries or hard browser redirects.
- `src/types/screens.ts`: screen view models, separate from current API DTOs.
- `src/preview`: development-only fixtures, selectors, and isolated screens.

Use integer minor units for display totals, and require future checkout to verify
prices on the server. Do not treat a successful HTTP response or a recorded
`Queued` payment as payment completion.

## Checks

```powershell
npm run build
npm run lint
npm test
npx playwright install chromium
npm run test:e2e
npm run test:production
```

Unit/component tests use jsdom. Browser tests run a separate Vite server on
127.0.0.1:5174, intercept API calls, and require no live database or RabbitMQ.
They cover desktop/mobile layouts, cart persistence, login/logout, inaccessible
staff routes, and order read failures/retry. Browser test outputs are ignored.

If browser downloads are unavailable and Chrome is installed, run the browser
tests in PowerShell with `$env:PLAYWRIGHT_CHANNEL = "chrome"` before
`npm run test:e2e`. Leave it unset to use Playwright's downloaded Chromium.

`test:production` builds the app, checks compiled JavaScript for leaked preview
markers, and verifies that preview URLs show the normal not-found page on port
5175. Both browser suites respect `PLAYWRIGHT_CHANNEL`. The development suite
also verifies that preview interactions make no business API calls and leave
saved live-account/cart values unchanged.
