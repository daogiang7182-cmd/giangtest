import { test, expect } from '../fixtures/pages';

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Login', () => {
  test('Login thành công với standard_user', async ({ loginPage }) => {
    await loginPage.login('standard_user', 'secret_sauce');
    await expect(loginPage.page.getByTestId('title')).toHaveText('Products');
  });

  test('Login thất bại với locked_out_user', async ({ loginPage  }) => {
    await loginPage.login('locked_out_user', 'secret_sauce');
    await expect(loginPage.errorMessage).toContainText('locked out');
  });
  
  test('Login chậm với performance_glitch_user', async ({ loginPage }) => {
    await loginPage.login('performance_glitch_user', 'secret_sauce');
    await expect(loginPage.page.getByTestId('title')).toHaveText('Products',{ timeout: 15_000 });
  });
});