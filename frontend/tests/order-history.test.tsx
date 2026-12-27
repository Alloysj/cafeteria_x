import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../src/context/AuthContext';
import { CartProvider } from '../src/context/CartProvider';
import OrderHistory from '../src/pages/orders/OrderHistory';
import { authService } from '../src/services/authService';
import { orderService } from '../src/services/orderService';
import { ApiError } from '../src/utils/api';
import type { Order } from '../src/types/api';

const customer = {
  id: 'user-123',
  name: 'Test Customer',
  email: 'customer@example.com',
  role: 'customer' as const,
};
const order: Order = {
  id: 42,
  customerId: 7,
  item: 'Tea and toast',
  status: 'Ready',
  totalAmount: 450,
  paymentMethod: 'cash',
  createdAt: '2026-06-01T10:00:00.000Z',
};

function renderHistory() {
  return render(
    <CartProvider>
      <AuthProvider>
        <MemoryRouter>
          <OrderHistory />
        </MemoryRouter>
      </AuthProvider>
    </CartProvider>,
  );
}

describe('customer order history', () => {
  beforeEach(() => {
    vi.spyOn(authService, 'session').mockResolvedValue({ user: customer });
  });

  it('shows a no-orders state for a successful empty response', async () => {
    vi.spyOn(orderService, 'list').mockResolvedValue([]);

    renderHistory();

    expect(await screen.findByText('No orders found')).toBeInTheDocument();
    expect(orderService.list).toHaveBeenCalled();
    expect(screen.getByRole('link', { name: 'Browse menu' })).toHaveAttribute(
      'href',
      '/cafeteria',
    );
  });

  it('renders returned customer orders and links to their details', async () => {
    vi.spyOn(orderService, 'list').mockResolvedValue([order]);

    renderHistory();

    expect(await screen.findByText('Order #42')).toBeInTheDocument();
    expect(screen.getByText('Tea and toast')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'View order details' }),
    ).toHaveAttribute('href', '/orders/42/summary');
  });

  it('shows request failures and retries instead of presenting them as empty history', async () => {
    const load = vi
      .spyOn(orderService, 'list')
      .mockRejectedValueOnce(new ApiError('network', 'Unable to connect.'))
      .mockResolvedValueOnce([]);

    renderHistory();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Unable to connect.',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

    await waitFor(() =>
      expect(screen.getByText('No orders found')).toBeInTheDocument(),
    );
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('does not query live history for a locally authenticated demo customer', async () => {
    localStorage.setItem(
      'authUser',
      JSON.stringify({
        email: 'customer@cafeteriax.test',
        role: 'customer',
        isDemo: true,
      }),
    );
    const load = vi.spyOn(orderService, 'list');

    renderHistory();

    expect(screen.getByText('No orders found')).toBeInTheDocument();
    expect(load).not.toHaveBeenCalled();
  });
});
