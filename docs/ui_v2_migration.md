# Chuyển giao diện sang Design system Web v2

> **Mở đầu mọi phiên U1, U2, U3 bằng file này.** Nguồn sự thật về giao diện: `design_system/DESIGN_SYSTEM_WEB.md` (gọi tắt **DS**). Mô tả màn hình: `design_system/screens/<feature>.md` (DS2-05, đã chuyển vào repo ngày 26/11). Prompt từng giai đoạn: `design_system/PROMPT_claude_code.md`.
> Đợt này **chỉ đổi giao diện**: không đổi nghiệp vụ, API, route, luồng, phân quyền hay câu chữ trong specs.
> Lập 26/11/2026 ở phiên U0 · Người duyệt: Nguyễn Tùng Dương.

## 1. Quyết định đã chốt (26/11)

### 1.1 Câu hỏi mở của DS (mục 13)

| # | Quyết định |
|---|---|
| DS2-01 | Giữ **Be Vietnam Pro** |
| DS2-02 | **Không dùng top nav. Dùng sidebar trái** có thể thu gọn (chỉ icon) hoặc mở rộng (icon + tên), giữ tinh thần dock đen hiện tại nhưng làm lại cho web. Quy cách ở mục 1.3. Không hợp thì đổi sang top nav sau |
| DS2-03 | **Được dùng** (Dương chốt 26/11). Dùng minh hoạ của DS 5.2 khi cần; `assets/empty-states/` và `frontend/public/empty-states/` được đưa vào git. Kiểu dự phòng (icon trong ô tròn 64) vẫn giữ cho chỗ không có minh hoạ phù hợp |
| DS2-04 | Không đưa `design_system/ref/` vào git. Đã thêm vào `.gitignore` |
| DS2-05 | Chuyển ngay: `../design/screens/*.md` → `design_system/screens/` (26/11). `../design/` chỉ còn giá trị lịch sử |
| DS2-06 | Tên tạm **Mambotanic**, logo tạm do Claude vẽ (U1: `components/ds/logo.tsx`, tên ở `lib/brand.ts`). Tên chính thức chốt sau |

### 1.2 Mâu thuẫn đã xử lý (Dương duyệt theo đề xuất ở U0)

| # | Chỗ lệch | Chốt |
|---|---|---|
| M1 | DS 2.4 xếp "Chưa xác định" vào `neutral`; OQ-40 đã chốt `watch` | Giữ ánh xạ cũ, chỉ đổi tên tone: `healthy` → `success`, `watch` → `warning`, `severe` → `danger`, `info` → `info`. "Chưa xác định" là `warning`; "Nguy hại thấp", "Nháp" là `info`; "Công khai", "Hiển thị" là `success`; "Ẩn" là `warning` |
| M2 | DS 7.14 chỉ cho một hành động; `my_plants` BR-12 có hai | Specs thắng: Primary + Secondary Gray |
| M3 | Câu chữ ở DS §8 khác câu đã chốt | Giữ câu đã chốt: "Chẩn đoán cây của bạn" (OQ-38), "Hướng xử lý" (OQ-40), "Đánh dấu tất cả đã đọc", "Chỉnh sửa", "Dòng thời gian", "Lịch nhắc" (OQ-51), "Đã chọn {n}" (OQ-44); chi tiết bệnh đủ 4 mục BR-06, có "nhóm tác nhân" và "Các bệnh liên quan" |
| M4 | DS §8: Primary của màn kết quả là "Lưu vào cây trồng của tôi" | Giữ nút chính theo dạng kết quả như `screens/diagnosis.md` S5; hàng nút lên page header; "Lưu vào cây trồng của tôi" là Secondary Brand |
| M8 | Khuôn Biểu mẫu của DS là một card 720 | Form cây → card 720. Form bệnh (`catalog` S2) giữ lưới 8 + 4 có card "Xuất bản" |
| M9 | Điều hướng khu quản trị | Menu: "Dashboard", nhóm "Danh mục" gồm "Danh mục bệnh", "Danh mục loại cây", "Nhãn mô hình". Bỏ mục "Khu người dùng" khỏi menu, thay bằng lối chuyển khu ở cuối sidebar. `catalog-nav` bỏ ở U2 `catalog`. Route giữ nguyên |
| M10 | Chấm chưa đọc của thông báo: DS `info`, screens oliu | Theo DS (`bg-indicator-info`) |
| M11 | `/profile`: DS khuôn Biểu mẫu, screens khuôn Chi tiết | Theo DS: Biểu mẫu 720, có nút quay lại |
| M12 | Lưới: chẩn đoán 8 + 4, thư viện 4/3/2/1 cột | Bố cục theo DS. Riêng mobile của `/diagnose` giữ "Chụp ảnh" là nút chính như screens |

