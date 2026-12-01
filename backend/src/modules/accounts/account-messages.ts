import { HttpStatus } from '@nestjs/common';
import { AppException } from '../../common/exceptions/app.exception.js';
import { registerMessages } from '../../common/i18n/messages.js';

/**
 * Câu thông báo của feature auth (docs/auth/api_auth.md).
 * - Nguyên văn specs: EMAIL_TAKEN (BR-10), INVALID_CREDENTIALS (BR-07).
 * - Claude soạn, Dương duyệt 21/11: OQ-31 (khoá), OQ-32 (theo trường), OQ-33 (AUTH-04).
 */
export const AUTH_MESSAGES = {
  EMAIL_TAKEN:
    'Email này đã có tài khoản. Bạn có thể đăng nhập hoặc tiếp tục với Google',
  INVALID_CREDENTIALS: 'Email hoặc mật khẩu không đúng',
  WRONG_PASSWORD: 'Mật khẩu hiện tại không đúng',
  PASSWORD_NOT_SET: 'Tài khoản đăng nhập bằng Google không có mật khẩu để đổi',
} as const;

/** OQ-32: câu lỗi theo từng trường. */
export const FIELD_MESSAGES = {
  FULL_NAME_REQUIRED: 'Vui lòng nhập họ tên',
  FULL_NAME_TOO_LONG: 'Họ tên tối đa 100 ký tự',
  EMAIL_REQUIRED: 'Vui lòng nhập email',
  EMAIL_INVALID: 'Email không hợp lệ',
  PASSWORD_REQUIRED: 'Vui lòng nhập mật khẩu',
  PASSWORD_WEAK: 'Mật khẩu phải có ít nhất 8 ký tự, gồm cả chữ và số',
  PASSWORD_TOO_LONG: 'Mật khẩu tối đa 72 ký tự',
  PASSWORD_MISMATCH: 'Mật khẩu xác nhận không khớp',
  /** ✎ U2 `locale` (docs/i18n/api_i18n.md mục 4) */
  LOCALE_INVALID: 'Ngôn ngữ không hợp lệ',
} as const;

/** Bản tiếng Anh (TD-40, OQ-80): Claude dịch từ bản tiếng Việt, Dương cho làm 01/12. */
registerMessages(AUTH_MESSAGES, {
  EMAIL_TAKEN:
    'This email already has an account. Sign in or continue with Google',
  INVALID_CREDENTIALS: 'Incorrect email or password',
  WRONG_PASSWORD: 'Current password is incorrect',
  PASSWORD_NOT_SET:
    'Accounts that sign in with Google have no password to change',
});

registerMessages(FIELD_MESSAGES, {
  FULL_NAME_REQUIRED: 'Please enter your full name',
  FULL_NAME_TOO_LONG: 'Full name can be up to 100 characters',
  EMAIL_REQUIRED: 'Please enter your email',
  EMAIL_INVALID: 'Enter a valid email address',
  PASSWORD_REQUIRED: 'Please enter your password',
  PASSWORD_WEAK:
    'Password must be at least 8 characters and include both letters and numbers',
  PASSWORD_TOO_LONG: 'Password can be up to 72 characters',
  PASSWORD_MISMATCH: "Passwords don't match",
  LOCALE_INVALID: 'Invalid language',
});

/** OQ-31: số phút còn lại, làm tròn lên, tối thiểu 1. */
export function lockedMessage(lockedUntil: Date, now: Date): string {
  return `Bạn đã nhập sai mật khẩu nhiều lần. Vui lòng thử lại sau ${lockedMinutes(lockedUntil, now)} phút.`;
}

/** Bản tiếng Anh của `lockedMessage` (TD-40). */
export function lockedMessageEn(lockedUntil: Date, now: Date): string {
  const minutes = lockedMinutes(lockedUntil, now);
  return `Too many incorrect password attempts. Please try again in ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}.`;
}

function lockedMinutes(lockedUntil: Date, now: Date): number {
  return Math.max(
    1,
    Math.ceil((lockedUntil.getTime() - now.getTime()) / 60_000),
  );
}

export const authErrors = {
  emailTaken: () =>
    new AppException(
      HttpStatus.CONFLICT,
      'AUTH_EMAIL_TAKEN',
      AUTH_MESSAGES.EMAIL_TAKEN,
      [{ field: 'email', message: AUTH_MESSAGES.EMAIL_TAKEN }],
    ),
  invalidCredentials: () =>
    new AppException(
      HttpStatus.UNAUTHORIZED,
      'AUTH_INVALID_CREDENTIALS',
      AUTH_MESSAGES.INVALID_CREDENTIALS,
    ),
  locked: (lockedUntil: Date, now: Date) =>
    new AppException(HttpStatus.LOCKED, 'AUTH_ACCOUNT_LOCKED', {
      vi: lockedMessage(lockedUntil, now),
      en: lockedMessageEn(lockedUntil, now),
    }),
  wrongPassword: () =>
    new AppException(
      HttpStatus.BAD_REQUEST,
      'AUTH_WRONG_PASSWORD',
      AUTH_MESSAGES.WRONG_PASSWORD,
      [{ field: 'currentPassword', message: AUTH_MESSAGES.WRONG_PASSWORD }],
    ),
  passwordNotSet: () =>
    new AppException(
      HttpStatus.BAD_REQUEST,
      'AUTH_PASSWORD_NOT_SET',
      AUTH_MESSAGES.PASSWORD_NOT_SET,
    ),
};
