/**
 * Khoảng thời gian của dashboard (OQ-61, chốt 30/11; design_system/screens/dashboard.md S1).
 * URL chỉ chứa `?range=7|30|90` hoặc `?from=yyyy-MM-dd&to=yyyy-MM-dd`; `from`, `to` ISO gửi API
 * do giao diện tính theo giờ máy quản trị viên.
 * - 7 / 30 / 90 ngày: gồm cả hôm nay, từ 00:00 của ngày đầu tới thời điểm hiện tại.
 * - Tuỳ chọn: từ 00:00 ngày bắt đầu tới 00:00 ngày sau ngày kết thúc; tối đa 366 ngày.
 */
import { parseDateInput } from "@/lib/history/dates"

export type PresetDays = 7 | 30 | 90
export const PRESET_DAYS: PresetDays[] = [7, 30, 90]
export const DEFAULT_DAYS: PresetDays = 30
export const MAX_RANGE_DAYS = 366

export type DashboardRange =
  | { kind: "preset"; days: PresetDays }
  | { kind: "custom"; fromDate: string; toDate: string }

export type RangeError = "order" | "tooLong"

const DAY_MS = 24 * 60 * 60 * 1000
const pad = (n: number) => String(n).padStart(2, "0")

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

/** `yyyy-MM-dd` theo giờ máy (giá trị của ô ngày). */
export function toDateInput(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** `dd/MM/yyyy` (DS 9.2). */
export function formatDay(date: Date): string {
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`
}

/** `dd/MM/yyyy` từ `yyyy-MM-dd` (ngày của biểu đồ theo ngày). */
export function formatDateKey(key: string, short = false): string {
  const [y, m, d] = key.split("-")
  return short ? `${d}/${m}` : `${d}/${m}/${y}`
}

/** Số ngày tính cả hai đầu. */
function inclusiveDays(from: Date, to: Date): number {
  return (
    Math.round(
      (startOfDay(to).getTime() - startOfDay(from).getTime()) / DAY_MS
    ) + 1
  )
}

/**
 * Lỗi của khoảng tuỳ chọn: ngày bắt đầu sau ngày kết thúc, hoặc dài quá 366 ngày. Ô còn
 * trống hoặc ngày chưa hợp lệ thì chưa báo lỗi (`null`), nơi dùng không gửi đi.
 */
export function customRangeError(
  fromDate: string,
  toDate: string
): RangeError | null {
  const from = parseDateInput(fromDate)
  const to = parseDateInput(toDate)
  if (!from || !to) return null
  if (from > to) return "order"
  return inclusiveDays(from, to) > MAX_RANGE_DAYS ? "tooLong" : null
}

/** Đọc khoảng từ URL; tham số thiếu hoặc sai thì về mặc định 30 ngày (BR-01). */
export function readRange(
  params: URLSearchParams,
  now: Date = new Date()
): DashboardRange {
  const fromDate = params.get("from")
  const toDate = params.get("to")
  if (fromDate !== null || toDate !== null) {
    const from = parseDateInput(fromDate)
    const to = parseDateInput(toDate)
    if (
      from &&
      to &&
      to <= startOfDay(now) &&
      customRangeError(fromDate!, toDate!) === null
    ) {
      return { kind: "custom", fromDate: fromDate!, toDate: toDate! }
    }
    return { kind: "preset", days: DEFAULT_DAYS }
  }
  const days = Number(params.get("range"))
  return PRESET_DAYS.includes(days as PresetDays)
    ? { kind: "preset", days: days as PresetDays }
    : { kind: "preset", days: DEFAULT_DAYS }
}

/** Tham số URL của khoảng; mặc định 30 ngày thì không ghi (URL gọn). */
export function rangeSearchParams(range: DashboardRange): URLSearchParams {
  const params = new URLSearchParams()
  if (range.kind === "custom") {
    params.set("from", range.fromDate)
    params.set("to", range.toDate)
  } else if (range.days !== DEFAULT_DAYS) {
    params.set("range", String(range.days))
  }
  return params
}

export interface RangeBounds {
  /** ISO gửi API, `[from, to)`. */
  from: string
  to: string
  /** Ngày đầu, ngày cuối (gồm cả hai) theo giờ máy, cho dòng "Từ … đến …" và ô ngày. */
  firstDay: Date
  lastDay: Date
}

/** Tính `from`, `to` gửi API; `now` cố định theo lần mở trang để khoá yêu cầu không đổi. */
export function rangeBounds(range: DashboardRange, now: Date): RangeBounds {
  if (range.kind === "custom") {
    const firstDay = parseDateInput(range.fromDate)!
    const lastDay = parseDateInput(range.toDate)!
    return {
      from: firstDay.toISOString(),
      to: addDays(lastDay, 1).toISOString(),
      firstDay,
      lastDay,
    }
  }
  const lastDay = startOfDay(now)
  const firstDay = addDays(lastDay, -(range.days - 1))
  return {
    from: firstDay.toISOString(),
    to: now.toISOString(),
    firstDay,
    lastDay,
  }
}

/** Múi giờ IANA của máy (Q4 chia ngày theo giờ máy, OQ-61). */
export function localTimeZone(): string {
  try {
    return (
      Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Ho_Chi_Minh"
    )
  } catch {
    return "Asia/Ho_Chi_Minh"
  }
}
