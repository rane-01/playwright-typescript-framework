import { test, expect } from '../../fixtures/test';
import { PRODUCTS } from '../../test-data/users';

test.describe('Inventory', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto(); // already signed in via saved session
  });

  test('shows all 6 products @smoke', async ({ inventoryPage }) => {
    await expect(inventoryPage.title).toHaveText('Products');
    await expect(inventoryPage.items).toHaveCount(6);
  });

  test('cart badge updates when adding and removing products', async ({ inventoryPage }) => {
    await expect(inventoryPage.cartBadge).toBeHidden();

    await inventoryPage.addToCart(PRODUCTS.backpack.name, PRODUCTS.bikeLight.name);
    await expect(inventoryPage.cartBadge).toHaveText('2');

    await inventoryPage.removeFromCart(PRODUCTS.backpack.name);
    await expect(inventoryPage.cartBadge).toHaveText('1');
  });

  test('sort by name A to Z and Z to A', async ({ inventoryPage }) => {
    await inventoryPage.sortBy('az');
    const ascending = await inventoryPage.getNames();
    expect(ascending).toEqual([...ascending].sort((a, b) => a.localeCompare(b)));

    await inventoryPage.sortBy('za');
    const descending = await inventoryPage.getNames();
    expect(descending).toEqual([...ascending].reverse());
  });

  test('sort by price low to high and high to low', async ({ inventoryPage }) => {
    await inventoryPage.sortBy('lohi');
    const lowToHigh = await inventoryPage.getPrices();
    expect(lowToHigh).toEqual([...lowToHigh].sort((a, b) => a - b));

    await inventoryPage.sortBy('hilo');
    const highToLow = await inventoryPage.getPrices();
    expect(highToLow).toEqual([...highToLow].sort((a, b) => b - a));
  });

  test('every product shows a name, price and image', async ({ inventoryPage }) => {
    const count = await inventoryPage.items.count();
    for (let i = 0; i < count; i++) {
      const item = inventoryPage.items.nth(i);
      await expect(item.getByTestId('inventory-item-name')).not.toBeEmpty();
      await expect(item.getByTestId('inventory-item-price')).toHaveText(/^\$\d+\.\d{2}$/);
      await expect(item.locator('img')).toBeVisible();
    }
  });
});