**Còn mở, chốt ở phiên U2 của feature tương ứng:**

| # | Câu hỏi | Feature |
|---|---|---|
| M5 | Chi tiết cây: (a) một trang cuộn, lưới 8 + 4; hay (b) tabs gạch chân với nhãn đã chốt ("Dòng thời gian", "Lịch nhắc") | my_plants |
| M6 | Đăng nhập: thứ tự (form trước rồi Google như DS, hay Google trước như screens); tiêu đề `type-h1` (DS 3.3) hay `type-h3` (DS §8) | auth |
| M7 | Thanh chọn nhiều của lịch sử: trên bảng (DS 7.10) hay dính đáy (screens) | history |

### 1.3 Quy cách sidebar (DS2-02, thay cho DS 6.2 và 6.3)

| Phần | Quy cách |
|---|---|
| Khung | Trái, dính, cao hết màn, nền `surface-inverse`. Rộng **240** khi mở, **64** khi thu (token `--size-sidemenu`, `--size-sidemenu-collapsed`). Nội dung bên phải có padding theo DS 6.4 |
| Mặc định | Chưa chọn thì ≥ 1280 mở, 768–1279 thu. Nút thu/mở ở cuối sidebar; lựa chọn lưu ở trình duyệt (chỉ là tiện ích, đọc lỗi thì về mặc định) |
| Đầu sidebar | Logo (ô 28 bo 8 nền `bg-highlight`) + "Mambotanic" `type-title`. Khu quản trị thêm tag "Quản trị" (`bg-highlight`). Thu gọn thì chỉ còn ô logo |
| Mục điều hướng | Cao 40, bo 8, icon 20 + chữ `type-body font-medium`, cách nhau 2. Nghỉ `text-inverse-subtle`; hover `surface-inverse-hover`; đang chọn `surface-inverse-hover` + chữ `text-inverse` + icon olive-400; focus `focus-inverse`. Thu gọn: chỉ icon, có tooltip tên |
| Nhóm mục | Nhãn `type-footnote font-medium text-inverse-subtle`. Thu gọn: thay bằng vạch ngăn |
| Cuối sidebar | Lối chuyển khu (ADMIN: "Khu quản trị" ↔ "Khu người dùng"), nút thu/mở |
| Thanh trên vùng nội dung (≥ 768) | **Dương chốt 26/11:** thông báo và avatar ở góc trên phải. Thanh cao 56, nền `canvas`, dính trên cùng, không kẻ viền; bên phải là chuông (icon button M, badge `bg-indicator-danger`, tối đa "99+") và menu tài khoản (avatar 32 + tên `type-body font-medium` + `ChevronDown` 16 → "Hồ sơ", "Đăng xuất"). Page header và nội dung nằm dưới thanh này |
| Mobile (< 768) | Thanh trên cao 56 nền `surface-inverse`: logo, chuông, avatar. Khu người dùng: dock nổi ở đáy (DS 6.2). Khu quản trị: nút `Menu` mở sidebar dạng drawer trái |
| Page header | Trong vùng nội dung, theo DS 6.5 (nút quay lại, tiêu đề `type-h3`, nhóm hành động) |

### 1.4 Việc ngoài DS (R1–R6)

