import { APIRequestContext } from '@playwright/test';

export class BookingApi {
  constructor(private request: APIRequestContext) { }
  createdIds: number[] = [];

  async getToken(username = 'admin', password = 'password123') {
    const res = await this.request.post('/auth', { data: { username, password } });
    return (await res.json()).token as string;
  }

  async create(booking: object) {
    const res = await this.request.post('/booking', { data: booking });
    if (res.ok()) {
      const body = await res.json();
      this.createdIds.push(body.bookingid);
    }
    return res;
  }

  get(id: number) {
    return this.request.get(`/booking/${id}`);
  }

  update(id: number, booking: object, token?: string) {
    return this.request.put(`/booking/${id}`, {
      headers: token ? { Cookie: `token=${token}` } : {},
      data: booking,
    });
  }

  delete(id: number, token?: string) {
    return this.request.delete(`/booking/${id}`, {
      headers: token ? { Cookie: `token=${token}` } : {},
    });
  }

  getAll() {
    return this.request.get('/booking');
  }
}