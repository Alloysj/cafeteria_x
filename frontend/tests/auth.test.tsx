import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { CartProvider } from '../src/context/CartProvider';
import { AuthProvider } from '../src/context/AuthContext';
import useAuth from '../src/hooks/useAuth';
import { useCart } from '../src/hooks/useCart';
import { authService } from '../src/services/authService';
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
      <button onClick={auth.logout}>Logout</button>
      <output data-testid="auth">{auth.user?.email ?? 'Guest'}</output>
      <output data-testid="quantity">{cart.totalQuantity}</output>
      {auth.error && <p role="alert">{auth.error}</p>}
    </>
  );
}
describe('authentication display state', () => {
  it('retains cart on login and clears it on logout', async () => {
    vi.spyOn(authService, 'login').mockResolvedValue({
      success: true,
      message: 'Login successful',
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
});
