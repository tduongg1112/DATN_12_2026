import { ConfigService } from '@nestjs/config';
import { OAuth2Client } from 'google-auth-library';
import { GoogleAuthLibraryClient } from './google-oauth.client.js';

const CONFIGURED = {
  GOOGLE_CLIENT_ID: 'client-id',
  GOOGLE_CLIENT_SECRET: 'client-secret',
  GOOGLE_CALLBACK_URL: 'http://localhost:4000/api/v1/auth/google/callback',
};

function make(env: Record<string, string> = CONFIGURED) {
  return new GoogleAuthLibraryClient(new ConfigService(env) as never);
}

/** Giả phản hồi của Google: `idToken` từ bước đổi code, `payload` từ bước kiểm chữ ký. */
function mockGoogle(idToken: string | undefined, payload?: unknown) {
  vi.spyOn(OAuth2Client.prototype, 'getToken').mockImplementation((() =>
    Promise.resolve({ tokens: { id_token: idToken } })) as never);
  return vi
    .spyOn(OAuth2Client.prototype, 'verifyIdToken')
    .mockImplementation((() =>
      Promise.resolve({ getPayload: () => payload })) as never);
}

describe('GoogleAuthLibraryClient (BR-04, TD-13, TD-22)', () => {
  afterEach(() => vi.restoreAllMocks());

  it.each(Object.keys(CONFIGURED))(
    'thiếu %s: coi như chưa cấu hình, không tạo được URL đăng nhập',
    (key) => {
      const client = make({ ...CONFIGURED, [key]: '' });
      expect(client.isConfigured()).toBe(false);
      expect(() => client.authUrl('s')).toThrow(
        'Google OAuth chưa được cấu hình',
      );
    },
  );

  it('URL đăng nhập có state, phạm vi email và luôn cho chọn tài khoản', () => {
    const client = make();
    expect(client.isConfigured()).toBe(true);
    const url = new URL(client.authUrl('state-123'));
    expect(url.searchParams.get('state')).toBe('state-123');
    expect(url.searchParams.get('prompt')).toBe('select_account');
    expect(url.searchParams.get('scope')).toBe('openid email profile');
    expect(url.searchParams.get('client_id')).toBe('client-id');
  });

  it('đổi code lấy hồ sơ; kiểm ID token đúng ứng dụng', async () => {
    const verify = mockGoogle('id-token', {
      sub: 'g-1',
      email: 'an@example.com',
      email_verified: true,
      name: 'An',
      picture: 'https://x/a.jpg',
    });
    await expect(make().exchangeCode('code')).resolves.toEqual({
      sub: 'g-1',
      email: 'an@example.com',
      emailVerified: true,
      name: 'An',
      picture: 'https://x/a.jpg',
    });
    expect(verify).toHaveBeenCalledWith({
      idToken: 'id-token',
      audience: 'client-id',
    });
  });

  it('Google không nói email đã xác minh thì coi là chưa xác minh', async () => {
    mockGoogle('id-token', { sub: 'g-1', email: 'an@example.com' });
    await expect(make().exchangeCode('code')).resolves.toMatchObject({
      emailVerified: false,
    });
  });

  it('Google không trả id_token: báo lỗi', async () => {
    mockGoogle(undefined);
    await expect(make().exchangeCode('code')).rejects.toThrow(
      'Google không trả id_token',
    );
  });

  it.each([
    ['không có nội dung', undefined],
    ['thiếu sub', { email: 'an@example.com' }],
    ['thiếu email', { sub: 'g-1' }],
  ])('ID token %s: báo lỗi', async (_name, payload) => {
    mockGoogle('id-token', payload);
    await expect(make().exchangeCode('code')).rejects.toThrow(
      'ID token thiếu sub hoặc email',
    );
  });
});
