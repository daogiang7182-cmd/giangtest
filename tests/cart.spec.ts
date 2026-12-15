import { test, expect } from '../fixtures/pages';

test.describe('Cart', () => {


  // Test for removing an item from the cart
  test("Check product list", async ({ cartPage, inventoryPage }) => {
    await inventoryPage.addToCart('Sauce Labs Backpack'); // Ensure there's at least one item in the cart
    await inventoryPage.addToCart('Sauce Labs Bike Light'); // Add another item to the cart for testing
    await inventoryPage.openCart();
    await expect(cartPage.items).toHaveCount(2);
    await expect(cartPage.itemNames).toHaveText(['Sauce Labs Backpack', 'Sauce Labs Bike Light']);
  });

  test("Remove Sauce Labs Backpack from cart", async ({ cartPage, inventoryPage }) => {
    await inventoryPage.addToCart('Sauce Labs Backpack'); // Ensure there's at least one item in the cart
    await inventoryPage.openCart();
    await cartPage.removeItem('Sauce Labs Backpack');
    await expect(cartPage.removeButton('Sauce Labs Backpack')).not.toBeVisible();
    await expect(cartPage.items).toHaveCount(0);
  });

  test("Continue shopping from cart", async ({ cartPage , inventoryPage }) => {
    await inventoryPage.openCart();
    await cartPage.continueShopping();
    await expect(cartPage.page).toHaveURL('inventory.html');
  });

  test("Checkout from cart", async ({ cartPage, inventoryPage }) => {
    await inventoryPage.openCart();
    await cartPage.checkout();
    await expect(cartPage.page).toHaveURL('checkout-step-one.html');
  });
});