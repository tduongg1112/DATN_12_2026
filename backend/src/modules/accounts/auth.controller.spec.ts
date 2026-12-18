import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { AuthController } from './auth.controller.js';
import type { AuthService } from './auth.service.js';
import type { GoogleOAuthClient } from './google/google-oauth.client.js';
import { encodeOAuthState, newOAuthState } from './google/oauth-state.js';
import { GOOGLE_STATE_COOKIE } from './session/auth-cookies.js';

/** Gọi A6 với cookie `state` hợp lệ; trả địa chỉ được chuyển tới. */
async function callback(
  query: Record<string, string>,
  exchangeCode = vi.fn(),
): Promise<{ url: URL; exchangeCode: typeof exchangeCode }> {
  const state = newOAuthState('/history');
  const controller = new AuthController(
    {} as AuthService,
    { exchangeCode } as unknown as GoogleOAuthClient,
    new ConfigService({
      NODE_ENV: 'test',
      FRONTEND_URL: 'http://localhost:3000',
    }) as never,
  );
  const redirect = vi.fn();
  await controller.googleCallback(
    { state: state.state, ...query } as never,
    {
      cookies: { [GOOGLE_STATE_COOKIE]: encodeOAuthState(state) },
    } as unknown as Request,
    {
      redirect,
      cookie: vi.fn(),
      clearCookie: vi.fn(),
    } as unknown as Response,
  );
  return { url: new URL(redirect.mock.calls[0][0] as string), exchangeCode };
}

describe('AuthController.googleCallback (A6, BR-04, BR-09)', () => {
  it.each([
    ['Google báo lỗi khác việc người dùng huỷ', { error: 'server_error' }],
    ['Google không trả code', {}],
  ])(
    '%s: về màn đăng nhập kèm lỗi, không đổi code',
    async (_name, query: Record<string, string>) => {
      const { url, exchangeCode } = await callback(query);
      expect(url.pathname).toBe('/login');
      expect(url.searchParams.get('error')).toBe('google');
      expect(url.searchParams.get('next')).toBe('/history');
      expect(exchangeCode).not.toHaveBeenCalled();
    },
  );

  it('thư viện ném giá trị không phải Error: vẫn về màn đăng nhập kèm lỗi', async () => {
    const { url } = await callback(
      { code: 'abc' },
      vi.fn().mockRejectedValue('hết hạn'),
    );
    expect(url.pathname).toBe('/login');
    expect(url.searchParams.get('error')).toBe('google');
  });
});
