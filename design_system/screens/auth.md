# Design — Xác thực tài khoản (`auth`)

> **Trạng thái:** REVIEWED (build-first 21/11, review lại ở giai đoạn test). **Bố cục cập nhật theo design system web v2 ngày 26/11 (U2), rồi theo v3 "Mầm" ngày 10/12 (V2 của `docs/ui_v3_migration.md`; khung Figma A1, A2, U10, M9, M10, M12).** Danh sách màn, câu chữ và hành vi không đổi.
>
> **v4 "Leafy" (11/12, bản chốt cuối; Figma A1, A2, U10, M9, M10, M12):** bố cục, màu, chữ, bo góc và kiểu nút theo `design_system/web/DESIGN_SYSTEM_WEB.md` (mục 7, 8) và khung Figma ở `docs/ui_v4_migration.md` mục 3; **phần này thắng mọi mô tả bố cục, màu, cỡ chữ, tên lớp ở dưới, kể cả mục "Cập nhật v3"**. Câu chữ, dữ liệu, trạng thái, hành vi và quyết định nghiệp vụ trong file giữ nguyên. Tên sản phẩm nay là Leafy. Các đường dẫn `docs/ui_v3/…`, `docs/ui_v3_migration.md`, `docs/ui_v2_migration.md`, `design_system/web/review_v2.1/…` nhắc ở dưới là hồ sơ các đợt cũ, đã xoá khỏi repo 11/12 (còn trong lịch sử git; mã DS2-xx, DS3-xx tra ở `docs/ui_v4_migration.md` mục 6).
>
> **Theo:** `design_system/web/DESIGN_SYSTEM_WEB.md` (gọi tắt DS; quyết định ở DS mục 13 thắng các mục khác). **Nơi đặt (DS2-05):** `design_system/screens/auth.md`. Nguồn nghiệp vụ: `docs/auth/specs_auth.md`; API: `docs/auth/api_auth.md`.
> Chữ đánh dấu ✎ là câu Claude soạn (nguồn không có), Dương đã duyệt ngày 21/11 (`open_questions.md` OQ-31 → OQ-35).

## Danh sách màn hình

| # | Màn hình | Route | Khuôn trang (DS 6.6) | Vai trò | Phục vụ (US/BR) |
|---|---|---|---|---|---|
| S1 | Đăng nhập | `/login` | Xác thực | Chưa đăng nhập | US-02, US-03 · BR-01, 02, 03, 07, 08, 09 |
| S2 | Tạo tài khoản | `/register` | Xác thực | Chưa đăng nhập | US-01 · BR-05, 06, 10, 11 |
| S3 | Menu tài khoản (thành phần của khung app) | mọi trang khu người dùng và quản trị | — | USER, ADMIN | US-04, US-05 · BR-12, 15 |
| S4 | Hồ sơ | `/profile` | Biểu mẫu (DS2-14) | USER, ADMIN | US-05 · BR-16, 17 |

Thành phần dùng (đã có từ U1, `frontend/components/`):

| Thành phần | Nơi | Dùng cho |
|---|---|---|
| `FormShell` | `layout/page-shells.tsx` | Nền của khuôn Xác thực (S1, S2) |
| `AuthScreen` | `auth/auth-card.tsx` | Hàng trên, card form và ô ảnh của S1, S2 (v3) |
| `Logo` | `ds/logo.tsx` | Đầu card S1, S2 từ 1024; hàng trên dưới 1024 (DS 8) |
| `TextField`, `PasswordField`, `FormError` | `ds/field.tsx` (vẽ bằng `ui/field`, `ui/input`, `ds/alert`) | Mọi ô nhập; nút `Eye`/`EyeOff` có `aria-label` "Hiện mật khẩu" / "Ẩn mật khẩu" ✎ và tooltip |
| `Button` | `ui/button.tsx` | Kiểu theo DS 7.1, xem từng màn |
| `IconButton` | `ds/icon-button.tsx` | Nút quay lại S2 (có tooltip) |
| `Card`, `CardHeader`, `CardTitle`, `CardContent`, `CardFooter` | `ui/card.tsx` | Card S4 |
| `Input` chỉ đọc | `ui/input.tsx` | Email ở S4 (DS 7.2 "Chỉ đọc") |
| `Avatar` | `ds/avatar.tsx` | S3, S4. Chưa có ảnh: chữ cái đầu của tên, nền tối (DS 7.18) |
| `UserMenu` | `layout/user-menu.tsx` | S3 |
| `notify()` | `ds/toast.tsx` | Toast theo DS 7.13; thông báo thành công dùng `tone: "success"` |
| `EmptyState`, `ErrorState`, `PageSkeleton`, `OfflineBanner` | `ds/states/` | Trạng thái; minh hoạ theo DS 5.2 |