| # | Chốt |
|---|---|
| R1 | **Đã sửa 26/11** (Dương cho phép): `fe-coding-rules.md`, `technical_overview.md`, `project_overview.md`, `docs/README.md`, `docs/build_prompts.md` (prompt build feature), `docs/_templates/design_template.md`, `docs/_shared/open_questions.md` (TD-11 và ghi chú đầu file), skill `gen-docs`, `cross-check`, `feature-dev`, `review-code` đều trỏ sang `design_system/`. Nhãn nguồn `design/xx` của các quyết định cũ giữ nguyên để truy vết |
| R2 | `frontend/CLAUDE.md` chỉ ghi đường dẫn DS, không nạp tự động (`@`) để tiết kiệm ngữ cảnh |
| R3 | Kiểm tra frontend bằng `npm run lint`, `typecheck`, `build`. Frontend chưa có test runner, `next.config.ts` chưa bật `output: "export"` |
| R4 | Chụp màn: trang không cần đăng nhập (`/dev/*`, `/login`) chụp bằng Chrome có sẵn trên máy qua DevTools Protocol (giả lập đúng bề rộng, kể cả < 500), không thêm thư viện. Trang của feature cần đăng nhập: **chưa chốt** cách chụp |
| R5 | `themeColor` = `#282828` (cùng màu sidebar và thanh trên mobile) |
| R6 | DS 7.19 ghi TD-34 "đã chốt", thực tế TD-34 còn chờ duyệt. Xử lý khi làm `dashboard` |

## 2. Bảng khoảng cách (rà soát U0, 26/11)

### 2.1 CSS gốc

| File | Hiện tại | Lệch so với DS 10 |
|---|---|---|
| `styles/tokens.css` | Primitive `neutral/olive/hazel/sage/red/sky`, semantic `--text-primary…`, `--type-*`, `--r-*` 8–32, control 44/52/64, seam/notch, 4 sọc, chuyển động 150/240/400 | Thay toàn bộ. Tên trùng mà đổi giá trị: `--olive-*`, `--hazel-*`, `--sky-*`, `--surface-sunken`, `--dur-*`, `--z-dock`, `--radius` (24 → 8); `--font-sans`, `--ease-standard` đặt ở `:root` va tên biến Tailwind |
| `styles/components.css` | 634 dòng, khoảng 45 class BEM | DS bỏ hết. U1 giữ làm legacy, U3 xoá |
| `app/globals.css` | `@theme inline` màu cũ, bo góc 8/12/16/24/32, 16 `@utility` cũ | Thay theo 10.2. `--color-line` đổi `#E6E6E6` → `#D5D5D5` |
| `app/layout.tsx` | Be Vietnam Pro 300–600, `latin` + `vietnamese`, `lang="vi"` | Khớp 3.1. Lệch `themeColor` |

### 2.2 Component cũ → mới

| Hiện có | Thành | Nơi dùng (số file) |
|---|---|---|
| `ui/button` (variant cũ: `default`, `secondary` 38, `ghost` 8, `outline` 2, `destructive`, `accent`, `link`; size `sm` 23, `lg`, `icon`, `icon-sm`) | 7 kiểu + Negative, cỡ S/M/L | ~35 |
| `ds/dock`, `layout/app-topbar` | `layout/sidebar`, `layout/mobile-bar`, `ds/mobile-dock`, `ds/page-header` | `page-shells` |
| `layout/page-shells` | Giữ props, đổi khung | 26 route |
| `ds/card-stack` | `ui/card` | 30 |
| `ds/filter-chips` | `ds/filter-chip`, `ds/segmented` | 9 |
| `health-status`, `result-status`, `severity-pill`, `publish-status` | `ds/status-tag` (giữ ánh xạ nhãn trong từng file) | 18 |
| `stat-row`, `admin-table`, `pagination` | `ds/info-row`, `ds/kpi`, `ui/table`, `ds/pagination` | catalog, diagnosis, dev |
| `field`, `select-field`, `search-field`, `switch` | `ui/field`, `ui/input`, `ui/select`, `ds/search-field`, `ui/switch` | auth, catalog, plants, history, library |
| `sheet`, `confirm-dialog` | `ui/dialog`, `ui/alert-dialog`, `ui/sheet` | plants, catalog, history |
| `toast`, `image-dropzone`, `image-picker`, `states/*` | Giữ API, đổi giao diện | gần như mọi feature |
| `avatar`, `cover-image` | DS 10.4 không nhắc: giữ, chỉnh theo 7.18 và 5.3 | auth, layout, 5 feature |

Component shadcn cần thêm (registry `base-nova`, kiểm tra 26/11): card, table, input, textarea, field (+ label, separator), select, switch, checkbox, radio-group, dialog, alert-dialog, sheet, tooltip, dropdown-menu, popover, tabs, skeleton. **Chỉ phụ thuộc `cn` và `@base-ui/react`, đều đã có. Không thêm dependency.**

