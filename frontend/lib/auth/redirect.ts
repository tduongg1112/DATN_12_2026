import { ROUTES } from "@/lib/navigation"
import type { Role } from "@/lib/types/domain"

const NEXT_MAX_LENGTH = 500
/** Gốc giả để dựng URL kiểm tra; không bao giờ là đích chuyển hướng thật. */
const CHECK_BASE = "http://internal.invalid"
/**
 * Dấu `\` và ký tự điều khiển: bộ phân tích URL coi `\` như `/` và bỏ tab, xuống dòng,
 * nên `/\evil.com`, `/<tab>/evil.com` thành `//evil.com` (URL ngoài).
 */
const UNSAFE_CHARS = /[\\\u0000-\u001f\u007f]/

/**
 * Chỉ nhận đường dẫn nội bộ, tránh chuyển hướng ra ngoài (`//evil.com`, `https://…`,
 * `/\evil.com`, `/<tab>/evil.com`; specs_auth BR-03): bắt đầu bằng một `/`, không có `\`
 * hay ký tự điều khiển, dựng thành URL vẫn cùng origin. Cùng cách với `safeNext` của backend
 * (`backend/src/modules/accounts/google/oauth-state.ts`).
 */
export function safeNext(next: string | null | undefined): string | null {
  if (!next || next.length > NEXT_MAX_LENGTH) return null
  if (!next.startsWith("/") || next.startsWith("//") || UNSAFE_CHARS.test(next))
    return null
  try {
    if (new URL(next, CHECK_BASE).origin !== CHECK_BASE) return null
  } catch {
    return null
  }
  if (next.startsWith(ROUTES.login) || next.startsWith(ROUTES.register))
    return null
  return next
}

/** Đường tới màn đăng nhập, nhớ trang đang định vào. */
export function loginUrl(next: string): string {
  const target = safeNext(next)
  return target && target !== ROUTES.home
    ? `${ROUTES.login}?next=${encodeURIComponent(target)}`
    : ROUTES.login
}

/**
 * Trang đích sau khi đăng nhập (C4 UC01, specs_auth BR-03):
 * ADMIN luôn vào Dashboard; USER về trang đã định vào, mặc định trang chủ.
 */
export function postLoginRedirect(
  role: Role,
  next: string | null | undefined
): string {
  if (role === "ADMIN") return ROUTES.adminHome
  const target = safeNext(next)
  if (
    !target ||
    target === ROUTES.adminHome ||
    target.startsWith(`${ROUTES.adminHome}/`)
  ) {
    return ROUTES.home
  }
  return target
}