---

## S1. Đăng nhập

- **Mục đích:** cổng vào bắt buộc. Mọi đường dẫn khi chưa đăng nhập đều chuyển về đây, nhớ trang định vào bằng `?next=` (BR-01).
- **Bố cục từ 1024 (khuôn Xác thực v3, Figma A1):** nền `canvas`; nút đổi ngôn ngữ ở góc trên phải; giữa màn là **hai card cao bằng nhau, mỗi card rộng 460, cách nhau 16**:
  - **Card form** trắng, bo 28, không viền, padding 40. Từ trên xuống:
  1. `Logo` (ô 40 bo 10 + tên sản phẩm), cách tiêu đề 24
  2. Tiêu đề "Đăng nhập" `type-page-title` (h1), cách khối dưới 20
  3. Theo thứ tự, các khối cách nhau 20 (DS2-17: nút Google trước, form sau, như BR-02 và C4 UC01 bước 2):
     - Nút "Tiếp tục với Google" (BR-02)
     - Đường chia có chữ "hoặc" ✎ ở giữa: hai vạch liền 1px `border-line-subtlest` (DS 12: không dùng nét đứt), chữ `type-footnote text-fg-subtlest`
     - Form: ô Email, ô Mật khẩu (có nút mắt), vùng lỗi chung, nút "Đăng nhập"
  4. Dòng "Chưa có tài khoản?" ✎ `type-body text-fg-subtle` + liên kết "Tạo tài khoản" (BR-02) `text-fg-brand font-medium` gạch chân, hover `text-fg-brand-hover`, tới `/register` (giữ `?next=`)
  - **Ô ảnh** bo 28: ảnh ruộng lúa của trang chủ, lớp tối dần từ đáy; góc dưới trái là tag nổi bật và câu chính của hero trang chủ (`HOME_TEXT.HERO_TAG`, `HERO_TITLE`; dùng lại câu đã duyệt, không thêm câu mới), chữ trắng `type-page-title font-semibold`. Câu này là đoạn văn, không phải tiêu đề.
- **Bố cục dưới 1024 (Figma M9):** một cột rộng tối đa 460 giữa màn. Hàng trên: `Logo` bên trái, nút đổi ngôn ngữ bên phải. Dưới đó là dải ảnh cao 168 (cùng ảnh, tag, câu chính cỡ `type-section`), cách card form 12. Card form padding 20 (từ 768: 32), không có logo, bắt đầu bằng tiêu đề. Ô nhập dùng chữ 16px (DS 3.3).
- **Thành phần:**
  - Ô nhập cỡ L (cao 40, `size="lg"`), nhãn trên ô (DS 7.2).
  - "Đăng nhập": Primary L rộng hết (nút Primary duy nhất của màn).
  - "Tiếp tục với Google": Tertiary Gray L rộng hết, logo chính thức nhiều màu của Google 18px đặt trước chữ (ngoại lệ duy nhất về màu ngoài token).
  - Vùng lỗi chung: `FormError` = alert `danger` gọn (DS 7.12), `role="alert"`.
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
  | Đang khôi phục phiên | `PageSkeleton` trong card | — |
  | Đang gửi | Nút "Đăng nhập" ở trạng thái đang xử lý (spinner, chặn bấm lặp, DS 7.1); ô nhập giữ nguyên | — |
  | Lỗi trường (trống, sai định dạng) | Dòng lỗi `type-footnote text-fg-danger` dưới từng ô, viền ô `border-line-danger`; giữ dữ liệu (BR-11 áp chung) | Câu theo trường của API (OQ-32) |
  | Sai email hoặc mật khẩu | Vùng lỗi chung trên nút, `role="alert"`; không tô đỏ riêng ô nào; giữ email, xoá ô mật khẩu ✎ | "Email hoặc mật khẩu không đúng" (BR-07) |
  | Đang bị tạm khoá | Vùng lỗi chung | `message` API trả về (OQ-31) |
  | Google thất bại (`?error=google`) | Vùng lỗi chung | ✎ "Không đăng nhập được bằng Google. Vui lòng thử lại." (OQ-34) |
  | Người dùng huỷ Google | Quay lại màn này, không thông báo (BR-09) | — |
  | Mất mạng | `OfflineBanner` (alert `warning` đầu màn, DS 7.12); gửi form khi mất mạng hiện lỗi chung | "Không kết nối được máy chủ. Kiểm tra mạng và thử lại." (OQ-30) |
  | Rỗng | Không áp dụng | — |

