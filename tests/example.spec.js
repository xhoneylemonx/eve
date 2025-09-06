// @ts-check
const { test, expect } = require('@playwright/test');

async function login(page, username, password) {
  await page.goto('https://www.saucedemo.com/');
  await page.locator('[data-test="username"]').fill(username);
  await page.locator('[data-test="password"]').fill(password);
  await page.locator('[data-test="login-button"]').click();
}

test.describe('Login Page', () => {
  test('should log in successfully with a standard user', async ({ page }) => {
    await login(page, 'standard_user', 'secret_sauce');
    await expect(page).toHaveURL('https://www.saucedemo.com/inventory.html');
  });

  test('should show an error message when logging in without a username', async ({ page }) => {
    await login(page, '', 'secret_sauce');
    const errorMessage = page.locator('[data-test="error"]');
    await expect(errorMessage).toBeVisible();
    await expect(errorMessage).toHaveText('Epic sadface: Username is required');
  });

  test('should show an error message when logging in without a password', async ({ page }) => {
    await login(page, 'standard_user', '');
    const errorMessage = page.locator('[data-test="error"]');
    await expect(errorMessage).toBeVisible();
    await expect(errorMessage).toHaveText('Epic sadface: Password is required');
  });

  test('should show an error message when logging in with both fields blank', async ({ page }) => {
    await login(page, '', '');
    const errorMessage = page.locator('[data-test="error"]');
    await expect(errorMessage).toBeVisible();
    await expect(errorMessage).toHaveText('Epic sadface: Username is required');
  });
});

test.describe('Inventory Page', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, 'standard_user', 'secret_sauce');
    await page.waitForSelector('.inventory_list', { state: 'visible', timeout: 10000 });
  });

  test('should sort items by price low to high', async ({ page }) => {
    const sortDropdown = page.locator('[data-test="product_sort_container"]')
      .or(page.locator('select.product_sort_container'));

    await sortDropdown.selectOption('lohi');

    await page.waitForLoadState('domcontentloaded');

    const prices = await page.locator('.inventory_item_price').allTextContents();
    const numericPrices = prices
      .map((p) => parseFloat(p.replace('$', '')))
      .filter((p) => !isNaN(p));

    const sorted = [...numericPrices].sort((a, b) => a - b);

    expect(numericPrices).toEqual(sorted);
  });
});