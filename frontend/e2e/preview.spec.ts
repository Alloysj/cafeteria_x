import { test, expect } from '@playwright/test';
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'authUser',
      '{"email":"real@example.test","role":"admin","untouched":true}',
    );
    localStorage.setItem(
      'cafeteriax.cart.v1',
      '{"version":1,"items":[{"menuItemId":"real","name":"Real cart tea","unitPrice":30,"quantity":3}]}',
    );
  });
});
test('customer can place and pay for an order without changing live storage or calling APIs', async ({
  page,
}) => {
  const requests: string[] = [];
  await page.route('**/api/**', (route) => {
    requests.push(route.request().url());
    return route.abort();
  });
  await page.goto('/preview');
  await expect(
    page.getByText('Preview — sample data; no real transactions.'),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Customer dashboard' })).toBeVisible();
  await page.getByRole('link', { name: 'Browse menu' }).click();
  await page
    .getByRole('button', { name: 'Add to cart' })
    .first()
    .click();
  await expect(
    page.getByRole('link', { name: 'Review order (1)' }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem('cafeteriax.preview.cart.v1')!).items[0]
          .menuItemId,
    ),
  ).toBe('sample-tea');
  await page.getByRole('link', { name: 'Review order (1)' }).click();
  await expect(
    page.getByRole('heading', { name: 'Review and place your order' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(
    page.getByRole('heading', { name: 'Your order is confirmed' }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Continue to payment' }).click();
  await page
    .getByRole('button', { name: 'Simulate successful cash payment' })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Payment successful' }),
  ).toBeVisible();
  await expect(page.getByText('Receipt R-106. Your order is now queued for preparation.')).toBeVisible();
  await page.getByRole('button', { name: 'Track your order' }).click();
  await expect(
    page.getByRole('list', { name: 'Order progress' }).locator(
      '[aria-current="step"]',
    ),
  ).toContainText('Kitchen queue');
  await expect(
    page.getByRole('button', { name: 'Start preparation' }),
  ).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('authUser'))).toBe(
    '{"email":"real@example.test","role":"admin","untouched":true}',
  );
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem('cafeteriax.cart.v1')!).items[0]
          .menuItemId,
    ),
  ).toBe('real');
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem('cafeteriax.preview.cart.v1')!).items,
    ),
  ).toEqual([]);
  await page.reload();
  await expect(
    page.getByRole('heading', { name: 'Order CX-P106' }),
  ).toBeVisible();
  await expect(
    page.getByRole('list', { name: 'Order progress' }).locator(
      '[aria-current="step"]',
    ),
  ).toContainText('Kitchen queue');
  expect(requests).toEqual([]);
});
test('cashier, cook, and customer advance a persisted order through collection', async ({
  page,
}) => {
  await page.goto('/preview/cashier/payments');
  await page.getByRole('link', { name: 'Record cash payment' }).click();
  await page.getByLabel('Cash received (KES)').fill('10');
  await page.getByRole('button', { name: 'Check cash draft' }).click();
  await expect(
    page.getByText('Enter enough cash to cover the total', { exact: false }),
  ).toBeVisible();
  await page.getByLabel('Cash received (KES)').fill('400');
  await page.getByRole('button', { name: 'Check cash draft' }).click();
  await expect(
    page.getByText('Amount checked. Change would be', { exact: false }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Record cash payment' }).click();
  await expect(
    page.getByText('Payment confirmed for order CX-P101. Receipt R-101.'),
  ).toBeVisible();

  await page.getByRole('link', { name: 'Cook', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Kitchen queue' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Order CX-P101' })).toBeVisible();
  await page.getByRole('link', { name: 'Order CX-P101' }).click();
  await page
    .getByRole('button', { name: 'Start preparation', exact: true })
    .first()
    .click();
  await expect(
    page.getByText('Order CX-P101 moved to Preparing.'),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Mark ready for collection' })
    .click();
  await expect(
    page.getByText('Order CX-P101 marked ready for collection.'),
  ).toBeVisible();

  await page.getByRole('link', { name: 'Cashier', exact: true }).click();
  const mobileNavigation = page.getByRole('button', {
    name: 'Open workspace navigation',
  });
  if (await mobileNavigation.isVisible()) await mobileNavigation.click();
  await page.getByRole('link', { name: 'Collection', exact: true }).click();
  await page.getByLabel('Search collections').fill('CX-P101');
  await page.getByRole('button', { name: 'Mark as collected' }).click();
  await expect(
    page.getByText(
      'Order CX-P101 marked as collected. The customer status is updated.',
    ),
  ).toBeVisible();

  await page.getByRole('link', { name: 'Customer', exact: true }).click();
  await page.getByRole('link', { name: 'View order history' }).click();
  await page.getByRole('link', { name: 'Order CX-P101' }).click();
  await expect(
    page.getByRole('list', { name: 'Order progress' }).locator(
      '[aria-current="step"]',
    ),
  ).toContainText('Collected');
  await page.reload();
  await expect(
    page.getByRole('list', { name: 'Order progress' }).locator(
      '[aria-current="step"]',
    ),
  ).toContainText('Collected');
});
test('admin drafts are editable, submissions are disabled and reports derive from paid records', async ({
  page,
}) => {
  const requests: string[] = [];
  await page.route('**/api/**', (route) => {
    requests.push(route.request().url());
    return route.abort();
  });
  await page.goto('/preview/admin/overview');
  await expect(
    page.getByRole('heading', { name: 'Your cafeteria at a glance' }),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Recent orders' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Menu snapshot' })).toBeVisible();
  await page.goto('/preview/admin/menu');
  await page.getByRole('button', { name: 'New menu draft' }).click();
  await page.getByRole('button', { name: 'Check menu draft' }).click();
  await expect(page.getByText('Enter a dish name.')).toBeVisible();
  await page.getByLabel('Dish name').fill('Draft soup');
  await page.getByLabel('Price (KES)').fill('150.25');
  await page.getByRole('button', { name: 'Check menu draft' }).click();
  await expect(
    page.getByText('Draft is valid. The menu has not changed.'),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Save menu item' }),
  ).toBeDisabled();
  await page.keyboard.press('Escape');
  await expect(
    page.getByRole('button', { name: 'New menu draft' }),
  ).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Draft soup' })).toHaveCount(
    0,
  );
  await page.goto('/preview/admin/staff');
  await page.getByRole('button', { name: 'Edit access for Sam Njeri' }).click();
  await page.getByLabel('Role (draft)').selectOption('admin');
  await page.getByRole('button', { name: 'Check staff draft' }).click();
  await expect(
    page.getByText('No account or permissions have changed.', { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Save staff access' }),
  ).toBeDisabled();
  await page.keyboard.press('Escape');
  await page.goto('/preview/admin/reports');
  await expect(page.getByText('KES 1,120.00', { exact: true })).toBeVisible();
  await page.getByLabel('Report from date').fill('2026-12-20');
  await expect(page.getByText('KES 1,370.00', { exact: true })).toBeVisible();
  expect(requests).toEqual([]);
});
test('account and notification states work locally without connections', async ({
  page,
}) => {
  await page.goto('/preview/customer/account');
  for (const [value, text] of [
    ['checking', 'Checking your session'],
    ['expired', 'Your session has expired'],
    ['forbidden', "You don't have access"],
    ['signed-out', "You're signed out"],
  ]) {
    await page.getByLabel('Session state', { exact: true }).selectOption(value);
    await expect(page.getByText(text, { exact: false }).last()).toBeVisible();
  }
  await page.goto('/preview/customer/notifications');
  await page.getByLabel('Show notifications').selectOption('unread');
  await page
    .getByRole('button', { name: 'Mark as read', exact: true })
    .first()
    .click();
  await expect(
    page.getByRole('button', { name: 'Notifications (1)' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Mark as read', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: "You're all caught up" }),
  ).toBeVisible();
  await page.getByLabel('Connection display').selectOption('reconnecting');
  await expect(
    page.getByText('No connection attempt is being made.', { exact: false }),
  ).toBeVisible();
  await page.getByLabel('Show notifications').selectOption('all');
  await page
    .getByRole('link', { name: 'View order', exact: true })
    .first()
    .click();
  await expect(page).toHaveURL(/\/preview\/customer\/orders\/CX-P104$/);
});
test('preview screen states, mobile navigation and narrow tables are accessible', async ({
  page,
}) => {
  await page.goto('/preview/admin/reports');
  for (const [value, text] of [
    ['loading', 'Loading content'],
    ['empty', 'No results'],
    ['error', 'This screen could not load'],
    ['unavailable', 'Feature unavailable'],
  ]) {
    await page.getByLabel('Screen state', { exact: true }).selectOption(value);
    await expect(page.getByText(text, { exact: false }).last()).toBeAttached();
  }
  await page.getByLabel('Screen state', { exact: true }).selectOption('error');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(
    page.getByRole('heading', { name: 'Sales & order reports' }),
  ).toBeVisible();
  await page.setViewportSize({ width: 320, height: 900 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  const trigger = page.getByRole('button', {
    name: 'Open workspace navigation',
  });
  await trigger.click();
  await expect(
    page.getByRole('dialog', { name: 'Workspace navigation' }),
  ).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(
    page.getByRole('navigation', { name: 'Workspace pages' }),
  ).toBeVisible();
});
