import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { CartProvider } from '../src/context/CartProvider';
import { PREVIEW_CART_KEY } from '../src/context/cart-state';
import {
  ConfirmationScreen,
  CustomerCheckout,
  CustomerMenu,
  CustomerPayment,
  OrderDetails,
} from '../src/preview/customer';
import { PreviewDataProvider } from '../src/preview/data-state';
import { PreviewContext } from '../src/preview/state';

function renderCustomerJourney() {
  render(
    <CartProvider storageKey={PREVIEW_CART_KEY}>
      <PreviewDataProvider>
        <MemoryRouter initialEntries={['/preview/customer/menu']}>
          <PreviewContext.Provider
            value={{
              workspace: 'customer',
              scenario: 'ready',
              setScenario: () => undefined,
              notifications: [],
              markRead: () => undefined,
            }}
          >
            <Routes>
              <Route
                path="/preview/customer/menu"
                element={<CustomerMenu />}
              />
              <Route
                path="/preview/customer/checkout"
                element={<CustomerCheckout />}
              />
              <Route
                path="/preview/customer/confirmation/:id"
                element={<ConfirmationScreen />}
              />
              <Route
                path="/preview/customer/payment/:id"
                element={<CustomerPayment />}
              />
              <Route
                path="/preview/customer/orders/:id"
                element={<OrderDetails />}
              />
            </Routes>
          </PreviewContext.Provider>
        </MemoryRouter>
      </PreviewDataProvider>
    </CartProvider>,
  );
}

describe('customer preview order journey', () => {
  it('places an order, simulates payment, and tracks its progress', async () => {
    renderCustomerJourney();

    fireEvent.click(
      screen.getAllByRole('button', { name: 'Add to cart' })[0],
    );
    fireEvent.click(screen.getByRole('link', { name: /Review order/ }));
    fireEvent.click(
      await screen.findByRole('button', { name: 'Place order' }),
    );

    expect(
      await screen.findByRole('heading', { name: 'Your order is confirmed' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'CX-P106' })).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('link', { name: 'Continue to payment' }),
    );
    fireEvent.click(
      await screen.findByRole('button', {
        name: 'Simulate successful cash payment',
      }),
    );
    expect(
      await screen.findByRole('heading', { name: 'Payment successful' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Receipt R-106/),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Track your order' }));
    expect(
      await screen.findByRole('heading', { name: 'Order progress' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/SAMPLE|NOT A VALID RECEIPT/i),
    ).not.toBeInTheDocument();
    expect(
      await screen.findByRole('listitem', { current: 'step' }),
    ).toHaveTextContent('Kitchen queue');
    expect(
      screen.queryByRole('button', { name: 'Start preparation' }),
    ).not.toBeInTheDocument();
  }, 15_000);
});