## S2. Tạo tài khoản

- **Mục đích:** đăng ký bằng email (BR-05). Không có nút Google trên màn này (C4 4b chỉ có 4 trường).
- **Bố cục (khuôn Xác thực v3 như S1, Figma A2, M10):** từ 1024 vẫn hai card (form + ô ảnh). Trong card form, từ trên xuống:
  1. Nút quay lại: icon button Secondary Gray `ArrowLeft` (DS 6.5), `aria-label` và tooltip "Quay lại", về `/login` (giữ `?next=`). Luôn có nút quay lại vì app đóng gói không có nút Back của trình duyệt. Dưới 1024 nút này nằm ở hàng trên, trước `Logo` (nền trắng vì đặt trên nền trang).
  2. `Logo` (dưới 1024: ở hàng trên)
  3. Tiêu đề "Tạo tài khoản" `type-page-title`
  4. Form (các ô cách nhau 20): Họ tên, Email, Mật khẩu (dòng gợi ý `type-footnote text-fg-subtlest` dưới ô "Ít nhất 8 ký tự, gồm cả chữ và số" theo BR-05), Xác nhận mật khẩu, nút "Đăng ký" (C4 5b)
  5. Dòng "Đã có tài khoản?" ✎ + liên kết "Đăng nhập" tới `/login`, cùng kiểu với S1
- **Dưới 1024:** không có dải ảnh (Figma M10); card form bắt đầu bằng tiêu đề.
- **Thành phần:** ô nhập cỡ L; "Đăng ký" là Primary L rộng hết (nút Primary duy nhất).
- **Trường nhập:**

  | Ô | `type` | `inputmode` | `autocomplete` |
  |---|---|---|---|
  | Họ tên | `text` | — | `name` |
  | Email | `email` | `email` | `email` |
  | Mật khẩu | `password` | — | `new-password` |
  | Xác nhận mật khẩu | `password` | — | `new-password` |

- **Hành động:** "Đăng ký" → A1. Thành công: `signIn(accessToken)`, hiện toast `success` "Tạo tài khoản thành công" (BR-06), rồi chuyển như S1 (USER → `next` hoặc `/`).
- **Kiểm tra phía client:** cùng quy tắc với API (để báo lỗi ngay khi bấm), nhưng API vẫn là nơi quyết định.
- **Trạng thái:**

  | Trạng thái | Thể hiện | Câu |
  |---|---|---|
  | Đang khôi phục phiên | `PageSkeleton` trong card | — |
  | Đang gửi | Nút "Đăng ký" ở trạng thái đang xử lý | — |
  | Lỗi trường | Dưới từng ô, giữ nguyên dữ liệu đã nhập (BR-11) | Câu theo trường (OQ-32) |
  | Email đã có tài khoản | Dưới ô Email | "Email này đã có tài khoản. Bạn có thể đăng nhập hoặc tiếp tục với Google" (BR-10) |
  | Lỗi khác, mất mạng | Vùng lỗi chung (alert `danger` gọn) | `message` của lỗi |

## S3. Menu tài khoản

- **Mục đích:** đăng xuất (BR-12: "chọn ảnh đại diện, chọn Đăng xuất") và vào trang hồ sơ (US-05).
- **Vị trí (v3, DS3-05, thay DS2-02):**
  - Từ 768: **đáy sidebar**, dưới nút thu/mở và đường chia, trên mọi trang khu người dùng và quản trị. Không còn thanh trên vùng nội dung.
  - Dưới 768: cuối thanh trên (nền sáng).
- **Nút mở menu** (`aria-label` ✎ "Tài khoản"):
  - Từ 768, sidebar mở: `Avatar` 36 + họ tên `type-body font-medium` + email `type-footnote text-fg-subtlest` + `ChevronsUpDown` 16; menu mở lên trên, rộng bằng nút. Sidebar thu gọn: chỉ `Avatar`, menu mở sang phải.
  - Dưới 768: `Avatar` 36, menu mở xuống, căn phải.
- **Panel:** dropdown menu DS 7.4 (bản v3: bo 20, padding 6, mục cao 36 bo 10), `shadow-overlay`; icon 16.
- **Mục trong menu:**
  1. Dòng đầu (không bấm được): họ tên `type-body font-medium` + email `type-footnote text-fg-subtlest`, rồi đường chia 1px
  2. "Hồ sơ" ✎ (icon `UserRound`) → `/profile`
  3. *(Chỉ dưới 768, thêm 01/12)* Nút đổi ngôn ngữ: `design_system/screens/i18n.md` T2 (DS 7.20)
  4. "Đăng xuất" (C4 1c, icon `LogOut`) → A4, xoá phiên phía client, chuyển về `/login` (BR-12)