### 2.3 Số chỗ dùng class cũ (grep 26/11, trước U1)

| Nhóm | auth | library | diagnosis | history | my_plants | catalog | dashboard | ds | layout | dev | Tổng |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `text-ink*`, `text-olive` | 6 | 6 | 10 | 4 | 13 | 10 | 0 | 11 | 1 | 5 | 66 |
| Nền, viền, trạng thái, `border-dashed` | 6 | 6 | 4 | 5 | 14 | 9 | 0 | 9 | 7 | 3 | 63 |
| Bo góc, `shadow-float/sheet` | 0 | 13 | 5 | 5 | 14 | 9 | 0 | 5 | 3 | 2 | 56 |
| `type-*` cũ | 9 | 16 | 31 | 11 | 27 | 27 | 0 | 16 | 5 | 12 | 154 |
| Class BEM của `components.css` | 3 | 3 | 16 | 9 | 31 | 41 | 0 | 56 | 8 | 19 | 186 |
| `var(--token cũ)` trong TSX | 0 | 5 | 20 | 5 | 6 | 8 | 0 | 9 | 12 | 3 | 68 |
| **Tổng** | 24 | 49 | 86 | 39 | 105 | 104 | 0 | 106 | 36 | 44 | **593** |

Không có class màu mặc định của Tailwind, `font-semibold`, cỡ 11 hay 13.

### 2.4 Route → khuôn (DS 6.6) → công thức (DS 8)

| Route | Khuôn mới | Feature |
|---|---|---|
| `/login`, `/register` | Xác thực | auth |
| `/profile` | Biểu mẫu (M11) | auth (AUTH-04) |
| `/`, `/library`, `/library/detail` | Tổng quan, Danh sách, Chi tiết | disease_library |
| `/diagnose`, `/diagnose/result` | Tác vụ (camera: Chụp ảnh), Chi tiết | diagnosis |
| `/history`, `/history/detail` | Danh sách, Chi tiết | history |
| `/plants`, `/plants/detail`, `/plants/new`, `/plants/edit` | Danh sách, Chi tiết, Biểu mẫu | my_plants |
| `/notifications`, chuông | Danh sách | my_plants (NOTI, OQ-16) |
| `/admin/catalog/**` | Danh sách, Biểu mẫu (khu quản trị) | catalog |
| `/admin` | Tổng quan (khu quản trị) | dashboard |
| `not-found`, `error` | EmptyState cả trang (7.14) | Không thuộc specs; câu chữ ghi tạm ở `screens/auth.md` mục "Chung" (OQ-30). Làm cùng `auth` |

## 3. Kế hoạch

### U1 · Nền móng (1 phiên)

- **File:**
  - `styles/tokens.css` (10.1), `styles/legacy.css` (mới), `app/globals.css` (10.2, khối reset để chú thích), `app/layout.tsx`
  - `public/empty-states/*.png`
  - `components/ui/*`, `components/ds/*`
  - `components/layout/*` (sidebar thay top nav, DS2-02)
  - `lib/navigation.ts` (M9), `lib/brand.ts`
  - `app/dev/*`
- **Rủi ro:**
  - Mọi màn đổi cùng lúc. Màn chưa chuyển sẽ nửa cũ nửa mới suốt U2.
  - Primitive trùng tên: `legacy.css` ghim mã màu cũ cho token ngữ nghĩa cũ.
  - Biến tự tham chiếu trong `@theme inline`.
  - Nút cao 52 → 32/40.
  - Mốc dock 1024 → 768.
  - Toast lên góc trên phải: kiểm "Hoàn tác" 5 giây.
- **Kiểm tra:**
  - lint, typecheck, build;
  - `/dev/design-check` so DS từng mục;
  - mở mọi route ở 1440, 1024, 768, 390;
  - grep component mới không có mã màu thô hay primitive.

### U2 · Mỗi feature một phiên

Bước 1 sửa `design_system/screens/<feature>.md`, chờ duyệt; bước 2 code; bước 3 kiểm tra.

