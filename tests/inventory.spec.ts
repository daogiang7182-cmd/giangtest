import { test, expect } from '../fixtures/pages';
import { InventoryPage } from '../pages/InventoryPage';

test.describe('Inventory', () => {
  // Test for counting products
  test('Count the products and make sure its 6', async ({ inventoryPage }) => {
    await expect(inventoryPage.items).toHaveCount(6);
  });

  // Test for adding an item to the cart
  test("Add Sauce Labs Backpack to cart", async ({ inventoryPage }) => {
    await inventoryPage.addToCart('Sauce Labs Backpack');
    await expect(inventoryPage.cartBadge).toHaveText('1');
    await expect(inventoryPage.removeButton('Sauce Labs Backpack')).toBeVisible();
  });

  // Test for removing an item from the cart
  test("Remove Sauce Labs Backpack from cart", async ({ inventoryPage }) => {
    // Add the backpack to the cart first
    await inventoryPage.addToCart('Sauce Labs Backpack');
    await expect(inventoryPage.cartBadge).toHaveText('1');

    // Add the Bolt T-Shirt to the cart
    await inventoryPage.addToCart('Sauce Labs Bolt T-Shirt');
    await expect(inventoryPage.cartBadge).toHaveText('2');

    // Remove the backpack from the cart
    await expect(inventoryPage.removeButton('Sauce Labs Backpack')).toBeVisible();
    await inventoryPage.removeFromCart('Sauce Labs Backpack');
    await expect(inventoryPage.removeButton('Sauce Labs Backpack')).not.toBeVisible();
    await expect(inventoryPage.cartBadge).toHaveText('1');
  });

  test("sort products by price", async ({ inventoryPage }) => {
    await inventoryPage.sortBy('lohi');
    await expect(inventoryPage.prices.first()).toHaveText('$7.99');

    const prices = (await inventoryPage.getPrices()).map(p => parseFloat(p.replace('$', '')));
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test("Check products' visibility when images are not loaded", async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    let blocked = 0;
    await page.route('**/*.{png,jpg,jpeg,svg}', route => {
      blocked++;
      return route.abort();
    });
    await page.goto('/inventory.html');

    await expect(inventoryPage.itemNames).toHaveText([
      'Sauce Labs Backpack',
      'Sauce Labs Bike Light',
      'Sauce Labs Bolt T-Shirt',
      'Sauce Labs Fleece Jacket',
      'Sauce Labs Onesie',
      'Test.allTheThings() T-Shirt (Red)',
    ]);

    await expect.poll(() => blocked).toBeGreaterThan(0);
  });
});