- **Trạng thái:** chưa tải xong hồ sơ thì avatar hiện icon `UserRound`. Đăng xuất lỗi mạng vẫn xoá phiên phía client và về `/login`.
- **Đường chuyển khu (BR-15):** ADMIN có mục "Khu quản trị" / "Khu người dùng" ở cuối sidebar (từ 768); dưới 768, khu người dùng có icon button "Khu quản trị" trên thanh trên, khu quản trị có mục "Khu người dùng" trong drawer.

## S4. Hồ sơ

- **Mục đích:** sửa họ tên, ảnh đại diện; đổi mật khẩu (BR-16, BR-17).
- **Bố cục desktop (khuôn Biểu mẫu, DS2-14):** page header có nút quay lại (về `/`; ADMIN cũng về `/`) và tiêu đề "Hồ sơ" ✎ `type-page-title`; bên phải là nút đổi ngôn ngữ và chuông của khung trang (v3). Dưới đó một cột rộng tối đa 720, căn trái theo nội dung, hai card xếp dọc cách nhau 24:
  1. **Card "Thông tin cá nhân"** ✎ (tiêu đề card `type-section`):
     - Khối ảnh: `Avatar` 48 (cỡ lớn nhất của DS 7.18) + nút "Đổi ảnh" ✎ Tertiary Gray M (nút viền, Figma U10), mở chọn tệp `accept="image/jpeg,image/png"`. Lỗi ảnh hiện dưới khối ảnh.
     - Ô Họ tên.
     - Email: ô chỉ đọc (v3: nền `bg-field`, không viền, chữ `text-fg-subtle`), nhãn "Email".
     - Vùng lỗi chung.
     - Footer căn phải: "Lưu thay đổi" ✎, Primary (nút Primary duy nhất của màn).
  2. **Card "Đổi mật khẩu"** (chỉ hiện khi `hasPassword = true`, BR-17, OQ-27): ô Mật khẩu hiện tại (`current-password`), Mật khẩu mới (`new-password`, dòng gợi ý như S2), Xác nhận mật khẩu mới (`new-password`); vùng lỗi chung; footer căn phải: "Đổi mật khẩu", Tertiary Gray (nút viền, Figma U10; DS mục 1: một màn chỉ một Primary).
  - Các ô trong card cách nhau 20 (DS 8 "Thêm/sửa cây, hồ sơ").
- **Bố cục mobile (< 768, Figma M12):** page header như desktop; hai card rộng hết, padding 20; nút ở footer là L rộng hết. Nội dung chừa chỗ để dock không che nút cuối trang.
- **Ảnh đại diện:** chọn ảnh → kiểm tra JPG/PNG ≤ 10 MB ở client (`lib/device`), nén như ảnh lá (TD-17), hiện xem trước ngay; chỉ gửi khi bấm "Lưu thay đổi".
- **Hành động:**
  - "Lưu thay đổi" → U2. Thành công: cập nhật avatar trên thanh trên, toast `success` ✎ "Đã cập nhật hồ sơ".
  - "Đổi mật khẩu" → U3. Thành công: xoá 3 ô, toast `success` ✎ "Đã đổi mật khẩu".
- **Trạng thái:**

  | Trạng thái | Thể hiện | Câu |
  |---|---|---|
  | Đang tải | Skeleton hình hai card (`PageSkeleton`) | — |
  | Lỗi tải | `ErrorState` (minh hoạ `error.png` 80) trong khung trang, nút Secondary Gray "Thử lại" | `message` của lỗi |
  | Đang gửi | Nút của card đang gửi ở trạng thái đang xử lý | — |
  | Lỗi trường | Dưới ô, giữ dữ liệu | Câu theo trường (OQ-32) |
  | Ảnh sai định dạng hoặc quá lớn | Dưới khối ảnh, `type-footnote text-fg-danger` | "Chỉ hỗ trợ ảnh JPG, PNG, dung lượng tối đa 10 MB" |
  | Mật khẩu hiện tại sai | Dưới ô Mật khẩu hiện tại | ✎ "Mật khẩu hiện tại không đúng" (OQ-33) |
  | Mất mạng | `OfflineBanner`; gửi thì lỗi chung trong card | Câu OQ-30 |
  | Rỗng | Không áp dụng | — |

## Màn dùng chung (không thuộc specs nào, giao cho `auth` ở U2)

