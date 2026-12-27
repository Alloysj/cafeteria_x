import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { CartProvider } from '../src/context/CartProvider';
import { AuthProvider } from '../src/context/AuthContext';
import useAuth from '../src/hooks/useAuth';
import { useCart } from '../src/hooks/useCart';
import { authService } from '../src/services/authService';
import { ApiError } from '../src/utils/api';
import Login from '../src/pages/Login';
import {
  DEMO_ACCOUNTS,
  DEMO_PASSWORD,
  ROLE_HOME,
} from '../src/context/demo-accounts';
function Controls() {
  const auth = useAuth();
  const cart = useCart();
  return (
    <>
      <button
        onClick={() =>
          cart.addItem({ menuItemId: 'tea', name: 'Tea', unitPrice: 30 })
        }
      >
        Add
      </button>
      <button onClick={() => void auth.login('test@example.com', 'password')}>
        Login
      </button>
      <button
        onClick={() =>
          void auth.login('admin@cafeteriax.test', DEMO_PASSWORD)
        }
      >
        Demo login
      </button>
      <button
        onClick={() =>
          void auth.login('admin@cafeteriax.test', 'wrong-password')
        }
      >
        Invalid demo login
      </button>
      <button onClick={auth.logout}>Logout</button>
      <output data-testid="auth">{auth.user?.email ?? 'Guest'}</output>
      <output data-testid="role">{auth.user?.role ?? 'none'}</output>
      <output data-testid="quantity">{cart.totalQuantity}</output>
      {auth.error && <p role="alert">{auth.error}</p>}
    </>
  );
}
function CurrentPath() {
  const { pathname } = useLocation();
  return <output data-testid="path">{pathname}</output>;
}
describe('authentication display state', () => {
  beforeEach(() => {
    vi.spyOn(authService, 'session').mockRejectedValue(
      new ApiError('unauthorized', 'Please sign in to continue.', 401),
    );
    vi.spyOn(authService, 'logout').mockResolvedValue({
      success: true,
      message: 'Logged out',
    });
  });

  it('retains cart on login and clears it on logout', async () => {
    vi.spyOn(authService, 'login').mockResolvedValue({
      success: true,
      message: 'Login successful',
      user: {
        id: 'user-id',
        name: 'Test Customer',
        email: 'test@example.com',
        role: 'customer',
      },
    });
    render(
      <CartProvider>
        <AuthProvider>
          <Controls />
        </AuthProvider>
      </CartProvider>,
    );
    fireEvent.click(screen.getByText('Add'));
    fireEvent.click(screen.getByText('Login'));
    await waitFor(() =>
      expect(screen.getByTestId('auth')).toHaveTextContent('test@example.com'),
    );
    expect(screen.getByTestId('role')).toHaveTextContent('customer');
    expect(screen.getByTestId('quantity')).toHaveTextContent('1');
    fireEvent.click(screen.getByText('Logout'));
    expect(screen.getByTestId('quantity')).toHaveTextContent('0');
    expect(screen.getByTestId('auth')).toHaveTextContent('Guest');
  });
  it('does not accept a handled failure as authentication', async () => {
    vi.spyOn(authService, 'login').mockResolvedValue({
      success: false,
      message: 'Invalid credentials',
    });
    render(
      <CartProvider>
        <AuthProvider>
          <Controls />
        </AuthProvider>
      </CartProvider>,
    );
    fireEvent.click(screen.getByText('Login'));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Invalid credentials',
    );
    expect(screen.getByTestId('auth')).toHaveTextContent('Guest');
  });
  it.each(DEMO_ACCOUNTS)(
    'signs in the $label demo account and redirects to its role home',
    async (account) => {
      vi.spyOn(authService, 'login');
      render(
        <CartProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={['/login']}>
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="*" element={<CurrentPath />} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </CartProvider>,
      );

      await waitFor(() =>
        expect(
          screen.getByRole('button', { name: 'Log in' }),
        ).toBeEnabled(),
      );
      fireEvent.click(screen.getByRole('button', { name: account.label }));
      fireEvent.click(screen.getByRole('button', { name: 'Log in' }));

      expect(await screen.findByTestId('path')).toHaveTextContent(
        ROLE_HOME[account.role],
      );
      expect(authService.login).not.toHaveBeenCalled();
    },
  );
  it('rejects an incorrect demo password without calling the API', async () => {
    vi.spyOn(authService, 'login');
    render(
      <CartProvider>
        <AuthProvider>
          <Controls />
        </AuthProvider>
      </CartProvider>,
    );
    fireEvent.click(screen.getByText('Invalid demo login'));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Use the demo password shown above.',
    );
    expect(screen.getByTestId('auth')).toHaveTextContent('Guest');
    expect(authService.login).not.toHaveBeenCalled();
  });
});
