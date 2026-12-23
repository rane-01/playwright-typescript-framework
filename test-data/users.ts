// Public demo credentials published on https://www.saucedemo.com
export const PASSWORD = 'secret_sauce';

export const USERS = {
  standard: 'standard_user',
  lockedOut: 'locked_out_user',
} as const;

export const CHECKOUT_CUSTOMER = {
  firstName: 'Rahul',
  lastName: 'Negi',
  postalCode: '201001',
};

export const PRODUCTS = {
  backpack: { name: 'Sauce Labs Backpack', price: 29.99 },
  bikeLight: { name: 'Sauce Labs Bike Light', price: 9.99 },
  boltTShirt: { name: 'Sauce Labs Bolt T-Shirt', price: 15.99 },
  onesie: { name: 'Sauce Labs Onesie', price: 7.99 },
} as const;
