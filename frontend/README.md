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

## Code boundaries

- `src/components`: layouts, navigation, accessible UI and feedback primitives.
- `src/context`: cart reducer/provider and authentication display state.
- `src/services`: typed endpoint calls and runtime response checks.
- `src/hooks/useRequest.ts`: cancellable reads and duplicate-safe mutations.
- `src/types`: API DTOs and cart types. Legacy orders have a single `item`;
  they must not be cast into a multi-item checkout response.
- `src/utils/api.ts`: one Axios client, 15-second timeout, safe errors, no automatic
  mutation retries or hard browser redirects.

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
```

Unit/component tests use jsdom. Browser tests run a separate Vite server on
127.0.0.1:5174, intercept API calls, and require no live database or RabbitMQ.
They cover desktop/mobile layouts, cart persistence, login/logout, inaccessible
staff routes, and order read failures/retry. Browser test outputs are ignored.

If browser downloads are unavailable and Chrome is installed, run the browser
tests in PowerShell with `$env:PLAYWRIGHT_CHANNEL = "chrome"` before
`npm run test:e2e`. Leave it unset to use Playwright's downloaded Chromium.