| Màn | File | Thể hiện (DS 7.14, 5.2) | Câu |
|---|---|---|---|
| Trang không tồn tại | `app/not-found.tsx` | Nền `canvas`, `EmptyState` cả trang: minh hoạ `not-found.png` 160, câu chính, nút Primary. Bọc `RequireAuth`: chưa đăng nhập thì chuyển tới `/login` như mọi trang khác (BR-01, Dương chốt 29/11) | "Không tìm thấy trang." · nút "Về trang chủ" (OQ-30, chờ duyệt) |
| Lỗi không lường trước | `app/error.tsx` | Nền `canvas`, `ErrorState` giữa vùng nội dung, nút "Thử lại" | "Đã có lỗi xảy ra, vui lòng thử lại sau" (`CLIENT_ERRORS.INTERNAL_ERROR`, OQ-29) |
| Không có quyền (USER mở trang quản trị) | `lib/auth/require-auth.tsx` | Nền `canvas`, `EmptyState` cả trang; DS 5.2 không có minh hoạ riêng nên dùng phương án dự phòng: icon `ShieldAlert` trong ô tròn 64; nút Primary | "Bạn không có quyền truy cập trang này." · "Về trang chủ" (OQ-30) |
| Đang kiểm tra phiên (mọi trang cần đăng nhập) | `lib/auth/require-auth.tsx` | Nền `canvas`, `PageSkeleton` với padding khung trang (16 / 24 / 32) | Nhãn ẩn "Đang kiểm tra phiên đăng nhập" |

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
Trang có khung app ── menu tài khoản ──► S3 ── "Hồ sơ" ──► S4 ── quay lại ──► /
                                            └─ "Đăng xuất" ──► S1
```

## Checklist (DS mục 11)

Áp cho S1, S2, S4, menu S3 và các màn dùng chung:

- Chỉ dùng token Semantic (trừ logo Google), chữ theo DS 3.3.
- Tối đa 1 nút Primary mỗi màn.
- Trạng thái có cả màu lẫn chữ.
- Icon button có `aria-label` và tooltip; focus nhìn thấy được.
- Có đủ loading, rỗng, lỗi, mất mạng.
- Không vỡ ở 1440, 1280, 1024, 768, 390, 360.
- Dock không che nút cuối trang (S4).
- Chụp 1440 và 390 vào `docs/ui_v3/auth/` (đợt v3; bản v2 ở `docs/auth/evidence/ui-v2/`).

## Quyết định khi chuyển sang DS v2 (Dương chốt 26/11)

1. **DS2-17:** S1 giữ nút Google trước, form sau (BR-02, C4 UC01 bước 2). Tiêu đề S1, S2 dùng `type-h3`.
2. **S4 hai form:** "Lưu thay đổi" là Primary; "Đổi mật khẩu" là Secondary Gray.
3. **Ảnh đại diện S4:** 48 (DS 7.18), bỏ cỡ 84.
4. **Màn "Không có quyền":** phương án dự phòng của DS 5.2 (icon `ShieldAlert` trong ô tròn 64).
5. **Logo trên khuôn Xác thực:** nằm trong card, theo DS 8. Logo do từng màn S1, S2 vẽ (S2 có nút quay lại ở trên logo), `FormShell` chỉ còn khung card.
6. **`specs_auth.md` mục 5** còn tả khuôn "Biểu mẫu (nền trắng, một cột)" theo design/06 cũ. Bố cục theo DS (DS2-09); specs giữ nguyên vì đợt này không đổi specs.

## Thay đổi khi chuyển sang DS v3 (10/12, V2 `auth`)

> **Chữ theo DS3-13 (10/12):** Google Sans Flex, độ đậm 400 / 500 / 600; tên lớp trong file đã đổi theo bảng quy đổi ở `docs/ui_v3_migration.md` mục 7.7, trừ các ghi chú lịch sử "(v2…)", "(bản 2.1…)".

1. **S1, S2 hai card** (Figma A1, A2): card form + ô ảnh từ 1024; dưới 1024 một cột, S1 có dải ảnh trên card (M9). Ô ảnh dùng lại ảnh và hai câu của hero trang chủ, không có câu mới. Đây là một điểm Claude tự thêm khi vẽ (`docs/ui_v3_migration.md` mục 2.2); bỏ thì xoá `AuthPhoto` trong `components/auth/auth-card.tsx`.
2. **Logo** là ô vuông bo 10 (Figma), không phải hình tròn như bản V1.
3. **S4:** "Đổi ảnh", "Đổi mật khẩu" là nút viền (Tertiary Gray); ô Email chỉ đọc nền chìm không viền.
4. **S3:** menu tài khoản ở đáy sidebar (DS3-05).
