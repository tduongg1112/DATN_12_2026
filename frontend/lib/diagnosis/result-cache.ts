import type { CreateDiagnosisResult } from "@/lib/types/diagnosis"

/*
 * Kết quả D1 vừa nhận, giữ trong bộ nhớ để màn kết quả hiện ngay, không gọi lại API
 * (design_system/screens/diagnosis.md S5). Chỉ giữ một kết quả gần nhất; tải lại trang thì
 * mất, màn kết quả gọi D2. Gắn với người dùng đã tạo lượt: đăng xuất rồi người khác đăng
 * nhập trên cùng tab thì không đọc được kết quả này (BR-G03), màn kết quả gọi D2 và nhận 404.
 */
let latest: { ownerId: number; result: CreateDiagnosisResult } | null = null

export function rememberResult(
  result: CreateDiagnosisResult,
  ownerId: number
): void {
  latest = { ownerId, result }
}

/** Kết quả đã giữ nếu đúng `id` và đúng người dùng đang đăng nhập, không thì `undefined`. */
export function rememberedResult(
  id: number,
  ownerId: number | undefined
): CreateDiagnosisResult | undefined {
  return latest && latest.result.id === id && latest.ownerId === ownerId
    ? latest.result
    : undefined
}
