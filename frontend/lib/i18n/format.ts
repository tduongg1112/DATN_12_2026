import { getLocale, type Locale } from "./locale"

/*
 * Định dạng theo ngôn ngữ (DS 9.2, DS2-30; specs_i18n BR-15). Một chỗ duy nhất chọn quy ước
 * `Intl`, không ghi cứng `vi-VN` ở nơi khác.
 * - Số: `vi` 1.550 / 0,92 · `en` 1,550 / 0.92.
 * - Phần trăm: số + `%`, không cách, ở cả hai ngôn ngữ.
 * - Ngày giữ dd/MM/yyyy ở cả hai ngôn ngữ (`lib/history/dates.ts`, `DateField`), nên ở đây
 *   không có hàm định dạng ngày.
 * Hàm không nhận `locale` thì dùng ngôn ngữ hiện tại; component muốn tự vẽ lại khi đổi ngôn ngữ
 * thì lấy `locale` từ `useLocale()` rồi truyền vào.
 */

const INTL_LOCALE: Record<Locale, string> = { vi: "vi-VN", en: "en-US" }

const formatters = new Map<string, Intl.NumberFormat>()

function numberFormat(
  locale: Locale,
  fractionDigits: number | null
): Intl.NumberFormat {
  const cacheKey = `${locale}:${fractionDigits ?? ""}`
  let formatter = formatters.get(cacheKey)
  if (!formatter) {
    formatter = new Intl.NumberFormat(
      INTL_LOCALE[locale],
      fractionDigits === null
        ? undefined
        : {
            minimumFractionDigits: fractionDigits,
            maximumFractionDigits: fractionDigits,
          }
    )
    formatters.set(cacheKey, formatter)
  }
  return formatter
}

/** Số đếm có ngăn nghìn: `1.234` (vi), `1,234` (en). */
export function formatCount(n: number, locale: Locale = getLocale()): string {
  return numberFormat(locale, null).format(n)
}

/** Số có đúng `digits` chữ số thập phân: `12,5` (vi), `12.5` (en). */
export function formatDecimal(
  n: number,
  digits = 1,
  locale: Locale = getLocale()
): string {
  return numberFormat(locale, digits).format(n)
}

/** Tỷ lệ 0..1 thành phần trăm có `digits` chữ số thập phân: `12,5%` (vi), `12.5%` (en). */
export function formatRate(
  rate: number,
  digits = 1,
  locale: Locale = getLocale()
): string {
  return `${formatDecimal(rate * 100, digits, locale)}%`
}
