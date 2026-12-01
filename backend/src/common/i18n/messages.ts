import type { Locale, LocalizedText } from './locale.js';

/*
 * Bản tiếng Anh của câu thông báo (TD-40, OQ-78; docs/i18n/api_i18n.md mục 2).
 *
 * Câu tiếng Việt vẫn là các hằng hiện có (chép đúng specs) và vẫn được truyền vào DTO,
 * `AppException`… như trước. Mỗi file messages khai báo thêm bản tiếng Anh cùng khoá rồi gọi
 * `registerMessages`; exception filter tra bản tiếng Anh theo chính câu tiếng Việt. Câu có tham số
 * không tra được theo chữ, nên nơi tạo lỗi truyền thẳng `LocalizedText` (cả hai bản).
 */

/** Câu tĩnh: chuỗi. Câu có tham số: hàm trả chuỗi. */
type Template = string | ((...args: never[]) => string);

/** Bản tiếng Anh phải có đủ khoá của bản tiếng Việt, câu có tham số cùng tham số. */
export type EnglishMessages<T extends Record<string, Template>> = {
  [K in keyof T]: T[K] extends string
    ? string
    : T[K] extends (...args: infer A) => string
      ? (...args: A) => string
      : never;
};

/** Câu đưa vào lỗi: chuỗi tiếng Việt (tra bản tiếng Anh khi cần) hoặc đủ hai bản. */
export type MessageText = string | LocalizedText;

const englishByVietnamese = new Map<string, string>();

/**
 * Đăng ký bản tiếng Anh cho các câu tĩnh của một file messages. Gọi một lần, ngay dưới khai báo
 * hằng tiếng Việt. Cùng một câu tiếng Việt mà hai bản tiếng Anh khác nhau là lỗi lập trình:
 * ném lỗi ngay lúc nạp mô-đun.
 */
export function registerMessages<T extends Record<string, Template>>(
  vi: T,
  en: EnglishMessages<T>,
): void {
  for (const key of Object.keys(vi)) {
    const viText = vi[key];
    const enText = (en as Record<string, unknown>)[key];
    if (typeof viText !== 'string' || typeof enText !== 'string') continue;
    if (!enText.trim()) {
      throw new Error(`registerMessages: thiếu bản tiếng Anh của "${viText}"`);
    }
    const existing = englishByVietnamese.get(viText);
    if (existing !== undefined && existing !== enText) {
      throw new Error(
        `registerMessages: "${viText}" có hai bản tiếng Anh: "${existing}" và "${enText}"`,
      );
    }
    englishByVietnamese.set(viText, enText);
  }
}

/** Câu tiếng Việt này đã có bản tiếng Anh chưa. */
export function hasEnglish(viText: string): boolean {
  return englishByVietnamese.has(viText);
}

/** Câu theo ngôn ngữ; chưa có bản tiếng Anh thì giữ tiếng Việt (BR-07). */
export function translate(text: MessageText, locale: Locale): string {
  if (typeof text !== 'string') return text[locale];
  if (locale === 'vi') return text;
  return englishByVietnamese.get(text) ?? text;
}

/** Số đăng ký hiện có, để test kiểm tra các file messages đã được nạp. */
export function registeredMessageCount(): number {
  return englishByVietnamese.size;
}
