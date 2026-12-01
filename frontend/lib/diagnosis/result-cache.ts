import { getLocale, type Locale } from "@/lib/i18n/locale"
import type { CreateDiagnosisResult } from "@/lib/types/diagnosis"

/*
 * Kết quả D1 vừa nhận, giữ trong bộ nhớ để màn kết quả hiện ngay, không gọi lại API
 * (design_system/screens/diagnosis.md S5). Chỉ giữ một kết quả gần nhất; tải lại trang thì
 * mất, màn kết quả gọi D2. Gắn với người dùng đã tạo lượt: đăng xuất rồi người khác đăng
 * nhập trên cùng tab thì không đọc được kết quả này (BR-G03), màn kết quả gọi D2 và nhận 404.
 * Gắn cả với ngôn ngữ lúc nhận (tên bệnh, hướng xử lý trả theo `Accept-Language`): đổi ngôn
 * ngữ thì không dùng bản này nữa, màn kết quả gọi D2 theo ngôn ngữ mới (specs_i18n BR-05).
 */
let latest: {
  ownerId: number
  locale: Locale
  result: CreateDiagnosisResult
} | null = null

export function rememberResult(
  result: CreateDiagnosisResult,
  ownerId: number
): void {
  latest = { ownerId, locale: getLocale(), result }
}

/**
 * Kết quả đã giữ nếu đúng `id`, đúng người dùng đang đăng nhập và đúng ngôn ngữ đang dùng,
 * không thì `undefined`.
 */
export function rememberedResult(
  id: number,
  ownerId: number | undefined,
  locale: Locale
): CreateDiagnosisResult | undefined {
  return latest &&
    latest.result.id === id &&
    latest.ownerId === ownerId &&
    latest.locale === locale
    ? latest.result
    : undefined
}
