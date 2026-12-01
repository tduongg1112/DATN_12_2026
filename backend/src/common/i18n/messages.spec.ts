import { DEFAULT_ERRORS } from '../exceptions/default-errors.js';
import { INVALID_IMAGE_MESSAGE } from '../storage/image-validation.js';
import {
  AUTH_MESSAGES,
  FIELD_MESSAGES,
  lockedMessage,
  lockedMessageEn,
} from '../../modules/accounts/account-messages.js';
import { CATALOG_MESSAGES } from '../../modules/catalog/admin/catalog-messages.js';
import { DASHBOARD_MESSAGES } from '../../modules/dashboard/dashboard-range.js';
import { DIAGNOSIS_MESSAGES } from '../../modules/diagnosis/diagnosis-errors.js';
import { PLANT_MESSAGES } from '../../modules/plants/plant-messages.js';
import { hasEnglish, registerMessages, translate } from './messages.js';

/** TC-I18N-031: mọi câu lỗi tĩnh trả ra API đều có bản tiếng Anh (specs_i18n BR-08). */
describe('Câu lỗi hai bản (TD-40)', () => {
  const groups: Record<string, Record<string, unknown>> = {
    DEFAULT_ERRORS: Object.fromEntries(
      Object.entries(DEFAULT_ERRORS).map(([k, v]) => [k, v.message]),
    ),
    AUTH_MESSAGES,
    FIELD_MESSAGES,
    CATALOG_MESSAGES,
    PLANT_MESSAGES,
    DIAGNOSIS_MESSAGES,
    DASHBOARD_MESSAGES,
    IMAGE: { INVALID_IMAGE_MESSAGE },
  };

  for (const [group, messages] of Object.entries(groups)) {
    it(`${group}: câu tĩnh nào cũng có bản tiếng Anh khác bản tiếng Việt`, () => {
      for (const vi of Object.values(messages)) {
        if (typeof vi !== 'string') continue;
        expect(hasEnglish(vi), vi).toBe(true);
        const en = translate(vi, 'en');
        expect(en.trim(), vi).not.toBe('');
        expect(en, vi).not.toBe(vi);
      }
    });
  }

  it('vi giữ nguyên câu specs', () => {
    expect(translate(AUTH_MESSAGES.INVALID_CREDENTIALS, 'vi')).toBe(
      'Email hoặc mật khẩu không đúng',
    );
  });

  it('câu chưa đăng ký thì giữ tiếng Việt', () => {
    expect(translate('Câu chưa đăng ký', 'en')).toBe('Câu chưa đăng ký');
  });

  it('một câu tiếng Việt có hai bản tiếng Anh khác nhau là lỗi', () => {
    expect(() =>
      registerMessages(
        { A: AUTH_MESSAGES.INVALID_CREDENTIALS },
        { A: 'Something else' },
      ),
    ).toThrow();
  });

  it('câu khoá đăng nhập: hai bản cùng số phút, đúng số ít/nhiều', () => {
    const now = new Date('2026-12-01T00:00:00Z');
    const in1 = new Date(now.getTime() + 30_000);
    const in15 = new Date(now.getTime() + 15 * 60_000);
    expect(lockedMessage(in15, now)).toContain('15 phút');
    expect(lockedMessageEn(in15, now)).toContain('15 minutes');
    expect(lockedMessageEn(in1, now)).toContain('1 minute.');
  });
});
