import type { Locale } from "./locale"

/*
 * Chữ dùng chung của feature `i18n` (design_system/screens/i18n.md, DS 7.20) và của khung app.
 * Mẫu cho các file chữ: hai bản `vi`, `en` cùng kiểu, TypeScript báo lỗi khi bản `en` thiếu khoá
 * hoặc sai tham số; component lấy bằng `useText(I18N_TEXT)`, code ngoài React bằng
 * `pickText(I18N_TEXT)`. Bản tiếng Anh theo DS 9.1 (sentence case), Claude dịch (OQ-80).
 */

interface LanguageSwitch {
  /** Ngôn ngữ sẽ chuyển sang khi bấm nút. */
  target: Locale
  /** Nhãn nút: tên ngôn ngữ sẽ chuyển sang, viết bằng chính ngôn ngữ đó (DS 7.20). */
  label: string
}

const vi = {
  SWITCH: { target: "en", label: "English" } as LanguageSwitch,
  /** Tiêu đề tab trình duyệt (`app/layout.tsx` metadata, bản tiếng Việt giữ ở đó cho HTML tĩnh). */
  APP: {
    DEFAULT_TITLE: "Hệ thống hỗ trợ quản lý sức khoẻ cây trồng",
    TITLE: (page: string) => `${page} · Sức khoẻ cây trồng`,
    DESCRIPTION:
      "Chẩn đoán bệnh trên lá cây qua hình ảnh, theo dõi và chăm sóc cây trồng.",
  },
}

const en: typeof vi = {
  SWITCH: { target: "vi", label: "Tiếng Việt" },
  APP: {
    DEFAULT_TITLE: "Plant health management system",
    TITLE: (page) => `${page} · Plant health`,
    DESCRIPTION:
      "Diagnose leaf diseases from photos, then track and care for your plants.",
  },
}

export const I18N_TEXT = { vi, en }

/*
 * Chữ dùng chung của khung app và `components/ds`, `components/ui`, `components/layout`
 * (chuyển từ các component ở P4 song ngữ). Bản tiếng Việt giữ nguyên chữ cũ; nguồn ghi ở từng
 * nhóm. Bản tiếng Anh Claude dịch (OQ-80), thuật ngữ theo bảng P4.
 */
const uiVi = {
  CLOSE: "Đóng",
  BACK: "Quay lại",
  RETRY: "Thử lại",
  LOADING: "Đang tải",
  /** DS 7.12, OQ-30. */
  OFFLINE: "Đang ngoại tuyến.",
  /** ✎ `DateField` (R1 v2.1), Dương duyệt 30/11. */
  DATE: {
    PICK: "Chọn ngày",
    INVALID: "Ngày không hợp lệ",
    /** DS 9.2: giữ dd/mm/yyyy ở cả hai ngôn ngữ (DS2-30). */
    PLACEHOLDER: "dd/mm/yyyy",
  },
  SHOW_PASSWORD: "Hiện mật khẩu",
  HIDE_PASSWORD: "Ẩn mật khẩu",
  /** ✎ Tên vùng điều hướng cho trình đọc màn hình. */
  MAIN_NAV: "Điều hướng chính",
  /** ✎ R1 v2.1, Dương duyệt 30/11. */
  BREADCRUMB: "Đường dẫn trang",
  OPEN_MENU: "Mở menu",
  /** ✎ Sidebar (DS2-02), Dương duyệt 26/11. */
  SIDEBAR: {
    COLLAPSE: "Thu gọn thanh bên",
    EXPAND: "Mở rộng thanh bên",
    /** DS 6.3: tag cạnh logo ở khu quản trị. */
    ADMIN_TAG: "Quản trị",
    USER_NAV_LABEL: "Điều hướng chính",
    ADMIN_NAV_LABEL: "Điều hướng quản trị",
  },
  /** auth S3 (BR-12, US-05). */
  ACCOUNT: "Tài khoản",
  PROFILE: "Hồ sơ",
  SIGN_OUT: "Đăng xuất",
  CHECKING_SESSION: "Đang kiểm tra phiên đăng nhập",
  NO_ACCESS: "Bạn không có quyền truy cập trang này.",
  PAGE_NOT_FOUND: "Không tìm thấy trang.",
  GO_HOME: "Về trang chủ",
  /** Tình trạng sức khoẻ cây, Bảng 4.8 (C4); tone ở `components/ds/health-status.tsx`. */
  HEALTH_STATUS: {
    NOT_DIAGNOSED: "Chưa chẩn đoán",
    HEALTHY: "Khoẻ mạnh",
    DISEASED: "Đang có bệnh",
    TREATING: "Đang điều trị",
    RECOVERED: "Đã khỏi",
  },
}

const uiEn: typeof uiVi = {
  CLOSE: "Close",
  BACK: "Back",
  RETRY: "Try again",
  LOADING: "Loading",
  OFFLINE: "You're offline.",
  DATE: {
    PICK: "Pick a date",
    INVALID: "Invalid date",
    PLACEHOLDER: "dd/mm/yyyy",
  },
  SHOW_PASSWORD: "Show password",
  HIDE_PASSWORD: "Hide password",
  MAIN_NAV: "Main navigation",
  BREADCRUMB: "Breadcrumb",
  OPEN_MENU: "Open menu",
  SIDEBAR: {
    COLLAPSE: "Collapse sidebar",
    EXPAND: "Expand sidebar",
    ADMIN_TAG: "Admin",
    USER_NAV_LABEL: "Main navigation",
    ADMIN_NAV_LABEL: "Admin navigation",
  },
  ACCOUNT: "Account",
  PROFILE: "Profile",
  SIGN_OUT: "Sign out",
  CHECKING_SESSION: "Checking your session",
  NO_ACCESS: "You don't have access to this page.",
  PAGE_NOT_FOUND: "Page not found.",
  GO_HOME: "Go to home",
  HEALTH_STATUS: {
    NOT_DIAGNOSED: "Not diagnosed",
    HEALTHY: "Healthy",
    DISEASED: "Diseased",
    TREATING: "Under treatment",
    RECOVERED: "Recovered",
  },
}

export const UI_TEXT = { vi: uiVi, en: uiEn }
