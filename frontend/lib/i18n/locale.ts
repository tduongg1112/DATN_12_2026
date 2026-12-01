/*
 * Ngôn ngữ giao diện (feature `i18n`, TD-40; docs/i18n/specs_i18n.md BR-01 → BR-04).
 * Store nhỏ trong module, chỉ có ý nghĩa ở trình duyệt: đọc/ghi `localStorage`, báo cho các
 * component đang theo dõi (qua `useLocale`). Ở server (prerender) luôn là ngôn ngữ mặc định.
 */

export const LOCALES = ["vi", "en"] as const
export type Locale = (typeof LOCALES)[number]

/** BR-01, BR-02 (OQ-81): tiếng Việt là ngôn ngữ gốc, lần đầu mở app luôn tiếng Việt. */
export const DEFAULT_LOCALE: Locale = "vi"

const STORAGE_KEY = "locale"

export function isLocale(value: unknown): value is Locale {
  return (LOCALES as readonly unknown[]).includes(value)
}

let current: Locale | null = null
/** true khi trình duyệt này đã có lựa chọn (người dùng bấm nút, hoặc đã lấy theo tài khoản). */
let chosen = false
const listeners = new Set<() => void>()

function readStorage(): Locale | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY)
    return isLocale(value) ? value : null
  } catch {
    // Chế độ riêng tư hoặc bị chặn lưu trữ: coi như chưa có lựa chọn.
    return null
  }
}

function init(): Locale {
  if (current !== null) return current
  current = DEFAULT_LOCALE
  if (typeof window === "undefined") return current
  const stored = readStorage()
  if (stored) {
    current = stored
    chosen = true
  }
  return current
}

function emit(): void {
  listeners.forEach((listener) => listener())
}

/** Ngôn ngữ đang dùng. */
export function getLocale(): Locale {
  return init()
}

/** BR-04 c: trình duyệt đã có lựa chọn chưa (chưa có thì lấy theo tài khoản). */
export function hasLocaleChoice(): boolean {
  init()
  return chosen
}

/** Đổi ngôn ngữ và lưu trên trình duyệt (BR-03, BR-04 a). Không tải lại trang. */
export function setLocale(next: Locale): void {
  init()
  chosen = true
  try {
    window.localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // Không lưu được thì vẫn đổi trong phiên hiện tại.
  }
  if (next === current) return
  current = next
  emit()
}

/** Tab khác đổi ngôn ngữ thì tab này theo. */
function onStorage(event: StorageEvent): void {
  if (event.key !== STORAGE_KEY || !isLocale(event.newValue)) return
  chosen = true
  if (event.newValue === current) return
  current = event.newValue
  emit()
}

/** Đăng ký nghe đổi ngôn ngữ (dùng cho `useSyncExternalStore`). Trả hàm huỷ. */
export function subscribeLocale(listener: () => void): () => void {
  if (listeners.size === 0 && typeof window !== "undefined") {
    window.addEventListener("storage", onStorage)
  }
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0 && typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage)
    }
  }
}

/** Bộ chữ có đủ bản cho mọi ngôn ngữ, cùng kiểu (vd `{ vi, en }` trong `lib/<feature>/text.ts`). */
export type Localized<T> = Record<Locale, T>

/** Chọn bản chữ theo ngôn ngữ hiện tại, cho code ngoài React (kiểm tra dữ liệu, lỗi client). */
export function pickText<T>(dict: Localized<T>): T {
  return dict[getLocale()]
}
