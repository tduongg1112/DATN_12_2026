# Design — Xác thực tài khoản (`auth`)

> **Trạng thái:** REVIEWED (build-first 21/11, review lại ở giai đoạn test) · Theo design system `../design/` (xem `code/design_overview.md`).
> **Nơi đặt (TD-11):** `design/screens/auth.md`, ngoài git. Nguồn nghiệp vụ: `code/docs/auth/specs_auth.md`; API: `code/docs/auth/api_auth.md`.
> Chữ đánh dấu ✎ là câu Claude soạn (nguồn không có), Dương đã duyệt ngày 21/11 (`open_questions.md` OQ-31 → OQ-35).

## Danh sách màn hình

| # | Màn hình | Route | Khuôn trang (design/06) | Vai trò | Phục vụ (US/BR) |
|---|---|---|---|---|---|
| S1 | Đăng nhập | `/login` | Biểu mẫu | Chưa đăng nhập | US-02, US-03 · BR-01, 02, 03, 07, 08, 09 |
| S2 | Tạo tài khoản | `/register` | Biểu mẫu | Chưa đăng nhập | US-01 · BR-05, 06, 10, 11 |
| S3 | Menu ảnh đại diện (thành phần trên thanh đầu trang) | mọi trang khu người dùng và quản trị | — | USER, ADMIN | US-04, US-05 · BR-12, 15 |
| S4 | Hồ sơ | `/profile` | Chi tiết | USER, ADMIN | US-05 · BR-16, 17 |

Thành phần dùng chung mới (đặt ở `frontend/components/ds/`, dùng lại cho feature sau):

| Thành phần | Class (design/05) | Ghi chú |
|---|---|---|
| `TextField` | `.field`, `.field__label`, `.field__input`, `.field__help`, `.field--error` | Nhãn luôn trên ô, lỗi dưới ô, `aria-invalid` + `aria-describedby` |
| `PasswordField` | như trên + nút `eye` / `eye-off` cuối ô | Nút có `aria-label` "Hiện mật khẩu" / "Ẩn mật khẩu" ✎ |
| `Toast` | `.toast` | Viên thuốc đen, hiện 3 giây, trên cùng ở mobile, có `role="status"`. Dựng trên `Toast` của `@base-ui/react` (đã có trong dependency) |
| `Avatar` | `.avatar` (46) | Có ảnh thì hiện ảnh; không có thì icon `user-round` trên nền `--neutral-300` |

---

## S1. Đăng nhập

- **Mục đích:** cổng vào bắt buộc. Mọi đường dẫn khi chưa đăng nhập đều chuyển về đây, nhớ trang định vào bằng `?next=` (BR-01).
- **Bố cục mobile:** nền trắng, một cột, lề `--gutter-mobile`, tính safe-area. Thứ tự từ trên xuống:
  1. Tiêu đề `type-h1` "Đăng nhập"
  2. Nút "Tiếp tục với Google" (BR-02)
  3. Đường phân cách đứt nét có chữ "hoặc" ✎ ở giữa (`type-caption`, `text-ink-secondary`)
  4. Form: ô Email, ô Mật khẩu (có nút mắt), vùng lỗi chung của form, nút "Đăng nhập"
  5. Dòng "Chưa có tài khoản?" ✎ + liên kết "Tạo tài khoản" (BR-02) tới `/register` (giữ `?next=`)
- **Bố cục desktop (≥1024):** nền trang `--bg-page`, card trắng rộng 440 giữa trang, bo 32, padding 32 (`FormShell` đã có).
- **Thành phần (design/05):** `Button` biến thể `default` (nút chính đen, một nút duy nhất) cho "Đăng nhập". Nút Google: `.btn--neutral` có viền 1px `--line-hairline`, logo chính thức nhiều màu của Google (ngoại lệ duy nhất về màu, theo design/05 mục Biểu mẫu), chữ "Tiếp tục với Google". `TextField`, `PasswordField`.
- **Trường nhập:**

  | Ô | `type` | `inputmode` | `autocomplete` |
  |---|---|---|---|
  | Email | `email` | `email` | `email` |
  | Mật khẩu | `password` | — | `current-password` |

- **Hành động:**
  - "Đăng nhập" → A2. Thành công: `signIn(accessToken)` rồi `postLoginRedirect(role, next)`: ADMIN → `/admin`, USER → `next` hoặc `/` (BR-03).
  - "Tiếp tục với Google" → điều hướng toàn trang tới A5 `…/auth/google?next=<next>`.
  - Đã đăng nhập sẵn (mở `/login` khi còn phiên, hoặc vừa quay về từ Google): khôi phục phiên rồi tự chuyển như trên, không hiện form.