| Feature | File chính | Lưu ý |
|---|---|---|
| auth | `components/auth/*`, `profile/*`, `app/(auth)/*`, `profile`, `app/not-found.tsx`, `app/error.tsx` | M6 |
| disease_library | `components/library/*`, `app/(user)/page.tsx`, `library/*` | Lưới 4/3/2/1, "Xem thêm" 20 thẻ |
| diagnosis | `components/diagnosis/*`, `diagnose/*` | 20 chỗ `var()` thô; `result-cards` dùng chung với history S2 |
| history | `components/history/*`, `history/*` | Nhóm theo card → bảng có hàng nhóm; M7 |
| my_plants | `components/plants/*`, `notifications/*` | Nhiều chỗ nhất; M5; dialog H1–H6 |
| catalog | `components/catalog/*`, `admin/catalog/*` | Bỏ `catalog-nav` (M9); bảng `ui/table` |
| dashboard | Chỉ `design_system/screens/dashboard.md` | Chưa build, docs DRAFT |

Kiểm chung: grep không còn class cũ trong file của feature, checklist DS 11, lint/typecheck/build, `/review-code`, chụp 1440 và 390 vào `docs/<feature>/evidence/ui-v2/`.

### U3 · Dọn dẹp

- **File:** xoá `legacy.css`, `components.css`, wrapper tạm (mục 5), alias variant của Button; bật `--color-*: initial`.
- **Rủi ro:** class màu ngoài token mất CSS mà build không báo lỗi → grep trước, so ảnh trước và sau.
- **Kiểm tra:** grep theo DS 10.4, build, `/review-code`, `/cross-check`.

## 4. Tiến độ

| Giai đoạn / feature | Trạng thái | Phiên | Ghi chú | Wrapper tạm còn giữ |
|---|---|---|---|---|
| U0 · Rà soát, chốt kế hoạch | Xong | 26/11 | Tài liệu điều phối đã cập nhật | — |
| U1 · Nền móng | Xong, chờ Dương xem | 26/11 | lint, typecheck, build qua; chụp `/dev/*` và `/login` ở 1440, 1024, 768, 390, 360 (mục 7). Đã chuyển thông báo và avatar lên góc trên phải vùng nội dung theo góp ý cùng ngày | xem mục 5 |
| U2 · auth | Chưa làm | | M6 | |
| U2 · disease_library | Chưa làm | | | |
| U2 · diagnosis | Chưa làm | | | |
| U2 · history | Chưa làm | | M7 | |
| U2 · my_plants | Chưa làm | | M5 | |
| U2 · catalog | Chưa làm | | M9: bỏ `catalog-nav` | |
| U2 · dashboard | Chưa làm | | Chỉ sửa screens | |
| U3 · Dọn dẹp | Chưa làm | | | |

## 5. Wrapper tạm (xoá ở U3)

Giữ để màn chưa chuyển chạy tiếp. Code mới không dùng các tên trong cột "Wrapper". U2 của feature nào thì thay ở feature đó; U3 xoá khi không còn nơi dùng.

