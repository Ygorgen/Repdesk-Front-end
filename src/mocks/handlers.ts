import { delay, http, HttpResponse } from 'msw';

const API_URL = import.meta.env.VITE_API_URL;


export const handlers = [
  http.post(`${API_URL}/auth/login`, async ({ request }) => {
    await delay(250);
    const body = (await request.json()) as { email: string; password: string };

    if (body.email === 'admin@repdesk.com' && body.password === '123456') {
      return HttpResponse.json({
        accessToken: 'mock-jwt-repdesk',
        user: {
          id: 'u1',
          name: 'Ygor',
          email: 'admin@repdesk.com',
          tenantName: 'Assistência Matriz',
          roles: ['ADMIN', 'TECHNICIAN', 'ATTENDANT'],
        },
      });
    }

    return HttpResponse.json({ message: 'Credenciais inválidas' }, { status: 401 });
  }),

  http.get(`${API_URL}/auth/me`, async ({ request }) => {
    await delay(150);
    if (request.headers.get('Authorization') !== 'Bearer mock-jwt-repdesk') {
      return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    return HttpResponse.json({
      id: 'u1',
      name: 'Ygor',
      email: 'admin@repdesk.com',
      tenantName: 'Assistência Matriz',
      roles: ['ADMIN', 'TECHNICIAN', 'ATTENDANT'],
    });
  }),
];