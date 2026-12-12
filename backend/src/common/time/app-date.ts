/**
 * Mốc ngày và múi giờ dùng chung của ứng dụng (OQ-103, OQ-106).
 * Ngày thuần (`DATE`) dùng giờ Việt Nam; khoảng dashboard dùng `tz` của request (mặc định Việt Nam).
 */
export const APP_TIME_ZONE = 'Asia/Ho_Chi_Minh';

/** Ngày theo lịch `[year, month, day]` của `at` trong múi giờ `tz`. */
function zonedYmd(at: Date, tz: string): [number, number, number] {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(at);
  const num = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value);
  return [num('year'), num('month'), num('day')];
}

/** Giờ địa phương − UTC (ms) tại thời điểm `at` trong múi giờ `tz`. */
function zoneOffsetMs(at: Date, tz: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  }).formatToParts(at);
  const num = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value);
  return (
    Date.UTC(
      num('year'),
      num('month') - 1,
      num('day'),
      num('hour'),
      num('minute'),
      num('second'),
    ) -
    Math.floor(at.getTime() / 1000) * 1000
  );
}

/** Hôm nay dạng `yyyy-MM-dd` theo giờ Việt Nam (OQ-103). */
export function todayInAppTz(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: APP_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

/** 00:00 ngày mai theo `tz` (OQ-106). Tính hai lần để đúng cả ngày đổi giờ mùa hè (DST). */
export function startOfTomorrow(now: Date, tz: string = APP_TIME_ZONE): Date {
  const [y, m, d] = zonedYmd(now, tz);
  const wall = Date.UTC(y, m - 1, d + 1);
  const first = wall - zoneOffsetMs(new Date(wall), tz);
  return new Date(wall - zoneOffsetMs(new Date(first), tz));
}
