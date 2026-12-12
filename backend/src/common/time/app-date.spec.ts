import {
  APP_TIME_ZONE,
  startOfTomorrow,
  todayInAppTz,
} from './app-date.js';

describe('app-date (OQ-103, OQ-106)', () => {
  it('todayInAppTz tính đúng qua mốc nửa đêm giờ Việt Nam (UTC+7)', () => {
    expect(APP_TIME_ZONE).toBe('Asia/Ho_Chi_Minh');
    expect(todayInAppTz(new Date('2026-12-05T16:59:59Z'))).toBe('2026-12-05');
    expect(todayInAppTz(new Date('2026-12-05T17:00:00Z'))).toBe('2026-12-06');
  });

  it('startOfTomorrow trả đúng 00:00 ngày mai theo múi giờ cố định và có DST', () => {
    expect(
      startOfTomorrow(new Date('2026-11-30T05:00:00Z'), APP_TIME_ZONE).toISOString(),
    ).toBe('2026-11-30T17:00:00.000Z');
    expect(
      startOfTomorrow(new Date('2026-11-30T05:00:00Z'), 'UTC').toISOString(),
    ).toBe('2026-12-01T00:00:00.000Z');
    // America/New_York đổi giờ mùa hè ngày 08/03/2026 (EST -05:00 → EDT -04:00)
    expect(
      startOfTomorrow(
        new Date('2026-03-07T12:00:00Z'),
        'America/New_York',
      ).toISOString(),
    ).toBe('2026-03-08T05:00:00.000Z');
    expect(
      startOfTomorrow(
        new Date('2026-03-08T12:00:00Z'),
        'America/New_York',
      ).toISOString(),
    ).toBe('2026-03-09T04:00:00.000Z');
  });
});
