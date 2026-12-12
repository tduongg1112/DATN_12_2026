import { AppException } from '../../common/exceptions/app.exception.js';
import {
  DASHBOARD_DEFAULT_TZ,
  DASHBOARD_MESSAGES,
  changePercent,
  resolveRange,
  roundTo,
} from './dashboard-range.js';

const NOW = new Date('2026-11-30T05:00:00Z');
const DAY = 24 * 60 * 60 * 1000;

function rangeError(from: string, to: string, tz?: string): unknown {
  try {
    resolveRange(from, to, NOW, tz);
  } catch (error) {
    return error;
  }
  return null;
}

describe('resolveRange (OQ-61)', () => {
  it('30 ngày gần nhất theo giờ Việt Nam: kỳ trước là 30 ngày liền trước', () => {
    const r = resolveRange(
      '2026-11-01T00:00:00+07:00',
      '2026-11-30T12:00:00+07:00',
      NOW,
    );
    expect(r.from.toISOString()).toBe('2026-10-31T17:00:00.000Z');
    expect(r.to.toISOString()).toBe('2026-11-30T05:00:00.000Z');
    expect(r.to.getTime() - r.from.getTime()).toBe(
      r.from.getTime() - r.previousFrom.getTime(),
    );
    expect(r.tz).toBe(DASHBOARD_DEFAULT_TZ);
  });

  it('khoảng tuỳ chọn đúng 366 ngày, `to` là 00:00 ngày mai: hợp lệ', () => {
    const r = resolveRange(
      '2025-11-30T00:00:00+07:00',
      '2026-12-01T00:00:00+07:00',
      NOW,
      'UTC',
    );
    expect((r.to.getTime() - r.from.getTime()) / DAY).toBe(366);
    expect(r.tz).toBe('UTC');
  });

  it('OQ-106: to đúng 00:00 ngày mai theo tz thì hợp lệ; vượt 1 ms thì 400', () => {
    // NOW = 2026-11-30T05:00Z → 00:00 ngày mai giờ VN là 2026-11-30T17:00Z (2026-12-01T00:00+07:00)
    expect(
      resolveRange('2026-11-24T00:00:00+07:00', '2026-12-01T00:00:00+07:00', NOW)
        .tz,
    ).toBe(DASHBOARD_DEFAULT_TZ);
    expect(
      rangeError('2026-11-24T00:00:00+07:00', '2026-12-01T00:00:00.001+07:00'),
    ).toBeInstanceOf(AppException);
    // Cùng to = 2026-12-01T00:00:00Z: hợp lệ ở UTC, bị chặn ở giờ Việt Nam
    expect(
      resolveRange('2026-11-24T00:00:00Z', '2026-12-01T00:00:00Z', NOW, 'UTC')
        .tz,
    ).toBe('UTC');
    expect(
      rangeError('2026-11-24T00:00:00Z', '2026-12-01T00:00:00Z'),
    ).toBeInstanceOf(AppException);
  });

  it.each([
    ['from bằng to', '2026-11-20T00:00:00Z', '2026-11-20T00:00:00Z'],
    ['from sau to', '2026-11-21T00:00:00Z', '2026-11-20T00:00:00Z'],
    ['from sau hiện tại', '2026-11-30T05:00:01Z', '2026-11-30T16:00:00Z'],
    ['dài 367 ngày', '2025-11-29T00:00:00Z', '2026-12-01T00:00:00Z'],
  ])('%s → 400 DASHBOARD_RANGE_INVALID', (_name, from, to) => {
    const error = rangeError(from, to);
    expect(error).toBeInstanceOf(AppException);
    expect((error as AppException).getStatus()).toBe(400);
    expect((error as AppException).getResponse()).toEqual({
      statusCode: 400,
      code: 'DASHBOARD_RANGE_INVALID',
      message: DASHBOARD_MESSAGES.RANGE_INVALID,
    });
  });
});

describe('changePercent (Người dùng mới so với kỳ trước)', () => {
  it.each([
    [12, 8, 50],
    [8, 12, -33.3],
    [5, 5, 0],
    [0, 3, -100],
    [1, 3, -66.7],
  ])('%i so với %i → %d%%', (current, previous, expected) => {
    expect(changePercent(current, previous)).toBe(expected);
  });

  it('kỳ trước bằng 0 → null (giao diện hiện số kỳ trước)', () => {
    expect(changePercent(4, 0)).toBeNull();
    expect(changePercent(0, 0)).toBeNull();
  });
});

describe('roundTo', () => {
  it('làm tròn và giữ null', () => {
    expect(roundTo(0.81234, 4)).toBe(0.8123);
    expect(roundTo(0.125, 4)).toBe(0.125);
    expect(roundTo(null, 4)).toBeNull();
  });
});
