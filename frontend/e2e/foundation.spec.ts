import { test, expect } from '@playwright/test';
test.beforeEach(async ({ page }) => {
  await page.route('https://images.unsplash.com/**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="250"><rect width="400" height="250" fill="#dbeafe"/></svg>',
    }),
  );
});
test('cart survives navigation and refresh, drawer restores focus', async ({
  page,
}) => {
  await page.goto('/cafeteria');
  await expect(page.getByText('Sample menu', { exact: false })).toBeVisible();
  await expect(page.getByText('Sample menu', { exact: false })).toHaveCSS(
    'background-color',
    'rgb(239, 246, 255)',
  );
  await page
    .getByRole('button', { name: 'Add to cart', exact: true })
    .first()
    .click();
  const cartButton = page.getByRole('button', { name: 'Open cart, 1 items' });
  await cartButton.click();
  await expect(page.getByRole('dialog', { name: 'Your cart' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(cartButton).toBeFocused();
  await cartButton.click();
  await page
    .getByRole('button', { name: 'Increase quantity of Tea Cup' })
    .click();
  await page.getByRole('link', { name: 'Review order', exact: true }).click();
  await expect(page).toHaveURL(/\/orders\/new$/);
  await expect(
    page.getByLabel('Quantity of Tea Cup', { exact: true }),
  ).toHaveText('2');
  await page.reload();
  await expect(
    page.getByLabel('Quantity of Tea Cup', { exact: true }),
  ).toHaveText('2');
  await expect(page.getByText('Checkout is coming next')).toBeVisible();
  await page.getByRole('button', { name: 'Remove Tea Cup' }).click();
  await expect(page.getByText('Your cart is empty')).toBeVisible();
});
test('mobile navigation and all widths avoid horizontal overflow', async ({
  page,
}) => {
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/cafeteria');
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    if (width < 1024) {
      const trigger = page.getByRole('button', { name: 'Open navigation' });
      await trigger.click();
      await expect(
        page.getByRole('dialog', { name: 'Navigation' }),
      ).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
    }
  }
});
test('failed login stays on the form; successful login retains cart and logout clears it', async ({
  page,
}) => {
  let success = false;
  await page.route('**/api/login', (route) =>
    route.fulfill({
      json: {
        success,
        message: success ? 'Login successful' : 'Invalid credentials',
      },
    }),
  );
  await page.goto('/cafeteria');
  await page
    .getByRole('button', { name: 'Add to cart', exact: true })
    .first()
    .click();
  await page.goto('/login');
  await page.getByLabel('Email', { exact: true }).fill('test@example.com');
  await page
    .getByLabel('Password', { exact: true })
    .fill('not-a-real-password');
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  await expect(page.getByRole('alert')).toHaveText('Invalid credentials');
  await expect(page).toHaveURL(/\/login$/);
  success = true;
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  await expect(page).toHaveURL(/\/cafeteria$/);
  await expect(
    page.getByRole('button', { name: 'Open cart, 1 items' }),
  ).toBeVisible();
  if (await page.getByRole('button', { name: 'Open navigation' }).isVisible())
    await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.getByRole('button', { name: 'Log out', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Open cart, 0 items' }),
  ).toBeVisible();
});
test('order detail handles service failure with retry and does not poll repeatedly', async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      'authUser',
      JSON.stringify({ email: 'test@example.com' }),
    ),
  );
  let reads = 0;
  await page.route('**/api/orders/42', (route) => {
    reads++;
    return reads === 1
      ? route.fulfill({ status: 503, json: {} })
      : route.fulfill({
          json: {
            id: 42,
            customerId: 1,
            item: 'Tea',
            totalAmount: 30,
            paymentMethod: 'cash',
            status: 'Queued',
            createdAt: '2026-12-20T10:00:00Z',
          },
        });
  });
  await page.route('**/api/payments/42', (route) =>
    route.fulfill({ json: null }),
  );
  await page.goto('/orders/42/summary');
  await expect(page.getByRole('alert')).toBeVisible();
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('heading', { name: 'Order #42' })).toBeVisible();
  await expect(
    page.getByText('No payment is recorded for this order.'),
  ).toBeVisible();
  expect(reads).toBe(2);
  await page.getByRole('link', { name: 'View payment details' }).click();
  await expect(
    page.getByText('Online payment is not available yet'),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: /simulate|pay now/i }),
  ).toHaveCount(0);
});
test('renders access denied and not found without fake operational data', async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      'authUser',
      JSON.stringify({ email: 'test@example.com', role: 'admin' }),
    ),
  );
  await page.goto('/admin');
  await expect(
    page.getByRole('heading', { name: 'Access unavailable' }),
  ).toBeVisible();
  await page.goto('/does-not-exist');
  await expect(
    page.getByRole('heading', { name: 'Page not found' }),
  ).toBeVisible();
});
