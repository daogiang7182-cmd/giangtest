// fixtures/api.ts
import { test as base } from '@playwright/test';
import { BookingApi } from '../api/BookingApi';

type ApiFixtures = {
  bookingApi: BookingApi;
};

export const test = base.extend<ApiFixtures>({
  bookingApi: async ({ request }, use) => {
  const bookingApi = new BookingApi(request);
  await use(bookingApi);

  // Teardown: xoá mọi booking test đã tạo
  if (bookingApi.createdIds.length > 0) {
    const token = await bookingApi.getToken();
    for (const id of bookingApi.createdIds) {
      await bookingApi.delete(id, token);
      console.log('Đã xoá booking', id);
    }
  }
},
});

export { expect } from '@playwright/test';