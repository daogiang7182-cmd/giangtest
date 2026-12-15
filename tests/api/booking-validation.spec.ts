import { test, expect } from '../../fixtures/api';
import { newBooking } from './data';
import { BookingSchema, CreateBookingResponseSchema } from '../../api/schema';

const invalidCases = [
    { name: 'thiếu firstname', data: { ...newBooking, firstname: undefined }, knownBug: 'Trả 500 thay vì 400' },
    { name: 'thiếu bookingdates', data: { ...newBooking, bookingdates: undefined }, knownBug: 'Trả 500 thay vì 400' },
    { name: 'totalprice là chuỗi', data: { ...newBooking, totalprice: 'abc' }, knownBug: 'Không validate, trả 200' },
    { name: 'totalprice âm', data: { ...newBooking, totalprice: -1 }, knownBug: 'Không validate, trả 200' },
    {
        name: 'checkout trước checkin',
        data: { ...newBooking, bookingdates: { checkin: '2026-12-05', checkout: '2026-12-01' } },
        knownBug: 'Không validate, trả 200'
    },
    {
        name: 'checkout và checkin trùng nhau',
        data: { ...newBooking, bookingdates: { checkin: '2026-12-05', checkout: '2026-12-05' } },
        knownBug: 'Không validate, trả 200'
    },
    {
        name: 'checkout và checkin đều trống',
        data: { ...newBooking, bookingdates: { checkin: '', checkout: '' } },
        knownBug: 'Không validate, trả 200'
    },
];

for (const c of invalidCases) {
    test(`tạo booking không hợp lệ: ${c.name}`, async ({ bookingApi }) => {
        test.fail(!!c.knownBug, c.knownBug);

        const res = await bookingApi.create(c.data);
        expect(res.status()).toBe(400);
    });
}

test('totalprice là chuỗi bị lưu thành null', async ({ bookingApi }) => {
  test.fail(true, 'Server đổi totalprice "abc" thành null, trả 200 thay vì 400');

  const res = await bookingApi.create({ ...newBooking, totalprice: 'abc' });
  expect(res).toBeOK();
  CreateBookingResponseSchema.parse(await res.json());
});