- **Trạng thái:**

  | Trạng thái | Thể hiện | Câu |
  |---|---|---|
  | Đang khôi phục phiên | `PageSkeleton` trong khung form | — |
  | Đang gửi | Nút "Đăng nhập" bị khoá, ô nhập giữ nguyên | — |
  | Lỗi trường (trống, sai định dạng) | Dưới từng ô, giữ dữ liệu (BR-11 áp chung) | Câu theo trường của API (OQ-32) |
  | Sai email hoặc mật khẩu | Vùng lỗi chung trên nút, `role="alert"`; không tô đỏ riêng ô nào; giữ email, xoá ô mật khẩu ✎ | "Email hoặc mật khẩu không đúng" (BR-07) |
  | Đang bị tạm khoá | Vùng lỗi chung | `message` API trả về (OQ-31) |
  | Google thất bại (`?error=google`) | Vùng lỗi chung | ✎ "Không đăng nhập được bằng Google. Vui lòng thử lại." (OQ-34) |
  | Người dùng huỷ Google | Quay lại màn này, không thông báo (BR-09) | — |
  | Mất mạng | `OfflineBanner` (đã có); gửi form khi mất mạng hiện lỗi chung | "Không kết nối được máy chủ. Kiểm tra mạng và thử lại." (OQ-30) |
  | Rỗng | Không áp dụng | — |

## S2. Tạo tài khoản

- **Mục đích:** đăng ký bằng email (BR-05). Không có nút Google trên màn này (C4 4b chỉ có 4 trường).
- **Bố cục mobile:** như S1. Thứ tự:
  1. Nút quay lại tròn (`icon-btn`, `aria-label` "Quay lại") về `/login` (design/06: luôn có nút quay lại)
  2. Tiêu đề `type-h1` "Tạo tài khoản"
  3. Form: Họ tên, Email, Mật khẩu (dòng gợi ý dưới ô "Ít nhất 8 ký tự, gồm cả chữ và số" theo BR-05), Xác nhận mật khẩu, nút "Đăng ký" (C4 5b)
  4. Dòng "Đã có tài khoản?" ✎ + liên kết "Đăng nhập" tới `/login`
- **Bố cục desktop:** card 440 giữa trang (`FormShell`).
- **Trường nhập:**

  | Ô | `type` | `inputmode` | `autocomplete` |
  |---|---|---|---|
  | Họ tên | `text` | — | `name` |
  | Email | `email` | `email` | `email` |
  | Mật khẩu | `password` | — | `new-password` |
  | Xác nhận mật khẩu | `password` | — | `new-password` |

- **Hành động:** "Đăng ký" → A1. Thành công: `signIn(accessToken)`, hiện toast "Tạo tài khoản thành công" (BR-06), rồi chuyển như S1 (USER → `next` hoặc `/`).
- **Kiểm tra phía client:** cùng quy tắc với API (để báo lỗi ngay khi bấm), nhưng API vẫn là nơi quyết định.
- **Trạng thái:**

  | Trạng thái | Thể hiện | Câu |
  |---|---|---|
  | Đang gửi | Nút khoá | — |
  | Lỗi trường | Dưới từng ô, giữ nguyên dữ liệu đã nhập (BR-11) | Câu theo trường (OQ-32) |
  | Email đã có tài khoản | Dưới ô Email | "Email này đã có tài khoản. Bạn có thể đăng nhập hoặc tiếp tục với Google" (BR-10) |
  | Lỗi khác, mất mạng | Vùng lỗi chung | `message` của lỗi |

## S3. Menu ảnh đại diện

- **Mục đích:** đăng xuất (BR-12: "chọn ảnh đại diện, chọn Đăng xuất") và vào trang hồ sơ (US-05).
- **Vị trí:** `Avatar` 46 ở đầu bên trái thanh đầu trang (design/05 "Thanh đầu trang"), trên các trang khuôn Trung tâm, Danh sách (khu người dùng) và mọi trang khu quản trị. Trang khuôn Chi tiết dùng nút quay lại ở vị trí đó nên không có avatar.
- **Thành phần:** nút tròn bọc `Avatar` (`aria-label` ✎ "Tài khoản"), mở `Menu` của `@base-ui/react`. Popup: nền trắng, bo `rounded-lg` (24), bóng `shadow-float` (lớp nổi, như toast), mỗi mục cao 44.
- **Mục trong menu:**
  1. Dòng đầu (không bấm được): họ tên `type-title` + email `type-caption`
  2. "Hồ sơ" ✎ → `/profile`
  3. "Đăng xuất" (C4 1c) → A4, xoá phiên phía client, chuyển về `/login` (BR-12)
- **Trạng thái:** chưa tải xong hồ sơ thì hiện avatar rỗng (icon). Đăng xuất lỗi mạng vẫn xoá phiên phía client và về `/login`.
- **Đường chuyển khu (BR-15):** giữ như hiện có: ADMIN ở khu người dùng có nút tròn "Khu quản trị" bên phải thanh đầu trang; dock quản trị có mục "Khu người dùng".

## S4. Hồ sơ

