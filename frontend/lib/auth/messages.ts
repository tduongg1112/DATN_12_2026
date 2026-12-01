/**
 * Câu chữ feature auth phía giao diện, hai bản vi/en (P4 song ngữ; component lấy bằng `useText`,
 * code ngoài React bằng `pickText`).
 * - Nguyên văn specs: REGISTER_SUCCESS (BR-06), PASSWORD_HINT (diễn lại BR-05).
 * - Claude soạn, Dương duyệt 21/11: OQ-32 (theo trường, trùng câu backend),
 *   OQ-33 (AUTH-04), OQ-34 (Google).
 * - Nhãn màn S1 → S4 (design_system/screens/auth.md) chuyển từ component vào đây ở P4.
 * Bản tiếng Anh Claude dịch (OQ-80); câu theo trường trùng bản tiếng Anh của backend.
 * Lỗi nghiệp vụ từ API luôn hiển thị `message` backend trả về, không dùng bản sao ở đây.
 */
const authVi = {
  REGISTER_SUCCESS: "Tạo tài khoản thành công",
  PASSWORD_HINT: "Ít nhất 8 ký tự, gồm cả chữ và số",
  GOOGLE_FAILED: "Không đăng nhập được bằng Google. Vui lòng thử lại.",
  PROFILE_UPDATED: "Đã cập nhật hồ sơ",
  PASSWORD_CHANGED: "Đã đổi mật khẩu",
  /** S1: tiêu đề, nút gửi, link ở S2. */
  LOGIN: "Đăng nhập",
  /** S2: tiêu đề, link ở S1. */
  CREATE_ACCOUNT: "Tạo tài khoản",
  REGISTER_SUBMIT: "Đăng ký",
  OR: "hoặc",
  NO_ACCOUNT: "Chưa có tài khoản?",
  HAVE_ACCOUNT: "Đã có tài khoản?",
  GOOGLE_CONTINUE: "Tiếp tục với Google",
  EMAIL: "Email",
  PASSWORD: "Mật khẩu",
  FULL_NAME: "Họ tên",
  CONFIRM_PASSWORD: "Xác nhận mật khẩu",
  /** S4 */
  PROFILE: "Hồ sơ",
  PROFILE_LOADING: "Đang tải hồ sơ",
  PERSONAL_INFO: "Thông tin cá nhân",
  CHANGE_AVATAR: "Đổi ảnh",
  SAVE_CHANGES: "Lưu thay đổi",
  CHANGE_PASSWORD: "Đổi mật khẩu",
  CURRENT_PASSWORD: "Mật khẩu hiện tại",
  NEW_PASSWORD: "Mật khẩu mới",
  CONFIRM_NEW_PASSWORD: "Xác nhận mật khẩu mới",
}

const authEn: typeof authVi = {
  REGISTER_SUCCESS: "Account created",
  PASSWORD_HINT: "At least 8 characters, with both letters and numbers",
  GOOGLE_FAILED: "Couldn't sign in with Google. Please try again.",
  PROFILE_UPDATED: "Profile updated",
  PASSWORD_CHANGED: "Password changed",
  LOGIN: "Sign in",
  CREATE_ACCOUNT: "Create account",
  REGISTER_SUBMIT: "Sign up",
  OR: "or",
  NO_ACCOUNT: "Don't have an account?",
  HAVE_ACCOUNT: "Already have an account?",
  GOOGLE_CONTINUE: "Continue with Google",
  EMAIL: "Email",
  PASSWORD: "Password",
  FULL_NAME: "Full name",
  CONFIRM_PASSWORD: "Confirm password",
  PROFILE: "Profile",
  PROFILE_LOADING: "Loading profile",
  PERSONAL_INFO: "Personal information",
  CHANGE_AVATAR: "Change photo",
  SAVE_CHANGES: "Save changes",
  CHANGE_PASSWORD: "Change password",
  CURRENT_PASSWORD: "Current password",
  NEW_PASSWORD: "New password",
  CONFIRM_NEW_PASSWORD: "Confirm new password",
}

export const AUTH_TEXT = { vi: authVi, en: authEn }

/** OQ-32: cùng câu với backend, để báo lỗi ngay khi bấm mà không cần gọi API. */
const fieldVi = {
  FULL_NAME_REQUIRED: "Vui lòng nhập họ tên",
  FULL_NAME_TOO_LONG: "Họ tên tối đa 100 ký tự",
  EMAIL_REQUIRED: "Vui lòng nhập email",
  EMAIL_INVALID: "Email không hợp lệ",
  PASSWORD_REQUIRED: "Vui lòng nhập mật khẩu",
  PASSWORD_WEAK: "Mật khẩu phải có ít nhất 8 ký tự, gồm cả chữ và số",
  PASSWORD_TOO_LONG: "Mật khẩu tối đa 72 ký tự",
  PASSWORD_MISMATCH: "Mật khẩu xác nhận không khớp",
}

/** Trùng bản tiếng Anh của backend (`account-messages.ts`). */
const fieldEn: typeof fieldVi = {
  FULL_NAME_REQUIRED: "Please enter your full name",
  FULL_NAME_TOO_LONG: "Full name can be up to 100 characters",
  EMAIL_REQUIRED: "Please enter your email",
  EMAIL_INVALID: "Enter a valid email address",
  PASSWORD_REQUIRED: "Please enter your password",
  PASSWORD_WEAK:
    "Password must be at least 8 characters and include both letters and numbers",
  PASSWORD_TOO_LONG: "Password can be up to 72 characters",
  PASSWORD_MISMATCH: "Passwords don't match",
}

export const FIELD_TEXT = { vi: fieldVi, en: fieldEn }
