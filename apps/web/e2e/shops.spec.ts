import { type Page, expect, test } from '@playwright/test';

async function signIn(page: Page, username: string) {
  await page.goto('/sign-in?next=%2Fadmin');
  await page.locator('#email').fill(username);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.waitForURL((u) => u.pathname !== '/sign-in');
}

test('campus shops: coming soon for students; an admin opens a print shop, its order form and its shop dashboard', async ({
  page,
}, info) => {
  await page.goto('/tools/shops');
  await expect(page.getByText('Coming soon')).toBeVisible();

  await signIn(page, info.project.name === 'phone' ? 'reviewer' : 'keeper');
  await page.goto('/tools/shops');
  await expect(page.getByRole('heading', { name: 'Campus shops' })).toBeVisible();
  // Filter by what the shop sells.
  await page.getByRole('radio', { name: /Snacks/ }).click();
  await expect(page.getByRole('button', { name: /Chauraha Snack Corner/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /Campus Print Point/ })).toHaveCount(0);
  await page.getByRole('radio', { name: 'All shops' }).click();
  await page.getByRole('button', { name: /Campus Print Point/ }).click();

  await expect(page.getByRole('heading', { name: 'Campus Print Point', level: 2 })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Print a file' })).toBeVisible();
  await expect(page.getByText('Choose a PDF or photo')).toBeVisible();
  await expect(page.getByRole('tab', { name: /^Reviews/ })).toBeVisible();
  await page.getByRole('tab', { name: /^Reviews/ }).click();
  await expect(page.getByText('No ratings yet')).toBeVisible();

  // The mess menu doesn't list shops.
  await page.goto('/tools/mess-menu');
  await page.evaluate(() => localStorage.removeItem('ss_tool_mess_choice'));
  await page.reload();
  await page.getByRole('button', { name: /Your mess/ }).click();
  await expect(page.getByRole('option', { name: /Print Point/ })).toHaveCount(0);

  // The shop's dashboard: no tiffin or weekly menu; Items, Details & hours and Reviews.
  await page.goto('/orders?mess=campus-print-point');
  await expect(page.getByText('YOUR SHOP')).toBeVisible();
  const tabs = page.getByRole('tablist', { name: 'Dashboard' });
  await expect(tabs.getByRole('tab', { name: 'Tiffin' })).toHaveCount(0);
  await expect(tabs.getByRole('tab', { name: 'Weekly menu' })).toHaveCount(0);
  await tabs.getByRole('tab', { name: 'Details & hours' }).click();
  await expect(page.getByLabel('Opens at')).toBeVisible();
  await expect(page.getByText('Print prices')).toBeVisible();
});
