# Accessing role-specific preview dashboards

The customer, cashier, cook, and administrator dashboards are available in the
development preview. They use browser-local demo data and do not require signing
in.

## Open the preview

- Start the frontend development server with `npm run dev` from the `frontend`
  directory.
- Open `http://localhost:5173/preview`. This redirects to the customer
  dashboard.
- Use the **Choose a workspace** buttons at the top of the page to switch
  between roles. This workspace switcher is for demonstration; it does not
  authenticate or change a real account role.

## Dashboard pages

| Role | Dashboard URL | Also available |
| --- | --- | --- |
| Customer/user | `/preview/customer/dashboard` | Menu, checkout, and order history |
| Cashier/staff | `/preview/cashier/payments` | `/preview/cashier/collection` |
| Cook | `/preview/kitchen/queue` | Cook workload |
| Administrator | `/preview/admin/overview` | Menu management, team, and reports |

## Availability and data

- These pages are development-only preview routes, enabled when `import.meta.env.DEV`
  is true. They are not included in production builds; see
  [`appRouter.tsx`](../src/routes/appRouter.tsx).
- Preview orders and actions are stored in this browser. Payments are simulated;
  no money is taken and no backend service is called. Use **Reset demo data** in
  the page header to restore the seeded state.
- The preview dashboards are separate from the authenticated application routes
  such as `/admin` and `/staff`. They demonstrate workflows but do not grant
  access to real accounts or data.
- For the backend integration boundary and remaining server-side work, see
  [`backend-handoff.md`](./backend-handoff.md).
