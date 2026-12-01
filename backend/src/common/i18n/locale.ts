/*
 * Ngôn ngữ của hệ thống (docs/i18n/specs_i18n.md BR-01, TD-40). Tiếng Việt là ngôn ngữ gốc:
 * cột gốc trong CSDL và câu trong specs là bản tiếng Việt; bản tiếng Anh nằm cạnh.
 */

export const LOCALES = ['vi', 'en'] as const;
export type Locale = (typeof LOCALES)[number];

/** BR-01, BR-02: mặc định tiếng Việt. */
export const DEFAULT_LOCALE: Locale = 'vi';

/** Một câu có đủ hai bản. */
export interface LocalizedText {
  vi: string;
  en: string;
}

export function isLocale(value: unknown): value is Locale {
  return (LOCALES as readonly unknown[]).includes(value);
}

/**
 * Đổi header `Accept-Language` ra ngôn ngữ (docs/i18n/api_i18n.md mục 1): chỉ xét thẻ ngôn ngữ
 * đầu tiên, bỏ trọng số `q`; bắt đầu bằng `en` (không phân biệt hoa thường) là `en`, còn lại
 * (kể cả thiếu header, `*`, `vi`, `fr`…) là `vi`.
 */
export function resolveLocale(header: string | string[] | undefined): Locale {
  const raw = Array.isArray(header) ? header[0] : header;
  const first = raw?.split(',')[0]?.split(';')[0]?.trim().toLowerCase() ?? '';
  return first === 'en' || first.startsWith('en-') ? 'en' : DEFAULT_LOCALE;
}

/**
 * Chọn giá trị theo ngôn ngữ, rơi về bản tiếng Việt khi bản tiếng Anh trống (BR-07).
 * Dùng khi đọc qua entity; truy vấn SQL dùng `localizedColumn`.
 */
export function pickLocalized<T extends string | null>(
  vi: T,
  en: string | null | undefined,
  locale: Locale,
): T | string {
  return locale === 'en' && en ? en : vi;
}

/** Alias và tên cột được phép đưa vào biểu thức SQL. */
const SQL_IDENTIFIER = /^[a-z_][a-z0-9_]*$/;

/**
 * Biểu thức SQL của một cột theo ngôn ngữ (BR-07, TD-40): `vi` → `d.name`,
 * `en` → `COALESCE(d.name_en, d.name)`. `alias`, `column` chỉ nhận tên cố định trong code
 * (chữ thường, số, gạch dưới), không bao giờ ghép chuỗi người dùng nhập.
 */
export function localizedColumn(
  alias: string,
  column: string,
  locale: Locale,
): string {
  if (!SQL_IDENTIFIER.test(alias) || !SQL_IDENTIFIER.test(column)) {
    throw new Error(`localizedColumn: tên không hợp lệ "${alias}.${column}"`);
  }
  return locale === 'en'
    ? `COALESCE(${alias}.${column}_en, ${alias}.${column})`
    : `${alias}.${column}`;
}
