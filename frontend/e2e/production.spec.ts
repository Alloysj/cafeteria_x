import { test, expect } from '@playwright/test';
test('production has no preview routes or workspace fixtures', async ({
  page,
}) => {
  for (const path of [
    '/preview/customer/menu',
    '/preview/cashier/payments',
    '/preview/kitchen/queue',
    '/preview/admin/overview',
  ]) {
    await page.goto(path);
    await expect(
      page.getByRole('heading', { name: 'Page not found' }),
    ).toBeVisible();
    await expect(
      page.getByText('Preview — sample data; no real transactions.'),
    ).toHaveCount(0);
    await expect(
      page.getByRole('navigation', { name: 'Preview workspaces' }),
    ).toHaveCount(0);
  }
});
