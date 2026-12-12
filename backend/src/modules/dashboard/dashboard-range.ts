import { HttpStatus } from '@nestjs/common';
import { AppException } from '../../common/exceptions/app.exception.js';
import { registerMessages } from '../../common/i18n/messages.js';
import {
  APP_TIME_ZONE,
  startOfTomorrow,
} from '../../common/time/app-date.js';

/*
 * Khoảng thời gian của dashboard (docs/dashboard/api_dashboard.md "Quy ước chung", OQ-61).
 * Giao diện tự tính `from`, `to` theo giờ máy quản trị viên; backend chỉ kiểm tra và tính
 * kỳ trước.
 */

/** Khoảng tối đa (OQ-61, OQ-65). */
export const DASHBOARD_MAX_DAYS = 366;
/** Múi giờ mặc định khi giao diện không gửi `tz` (OQ-65). */
export const DASHBOARD_DEFAULT_TZ = APP_TIME_ZONE;

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
/**
 * Bù 1 giờ cho múi giờ có giờ mùa hè: 366 ngày theo lịch có thể dài 366 ngày + 1 giờ.
 * Việt Nam không có giờ mùa hè nên không ảnh hưởng.
 */
const MAX_RANGE_MS = DASHBOARD_MAX_DAYS * DAY_MS + HOUR_MS;

export const DASHBOARD_MESSAGES = {
  RANGE_INVALID: 'Khoảng thời gian không hợp lệ (tối đa 366 ngày)',
} as const;

/** Bản tiếng Anh (TD-40, OQ-80): Claude dịch từ bản tiếng Việt, Dương cho làm 01/12. */
registerMessages(DASHBOARD_MESSAGES, {
  RANGE_INVALID: 'Invalid date range (up to 366 days)',
});

export function dashboardRangeInvalid(): AppException {
  return new AppException(
    HttpStatus.BAD_REQUEST,
    'DASHBOARD_RANGE_INVALID',
    DASHBOARD_MESSAGES.RANGE_INVALID,
  );
}

export interface DashboardRange {
  from: Date;
  to: Date;
  /** Đầu kỳ trước: khoảng cùng độ dài liền trước, `[previousFrom, from)`. */
  previousFrom: Date;
  tz: string;
}

/**
 * Kiểm tra khoảng `[from, to)`: `from < to`, `from` không sau hiện tại, `to` không sau 00:00
 * ngày mai theo `tz` (OQ-106), dài tối đa 366 ngày. Sai thì 400 `DASHBOARD_RANGE_INVALID`.
 */
export function resolveRange(
  fromIso: string,
  toIso: string,
  now: Date,
  tz: string = DASHBOARD_DEFAULT_TZ,
): DashboardRange {
  const from = new Date(fromIso);
  const to = new Date(toIso);
  const length = to.getTime() - from.getTime();
  if (
    length <= 0 ||
    from.getTime() > now.getTime() ||
    to.getTime() > startOfTomorrow(now, tz).getTime() ||
    length > MAX_RANGE_MS
  ) {
    throw dashboardRangeInvalid();
  }
  return { from, to, previousFrom: new Date(from.getTime() - length), tz };
}

/**
 * % thay đổi so với kỳ trước, làm tròn 1 chữ số. Kỳ trước bằng 0 thì `null` (giao diện hiện
 * số của kỳ trước thay cho %, OQ-61).
 */
export function changePercent(
  current: number,
  previous: number,
): number | null {
  if (previous === 0) return null;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

/** Làm tròn `digits` chữ số thập phân; `null` giữ nguyên. */
export function roundTo(value: number | null, digits: number): number | null {
  if (value === null) return null;
  const f = 10 ** digits;
  return Math.round(value * f) / f;
}
