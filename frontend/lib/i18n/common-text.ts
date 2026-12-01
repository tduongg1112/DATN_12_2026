import type { Locale } from "./locale"

/*
 * Chữ dùng chung của feature `i18n` (design_system/screens/i18n.md, DS 7.20). Mẫu cho các file
 * chữ ở P4: hai bản `vi`, `en` cùng kiểu, TypeScript báo lỗi khi bản `en` thiếu khoá hoặc sai
 * tham số; component lấy bằng `useText(I18N_TEXT)`.
 */

interface LanguageSwitch {
  /** Ngôn ngữ sẽ chuyển sang khi bấm nút. */
  target: Locale
  /** Nhãn nút: tên ngôn ngữ sẽ chuyển sang, viết bằng chính ngôn ngữ đó (DS 7.20). */
  label: string
}

const vi = {
  SWITCH: { target: "en", label: "English" } as LanguageSwitch,
}

const en: typeof vi = {
  SWITCH: { target: "vi", label: "Tiếng Việt" },
}

export const I18N_TEXT = { vi, en }
