import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { CartProvider } from '../src/context/CartProvider';
import { AuthContext, type AuthState, type User } from '../src/context/auth-state';
import AppHeader from '../src/components/Navbar';

function renderHeader(user: User | null) {
  const auth: AuthState = {
    user,
    isLoading: false,
    error: null,
    login: async () => null,
    register: async () => false,
    logout: () => undefined,
  };
  return render(
    <AuthContext.Provider value={auth}>
      <CartProvider persist={false}>
        <MemoryRouter>
          <AppHeader />
        </MemoryRouter>
      </CartProvider>
    </AuthContext.Provider>,
  );
}

describe('shared app header cart visibility', () => {
  it.each([
    ['logged-out visitor', null],
    ['customer', { email: 'customer@example.test', role: 'customer' as const }],
  ])('shows the cart drawer to a %s', (_label, user) => {
    renderHeader(user);

    const cartButton = screen.getByRole('button', {
      name: 'Open cart, 0 items',
    });
    fireEvent.click(cartButton);

    expect(
      screen.getByRole('dialog', { name: 'Your cart' }),
    ).toBeInTheDocument();
  });

  it.each([
    ['cashier', { email: 'cashier@example.test', role: 'cashier' as const }],
    ['cook', { email: 'cook@example.test', role: 'cook' as const }],
    ['administrator', { email: 'admin@example.test', role: 'admin' as const }],
    ['user without a customer role', { email: 'unknown@example.test' }],
  ])('hides the cart from a %s', (_label, user) => {
    renderHeader(user);

    expect(
      screen.queryByRole('button', { name: /Open cart/ }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('dialog', { name: 'Your cart' }),
    ).not.toBeInTheDocument();
  });
});
