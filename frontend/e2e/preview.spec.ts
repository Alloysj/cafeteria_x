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
test('preview routes isolate storage, cart, identities and all API traffic', async ({
  page,
}) => {
  const requests: string[] = [];
  await page.route('**/api/**', (route) => {
    requests.push(route.request().url());
    return route.abort();
  });
  await page.goto('/preview/customer/menu');
  await expect(
    page.getByText('Preview — sample data; no real transactions.'),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Preview cart (0)' }),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Add to preview cart' })
    .first()
    .click();
  await page.getByRole('link', { name: 'Review order (1)' }).click();
  await expect(
    page.getByRole('heading', { name: 'Review your sample order' }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Place order', exact: true }),
  ).toBeDisabled();
  await page.getByRole('link', { name: 'View a sample confirmation' }).click();
  await expect(
    page.getByRole('heading', { name: 'Sample order confirmation' }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'View sample progress' }).click();
  await expect(
    page.getByRole('list', { name: 'Order progress' }),
  ).toContainText('Awaiting payment');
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
  await page.reload();
  await expect(
    page.getByRole('link', { name: 'Preview cart (0)' }),
  ).toBeVisible();
  expect(requests).toEqual([]);
});
test('cash drafts validate but cannot confirm; kitchen excludes unpaid orders', async ({
  page,
}) => {
  await page.goto('/preview/cashier/orders/CX-P101');
  await page.getByLabel('Cash received (KES)').fill('10');
  await page.getByRole('button', { name: 'Check cash draft' }).click();
  await expect(
    page.getByText('Enter enough cash', { exact: false }),
  ).toBeVisible();
  await page.getByLabel('Cash received (KES)').fill('400');
  await page.getByRole('button', { name: 'Check cash draft' }).click();
  await expect(
    page.getByText('No payment was recorded.', { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Confirm cash payment' }),
  ).toBeDisabled();
  await page.goto('/preview/kitchen/queue');
  await expect(page.getByRole('link', { name: 'Order CX-P101' })).toHaveCount(
    0,
  );
  await expect(page.getByRole('link', { name: 'Order CX-P102' })).toBeVisible();
  await page.getByLabel('Assigned cook').selectOption('sample-cook-1');
  await expect(page.getByRole('link', { name: 'Order CX-P103' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Order CX-P102' })).toHaveCount(
    0,
  );
  await page.getByRole('link', { name: 'Order CX-P103' }).click();
  await expect(
    page.getByRole('button', { name: 'Mark ready', exact: true }),
  ).toBeDisabled();
  await page.goto('/preview/cashier/collection');
  await expect(page.getByRole('link', { name: 'Order CX-P104' })).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Mark as collected' }),
  ).toBeDisabled();
});
test('admin drafts are editable, submissions are disabled and reports derive from paid records', async ({
  page,
}) => {
  const requests: string[] = [];
  await page.route('**/api/**', (route) => {
    requests.push(route.request().url());
    return route.abort();
  });
  await page.goto('/preview/admin/menu');
  await page.getByRole('button', { name: 'New menu draft' }).click();
  await page.getByRole('button', { name: 'Check menu draft' }).click();
  await expect(page.getByText('Enter a dish name.')).toBeVisible();
  await page.getByLabel('Dish name').fill('Draft soup');
  await page.getByLabel('Price (KES)').fill('150.25');
  await page.getByRole('button', { name: 'Check menu draft' }).click();
  await expect(
    page.getByText('Draft is valid. The sample menu has not changed.'),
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
  await page.getByRole('link', { name: 'View sample order' }).first().click();
  await expect(page).toHaveURL(/\/preview\/customer\/orders\/CX-P104$/);
});
test('preview screen states, mobile navigation and narrow tables are accessible', async ({
  page,
}) => {
  await page.goto('/preview/admin/reports');
  for (const [value, text] of [
    ['loading', 'Loading content'],
    ['empty', 'No sample results'],
    ['error', 'Sample error'],
    ['unavailable', 'Feature unavailable'],
  ]) {
    await page.getByLabel('Screen state', { exact: true }).selectOption(value);
    await expect(page.getByText(text, { exact: false }).last()).toBeAttached();
  }
  await page.getByLabel('Screen state', { exact: true }).selectOption('error');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(
    page.getByRole('heading', { name: 'Sample sales & order reports' }),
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
