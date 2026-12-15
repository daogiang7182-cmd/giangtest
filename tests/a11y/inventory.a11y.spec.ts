import { test, expect } from '../../fixtures/pages';

const pages = [
    { url: 'inventory.html', heading: 'Products' },
    { url: 'cart.html', heading: 'Your Cart' },
    { url: 'checkout-step-one.html', heading: 'Checkout: Your Information' },
];
for (const { url, heading } of pages) {
    test(`Accessibility check for ${url}`, async ({ page, axeBuilder }) => {
        await page.goto(`/${url}`);
        await expect(page).toHaveTitle('Swag Labs');
        await expect(page.getByTestId('title')).toHaveText(heading);

        const results = await axeBuilder.analyze();
        await test.info().attach('axe-results', {
            body: JSON.stringify({ violations: results.violations, incomplete: results.incomplete }, null, 2),
            contentType: 'application/json',
        });
        expect(results.violations).toEqual([]);
    });
}

test('Accessibility check for menu burger from Inventory page', async ({ inventoryPage, axeBuilder }) => {
    await inventoryPage.openMenu();
    await expect(inventoryPage.allItemsLink).toBeVisible();
    const results = await axeBuilder.analyze();

    await test.info().attach('axe-results', {
        body: JSON.stringify({ violations: results.violations, incomplete: results.incomplete }, null, 2),
        contentType: 'application/json'
    });

    expect(results.violations).toEqual([]);
});

test("guest login page accessibility check", { tag: '@guest' }, async ({ loginPage, axeBuilder }) => {
    await expect(loginPage.loginButton).toBeVisible();
    const results = await axeBuilder.analyze();

    await test.info().attach('axe-results', {
        body: JSON.stringify({ violations: results.violations, incomplete: results.incomplete }, null, 2),
        contentType: 'application/json'
    });

    expect(results.violations).toEqual([]);
});

test('Tab focus on Login page', { tag: '@guest' }, async ({ loginPage }) => {
    await expect(loginPage.loginButton).toBeVisible();
    await loginPage.pressKey("Tab");
    await expect(loginPage.usernameInput).toBeFocused();
    await loginPage.page.keyboard.type('standard_user');
    await loginPage.pressKey("Tab");
    await expect(loginPage.passwordInput).toBeFocused();
    await loginPage.page.keyboard.type('secret_sauce');
    await loginPage.pressKey("Tab");
    await expect(loginPage.loginButton).toBeFocused();
    await loginPage.page.keyboard.press('Enter');
    await expect(loginPage.page).toHaveURL(/inventory\.html/);
});

test('Shift+Tab focus on Login page', { tag: '@guest' }, async ({ loginPage }) => {
    await expect(loginPage.loginButton).toBeVisible();
    await loginPage.pressKey("Tab");
    await expect(loginPage.usernameInput).toBeFocused();
    await loginPage.pressKey("Tab");
    await expect(loginPage.passwordInput).toBeFocused();
    await loginPage.pressKey("Tab");
    await expect(loginPage.loginButton).toBeFocused();
    await loginPage.pressKey("Shift+Tab");
    await expect(loginPage.passwordInput).toBeFocused();
    await loginPage.pressKey("Shift+Tab");
    await expect(loginPage.usernameInput).toBeFocused();
});

test('Tab login by pressing Enter on Password field', { tag: '@guest' }, async ({ loginPage }) => {
    await expect(loginPage.loginButton).toBeVisible();
    await loginPage.pressKey("Tab");
    await expect(loginPage.usernameInput).toBeFocused();
    await loginPage.page.keyboard.type('standard_user');
    await loginPage.pressKey("Tab");
    await expect(loginPage.passwordInput).toBeFocused();
    await loginPage.page.keyboard.type('secret_sauce');
    await loginPage.page.keyboard.press('Enter');
    await expect(loginPage.page).toHaveURL(/inventory\.html/);
});