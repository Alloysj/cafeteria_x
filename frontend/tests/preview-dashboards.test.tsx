import type { ReactNode } from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { CartProvider } from '../src/context/CartProvider';
import { PREVIEW_CART_KEY } from '../src/context/cart-state';
import { AdminOverview } from '../src/preview/administration';
import { CustomerDashboard } from '../src/preview/customer';
import { PreviewDataProvider } from '../src/preview/data-state';
import {
  CashierScreen,
  CollectionScreen,
  KitchenScreen,
} from '../src/preview/operations';
import { OrderDetails } from '../src/preview/customer';
import {
  PreviewContext,
  type Workspace,
} from '../src/preview/state';

function renderWorkspace(
  workspace: Workspace,
  initialPath: string,
  routes: ReactNode,
) {
  return render(
    <CartProvider storageKey={PREVIEW_CART_KEY}>
      <PreviewDataProvider>
        <MemoryRouter initialEntries={[initialPath]}>
          <PreviewContext.Provider
            value={{
              workspace,
              scenario: 'ready',
              setScenario: () => undefined,
              notifications: [],
              markRead: () => undefined,
            }}
          >
            <Routes>{routes}</Routes>
          </PreviewContext.Provider>
        </MemoryRouter>
      </PreviewDataProvider>
    </CartProvider>,
  );
}

describe('role-specific preview dashboards', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('lets a cashier record payment and shows receipt success', async () => {
    renderWorkspace(
      'cashier',
      '/preview/cashier/payments',
      <>
        <Route
          path="/preview/cashier/payments"
          element={<CashierScreen />}
        />
        <Route
          path="/preview/cashier/orders/:id"
          element={<OrderDetails />}
        />
      </>,
    );

    fireEvent.click(
      screen.getByRole('link', { name: 'Record cash payment' }),
    );
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Cash received (KES)' }), {
      target: { value: '400' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Check cash draft' }));
    expect(screen.getByText(/Amount checked\. Change would be/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Record cash payment' }));
    expect(
      await screen.findByText(/Payment confirmed for order CX-P101/),
    ).toBeInTheDocument();
    expect(screen.getByText('Cash receipt R-101')).toBeInTheDocument();
  }, 15_000);

  it('lets a cook move a paid order from queued to ready', async () => {
    renderWorkspace(
      'kitchen',
      '/preview/kitchen/queue',
      <Route path="/preview/kitchen/queue" element={<KitchenScreen />} />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Start preparation' }));
    expect(
      await screen.findByText('Order CX-P102 moved to Preparing.'),
    ).toBeInTheDocument();

    const orderLink = screen.getByRole('link', { name: 'Order CX-P102' });
    const orderCard = orderLink.closest('div.space-y-3');
    fireEvent.click(
      within(orderCard!).getByRole('button', {
        name: 'Mark ready for collection',
      }),
    );
    expect(
      await screen.findByText(
        'Order CX-P102 marked ready for collection.',
      ),
    ).toBeInTheDocument();
  });

  it('lets a cashier confirm collection with success feedback', async () => {
    renderWorkspace(
      'cashier',
      '/preview/cashier/collection',
      <Route
        path="/preview/cashier/collection"
        element={<CollectionScreen />}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Mark as collected' }));
    expect(
      await screen.findByText(
        'Order CX-P104 marked as collected. The customer status is updated.',
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Nothing ready for collection' }),
    ).toBeInTheDocument();
  });

  it('shows the customer active orders and history entry point', () => {
    renderWorkspace(
      'customer',
      '/preview/customer/dashboard',
      <Route
        path="/preview/customer/dashboard"
        element={<CustomerDashboard />}
      />,
    );

    expect(
      screen.getByRole('heading', { name: 'Customer dashboard' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Order CX-P104' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: 'Order CX-P105' }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'View order history' }),
    ).toHaveAttribute('href', '/preview/customer/history');
  });

  it('shows recent orders and menu availability on the admin overview', () => {
    renderWorkspace(
      'admin',
      '/preview/admin/overview',
      <Route path="/preview/admin/overview" element={<AdminOverview />} />,
    );

    expect(
      screen.getByRole('heading', { name: 'Recent orders' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Menu snapshot' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/4 of 5 items available to order/)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Order CX-P104' }),
    ).toBeInTheDocument();
  });
});
