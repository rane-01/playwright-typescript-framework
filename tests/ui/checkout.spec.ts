import { test, expect } from '../../fixtures/test';
import { CHECKOUT_CUSTOMER, PRODUCTS } from '../../test-data/users';

test.describe('Checkout', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('place an order end to end @smoke @e2e', async ({ page, inventoryPage, cartPage, checkoutPage }) => {
    const items = [PRODUCTS.backpack, PRODUCTS.bikeLight];

    await test.step('add products to the cart', async () => {
      await inventoryPage.addToCart(...items.map((p) => p.name));
      await inventoryPage.openCart();
      await expect(cartPage.itemNames).toHaveText(items.map((p) => p.name));
    });

    await test.step('enter customer details', async () => {
      await cartPage.checkout();
      await checkoutPage.fillDetails(CHECKOUT_CUSTOMER);
    });

    await test.step('verify the price summary', async () => {
      const expectedSubtotal = items.reduce((sum, p) => sum + p.price, 0);
      expect(await checkoutPage.amount(checkoutPage.subtotal)).toBeCloseTo(expectedSubtotal, 2);

      const tax = await checkoutPage.amount(checkoutPage.tax);
      const total = await checkoutPage.amount(checkoutPage.total);
      expect(total).toBeCloseTo(expectedSubtotal + tax, 2);
    });

    await test.step('finish and confirm the order', async () => {
      await checkoutPage.finish();
      await expect(page).toHaveURL(/checkout-complete\.html/);
      await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
      await expect(inventoryPage.cartBadge).toBeHidden();
    });
  });

  const missingFields = [
    { field: 'first name', data: { ...CHECKOUT_CUSTOMER, firstName: '' }, error: 'First Name is required' },
    { field: 'last name', data: { ...CHECKOUT_CUSTOMER, lastName: '' }, error: 'Last Name is required' },
    { field: 'postal code', data: { ...CHECKOUT_CUSTOMER, postalCode: '' }, error: 'Postal Code is required' },
  ];

  for (const { field, data, error } of missingFields) {
    test(`checkout requires ${field} @negative`, async ({ inventoryPage, cartPage, checkoutPage }) => {
      await inventoryPage.addToCart(PRODUCTS.onesie.name);
      await inventoryPage.openCart();
      await cartPage.checkout();
      await checkoutPage.fillDetails(data);

      await expect(checkoutPage.error).toContainText(error);
    });
  }
});
