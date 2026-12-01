import type { Locale } from "@/lib/i18n/locale"

import type { Role } from "./domain"

/** U1 GET /users/me (docs/auth/api_auth.md). */
export interface UserProfile {
  id: number
  fullName: string
  email: string
  /** URL đọc được ảnh, hoặc null. */
  avatarUrl: string | null
  role: Role
  /** false: tài khoản chỉ dùng Google, ẩn đổi mật khẩu (BR-17, OQ-27). */
  hasPassword: boolean
  /**
   * Ngôn ngữ giao diện đã lưu trong tài khoản (docs/i18n/api_i18n.md mục 4, OQ-76). Không có
   * (backend chưa trả) thì coi như không biết, không đồng bộ (specs_i18n BR-04).
   */
  locale?: Locale
}

/** A1, A2, A3: body trả về khi có phiên mới. */
export interface AccessTokenResponse {
  accessToken: string
}

export interface RegisterInput {
  fullName: string
  email: string
  password: string
  confirmPassword: string
}

export interface LoginInput {
  email: string
  password: string
}

export interface ChangePasswordInput {
  currentPassword: string
  newPassword: string
  confirmNewPassword: string
}
