export type Booking = {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: { checkin: string; checkout: string };
  additionalneeds?: string;
};

/** Builds a booking with a unique name so parallel runs never clash. */
export function buildBooking(overrides: Partial<Booking> = {}): Booking {
  const unique = Date.now().toString().slice(-6);
  return {
    firstname: `Rahul${unique}`,
    lastname: 'Negi',
    totalprice: 4500,
    depositpaid: true,
    bookingdates: { checkin: '2026-12-01', checkout: '2026-12-05' },
    additionalneeds: 'Breakfast',
    ...overrides,
  };
}

// Default admin credentials documented by restful-booker for testing
export const API_ADMIN = { username: 'admin', password: 'password123' };