| Wrapper | Vẽ bằng | Thay bằng (code mới) |
|---|---|---|
| `ui/button`: variant `default`, `secondary`, `outline`, `ghost`, `destructive`, `accent`; size `default` | Kiểu DS tương ứng: `primary`, `secondary-gray`, `tertiary-gray`, `text`, `primary-negative`, `secondary-brand`; cỡ `md` | Tên kiểu DS 7.1; cỡ `sm`/`md`/`lg`, `icon-sm`/`icon`/`icon-lg` |
| `ds/card-stack`: `Card` (`variant`, `notch`), `CardStack` (`background`) | `ui/card`, bỏ seam/notch; `CardStack` là lưới cách 16/24 | `@/components/ui/card` |
| `ds/health-status`: `StatusPill`, kiểu `StatusTone` (`healthy`/`watch`/`severe`/`info`) | `ds/status-tag`, đổi tên tone theo DS2-07 | `StatusTag` + `Tone`; bảng nhãn trong `lib/diagnosis/text.ts`, `lib/catalog/text.ts`, `lib/library/text.ts` đổi sang tên tone mới ở U2 |
| `ds/filter-chips`: `FilterChips` | `ds/filter-chip` (`FilterChipGroup`) | `FilterChipGroup`; 2–4 lựa chọn loại trừ nhau dùng `Segmented` |
| `ds/stat-row`: `StatRow` | Vẽ lại theo DS 5.1, 7.18 | `InfoRow`, `Kpi` |
| `ds/admin-table`: `AdminTable` | Bộ chọn con theo DS 7.10 | `@/components/ui/table` |
| `ds/field`: `TextField`, `PasswordField`, `FormError` | `ui/field`, lớp ô nhập của `ui/input`, `ds/alert` | Giữ được lâu dài (API gọn cho form có nhãn); có thể dùng thẳng `ui/field` + `ui/input` |
| `ds/select-field`: `SelectField` | `select` gốc, kiểu ô nhập DS | `ui/select` khi cần panel DS 7.4 |
| `ds/switch`: `SwitchField` | `ui/switch` (40 × 22) | Giữ được; nhãn đã ở bên phải |
| `ds/sheet`: `Sheet`; `ds/confirm-dialog`: `ConfirmDialog` | Modal 520/440, sheet đáy trên mobile | `ui/dialog`, `ui/alert-dialog`; giữ được nếu thấy gọn |
| `ds/confidence-meter`: `ProgressMeter` | `ds/progress` chạy lặp | `Progress` |
| `ds/states/skeleton`: `Skeleton`, `PageSkeleton` | `ui/skeleton` | `@/components/ui/skeleton`; `PageSkeleton` giữ |
| `layout/page-shells`: prop `layout` của `UserPageShell` | Không còn tác dụng (mọi khuôn cùng nền canvas) | Bỏ prop ở U2 từng feature |
| `styles/legacy.css`, `styles/components.css` | — | Xoá ở U3 |

**Đã xoá ở U1** (không còn nơi dùng): `components/ds/dock.tsx`, `components/layout/app-topbar.tsx`.

**Thành phần mới ở U1:**
- `components/ui/`: `card`, `table`, `input`, `textarea`, `label`, `separator`, `field`, `select`, `switch`, `checkbox`, `radio-group`, `dialog`, `alert-dialog`, `sheet`, `tooltip`, `dropdown-menu`, `popover`, `tabs`, `skeleton`. Viết theo registry `base-nova` của shadcn (tải bằng `shadcn view`), chỉnh theo DS mục 7. **Không chạy `shadcn add`**, không thêm dependency.
- `components/ds/`: `status-tag` (`StatusTag`, `Tag`, `CountBadge`, `Dot`), `filter-chip`, `segmented`, `info-row`, `kpi`, `page-header`, `icon-button`, `spinner`, `progress`, `alert`, `logo`, `mobile-dock`, `states/illustrations`.
- `components/layout/`: `sidebar`, `sidebar-state`, `nav-link`, `content-bar`, `mobile-bar`. `lib/brand.ts`.

**Thay đổi ở component dùng chung mà màn cũ sẽ thấy ngay:**
- Khung app: sidebar trái (điều hướng, lối chuyển khu, nút thu/mở), thanh trên vùng nội dung có chuông và menu tài khoản ở góc phải, page header nằm dưới thanh này. Tất cả thay thanh đầu trang cũ.
- Màu trạng thái theo tone mới.
- Nút cao 32/40 thay cho 52.
- Card bo 12 có viền.
- Toast ở góc trên phải, tự ẩn sau 4 giây.
- `EmptyState`, `ErrorState`, `OfflineBanner` theo DS 7.12–7.14.

**Ghi chú cài đặt:**
- **Lệch nhỏ so với DS:**
  - Nền avatar chưa có ảnh: DS ghi gray-600 nhưng chưa có token Semantic, nên tạm dùng `surface-inverse-hover` (gray-700).
  - `app/globals.css` thêm 3 animation (`animate-skeleton`, `animate-progress`, `animate-spinner`) mà DS 7.15 mô tả nhưng khối 10.2 chưa có.
  - `tokens.css` thêm `--size-sidemenu-collapsed: 64px` (DS2-02).
