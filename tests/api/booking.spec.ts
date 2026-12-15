import { newBooking } from './data';
import {test,expect} from '../../fixtures/api';
import { BookingIdListSchema, BookingSchema, CreateBookingResponseSchema } from '../../api/schema';

test('tạo booking và đọc lại', async ({ bookingApi }) => {
  const createRes = await bookingApi.create(newBooking);
  expect(createRes).toBeOK();
  const created = CreateBookingResponseSchema.parse(await createRes.json());

  const getRes = await bookingApi.get(created.bookingid);
  expect(getRes.status()).toBe(200);
  const booking = BookingSchema.parse(await getRes.json());
  expect(booking).toMatchObject({ firstname: 'Giang', totalprice: 150 });
});

test('cập nhật booking với token', async ({ bookingApi }) => {
  // Lấy token
  const token = await bookingApi.getToken();

  test.info().annotations.push({ type: 'newBooking', description: JSON.stringify(newBooking) });

  const createRes = await bookingApi.create(newBooking);
  expect(createRes).toBeOK();
  const { bookingid } = await createRes.json();

  // PUT kèm token trong Cookie
  const updateRes = await bookingApi.update(bookingid, { ...newBooking, firstname: 'Updated' }, token);
  expect(updateRes).toBeOK();
  const updated = BookingSchema.parse(await updateRes.json());
  expect(updated.firstname).toBe('Updated');
});

test("delete booking", async ({ bookingApi }) => {

  test.info().annotations.push({ type: 'newBooking', description: JSON.stringify(newBooking) });

  const createRes = await bookingApi.create(newBooking);
  expect(createRes).toBeOK();
  const { bookingid } = await createRes.json();

  // DELETE kèm token trong Cookie
  const token = await bookingApi.getToken();
  const deleteRes = await bookingApi.delete(bookingid, token);
  expect(deleteRes.status()).toBe(201);
  const getRes = await bookingApi.get(bookingid);
  expect(getRes.status()).toBe(404);
});

test('PUT booking không có token', async ({ bookingApi }) => {

  const createRes = await bookingApi.create(newBooking);
  expect(createRes).toBeOK();
  const { bookingid } = await createRes.json();

  // PUT không có token
  const updateRes = await bookingApi.update(bookingid, { ...newBooking, firstname: 'Updated' });
  expect(updateRes.status()).toBe(403);
  const getRes = await bookingApi.get(bookingid);
  const booking = BookingSchema.parse(await getRes.json());
  expect(booking.firstname).toBe('Giang');   // vẫn là tên cũ
});

test('tạo nhiều booking và đọc tất cả ID', async ({ bookingApi }) => {
    const validCases = [newBooking, { ...newBooking, firstname: 'Second' },
        { ...newBooking, firstname: 'Third' },
        { ...newBooking, firstname: 'Fourth' },
        { ...newBooking, firstname: 'Fifth' }
    ];   
    const created: { id: number; firstname: string }[] = [];
  for (const booking of validCases) {
    const createRes = await bookingApi.create(booking);
    expect(createRes).toBeOK();
    const { bookingid } = await createRes.json();
    created.push({ id: bookingid, firstname: booking.firstname });
  }
  const getAllRes = await bookingApi.getAll();
  expect(getAllRes.status()).toBe(200);
  const list = BookingIdListSchema.parse(await getAllRes.json());
  const allBookingIds = list.map(b => b.bookingid);
  for (const c of created) {
    expect(allBookingIds).toContain(c.id);
    console.log(`Booking ID ${c.id} Firstname ${c.firstname} is present in allBookingIds`);
  }
});