- **Mục đích:** sửa họ tên, ảnh đại diện; đổi mật khẩu (BR-16, BR-17).
- **Bố cục mobile:** khuôn Chi tiết, nền `--neutral-150`, có dock. Thanh đầu trang: nút quay lại (về `/`; ADMIN cũng về `/`) + tiêu đề "Hồ sơ" ✎. Cụm card nối bằng `seam`, card đầu có `notch`:
  1. **Card "Thông tin cá nhân"** ✎: ảnh đại diện lớn (84, tròn) + nút phụ "Đổi ảnh" ✎ (`Button` `secondary` `sm`, mở chọn tệp `accept="image/jpeg,image/png"`); ô Họ tên; Email hiển thị chỉ đọc (`type-body`, `text-ink-secondary`); nút "Lưu thay đổi" ✎ (nút chính của card).
  2. **Card "Đổi mật khẩu"** (chỉ hiện khi `hasPassword = true`, BR-17, OQ-27): ô Mật khẩu hiện tại (`current-password`), Mật khẩu mới (`new-password`, dòng gợi ý như S2), Xác nhận mật khẩu mới (`new-password`); nút "Đổi mật khẩu" (nút chính của card).
- **Bố cục desktop:** hai card cạnh nhau (lưới 12 cột: 7 + 5), bỏ `seam`, khoảng cách 20. Tài khoản không có mật khẩu: card thông tin rộng 7 cột, một mình.
- **Ảnh đại diện:** chọn ảnh → kiểm tra JPG/PNG ≤ 10 MB ở client (`lib/device`), nén như ảnh lá (TD-17), hiện xem trước ngay; chỉ gửi khi bấm "Lưu thay đổi".
- **Hành động:**
  - "Lưu thay đổi" → U2. Thành công: cập nhật avatar trên thanh đầu trang, toast ✎ "Đã cập nhật hồ sơ".
  - "Đổi mật khẩu" → U3. Thành công: xoá 3 ô, toast ✎ "Đã đổi mật khẩu".
- **Trạng thái:**

  | Trạng thái | Thể hiện | Câu |
  |---|---|---|
  | Đang tải | `PageSkeleton` | — |
  | Lỗi tải | `ErrorState` trong khung trang, nút "Thử lại" | `message` của lỗi |
  | Đang gửi | Nút của card đang gửi bị khoá | — |
  | Lỗi trường | Dưới ô, giữ dữ liệu | Câu theo trường (OQ-32) |
  | Ảnh sai định dạng hoặc quá lớn | Dưới khối ảnh | "Chỉ hỗ trợ ảnh JPG, PNG, dung lượng tối đa 10 MB" |
  | Mật khẩu hiện tại sai | Dưới ô Mật khẩu hiện tại | ✎ "Mật khẩu hiện tại không đúng" (OQ-33) |
  | Mất mạng | `OfflineBanner`; gửi thì lỗi chung trong card | Câu OQ-30 |
  | Rỗng | Không áp dụng | — |

## Chữ Claude soạn (bổ sung 25/11 ở `/review-code`, chờ duyệt)

Các câu dưới đây đã có trong code nhưng chưa nằm trong danh sách nào để duyệt:

- **S1, S2:** "Đang kiểm tra phiên đăng nhập" (nhãn cho trình đọc màn hình của khung chờ, lúc kiểm tra phiên trước khi hiện form)
- **S4:** "Đang tải hồ sơ" (nhãn cho trình đọc màn hình của khung chờ)
- **Chung cả ứng dụng** (không thuộc feature nào, ghi tạm ở đây):
  - Trang không tồn tại: "Không tìm thấy trang." và nút "Về trang chủ"
  - Tiêu đề tab trình duyệt: mặc định "Hệ thống hỗ trợ quản lý sức khoẻ cây trồng" (tên đề tài); trang con "{tên trang} · Sức khoẻ cây trồng"
  - Mô tả trang (thẻ `description`): "Chẩn đoán bệnh trên lá cây qua hình ảnh, theo dõi và chăm sóc cây trồng."

## Luồng màn hình

```
Bất kỳ trang nào (chưa đăng nhập) ──► S1 /login?next=…
S1 ── "Đăng nhập" đúng ──► ADMIN: /admin · USER: next hoặc /
S1 ── "Tiếp tục với Google" ──► Google ──► (backend) ──► S1 ──(tự khôi phục phiên)──► như trên
                                   └─ huỷ ──► S1 (không thông báo)
S1 ── "Tạo tài khoản" ──► S2 ── "Đăng ký" đúng ──► toast "Tạo tài khoản thành công" ──► next hoặc /
S2 ── quay lại / "Đăng nhập" ──► S1
Trang có thanh đầu trang ── avatar ──► S3 ── "Hồ sơ" ──► S4 ── quay lại ──► /
                                         └─ "Đăng xuất" ──► S1
```

## Checklist (design/README)

Áp cho S1, S2, S4 và menu S3: chỉ dùng token (trừ logo Google); một nút đen mỗi khu vực; không tràn ngang ở 360; nút chỉ có icon có `aria-label`; `:focus-visible` rõ; nút cuối trang không bị dock che (S4); chụp 390 và 1440 làm evidence.