- **`notify()`** có thêm tuỳ chọn `tone`. Nơi gọi cũ chưa truyền `tone`, nên toast lỗi vẫn tự ẩn sau 4 giây. DS 7.13 muốn lỗi không tự ẩn: U2 thêm `tone: "danger"` ở nơi báo lỗi.
- **`ui/select`:** truyền `items` cho `Select` để ô hiện nhãn thay vì giá trị.
- **`EmptyState`:** nơi gọi cũ chỉ có `icon`, nên đang dùng phương án dự phòng (icon trong ô tròn 64). U2 chọn đúng minh hoạ theo DS 5.2 qua prop `illustration`.
- **Dấu `*` bắt buộc:** `TextField` tự hiện `*` khi có `required`. Hiện chưa nơi nào truyền `required`.

## 6. Chữ Claude soạn trong đợt chuyển (✎)

Dương duyệt toàn bộ bảng dưới ngày 26/11.

| Chỗ | Câu | Ghi chú |
|---|---|---|
| Sidebar, nút thu/mở | "Thu gọn thanh bên" · "Mở rộng thanh bên" | DS2-02 |
| Sidebar, tên vùng điều hướng (trình đọc màn hình) | "Điều hướng chính" · "Điều hướng quản trị" | Hai câu này đã có ở bản cũ |
| Sidebar khu quản trị | Tag "Quản trị" | Câu lấy từ DS 6.3 |
| Thanh trên mobile, khu quản trị | "Mở menu" | Nút mở drawer điều hướng |
| Menu tài khoản (trình đọc màn hình) | "Tài khoản" | Đã có ở bản cũ |
| Nút đóng của modal, drawer, alert, toast | "Đóng" | Đã dùng ở `screens/diagnosis.md` |
| Lối chuyển khu | "Khu quản trị" · "Khu người dùng" | Đã có ở bản cũ (BR-15) |
| Tên sản phẩm | "Mambotanic" | Tên tạm (DS2-06) |

## 7. Kiểm tra U1 (26/11)

- `npm run lint`: qua. `npm run typecheck`: qua. `npm run build`: qua, 26 route tĩnh.
- Biên dịch `globals.css` riêng: không có biến tự tham chiếu. `--ease-standard` của theme trỏ `--easing-standard`; không sinh `--font-sans` ở `:root`.
- Grep code mới (`components/ui`, `components/ds`, `components/layout`, `app/dev`): không có mã màu thô, Primitive, class màu mặc định của Tailwind, `font-semibold`, `rounded-lg`, `transition` thiếu thời lượng token.
- **Chụp màn** bằng Chrome headless qua DevTools Protocol (script nằm ngoài repo, không thêm thư viện), có giả lập viewport đúng bề rộng:
  - `/dev/design-check`: 1440, 390.
  - `/dev/shells/user`: 1440, 1024, 768, 390, 360.
  - `/dev/shells/admin`: 1440, 390.
  - `/dev/shells/form`: 1440.
  - `/login` (bản production): 1440, 390, 360.
  - Không tràn ngang ở mọi bề rộng đã chụp.
  - Modal mở ở 1440 là hộp 520 giữa màn; ở 390 là sheet đáy.
- **Lỗi console** (lần chụp đầu; sau khi server dev nạp lại code thì lần chụp sau không còn lỗi hydration):
  - Bản production (`/login`): không có lỗi console.
  - Server dev đang chạy từ 22/11 vẫn trả SSR bản cũ cho `/dev/*`: HTML có `app-shell`, `dock dock--float`. React dựng lại phía client, nên log có lỗi hydration và cảnh báo `<script>` của `next-themes`.
  - Khởi động lại `next dev` thì hết. Cần kiểm lại sau khi khởi động lại.
- **Chưa chụp:** các trang cần đăng nhập (R4 còn mở).
- **Còn dấu vết cũ ở phần dùng chung:** `app/not-found.tsx`, `app/error.tsx`, `lib/auth/require-auth.tsx` (`bg-page`, `--gutter-mobile`). Làm ở U2 `auth`.
- **Số chỗ dùng class cũ sau U1** (cùng cách đếm ở 2.3):
  - Theo feature, không đổi: auth 24, disease_library 49, diagnosis 86, history 39, my_plants 105, catalog 104.
  - Thư mục dùng chung: số đếm còn lại chủ yếu là tên class trùng giữa bản cũ và DS v2 (`type-body`, `rounded-md`…), nay mang giá trị mới, cùng vài vai trò ARIA bị đếm nhầm. Không còn class BEM cũ.
