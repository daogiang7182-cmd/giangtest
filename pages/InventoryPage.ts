import { Page, Locator } from '@playwright/test';

export class InventoryPage {
  readonly page: Page;
  readonly title: Locator;
  readonly sortDropdown: Locator;
  readonly prices: Locator;
  readonly cartBadge: Locator;
  readonly items: Locator;
  readonly itemNames: Locator;
  readonly cartLink: Locator;
  readonly allItemsLink: Locator;
  readonly menuButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByTestId('title');
    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.sortDropdown = page.getByTestId('product-sort-container');
    this.prices = page.getByTestId('inventory-item-price');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.allItemsLink = this.page.getByTestId('inventory-sidebar-link');
    this.menuButton = this.page.getByRole('button', { name: 'Open Menu' });
  }

  // Methods for interacting with the inventory page

  productItem(itemName: string) {
    return this.items.filter({ hasText: itemName });
  }

  removeButton(itemName: string) {
    return this.productItem(itemName).getByRole('button', { name: 'Remove' });
  }

  //sorting
  async sortBy(option: string) {
    await this.sortDropdown.selectOption(option);
  }

  // Get all prices as an array of strings
  async getPrices() {
    return this.prices.allTextContents();
  }

  // Add an item to the cart by its name
  async addToCart(itemName: string) {
    await this.productItem(itemName).getByRole('button', { name: 'Add to cart' }).click();
  }

  // Remove an item from the cart by its name
  async removeFromCart(itemName: string) {
    await this.removeButton(itemName).click();
  }

  //open the cart page
  async openCart() {
    await this.cartLink.click();
  }

  async openMenu() {
    await this.menuButton.click();
  }
}