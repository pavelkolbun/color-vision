// BFF-прокси к бэкенду Color Vision of Life.
// Браузер ходит только на свой origin (/api/backend/*), а этот хендлер:
//  - подставляет Authorization: Bearer из httpOnly-cookie (токен в JS не попадает);
//  - на успешном /auth/phone/verify забирает access_token в cookie и вырезает его из ответа;
//  - на /auth/phone/logout, успешном /users/me/deletion/verify и на любом 401 от бэкенда удаляет cookie.
import { cookies } from 'next/headers';
import type { NextRequest } from 'next/server';

import { API_BASE_URL } from '../../../../lib/apiBase';
const TOKEN_COOKIE = 'cvl_token';
// Sanctum-токен без refresh: живёт, пока его не отзовут. Cookie держим год.
const TOKEN_MAX_AGE = 60 * 60 * 24 * 365;

type Ctx = { params: Promise<{ path: string[] }> };

async function handle(request: NextRequest, { params }: Ctx) {
  const { path } = await params;
  const apiPath = path.join('/');

  // CSRF: мутирующие запросы принимаем только со своего origin. SameSite=Lax закрывает
  // большую часть случаев, проверка Origin — второй рубеж.
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    const origin = request.headers.get('origin');
    if (origin && origin !== request.nextUrl.origin) {
      return Response.json({ message: 'Forbidden' }, { status: 403 });
    }
  }

  const jar = await cookies();
  const token = jar.get(TOKEN_COOKIE)?.value;

  const headers: Record<string, string> = { Accept: 'application/json' };
  const contentType = request.headers.get('content-type');
  if (contentType) headers['Content-Type'] = contentType;
  if (token) headers.Authorization = `Bearer ${token}`;

  const hasBody = request.method !== 'GET' && request.method !== 'HEAD';
  let upstream: Response;
  try {
    upstream = await fetch(`${API_BASE_URL}/${apiPath}${request.nextUrl.search}`, {
      method: request.method,
      headers,
      body: hasBody ? await request.arrayBuffer() : undefined,
      cache: 'no-store',
    });
  } catch {
    return Response.json({ message: 'Сервер недоступен. Попробуйте позже.' }, { status: 502 });
  }

  const isLogout = apiPath === 'v1/auth/phone/logout';
  const isDeleted = apiPath === 'v1/users/me/deletion/verify' && upstream.ok;
  if (upstream.status === 401 || isLogout || isDeleted) jar.delete(TOKEN_COOKIE);

  if (apiPath === 'v1/auth/phone/verify' && upstream.ok) {
    const data = await upstream.json();
    const { access_token, ...rest } = data ?? {};
    if (access_token) {
      jar.set(TOKEN_COOKIE, access_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: TOKEN_MAX_AGE,
      });
    }
    return Response.json(rest, { status: upstream.status });
  }

  // Logout на бэкенде мог упасть (токен уже отозван) — локальная сессия всё равно завершена.
  if (isLogout) return Response.json({}, { status: 200 });

  return new Response(upstream.body, {
    status: upstream.status,
    headers: { 'Content-Type': upstream.headers.get('content-type') ?? 'application/json' },
  });
}

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE };
