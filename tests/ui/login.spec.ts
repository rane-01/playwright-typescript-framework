import { test, expect } from '../../fixtures/test';
import { USERS, PASSWORD } from '../../test-data/users';

// Login tests must start signed out, so clear the saved session for this file
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard user can log in @smoke', async ({ page, loginPage, inventoryPage }) => {
    await loginPage.login(USERS.standard, PASSWORD);

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');
  });

  const invalidLogins = [
    { case: 'locked out user', user: USERS.lockedOut, pass: PASSWORD, error: 'Sorry, this user has been locked out.' },
    { case: 'wrong password', user: USERS.standard, pass: 'wrong_pass', error: 'Username and password do not match any user in this service' },
    { case: 'empty username', user: '', pass: PASSWORD, error: 'Username is required' },
    { case: 'empty password', user: USERS.standard, pass: '', error: 'Password is required' },
  ];

  for (const data of invalidLogins) {
    test(`login is rejected: ${data.case} @negative`, async ({ page, loginPage }) => {
      await loginPage.login(data.user, data.pass);

      await expect(loginPage.error).toContainText(data.error);
      await expect(page).not.toHaveURL(/inventory\.html/);
    });
  }

  test('user can log out @smoke', async ({ page, loginPage, inventoryPage }) => {
    await loginPage.login(USERS.standard, PASSWORD);
    await inventoryPage.logout();

    await expect(loginPage.loginButton).toBeVisible();
    await expect(page).not.toHaveURL(/inventory\.html/);
  });

  test('protected page redirects to login when signed out', async ({ page, loginPage }) => {
    await page.goto('/inventory.html');

    await expect(loginPage.error).toContainText("You can only access '/inventory.html' when you are logged in.");
  });
});
