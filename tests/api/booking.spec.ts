import { test, expect } from '@playwright/test';
import { API_ADMIN, buildBooking } from '../../test-data/booking';

/**
 * CRUD tests for the public Restful-Booker API (https://restful-booker.herokuapp.com/apidoc).
 * Runs serially because each step uses the booking created in the previous one.
 */
test.describe.serial('Booking API - CRUD flow', () => {
  let token: string;
  let bookingId: number;
  const booking = buildBooking();

  test('health check responds @smoke', async ({ request }) => {
    const response = await request.get('/ping');
    expect(response.status()).toBe(201); // this API deliberately returns 201 for /ping
  });

  test('create auth token', async ({ request }) => {
    const response = await request.post('/auth', { data: API_ADMIN });
    expect(response.ok()).toBeTruthy();

    const body = await response.json();
    expect(body.token).toBeTruthy();
    token = body.token;
  });

  test('create a booking @smoke', async ({ request }) => {
    const response = await request.post('/booking', { data: booking });
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.bookingid).toEqual(expect.any(Number));
    expect(body.booking).toMatchObject(booking);
    bookingId = body.bookingid;
  });

  test('get the booking by id', async ({ request }) => {
    const response = await request.get(`/booking/${bookingId}`);
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject(booking);
  });

  test('find the booking by guest name', async ({ request }) => {
    const response = await request.get('/booking', {
      params: { firstname: booking.firstname, lastname: booking.lastname },
    });
    expect(response.status()).toBe(200);

    const ids = (await response.json()).map((b: { bookingid: number }) => b.bookingid);
    expect(ids).toContain(bookingId);
  });

  test('fully update the booking (PUT)', async ({ request }) => {
    const updated = { ...booking, totalprice: 6000, additionalneeds: 'Late checkout' };
    const response = await request.put(`/booking/${bookingId}`, {
      data: updated,
      headers: { Cookie: `token=${token}` },
    });
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject(updated);
  });

  test('partially update the booking (PATCH)', async ({ request }) => {
    const response = await request.patch(`/booking/${bookingId}`, {
      data: { depositpaid: false },
      headers: { Cookie: `token=${token}` },
    });
    expect(response.status()).toBe(200);
    expect((await response.json()).depositpaid).toBe(false);
  });

  test('update without a token is forbidden @negative', async ({ request }) => {
    const response = await request.patch(`/booking/${bookingId}`, { data: { totalprice: 1 } });
    expect(response.status()).toBe(403);
  });

  test('delete the booking', async ({ request }) => {
    const response = await request.delete(`/booking/${bookingId}`, {
      headers: { Cookie: `token=${token}` },
    });
    expect(response.status()).toBe(201); // this API returns 201 on delete

    const getAfterDelete = await request.get(`/booking/${bookingId}`);
    expect(getAfterDelete.status()).toBe(404);
  });
});

test.describe('Booking API - validation', () => {
  test('unknown booking id returns 404 @negative', async ({ request }) => {
    const response = await request.get('/booking/999999999');
    expect(response.status()).toBe(404);
  });

  test('auth with wrong password does not return a token @negative', async ({ request }) => {
    const response = await request.post('/auth', { data: { username: 'admin', password: 'wrong' } });
    const body = await response.json();
    expect(body.token).toBeUndefined();
    expect(body.reason).toBe('Bad credentials');
  });
});
