# Chuyển giao diện sang Design system Web v2

> **Đợt v2 đã xong 28/11/2026 (U0 → U3).** Phần đầu file là hồ sơ của đợt đó: quyết định (mục 1, quy cách sidebar mục 1.3 mà rule còn trỏ tới), kết quả kiểm tra từng feature và U3 (mục 18).
> **Đợt v2.1 đã xong 1/12/2026 (R0 → R3): mục 21.** Hồ sơ các phiên R0 → R3 nằm tại đó.
> **Mở đầu mọi phiên U1, U2, U3 bằng file này.** Nguồn sự thật về giao diện: `design_system/web/DESIGN_SYSTEM_WEB.md` (gọi tắt **DS**; chuyển vào `web/` ngày 30/11, DS2-20). Mô tả màn hình: `design_system/screens/<feature>.md` (DS2-05, đã chuyển vào repo ngày 26/11). Prompt từng giai đoạn: `design_system/web/PROMPT_v2_migration.md` (đợt v2), `design_system/web/review_v2.1/PROMPT_v2.1.md` (đợt v2.1).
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
| M4 | DS §8: Primary của màn kết quả là "Lưu vào cây trồng của tôi" | Giữ nút chính theo dạng kết quả như `screens/diagnosis.md` S5; hàng nút lên page header; "Lưu vào cây trồng của tôi" là Secondary Brand. **Thay bởi DS2-24 (30/11):** hàng nút chuyển vào card kết quả (DS 6.5 bản 2.1) |
| M8 | Khuôn Biểu mẫu của DS là một card 720 | Form cây → card 720. Form bệnh (`catalog` S2) giữ lưới 8 + 4 có card "Xuất bản" |
| M9 | Điều hướng khu quản trị | Menu: "Dashboard", nhóm "Danh mục" gồm "Danh mục bệnh", "Danh mục loại cây", "Nhãn mô hình". Bỏ mục "Khu người dùng" khỏi menu, thay bằng lối chuyển khu ở cuối sidebar. `catalog-nav` bỏ ở U2 `catalog`. Route giữ nguyên |
| M10 | Chấm chưa đọc của thông báo: DS `info`, screens oliu | Theo DS (`bg-indicator-info`) |
| M11 | `/profile`: DS khuôn Biểu mẫu, screens khuôn Chi tiết | Theo DS: Biểu mẫu 720, có nút quay lại |
| M12 | Lưới: chẩn đoán 8 + 4, thư viện 4/3/2/1 cột | Bố cục theo DS. Riêng mobile của `/diagnose` giữ "Chụp ảnh" là nút chính như screens |
| M13 | BR-14 nay 7 loại cây: bộ lọc loại cây có 8 lựa chọn, quá ngưỡng 6 chip của DS 7.7 | **Dương chốt 27/11 (DS2-19):** chip "Tất cả" + chip sổ "Chọn loại cây" mở dropdown (`FilterChipSelect`). Áp cho mọi bộ lọc loại cây: `catalog` S1, `history` S1, `disease_library` S2 (27/11, mục 16). Ô chọn bắt buộc trong form (`diagnosis` S1, form cây `my_plants`, form bệnh `catalog` S2) giữ hàng chip: dưới 768 cuộn ngang, từ 768 xuống dòng (Dương chốt 29/11, mục 19) |

**Còn mở, chốt ở phiên U2 của feature tương ứng:**

| # | Câu hỏi | Feature |
|---|---|---|
| M5 | **Đã chốt 26/11 (DS2-16):** một trang cuộn, lưới 8 + 4, không dùng tabs | my_plants |
| M6 | **Đã chốt 26/11 (DS2-17):** nút Google trước, form sau; tiêu đề `type-h3` | auth |
| M7 | **Đã chốt 26/11 (DS2-18):** từ 768 trên bảng (DS 7.10), dưới 768 dính đáy trên dock | history |

### 1.3 Quy cách sidebar (DS2-02, thay cho DS 6.2 và 6.3)

| Phần | Quy cách |
|---|---|
| Khung | *(v2.1, DS 6.5: `<aside>` là cột kéo hết chiều cao trang, phần trong `sticky top-0 h-dvh`.)* Trái, dính, cao hết màn, nền `surface-inverse`. Rộng **240** khi mở, **64** khi thu (token `--size-sidemenu`, `--size-sidemenu-collapsed`). Nội dung bên phải có padding theo DS 6.4 |
| Mặc định | Chưa chọn thì ≥ 1280 mở, 768–1279 thu. Nút thu/mở ở cuối sidebar; lựa chọn lưu ở trình duyệt (chỉ là tiện ích, đọc lỗi thì về mặc định) |
| Đầu sidebar | Logo (ô 28 bo 8 nền `bg-highlight`) + "Mambotanic" `type-title`. Khu quản trị thêm tag "Quản trị" (`bg-highlight`). Thu gọn thì chỉ còn ô logo |
| Mục điều hướng | Cao 40, bo 8, icon 20 + chữ `type-body font-medium`, cách nhau 2. Nghỉ `text-inverse-subtle`; hover `surface-inverse-hover`; đang chọn `surface-inverse-hover` + chữ `text-inverse` + icon olive-400; focus `focus-inverse`. Thu gọn: chỉ icon, có tooltip tên |
| Nhóm mục | Nhãn `type-footnote font-medium text-inverse-subtle`. Thu gọn: thay bằng vạch ngăn |
| Cuối sidebar | Lối chuyển khu (ADMIN: "Khu quản trị" ↔ "Khu người dùng"), nút thu/mở |
| Thanh trên vùng nội dung (≥ 768) | **Thay bởi DS2-24 (30/11, DS 6.5 bản 2.1):** cao 64, nền `surface`, viền dưới `border-subtlest`, breadcrumb bên trái ở màn chi tiết và khu quản trị; chuông và menu tài khoản giữ bên phải. *Bản v2:* **Dương chốt 26/11:** thông báo và avatar ở góc trên phải. Thanh cao 56, nền `canvas`, dính trên cùng, không kẻ viền; bên phải là chuông (icon button M, badge `bg-indicator-danger`, tối đa "99+") và menu tài khoản (avatar 32 + tên `type-body font-medium` + `ChevronDown` 16 → "Hồ sơ", "Đăng xuất"). Page header và nội dung nằm dưới thanh này |
| Mobile (< 768) | Thanh trên cao 56 nền `surface-inverse`: logo, chuông, avatar. Khu người dùng: dock nổi ở đáy (DS 6.2). Khu quản trị: nút `Menu` mở sidebar dạng drawer trái |
| Page header | Trong vùng nội dung, theo DS 6.5 (nút quay lại, tiêu đề `type-h3`, nhóm hành động). *v2.1: cách thanh trên 32, tiêu đề `type-page-title`, màn chi tiết không có nút (DS2-22, DS2-24)* |

### 1.4 Việc ngoài DS (R1–R6)

| # | Chốt |
|---|---|
| R1 | **Đã sửa 26/11** (Dương cho phép): `fe-coding-rules.md`, `technical_overview.md`, `project_overview.md`, `docs/README.md`, `docs/build_prompts.md` (prompt build feature), `docs/_templates/design_template.md`, `docs/_shared/open_questions.md` (TD-11 và ghi chú đầu file), skill `gen-docs`, `cross-check`, `feature-dev`, `review-code` đều trỏ sang `design_system/`. Nhãn nguồn `design/xx` của các quyết định cũ giữ nguyên để truy vết |
| R2 | `frontend/CLAUDE.md` chỉ ghi đường dẫn DS, không nạp tự động (`@`) để tiết kiệm ngữ cảnh |
| R3 | Kiểm tra frontend bằng `npm run lint`, `typecheck`, `build`. Frontend chưa có test runner, `next.config.ts` chưa bật `output: "export"` |
| R4 | Chụp màn: trang không cần đăng nhập (`/dev/*`, `/login`) chụp bằng Chrome có sẵn trên máy qua DevTools Protocol (giả lập đúng bề rộng, kể cả < 500), không thêm thư viện. Trang của feature cần đăng nhập: **chưa chốt** cách chụp |
| R5 | `themeColor` = `#282828` (cùng màu sidebar và thanh trên mobile) |
| R6 | DS 7.19 ghi TD-34 "đã chốt", thực tế TD-34 còn chờ duyệt. **Đã xử lý 27/11:** Dương duyệt TD-34 (tự vẽ SVG, không thêm thư viện), ghi ở `open_questions.md` |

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
| U2 · auth | Xong, chờ Dương xem | 26/11 | S1, S2 (khuôn Xác thực), S3, S4 (khuôn Biểu mẫu), 404, lỗi chung, không có quyền. DS2-17 đã chốt. Lint, typecheck, build qua; grep sạch; evidence ở `docs/auth/evidence/ui-v2/` (mục 9) | Không còn dùng wrapper nào. `TextField`, `PasswordField`, `FormError`, `PageSkeleton` giữ lâu dài |
| U2 · disease_library | Xong, chờ Dương xem | 26/11 | S1 `/` (Tổng quan 7 + 5), S2 `/library` (lưới 4/3/2/1), S3 chi tiết (8 + 4). Lint, typecheck, build qua; grep sạch; evidence ở `docs/disease_library/evidence/ui-v2/` (mục 10) | Không còn dùng wrapper nào. `SeverityPill` vẽ bằng `StatusTag`, tone mới |
| U2 · diagnosis | Xong, chờ Dương xem | 26/11 | S1 → S4 `/diagnose` (Tác vụ 8 + 4, card "Loại cây" cố định đầu cột trái), S2 máy ảnh (Chụp ảnh), S5 kết quả (Chi tiết 7 + 5, hàng nút ở page header, DS2-10). Lint, typecheck, build qua; grep sạch; evidence ở `docs/diagnosis/evidence/ui-v2/` (mục 11) | Không còn dùng wrapper nào. `ProgressMeter` đã xoá. `result-cards` dùng chung với `history` S2 |
| U2 · history | Xong, chờ Dương xem | 26/11 | S1 `/history` (Danh sách: một card chứa toolbar và bảng từ 1024, danh sách thẻ dưới 1024; chọn nhiều theo DS2-18), S2 chi tiết (Chi tiết 7 + 5, hàng nút ở page header), S3 xác nhận xoá. Lint, typecheck, build qua; grep sạch; evidence ở `docs/history/evidence/ui-v2/` (mục 12) | Không còn dùng wrapper nào. `ResultActions` đã xoá |
| U2 · my_plants | Xong, chờ Dương xem | 26/11 | S1 `/plants` (lưới thẻ có ảnh 3/2/1), S2, S4 (Biểu mẫu 720), S3 chi tiết (một trang 8 + 4, DS2-16), H1–H6, S5 lưu vào cây, S6 thông báo. Lint, typecheck, build qua; grep sạch; evidence ở `docs/my_plants/evidence/ui-v2/` (mục 13) | Không còn dùng wrapper nào. `card-stack`, `filter-chips`, `stat-row`, `StatusPill` chỉ còn `catalog` dùng |
| U2 · catalog | Xong, chờ Dương xem | 27/11 | S1, S4, S6 (Danh sách trong khung quản trị, bảng `ui/table`), S2 (8 + 4, DS2-11), S3 xem trước, S5 (Biểu mẫu 720). Bỏ `catalog-nav` (M9). Lint, typecheck, build qua; grep sạch; evidence ở `docs/catalog/evidence/ui-v2/`, chụp bằng dữ liệu giả lập vì chưa có tài khoản ADMIN (mục 14) | Không còn dùng wrapper nào. Sau feature này `card-stack`, `filter-chips`, `stat-row`, `admin-table`, `StatusPill` không còn nơi dùng |
| U2 · dashboard | Xong phần tài liệu, chờ Dương xem | 27/11 | Chỉ sửa `design_system/screens/dashboard.md` (feature chưa build, docs DRAFT). Trang tạm `/admin` bỏ `card-stack` (mục 15) | — |
| U3 · Dọn dẹp | Xong | 28/11 | Xoá `legacy.css`, `components.css`, 4 wrapper và các alias; bật `--color-*: initial`. Lint, typecheck, build qua; so CSS và so ảnh 42 màn với mốc (mục 18) | Không còn wrapper tạm |

## 5. Wrapper tạm (đã xoá hết ở U3, 28/11)

> Bảng dưới là hồ sơ. Kết quả U3: xoá `card-stack`, `filter-chips`, `stat-row`, `admin-table`, `StatusPill`/`StatusTone`, `Skeleton` bọc ngoài, prop `layout`, alias kiểu nút cũ, `legacy.css`, `components.css`. Giữ lâu dài (đã theo DS, không còn là wrapper): `ds/field`, `ds/select-field`, `ds/switch`, `ds/sheet`, `ds/confirm-dialog`, `PageSkeleton`.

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
| ~~`ds/confidence-meter`: `ProgressMeter`~~ | — | **Đã xoá ở U2 `diagnosis`** (chỉ feature này dùng); dùng `Progress` |
| `ds/states/skeleton`: `Skeleton`, `PageSkeleton` | `ui/skeleton` | `@/components/ui/skeleton`; `PageSkeleton` giữ |
| `layout/page-shells`: prop `layout` của `UserPageShell` | Không còn tác dụng (mọi khuôn cùng nền canvas) | Bỏ prop ở U2 từng feature |
| `styles/legacy.css`, `styles/components.css` | — | Xoá ở U3 |

**Đã xoá ở U1** (không còn nơi dùng): `components/ds/dock.tsx`, `components/layout/app-topbar.tsx`.

**Không còn nơi dùng sau U2 `catalog` (27/11), U3 xoá:** `ds/card-stack`, `ds/filter-chips`, `ds/stat-row`, `ds/admin-table`, `StatusPill` và kiểu `StatusTone` của `ds/health-status` (chỉ còn trong chính file đó).

**Thành phần mới ở U1:**
- `components/ui/`: `card`, `table`, `input`, `textarea`, `label`, `separator`, `field`, `select`, `switch`, `checkbox`, `radio-group`, `dialog`, `alert-dialog`, `sheet`, `tooltip`, `dropdown-menu`, `popover`, `tabs`, `skeleton`. Viết theo registry `base-nova` của shadcn (tải bằng `shadcn view`), chỉnh theo DS mục 7. **Không chạy `shadcn add`**, không thêm dependency.
- `components/ds/`: `status-tag` (`StatusTag`, `Tag`, `CountBadge`, `Dot`), `breadcrumb`, `filter-chip`, `segmented`, `info-row`, `kpi`, `page-header`, `icon-button`, `spinner`, `progress`, `alert`, `logo`, `mobile-dock`, `states/illustrations`.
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
| `diagnosis` S1, mô tả dưới 4 mục "Hướng dẫn chụp" | "Chỉ để một lá trong khung, lá chiếm phần lớn ảnh." · "Giữ máy yên và lấy nét vào chỗ bị bệnh." · "Chụp nơi có ánh sáng tự nhiên, tránh bóng đổ." · "Đặt lá trên nền trơn, ít chi tiết." | **Chữ tạm** (Dương 26/11: bổ sung bản thật sau), ghi ở `docs/_shared/real_data_needed.md` C6 |
| `diagnosis` S3, tên nhóm công cụ (trình đọc màn hình) | "Chỉnh ảnh" | Câu đã duyệt 22/11, trước là tiêu đề card |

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
- **Trang cần đăng nhập:** đã kiểm khu người dùng (mục 8). Khu quản trị chưa kiểm được khi đăng nhập vì tài khoản ADMIN nằm trong `backend/.env`.
- **Còn dấu vết cũ ở phần dùng chung:** `app/not-found.tsx`, `app/error.tsx`, `lib/auth/require-auth.tsx` (`bg-page`, `--gutter-mobile`). Làm ở U2 `auth`.
- **Số chỗ dùng class cũ sau U1** (cùng cách đếm ở 2.3):
  - Theo feature, không đổi: auth 24, disease_library 49, diagnosis 86, history 39, my_plants 105, catalog 104.
  - Thư mục dùng chung: số đếm còn lại chủ yếu là tên class trùng giữa bản cũ và DS v2 (`type-body`, `rounded-md`…), nay mang giá trị mới, cùng vài vai trò ARIA bị đếm nhầm. Không còn class BEM cũ.

## 8. Rà soát lại U1 theo prompt (26/11)

### 8.1 Từng mục của prompt

| Mục prompt | Kết quả |
|---|---|
| 1. Token và CSS | Đạt. `tokens.css` theo 10.1 (thêm `--size-sidemenu-collapsed`, DS2-02); `globals.css` theo 10.2, khối `--color-*: initial` còn chú thích; `legacy.css` giữ token và utility cũ không trùng tên; tên trùng theo giá trị mới. `components.css` cũ import riêng (DS 10.2 và U3 đều nhắc file này) |
| 2. Font và gốc trang | Đạt. Be Vietnam Pro 300–600, `latin` + `vietnamese`, `--font-be-vietnam`, `lang="vi"`, khoá light mode (`ThemeProvider` `forcedTheme="light"`) |
| 3. Minh hoạ | Đạt. 14 ảnh ở `frontend/public/empty-states/` |
| 4. `components/ui` | Đạt. Button 7 kiểu + Negative, `sm`/`md`/`lg`, `icon-sm`/`icon`/`icon-lg`, loading; đủ 16 component trong danh sách (thêm `label`, `separator`, `field`). Viết theo mã registry `base-nova` đã đọc qua `shadcn view` thay vì `shadcn add` (tránh `npm install` và tự sửa `globals.css`); không có dependency mới |
| 5. `components/ds` | Đạt. `status-tag` dùng chung cho 4 file trạng thái (qua `StatusPill`, giữ ánh xạ nhãn); đủ 12 component trong danh sách; `notify()` giữ API; wrapper tạm ghi ở mục 5. **Bổ sung khi rà soát:** `breadcrumb` (DS 7.18, page header cần ở khu quản trị) |
| 6. Khung app | Đạt theo quyết định đã duyệt: DS2-02 đổi top nav thành sidebar (`sidebar.tsx`, `content-bar.tsx`, `mobile-bar.tsx`), nên không có `top-nav.tsx`, `side-menu.tsx`. `mobile-dock.tsx` đặt ở `components/ds/` theo DS 10.4. `page-shells.tsx` giữ props. Menu quản trị tách ba mục con theo M9/DS2-12 (dời từ `catalog-nav`, không thêm chức năng mới) |
| 7. `/dev/design-check` | Đạt sau bổ sung: thêm ma trận trạng thái nút (nghỉ, hover, nhấn, focus bàn phím, vô hiệu, đang xử lý) cho cả 10 kiểu, và mục page header + breadcrumb |
| Lint, typecheck, test, build (static export) | Lint, typecheck, build qua. Frontend chưa có test runner (R3). **Static export:** build thử bản sao `frontend/` ở thư mục tạm với `output: "export"` (webpack, vì Turbopack không nhận `node_modules` liên kết) xuất đủ 26 route và 14 ảnh. `next.config.ts` của repo không đổi |
| Đối chiếu design-check với DS, chụp 1440 và 390 | Đạt (bảng 8.2) |
| Mở trang hiện có ở 1440, 1024, 768, 390 | Đạt cho khu người dùng (mục 8.3). Khu quản trị chỉ kiểm qua `/dev/shells/admin` |
| Cập nhật tài liệu này | Đạt |

**Sửa thêm khi rà soát:**
- Nút đang xử lý giữ màu của kiểu, chặn bấm lặp bằng `aria-disabled` + chặn sự kiện, con trỏ `wait` (DS 7.1, 5.4). Trước đó nút được vẽ như vô hiệu.
- `ConfirmDialog` dùng `loading` cho nút xác nhận.

### 8.2 Đối chiếu `/dev/design-check` với DS

| DS | Nội dung | Trên design-check | Kết quả |
|---|---|---|---|
| 2.3, 2.4 | Màu Semantic, tone trạng thái | Ô màu nền, chữ; 5 tone; 5 nhãn sức khoẻ | Khớp, ánh xạ nhãn theo DS2-07 |
| 3.3 | Thang chữ | H0 → Code | Khớp cỡ, dòng, độ đậm |
| 4.2, 4.3 | Bo góc, cỡ control | Nút S/M/L, icon S/M/L | Khớp 24/32/40; M là 40 dưới 768 |
| 6.5, 7.18 | Page header, breadcrumb | Mục "Page header" | Khớp |
| 7.1 | Nút | 10 kiểu × 3 cỡ, ma trận 6 trạng thái | Khớp |
| 7.2, 7.3 | Ô nhập, select, ngày, tìm kiếm, checkbox, radio, switch | Mục "Biểu mẫu" | Khớp; switch 40 × 22 |
| 7.4, 7.5 | Dropdown, tooltip | Mục "Lớp nổi" | Khớp (tooltip tối, 300 ms) |
| 7.6, 7.7 | Tag, badge, chip, segmented, tabs | Mục "Tag, chip, tabs" | Khớp |
| 7.8–7.10 | Card, info row, bảng, phân trang | Mục "Card, bảng" | Khớp |
| 7.11 | Modal, alert dialog, drawer, sheet | Mục "Lớp nổi" | Khớp; dưới 768 thành sheet đáy |
| 7.12–7.15 | Alert, toast, trạng thái rỗng, loading | Mục "Thông báo, trạng thái" | Khớp; toast dưới thanh trên 16 |
| 7.16 | Thanh độ tin cậy | Mục "Thông báo, trạng thái" | Khớp |
| 7.17 | Vùng tải ảnh | Mục "Biểu mẫu" | Khớp |
| 5.2 | Minh hoạ | 14 ảnh | Khớp |
| 7.19 | Biểu đồ | Chưa có | Làm khi build `dashboard` |

### 8.3 Trang thật của khu người dùng

- **Cách làm:**
  - Đăng ký một tài khoản USER thử qua API của app, trên CSDL dev local: `ui-v2-check@mambotanic.test`, mật khẩu ngẫu nhiên lưu ngoài repo. **Xoá tài khoản này khi không cần.**
  - Mở bằng Chrome qua DevTools Protocol ở 1440, 1024, 768, 390.
- **Trang đã mở:** `/`, `/diagnose`, `/history`, `/plants`, `/plants/new`, `/library`, `/library/detail?id=1`, `/notifications`, `/profile`.
- **Kết quả:**
  - 36/36 lần mở không tràn ngang, không lỗi console.
  - Sidebar hiện từ 768; dưới 768 là thanh trên + dock.
  - Thanh trên có chuông và menu tài khoản.
  - Phần nội dung bên trong vẫn là giao diện cũ (chuyển ở U2) nhưng không vỡ bố cục.
- **Ghi nhận cho U2:**
  - `/plants` rỗng có 2 nút Primary "Thêm cây": một ở page header, một ở trạng thái rỗng.
  - Ô ngày của `/history` còn kiểu viên thuốc cũ.
  - Chưa kiểm khi có dữ liệu thật (lịch sử, cây, thông báo).
- **Lỗi hydration ở `/dev/design-check` trên server dev** (`next dev` chạy từ 22/11):
  - HTML từ server vẫn có `field__label` cho `SelectField`, trong khi `components/ds/select-field.tsx` không còn class này. Server đang giữ bản SSR cũ.
  - Khởi động lại `next dev` thì hết. Các trang thật không gặp lỗi này.

## 9. U2 · auth (26/11)

- **Màn:** S1 `/login`, S2 `/register`, S3 menu tài khoản, S4 `/profile`, cùng các màn dùng chung `app/not-found.tsx`, `app/error.tsx` và `lib/auth/require-auth.tsx` (màn chờ, màn không có quyền). Mô tả ở `design_system/screens/auth.md`.
- **Quyết định (Dương chốt 26/11):**
  - DS2-17: nút Google trước, tiêu đề `type-h3`.
  - S4: "Đổi mật khẩu" là Secondary Gray.
  - Ảnh đại diện S4 cỡ 48.
  - Màn không có quyền dùng icon `ShieldAlert` (DS 5.2 dự phòng).
  - Logo nằm trong card.
- **Thay đổi ở phần dùng chung** (để feature này chạy đúng DS, ghi rõ theo prompt U2):
  - `FormShell` chỉ còn khung card. Logo do màn tự vẽ, qua `components/auth/auth-card.tsx`.
  - Prop `layout` của `UserPageShell` thành tuỳ chọn; trang đã chuyển bỏ prop này.
- **Component mới trong feature:** `components/auth/auth-card.tsx` (`AuthCardHeader`, `LabeledDivider`, `AuthSwitchLine`). Không thêm component dùng chung.
- **Kiểm tra:**
  - `npm run lint`, `npm run typecheck`, `npm run build`: qua (26 route tĩnh). Không có test runner (R3).
  - Grep file của feature: không còn class, token hay wrapper cũ của DS 10.4. Mã màu thô chỉ còn 4 màu của logo Google (ngoại lệ đã ghi).
  - Chụp bằng Chrome qua DevTools Protocol ở 1440, 1280, 1024, 768, 390, 360: không tràn ngang, không lỗi console.
  - 16 ảnh 1440 và 390 ở `docs/auth/evidence/ui-v2/`, gồm cả lỗi Google, lỗi trường, menu tài khoản đang mở, 404, không có quyền.
  - Ảnh 1440 chụp theo khung nhìn: chụp cả trang làm Chrome tạm đổi kích thước viewport và sidebar bắt đầu thu lại, chỉ là lỗi của cách chụp.
- **Checklist DS mục 11:** đạt cả 13 dòng. "Trạng thái có cả màu lẫn chữ": `auth` không có tag trạng thái; lỗi chung là alert có icon và chữ.
- **Review (theo skill `review-code`):**
  - Không có lỗi mức Chặn hay Quan trọng.
  - Ghi nhận nhỏ: `error.tsx` và `require-auth.tsx` cùng lặp lại lớp padding của khung trang (`px-4 pt-4 md:px-6 md:pt-6 lg:px-8`). Để nguyên vì hai chỗ nằm ngoài khung app.
- **Bổ sung rule** (Dương duyệt 26/11, đã ghi vào `.claude/rules/frontend/ui-design-rules.md` mục 2):
  > Nút gửi form đang chờ API dùng `loading={submitting}`, không dùng `disabled={submitting}` (DS 7.1: giữ màu và chữ, có spinner, chặn bấm lặp). `disabled` chỉ dùng khi chưa được phép gửi.
  Lý do: các feature còn lại đều có form đang dùng `disabled={submitting}`, rất dễ chép lại khi chuyển.
- **Tài khoản thử:** `ui-v2-check@mambotanic.test` (USER, CSDL dev local) dùng để chụp các màn cần đăng nhập. Xoá khi không cần.

## 10. U2 · disease_library (26/11)

- **Màn:** S1 trang chủ `/`, S2 `/library`, S3 `/library/detail?id=`. Mô tả ở `design_system/screens/disease_library.md`.
- **Quyết định (Dương chốt 26/11):**
  - S3 "Không tìm thấy dữ liệu" dùng `not-found.png`.
  - Nút "Chẩn đoán bằng hình ảnh" ở trạng thái rỗng và không có kết quả là Primary.
  - Mục nội dung S3 gộp một card.
  - S2 trên mobile dùng thẻ có ảnh, 1 cột.
  - Specs mục 5 giữ nguyên (DS2-09).
- **Thay đổi ở phần dùng chung:**
  - `ds/info-row.tsx` thêm prop `stacked` (nhãn luôn nằm trên giá trị) cho cột hẹp 4/12.
  - `SeverityPill` (thuộc feature này) vẽ bằng `StatusTag`; `SEVERITY_DISPLAY` đổi tên tone sang `info`/`warning`/`danger`, ánh xạ giữ nguyên (DS2-07). `diagnosis`, `history`, `my_plants` dùng `SeverityPill` thấy màu mới ngay, API không đổi.
  - Màn "Xem trước" của `catalog` dùng `DiseaseDetailContent` nên theo bố cục mới (OQ-58).
- **Kiểm tra:**
  - `npm run lint`, `npm run typecheck`, `npm run build`: qua. Không có test runner (R3).
  - Grep file của feature: không còn class, token, wrapper cũ; không có mã màu thô; không có nút chờ API dùng `disabled`.
  - Chụp ở 1440, 1280, 1024, 768, 390, 360: không lỗi console.
  - Lần chụp đầu phát hiện `/library` **tràn ngang dưới 768** (453/390): toolbar `flex-col` trong grid không giới hạn bề rộng tối thiểu, hàng chip không xuống dòng làm nở trang. Đã sửa bằng `grid-cols-1` (minmax(0,1fr)) + `min-w-0`; chụp lại không còn tràn.
  - 12 ảnh 1440 và 390 ở `docs/disease_library/evidence/ui-v2/`, gồm cả lọc theo loại cây, không có kết quả, không tìm thấy.
  - Dữ liệu seed chưa có ảnh bệnh nên ô ảnh hiện phương án dự phòng (`image-missing`, icon lá).
- **Checklist DS mục 11:** đạt cả 13 dòng.
- **Review (theo skill `review-code`):**
  - Không có lỗi mức Chặn hay Quan trọng.
  - Ghi nhận nhỏ: S3 vẽ nút "Chẩn đoán cây của bạn" ở 3 chỗ (cột phải ≥ 1024, card tên 768–1023, dính đáy < 768); mỗi bề rộng chỉ hiện một nút, các nút ẩn bằng `display: none` nên không lọt vào cây trợ năng.
- **Bổ sung rule** (Dương duyệt 26/11, đã ghi vào `.claude/rules/frontend/ui-design-rules.md` mục 2):
  > Khối chứa hàng cuộn ngang (chip, tab, dải ảnh) đặt trong `grid` thì grid dùng `grid-cols-1` (hoặc khối con có `min-w-0`), để nội dung không xuống dòng không nới rộng trang. Kiểm bằng `document.documentElement.scrollWidth` ở 390 và 360.
  Lý do: `history`, `catalog`, `my_plants` đều có hàng chip lọc, rất dễ lặp lỗi này.

## 11. U2 · diagnosis (26/11)

- **Màn:** S1 chọn ảnh, S2 máy ảnh, S3 chỉnh ảnh, S4 đang phân tích (`/diagnose`), S5 kết quả (`/diagnose/result?id=`). Mô tả ở `design_system/screens/diagnosis.md`, mục cuối ghi 9 quyết định.
- **Quyết định (Dương chốt 26/11):**
  - Card "Loại cây" chuyển lên S1, cố định đầu cột trái tới S4.
  - Công cụ S3: hàng nút "Xoay", "Chụp lại"; 3 thanh trượt luôn hiện.
  - "Tiếp tục" ở footer card ảnh (mobile: dính đáy).
  - Ảnh S5 khung vuông ở mọi bề rộng.
  - Chưa làm "bấm để phóng to".
  - Tag dạng kết quả đặt trên ảnh, không lặp trong card.
  - Mô tả hướng dẫn chụp dùng chữ tạm (C6).
  - Lỗi "Vui lòng chọn loại cây" cuộn tới card và focus chip đầu.
  - `SaveToPlant` đổi nút sang Secondary Brand.
- **Thay đổi ở phần dùng chung:**
  - `ds/filter-chip.tsx`: `FilterChipGroup` thêm prop `disabled`. Hover chỉ áp khi chip còn bấm được.
  - `ds/confidence-meter.tsx`: cỡ `lg` có nhãn và số `type-h4` ở trên, thanh ở dưới (DS 7.16). Cỡ `sm` giữ nguyên. Đã xoá `ProgressMeter`.
  - `ds/result-status.tsx`: vẽ bằng `StatusTag`. `RESULT_STATUS_DISPLAY` đổi tên tone sang `danger`/`success`/`warning`, ánh xạ giữ nguyên (DS2-07). Dòng lịch sử, dòng thời gian cây và bộ lọc lịch sử thấy màu mới ngay, API không đổi.
  - `ds/image-dropzone.tsx`: minh hoạ `upload.png` 80.
  - `components/diagnosis/result-cards.tsx` dùng chung với `history` S2. Chi tiết lịch sử thấy ngay card mới: tên `type-h3`, "Các khả năng khác" trong card kết quả, "Hướng xử lý" đánh số.
    - `ResultActions` (hàng nút cuối cột) chỉ còn `history` dùng. Đã đổi sang token mới; nút chính dính đáy dưới 768 thay vì dưới 1024, để không đè lên sidebar ở 768–1023.
    - `ResultSkeleton` đã theo 7 + 5. Cột trái của `history` S2 (ảnh gốc/ảnh đã chỉnh, info row) còn kiểu cũ, chuyển ở U2 `history`.
  - `components/plants/save-to-plant.tsx` (`my_plants`): chỉ đổi kiểu nút. Dòng "Đã lưu vào hồ sơ cây {tên}" còn class cũ (`type-body-sm`, `text-ink-accent`), chuyển ở U2 `my_plants`.
- **Kiểm tra:**
  - `npm run lint`, `npm run typecheck`, `npm run build` qua (26 route tĩnh). Không có test runner (R3).
  - Grep file của feature không còn class, token hay wrapper cũ. Còn 3 nhóm khớp nhưng không phải lỗi:
    - `border-dashed` của vùng tải ảnh: DS 7.17 yêu cầu.
    - `bg-neutral`: token Semantic, không phải bảng màu mặc định.
    - `disabled={busy}` ở S1: lúc đang nén ảnh, không phải lúc chờ API.
  - Chụp S1, S3, S5 ở 1440, 1280, 1024, 768, 390, 360; S2, S4 ở 1440 và 390. Không tràn ngang, không lỗi console.
  - Ở 390 và 360, cuộn xuống đáy S3 và S5: nội dung cuối kết thúc ở 700px, nút dính đáy bắt đầu ở 720px, không bị che.
  - Chụp bằng tài khoản thử và AI giả. Đã tạo 4 lượt chẩn đoán (id 514–517) để có đủ 3 dạng kết quả.
  - S2 chụp bằng camera giả của Chrome; trạng thái từ chối quyền giả lập `NotAllowedError`.
  - S4 giữ request bằng DevTools để chụp "Đang phân tích...", trạng thái quá 10 giây, rồi cắt kết nối để chụp lỗi BR-08.
  - Lỗi loại cây từ API (400 `CROP_NOT_FOUND`) giả lập bằng cách chặn request.
  - 24 ảnh 1440 và 390 ở `docs/diagnosis/evidence/ui-v2/`. Ảnh lá là hình vẽ giả.
  - Ảnh 390 chụp cả trang nên dock và nút dính đáy hiện ở vị trí màn đầu tiên.
- **Checklist DS mục 11:** đạt cả 13 dòng.
- **Review (theo skill `review-code`):**
  - **Quan trọng, đã sửa:** lỗi loại cây từ API (400) gọi `focus()` ngay sau `setState`, lúc hàng chip còn vô hiệu, nên focus không chuyển. Đã chuyển việc cuộn và focus vào `useEffect` chạy sau render. Đã kiểm lại cả hai đường (chưa chọn, API 400) ở 390 và 1440.
  - **Nhỏ, đã sửa:** nút chụp (tròn, không chữ) thiếu tooltip.
  - **Nhỏ, để lại:** S5 trên mobile, hai nút phụ ở page header xuống dòng và căn trái (DS 6.5). Nút chính có hai bản (page header từ 768, dính đáy dưới 768), bản ẩn dùng `display: none` nên không lọt vào cây trợ năng.
- **Bổ sung rule** (Dương duyệt 26/11, đã ghi vào `.claude/rules/frontend/fe-coding-rules.md` mục 7):
  > **Focus sau khi đổi state:** muốn focus hoặc cuộn tới phần tử mà state vừa đổi sẽ mở khoá, hiện ra hay thay nội dung thì làm trong `useEffect` chạy sau render, không gọi `focus()` ngay sau `setState` (lúc đó DOM còn là bản cũ, phần tử có thể đang `disabled` hoặc chưa có). Sai: `setLocked(false); chipRef.current?.focus()`. Đúng: `setLocked(false); setFocusRequest((n) => n + 1)` rồi `useEffect(() => { … .focus() }, [focusRequest])`.
  Lý do: các form của `my_plants`, `catalog` và chế độ "Chọn" của `history` sẽ còn chuyển focus sau khi đổi state.

## 12. U2 · history (26/11)

- **Màn:** S1 `/history`, S2 `/history/detail?id=`, S3 hộp thoại xác nhận xoá. Mô tả ở `design_system/screens/history.md`, mục cuối ghi 7 quyết định.
- **Quyết định (Dương chốt 26/11):**
  - Thanh chọn nhiều (DS2-18, M7): từ 768 là hàng trong card ngay trên bảng, dính khi cuộn; dưới 768 dính đáy trên dock. Đã ghi vào DS mục 13.
  - Tiêu đề cột mới "Kết quả", "Trạng thái" (✎). `SeverityPill` đặt cạnh `ResultStatus`.
  - Bảng từ 1024, dưới 1024 là danh sách thẻ.
  - S2: card thông tin đầu cột phải; đổi ảnh bằng `Segmented`.
  - "Xoá bộ lọc" là Primary.
  - `ui/table` thêm prop `framed`.
- **Thay đổi ở phần dùng chung:**
  - `ui/table.tsx`: prop `framed` (mặc định `true`). `false` thì bảng nằm sát mép card, không lồng hai lớp viền.
  - `components/diagnosis/result-cards.tsx`: xoá `ResultActions` (không còn nơi dùng; cả `diagnosis` S5 và `history` S2 đều đưa hàng nút lên page header).
  - `lib/history/dates.ts`: thêm `formatInfoDateTime` (`dd/MM/yyyy HH:mm` cho info row, DS 9.2).
- **Kiểm tra:**
  - `npm run lint`, `npm run typecheck`, `npm run build` qua (26 route tĩnh). Không có test runner (R3).
  - Grep file của feature không còn class, token hay wrapper cũ. Còn một khớp nhưng không phải lỗi: `bg-neutral` (token Semantic) trong `result-cards.tsx`.
  - Chụp S1 và S2 ở 1440, 1280, 1024, 768, 390, 360; chế độ chọn nhiều ở 1440, 768, 390, 360. Không tràn ngang, không lỗi console.
  - Ở 390 và 360, cuộn xuống đáy: S2 nội dung cuối 700px, nút dính đáy 720px; S1 khi đang chọn, mục cuối 660px, thanh chọn nhiều 694px. Không bị che.
  - Luồng xoá thật trên tài khoản thử: xoá 1 mục → toast "Đã xoá 1 lần tra cứu" kèm "Hoàn tác" → bấm "Hoàn tác" → danh sách về đủ 4 mục, toast "Đã khôi phục 1 lần tra cứu".
  - Trạng thái "Bạn chưa thực hiện chẩn đoán nào" và lỗi tải giả lập bằng cách chặn response của H1 (không tạo hay xoá dữ liệu).
  - 24 ảnh 1440 và 390 ở `docs/history/evidence/ui-v2/`. Dữ liệu thử chỉ có lượt trong ngày nên chỉ thấy nhóm "Hôm nay".
- **Checklist DS mục 11:** đạt cả 13 dòng.
- **Review (theo skill `review-code`):**
  - **Nhỏ, đã sửa:** hai nút của thanh chọn nhiều trên mobile là cỡ S (24), trái DS 4.3. Đã nâng lên L (40) dưới 768, giữ S từ 768.
  - **Nhỏ, để lại:**
    - Toast "Đã xoá…" (góc trên phải, DS 7.13) che nút "Chọn" ở page header trong 5 giây.
    - Bảng và danh sách thẻ cùng có trong DOM, bản không dùng ẩn bằng `display: none` nên không lọt vào cây trợ năng.
- **Bổ sung rule** (Dương duyệt 26/11, đã ghi vào `.claude/rules/frontend/ui-design-rules.md` mục 2, dòng **Control**):
  > `Button size="sm"` (24) chỉ dùng từ 768 trở lên: dưới 768 phải nâng lên L bằng lớp `max-md:` (`max-md:h-10 max-md:px-4 max-md:type-title`), hoặc dùng `size="md"` (tự là L dưới 768, M từ 768). Sai: `<Button size="sm">Xoá</Button>` trong thanh thao tác hiện trên mobile. Đúng: `<Button size="sm" className="max-md:h-10 max-md:px-4 max-md:type-title">`.
  Lý do: `catalog` (toolbar, bảng quản trị) và `my_plants` (thẻ cây, nhắc việc) còn nhiều nút S.

## 13. U2 · my_plants (26/11)

- **Màn:**
  - S1 `/plants`, S2 `/plants/new`, S3 `/plants/detail?id=`, S4 `/plants/edit?id=`.
  - S5 modal "Lưu vào cây trồng của tôi" (trên kết quả chẩn đoán và chi tiết lịch sử).
  - S6 `/notifications`; H1 → H6 trên S3.
  - Mô tả ở `design_system/screens/my_plants.md`, mục cuối ghi 6 quyết định.
- **Quyết định (Dương chốt 26/11):**
  - Chi tiết cây (DS2-16, M5) là một trang cuộn 8 + 4, không dùng tabs. Đã ghi vào DS mục 13.
  - Thẻ cây giữ "loại cây · Chẩn đoán gần nhất" (P1 không có dữ liệu nhắc việc, không đổi API).
  - Vị trí nút S3:
    - Page header: "Chỉnh sửa" (Tertiary Gray) + "Chẩn đoán lại" (Primary).
    - "Thêm ghi chú" ở header card "Dòng thời gian".
    - Card bên phải: "Cập nhật tình trạng", "Nhắc tôi kiểm tra lại" (Secondary Gray) và "Xoá cây" (Tertiary Negative).
  - S1 khi chưa có cây: ẩn "Thêm cây" trên page header.
  - Thông báo: "Đánh dấu tất cả đã đọc" là nút Text ở header card.
  - Thêm `TextareaField`.
- **Thay đổi ở phần dùng chung:**
  - `ds/field.tsx`: thêm `TextareaField` (nhãn, ô, lỗi hoặc gợi ý, bộ đếm `FieldCounter` khi có `maxLength`).
  - `components/diagnosis/result-cards.tsx`: export `NumberedList` để card "Bệnh đang mắc" dùng lại cho "Hướng xử lý".
  - `components/plants/plant-timeline.tsx`: export `IconTile` (icon 20 trong ô tròn 40) dùng cho dòng thời gian và "Lịch nhắc".
  - `save-to-plant.tsx`: dòng "Đã lưu vào hồ sơ cây {tên}" là nút Link có icon tích; `diagnosis` S5 và `history` S2 thấy ngay.
- **Kiểm tra:**
  - `npm run lint`, `npm run typecheck`, `npm run build` qua (26 route tĩnh). Không có test runner (R3).
  - Grep file của feature không còn class, token hay wrapper cũ. Còn các khớp nhưng không phải lỗi:
    - Viền nét đứt của `ImagePicker`: DS 7.17.
    - `bg-neutral-subtlest`: token Semantic.
    - `disabled={saving}` ở nút "Huỷ"/"Bỏ qua" và `ImagePicker` khi đang gửi; nút gửi đều dùng `loading`.
  - Chụp S1, S2, S3, S6 ở 1440, 1280, 1024, 768, 390, 360; H1–H4, S5 ở 1440 và 390. Không tràn ngang, không lỗi console.
  - Ở 390 và 360, cuộn xuống đáy S1, S3: nội dung cuối 700px, nút dính đáy 720px. S2: 756px, dock 772px. Không bị che.
  - **Dữ liệu thử** (tài khoản thử, CSDL dev), tạo bằng API:
    - 3 cây: "Cà chua sau nhà", "Cà chua ban công", "Lúa ruộng trên".
    - Gắn lượt 517 (bệnh) và 514 (khoẻ) vào hai cây cà chua.
    - Một ghi chú và một nhắc kiểm tra lại 7 ngày.
  - Trạng thái rỗng của S1 và S6, danh sách thông báo: giả lập bằng cách chặn response. Tài khoản thử chưa có thông báo thật.
  - H1 (xoá cây) chỉ mở hộp thoại, không xoá. S5 chỉ chọn cây khác loại để hiện cảnh báo, không lưu.
  - 33 ảnh ở `docs/my_plants/evidence/ui-v2/`.
- **Checklist DS mục 11:** đạt cả 13 dòng.
- **Review (theo skill `review-code`):**
  - **Nhỏ, đã sửa (có từ trước U2):** S2/S4 thiếu tên gọi hoặc loại cây thì câu "Vui lòng nhập tên gọi và chọn loại cây" hiện 3 lần (dưới ô tên, dưới hàng chip, alert chung), lệch mô tả màn ("một dòng lỗi trên nút Lưu"). Nay ô thiếu chỉ viền đỏ, câu hiện một lần ở alert chung.
  - **Nhỏ, để lại:**
    - Trong danh sách thông báo và lịch sử dạng thẻ, đường kẻ giữa các mục dài hơn phần chữ 8px mỗi bên, do lề âm của vùng hover (DS 7.10).
    - Ảnh 390 chụp cả trang nên ảnh nhỏ cuối trang (lazy load) có thể chưa hiện.
- **Không đề xuất rule mới:** lỗi trên không có khả năng lặp lại ở feature khác.

## 14. U2 · catalog (27/11)

- **Màn** (mô tả ở `design_system/screens/catalog.md`, mục cuối ghi quyết định Q1–Q4):
  - S1 `/admin/catalog`, S4 `/admin/catalog/crops`, S6 `/admin/catalog/labels`;
  - S2 `/admin/catalog/diseases/new|edit`, S3 xem trước;
  - S5 `/admin/catalog/crops/new|edit`.
- **Quyết định (Dương chốt 27/11):**
  - Lọc loại cây ở S1: chip "Tất cả" + chip sổ "Chọn loại cây" (DS2-19, M13).
  - Hiện "Hiển thị {a}–{b} trên {tổng}" bên trái phân trang (DS 7.10).
  - S4 gộp ảnh vào cột "Tên".
  - S6 lọc "Chưa gán" mà rỗng: minh hoạ `done`, câu ✎ "Mọi mã lớp đã được gán."
- **Chỉnh khi code, chờ Dương xác nhận:**
  - Đo bề rộng bảng: S1 rộng 1043, tràn từ 1280 trở xuống, cột nút bị khuất. S4 tràn ở 768–1023.
  - S1, S4 dùng bảng từ 1024, dưới đó là danh sách thẻ (như `history`).
  - S1 bỏ cột "Loại cây" riêng: loại cây thành dòng phụ dưới tên bệnh (như cột "Kết quả" của `history`).
  - S1 cắt mã lớp một dòng ở 192 (mã thật dài tới 39 ký tự, vd `Ca_chua___Tomato yellow leaf curl virus`); mã đầy đủ ở `title`, ở S2 và S6.
  - S6 giữ bảng từ 768.
  - Nhóm chip bắt buộc chưa chọn ở S2: viền các chip đổi `border-line-danger`. Trước đó chỉ ô nhập có viền đỏ, nhóm chip không có dấu hiệu nào.
- **Thay đổi ở phần dùng chung:**
  - `ds/filter-chip.tsx`: thêm `FilterChipSelect` (DS2-19). Chip sổ dựng trên `@base-ui/react/select` và dùng `SelectContent`, `SelectItem` của `ui/select`; không thêm dependency.
  - `ds/publish-status.tsx`: `PublishStatusTag`, `CropStatusTag` vẽ bằng `StatusTag`, tone mới (`lib/catalog/text.ts`: `success`, `warning`, `info`).
  - `app/admin/page.tsx` (trang tạm Dashboard): `ui/card` + minh hoạ `maintenance`.
- **Xoá:** `components/catalog/catalog-nav.tsx`, `form-fields.tsx` (thay bằng `ui/field` và `TextareaField`), `header-actions.tsx` (nút đưa vào page header của từng view). **Thêm:** `components/catalog/list-parts.tsx` (liên kết phủ dòng, mục danh sách thẻ, khung chờ dùng chung cho S1, S4, S6).
- **Sửa lỗi có từ trước:** câu "Vui lòng nhập đầy đủ thông tin bắt buộc" hiện cả dưới từng trường lẫn trên nút "Lưu" ở S2, S5; nay chỉ hiện một lần (như `my_plants`).
- **Kiểm tra:**
  - `npm run lint`, `npm run typecheck`, `npm run build` qua (26 route tĩnh). Không có test runner (R3).
  - Grep file của feature không còn class, token hay wrapper cũ. Còn các khớp nhưng không phải lỗi:
    - Viền nét đứt của ô tải ảnh: DS 7.17.
    - `disabled={saving|busy}` ở nút không phải nút gửi (Huỷ, Xem trước, switch, ImagePicker). Nút gửi và nút "Ẩn"/"Hiện" dùng `loading`.
  - Chụp S1, S2 (thêm, sửa), S4, S5 (sửa), S6 ở 1440, 1280, 1024, 768, 390, 360, kèm các trạng thái ở 1440 và 390:
    - S1: panel chọn loại cây, đã lọc, không ra kết quả, rỗng, lỗi, đang tải, trang 2, drawer menu.
    - S2: form thiếu trường, bệnh nháp, bệnh đang ẩn, không tìm thấy, đang tải, hộp thoại xoá.
    - S3: bệnh công khai và bệnh nháp. S4: hộp thoại ẩn loại cây. S5: thêm, form thiếu trường.
    - S6: lọc "Chưa gán", mọi mã đã gán, lỗi M1, hộp thoại cập nhật theo mô hình.
    - Trang tạm `/admin`, trạng thái không có quyền (USER).
  - Kết quả: không tràn ngang, không có nút bị card cắt, không lỗi console.
  - S2 ở 390 và 360: nội dung cuối kết thúc ở 740px, nút "Lưu" dính đáy bắt đầu ở 788px, không bị che.
  - 50 ảnh ở `docs/catalog/evidence/ui-v2/`.
- **Cách chụp (R4, Dương 27/11: tạm bỏ qua tài khoản ADMIN, Dương tự cấu hình sau):** dùng Chrome DevTools Protocol, không thêm thư viện.
  - Đăng nhập tài khoản thử USER.
  - Chặn response `/auth/refresh` để giao diện nhận token có `role: ADMIN` (giao diện chỉ đọc payload). Mọi request thật vẫn gửi token gốc.
  - Trả dữ liệu giả cho `/admin/*`, dựng từ dữ liệu thật của API công khai: 7 loại cây, 26 bệnh, ảnh, nội dung chi tiết.
  - Trạng thái Nháp, Ẩn, mã lớp chưa gán, nhãn "không còn trong mô hình" và ảnh minh hoạ thứ 2–3 (ảnh bìa của bệnh cùng loại cây) là giá trị gán thêm để có đủ trạng thái.
  - Không ghi gì vào CSDL. **Đã chụp lại bằng tài khoản ADMIN thật ngày 27/11**, xem mục 17.
  - CSDL dev đã được seed lại từ phiên khác nên tài khoản thử cũ không còn; đã đăng ký lại cùng email.
- **Checklist DS mục 11:** đạt cả 13 dòng.

## 15. U2 · dashboard (27/11)

- Feature chưa build, docs DRAFT (OQ-61 → OQ-65, TD-35 còn chờ duyệt). U2 chỉ viết lại `design_system/screens/dashboard.md` theo DS v2:
  - khuôn Tổng quan trong khung quản trị;
  - hàng khoảng thời gian (`Segmented` + 2 ô ngày);
  - hàng KPI 4 card;
  - hai hàng 8 + 4 cho biểu đồ đường, biểu đồ tròn, biểu đồ cột và "Chất lượng mô hình";
  - hàng cuối 8 + 4 cho bảng xếp hạng và bảng số bệnh công khai.
- **Quyết định (Dương chốt 27/11):**
  - Duyệt TD-34 (R6).
  - Hàng cuối 8 + 4.
  - 4 KPI: "Số lượt chẩn đoán", "Người dùng mới", "Người dùng hoạt động", "Độ tin cậy trung bình".
  - Duyệt hai câu mới "Hạng", "Số lượt".
  - Trang tạm `/admin` bỏ `card-stack` ngay ở đợt này.
- Code dashboard làm theo prompt build feature khi tài liệu được duyệt (`design_system/web/PROMPT_v2_migration.md`).
- Hàng chip loại cây ở các màn người dùng: Dương chốt 27/11, xử lý ở mục 16.

## 16. U2 bổ sung · lọc loại cây theo DS2-19 (27/11)

- **Quyết định (Dương chốt 27/11):** đổi mọi bộ lọc loại cây sang chip "Tất cả" + chip sổ "Chọn loại cây" (`FilterChipSelect`). Ô chọn loại cây bắt buộc trong form vẫn giữ hàng chip, xuống dòng khi thiếu chỗ (chọn loại cây ở `diagnosis` S1, form cây `my_plants`, form bệnh `catalog` S2). *Sửa 29/11 (mục 19): xuống dòng từ 768; dưới 768 cuộn ngang.*
- **Đã đổi:** `history` S1 (`components/history/history-filters.tsx`), `disease_library` S2 `/library` (`components/library/library-list-view.tsx`). `catalog` S1 đã dùng từ mục 14.
  - Đang tải danh sách loại cây: hiện khung chờ ở chỗ chip, tránh chip sổ hiện id thô khi mở link có sẵn bộ lọc (`/library?crop=3`). Tải danh sách lỗi: vẫn hiện bộ lọc, chỉ còn "Tất cả".
  - Chữ "Chọn loại cây" thêm vào `lib/history/text.ts`, `lib/library/text.ts`.
  - `/dev/design-check` thêm mẫu `FilterChipSelect` cạnh hàng chip lọc.
- **Tài liệu:** `design_system/screens/history.md`, `design_system/screens/disease_library.md`, DS mục 13 dòng DS2-19.
- **Kiểm tra:**
  - `npm run lint`, `npm run typecheck`, `npm run build` qua.
  - Chụp `/library`, `/history` ở 1440, 1280, 1024, 768, 390, 360: không tràn ngang, không lỗi console.
  - Ở 1440 và 390 có thêm ảnh panel đang mở và ảnh đã lọc "Cà chua": `docs/history/evidence/ui-v2/s1-crop-filter-*`, `docs/disease_library/evidence/ui-v2/s2-crop-filter-*`.
  - Danh sách lịch sử là dữ liệu giả (chặn `GET /diagnoses`), dựng từ bệnh thật, vì tài khoản thử vừa đăng ký lại chưa có lượt nào.
  - Ở 390 và 360, các lựa chọn cuối của `Segmented` dạng kết quả nằm ngoài khung nhìn: hàng này cuộn ngang theo thiết kế đã duyệt ở mục 12, không phải lỗi mới.

## 17. Sau review `catalog` (27/11)

- **Rule mới (Dương duyệt 27/11)**, ghi vào `.claude/rules/frontend/ui-design-rules.md` mục 2:
  - Chuỗi dài không có khoảng trắng nằm cạnh nút (mã lớp, email, URL): cột chữ co được, chuỗi dùng `truncate` hoặc `[overflow-wrap:anywhere]`; kiểm bằng cách tìm nút bị card cắt.
  - Bảng từ 5 cột trở lên: đo bề rộng ở 1024 với dữ liệu dài nhất; tràn thì gộp cột phụ, cắt chuỗi dài hoặc dùng danh sách thẻ.
  - Nhóm chip bắt buộc chưa chọn: prop `invalid` của `FilterChipGroup` (viền chip `border-line-danger`).
  - Lý do: các lỗi này phát hiện khi chụp `catalog` (nút bị card cắt ở 390; bảng S1 che cột nút từ 1280 trở xuống; nhóm chip thiếu lựa chọn không có dấu hiệu), dễ lặp ở màn có mã dài, bảng nhiều cột, form có chip.
- **Phần dùng chung:** `ds/filter-chip.tsx` thêm prop `invalid` cho `FilterChipGroup`. Form bệnh (`catalog` S2) chuyển sang dùng prop này thay cho class tự viết.
- **Form cây (`my_plants` S2/S4, Dương đồng ý 27/11):** nhóm chip loại cây chưa chọn có viền đỏ. Thay ảnh `docs/my_plants/evidence/ui-v2/S2-thieu-truong-*`.
- **Chụp lại `catalog` bằng tài khoản ADMIN thật** (Dương cấp 27/11, thông tin đăng nhập chỉ giữ ngoài repo):
  - Dữ liệu thật: 7 loại cây, 26 bệnh công khai, 32 nhãn đều đã gán.
  - 41 ảnh thay bản giả lập cùng tên. Trạng thái rỗng, lỗi, đang tải vẫn giả lập bằng cách chặn response.
  - Còn 6 ảnh giả lập vì dữ liệu thật chưa có trạng thái đó: `s2-edit-draft`, `s2-edit-hidden`, `s3-preview-draft-*`, `s6-sync-confirm-*`. Bỏ `s6-all-assigned` (dữ liệu thật đã cho đúng trạng thái này ở `s6-unassigned`).
  - Mọi request ghi tới `/admin/*` khi chụp đều bị chặn; kiểm lại sau khi chụp: vẫn 26 bệnh công khai, 7/7 loại cây hiển thị.
  - Kết quả: không tràn ngang, không có nút bị card cắt, không lỗi console. S2 ở 390, 360: nội dung cuối 740px, nút "Lưu" dính đáy từ 788px.
- **`diagnosis` S1 (Dương đồng ý 27/11):** card "Loại cây" có lỗi (chưa chọn, hoặc API báo loại cây không hợp lệ) thì viền các chip cũng đổi đỏ, cạnh câu lỗi dưới hàng chip.

## 18. U3 · Dọn dẹp (28/11)

- **Quyết định (Dương chốt 28/11):**
  - Giữ hai thuộc tính kiểu app trên mobile của bản homai (`-webkit-tap-highlight-color: transparent`, `overscroll-behavior-y: none`), chuyển vào `@layer base` của `app/globals.css` và DS 10.2.
  - DS đổi trạng thái sang "v2.0 · đã áp dụng".
  - `/cross-check` chạy bằng agent độc lập cho từng feature đã build (phương án b).
  - `ConfirmDialog`: `confirmVariant` đổi từ `"destructive" | "default"` sang `"negative" | "primary"`.
- **Rà soát trước khi xoá:**
  - Grep `app`, `components`, `lib`, `hooks`: không còn class, token BEM cũ, bảng màu mặc định, `font-semibold`, cỡ 11/13, `rounded-lg`. Còn lại hợp lệ: màu logo Google, `themeColor` (R5), viền nét đứt ô tải ảnh (DS 7.17).
  - Biên dịch thử trong bộ nhớ: 908 → 802 class; 106 class mất đều không còn được dùng trong chuỗi class nào.
  - Ảnh hưởng ngầm: `components.css` nạp vào layer `components` nên đang đè `@layer base`: `body` dùng font cũ 16px/1.55 (DS 14/22), viền focus mặc định màu cũ `#66752A`. Đo 12 trang: không phần tử chữ nào thừa hưởng cỡ chữ của `body`.
- **Đã làm:**
  - Xoá `styles/legacy.css`, `styles/components.css`, `ds/card-stack.tsx`, `ds/filter-chips.tsx`, `ds/stat-row.tsx`, `ds/admin-table.tsx`.
  - `app/globals.css`: bỏ hai import cũ, bật `--color-*: initial` (giữ white/black), thêm hai thuộc tính mobile.
  - `ui/button.tsx`: bỏ alias kiểu cũ (`default`, `secondary`, `outline`, `ghost`, `destructive`, `accent`) và cỡ `default`.
  - `ds/health-status.tsx`: bỏ `StatusPill`, `StatusTone`, `LEGACY_TONE`. `ds/states`: bỏ `Skeleton` bọc ngoài (giữ `PageSkeleton`). `layout/page-shells.tsx`: bỏ prop `layout`, kiểu `UserLayout`; `/dev/shells/user` dùng kiểu cục bộ.
  - `ds/confirm-dialog.tsx` đổi tên `confirmVariant`; ba nơi dùng (`plant-sheets`, `crop-list-view`, `labels-view`) đổi sang `"primary"`.
  - Tài liệu: DS (trạng thái, 10.2, 10.4), `ui-design-rules.md`, `fe-coding-rules.md`, `CLAUDE.md`, `frontend/CLAUDE.md`, `design_overview.md`, `technical_overview.md` F9, skill `feature-dev`, `docs/README.md`. `docs/build_prompts.md` (prompt dựng khung theo bản homai) giữ nguyên làm hồ sơ.
- **Kiểm tra:**
  - `tsc --noEmit`, `eslint`, `npm run build` qua (26 route tĩnh). Không có test runner (R3).
  - CSS biên dịch 114 KB → 85 KB. Không biến CSS nào trong code trỏ tới biến đã xoá.
  - Biên dịch kèm `@source inline`: `text-gray-500`, `bg-red-500`, `border-slate-200` **không sinh CSS**; `text-white`, `bg-black/40`, token Semantic vẫn sinh (DS 10.2).
  - So ảnh: 42 màn (khu người dùng bằng tài khoản USER, khu quản trị bằng ADMIN, cả `/dev/design-check`) ở 1440 và 390, chụp cả trang, giảm chuyển động, chờ mọi ảnh tải xong. Hai lần chụp mốc của cùng code lệch tối đa 96 điểm ảnh. Sau U3: 29/42 trùng khít; 13 ảnh lệch đều do chiều cao dòng của `body` nay theo DS (22px thay 24,8px), làm khối chứa nút quay lại thấp đi 1px và phần dưới dời 1px (đã kiểm bằng phép so có bù 1px), số trang và nút S trong ô bảng dịch dưới 1px. Không element nào mất style hay đổi hình.
  - Không tràn ngang, không lỗi console. Các mục "bị cắt" ở 390 là hàng chip và segmented cuộn ngang theo thiết kế đã duyệt (`diagnosis`, form cây, `history`, `/dev/design-check`), giống hệt mốc.
  - Ảnh sau U3 ở `docs/ui_v2_u3/` (42 ảnh, tên `<khu>-<màn>-<bề rộng>.png`), dùng làm mốc cho vòng góp ý chi tiết của Dương.

## 19. Sửa lỗi sau cross-check (29–30/11)

- **Quyết định (Dương chốt 29/11):**
  - Chip loại cây bắt buộc trong form (`diagnosis` S1, form cây, form bệnh) **giữ cuộn ngang dưới 768**, từ 768 xuống dòng. Sửa câu DS2-19 (DS mục 13), M13 và mục 16 cho khớp code; trước đó các tài liệu ghi "xuống dòng khi thiếu chỗ" mâu thuẫn với code và với mục 18.
  - Khoảng chừa cho nút dính đáy trên mobile: `pb-16` (64) thay `pb-14` (56, không có trong thang DS 4.1). Áp cho `diagnosis` S1, S5, `history` S2, `my_plants` S1, S3, `disease_library` S3, `catalog` S2. Dòng "Khoảng cách thuộc thang DS 4.1" của checklist ở các mục 10, 11, 13, 14 ghi "đạt" là chưa đúng tới lần sửa này.
  - Trang 404 bọc `RequireAuth`: chưa đăng nhập thì chuyển tới `/login` (auth BR-01). `screens/auth.md` đã ghi.
  - Giữ "Đã chọn {n}" (OQ-44) dù DS 7.10 ghi "Đã chọn {n}/{tổng}".
- **Đã sửa (giao diện):**
  - `history` S1: toolbar đổi mốc từ 768 sang 1024 như screens (dưới 1024 mỗi thứ một hàng, ô tìm rộng hết, nhãn ngày trên ô, hai ô ngày chia đôi). Ô tìm và ô ngày theo URL khi URL đổi từ ngoài (bấm "Lịch sử tra cứu" ở sidebar, nút quay lại). Khoảng ngày sai thì không còn hiện danh sách của bộ lọc trước.
  - `disease_library` S2: `?crop=` không có trong danh sách loại cây thì bỏ lọc, về "Tất cả" (trước đó chip sổ hiện id thô); `?q=` dài hơn 100 ký tự chỉ lấy 100 ký tự đầu; ô tìm theo URL như `history`. S3 rẽ nhánh "không tìm thấy" theo `code`.
  - "Xem thêm" ở `history` S1 và `disease_library` S2 tính theo số trang đã tải, không theo số mục (mục trùng bị lọc thì nút không bao giờ tắt).
  - `catalog` S1, S4: nút thao tác cỡ L dưới 1024; S4 lỗi tải nằm trong card, dòng phụ nối bằng "·"; S5 cuộn tới trường lỗi đầu tiên; lỗi theo trường từ API không hiện lặp ở câu lỗi chung.
  - `my_plants`: thẻ cây cách ảnh 8 (trước 16); S4 cây có loại cây đã ẩn vẫn lưu được; S5 lỗi 409 toast và tải lại, lỗi tải danh sách có nút "Thử lại".
  - `diagnosis`: kết quả giữ trong bộ nhớ gắn với tài khoản; nút "Tiếp tục" chặn bấm lặp khi đang xuất ảnh; nút "Thử lại" của ô loại cây cỡ L dưới 768; độ tin cậy làm tròn xuống.
  - Dùng chung: nút đóng toast có tooltip; nút mở menu tài khoản có tooltip "Tài khoản" và tên trợ năng gồm cả tên đang hiện (WCAG 2.5.3); bỏ cỡ avatar 84; trang hồ sơ lỗi tải hiện đúng `message` (vd mất mạng).
- **Tài liệu đồng bộ sau `cea1a47`** (7 loại cây, ngưỡng 0.9, AI service thật, nhóm tác nhân mới): `CLAUDE.md`, `project_overview.md`, `technical_overview.md`, rules backend, specs, api, database design và screens của các feature liên quan, `data_model.md`, `docs/README.md`.

## 20. Build `dashboard` (30/11)

- Dương duyệt OQ-61 → OQ-65, TD-35 (30/11); tài liệu `dashboard` chuyển REVIEWED rồi code theo `design_system/screens/dashboard.md` (U2 đã viết theo DS v2 ngày 27/11).
- **Thành phần dùng chung thêm:** `ds/line-chart.tsx`, `ds/donut-chart.tsx`, `ds/bar-chart.tsx` (DS 7.19, TD-34), `hooks/use-element-size.ts`; `ds/segmented.tsx` có prop `disabled`.
- Chi tiết cài đặt, câu chữ ✎ mới và evidence: `design_system/screens/dashboard.md` mục "Ghi chú khi code".
- `/review-code dashboard` (30/11): `ds/bar-chart.tsx` dưới 768 vẽ cột ngang, mỗi hàng cao 44 (7 cột dọc ở 360 chỉ rộng 42 và cắt tên). Thêm hai quy tắc: chuẩn hoá giá trị nhập (fe-coding-rules mục 7), hàng phần tử chia đều theo số mục (ui-design-rules mục 2). Chụp lại `S1-dashboard-390`, `S1-tuy-chon-390`.

## 21. Đợt v2.1 (từ 30/11)

> Đề xuất gốc: `design_system/web/review_v2.1/UI_REVIEW_v2.1.md` và 6 hình mẫu 1440 px trong `mockups/`. Prompt từng phiên: `design_system/web/review_v2.1/PROMPT_v2.1.md` (R0 → R3). Nguồn sự thật: DS web bản 2.1 (`design_system/web/DESIGN_SYSTEM_WEB.md`), quyết định ở DS mục 13 (DS2-20 → DS2-29, P1 → P9). Mỗi phiên mở bằng mục này và cập nhật bảng 21.2 khi xong.
> Đợt này chỉ đổi giao diện. Ngoại lệ đã ghi vào specs: trang chủ tổng hợp (`specs_disease_library.md` US-05, BR-12 → BR-15). Không đổi API, bảng, cột hay phân quyền.

### 21.1 Quyết định (Dương chốt 30/11)

| # | Chốt | Ghi ở |
|---|---|---|
| DS2-20 | Tách `design_system/web/` và `design_system/mobile/` (bộ homai chép từ `../design/`); `screens/`, `assets/`, `ref/` dùng chung; thêm `design_system/README.md` | DS 13, `design_system/README.md` |
| DS2-21 | Trang chủ hướng C; 4 thẻ bệnh (P6) | DS 8, `specs_disease_library.md`, `screens/disease_library.md` S1 |
| DS2-22 | Thang chữ 4 cấp (L1 30/600, L2 20/600, L3 16/600, đoạn đọc 16/26, meta 14); đăng nhập, đăng ký cũng L1 (sửa DS2-17) | DS 3.2, 3.3 |
| DS2-23 | Canvas gray-100, viền card gray-250, bóng `elevation-card` | DS 2.3, 4.4, 7.8 |
| DS2-24 | Thanh trên trắng 64 có breadcrumb; nút màn chi tiết vào card cột phải. Thay DS2-10, M4 và vị trí nút S3 của `my_plants` | DS 6.5 |
| DS2-25 | Chip đang chọn olive-400, viền olive-600, dấu tích; chip lựa chọn cao 40 | DS 7.7 |
| DS2-26 | **Phương án b:** đánh số hai bước, **không khoá** bước tải ảnh; vẫn kiểm tra loại cây lúc bấm "Tiếp tục" (giữ thứ tự C4 UC02) | DS 8, `screens/diagnosis.md` S1 |
| DS2-27 | Căn cột khai báo một lần; số, %, tag căn giữa; lịch sử tách "Dạng kết quả", "Mức độ nguy hại" (chỉ `DISEASE`) | DS 1, 7.10, `screens/history.md` S1 |
| DS2-28 | `DateField` tự làm, áp cả 4 ô ngày (lịch sử, dashboard, form cây, ghi chú) | DS 7.2 |
| DS2-29 | Bộ mobile chỉ là tài liệu cho bản app; web dưới 768 giữ DS web | DS 13, `design_system/mobile/DESIGN_SYSTEM_MOBILE.md` |
| P1 → P9 | Ảnh kết quả vuông; bỏ gợi ý phóng to; chấp nhận dải đầu lặp "Cây khoẻ mạnh"; hàng nút theo dạng kết quả; giữ nhãn "Tên cây"; 4 thẻ bệnh; bỏ dòng nhắc việc trên thẻ cây; dashboard giữ tên và câu đã duyệt; "{total} lượt tra cứu" theo bộ lọc | DS 13 |

### 21.2 Tiến độ

| Bước | Việc | Trạng thái | Phiên | Ghi chú |
|---|---|---|---|---|
| R0 | Chốt DS2-20 → DS2-29; tách thư mục; cập nhật đường dẫn; gộp v2.1 vào DS; `ui-design-rules.md`; specs và screens | Xong, chờ Dương xem diff | 30/11 | Chỉ tài liệu, không sửa `frontend/`. Còn trỏ đường dẫn cũ: chú thích dòng 2 của `frontend/styles/tokens.css` (là code, R1 sửa) |
| R1 | Nền móng: token, 4 utility chữ, card (cấp tiêu đề, card nổi bật), thanh trên có breadcrumb, page header, sidebar, chip (cỡ 40, chip trên nền tối), bảng (`align`, cột khai báo một lần), sửa bảng ẩn của 3 biểu đồ, `DateField`, nút Primary trên nền tối, InfoRow bản 2.1, `/dev/design-check` | Xong, chờ Dương xem | 30/11 | Lint, typecheck, build qua (27 route). Không chụp màn (Dương 30/11: tự vào kiểm rồi góp ý). Chi tiết ở 21.4; màn lệch ở 21.3 |
| R2a | `diagnosis` S1 → S5 + `history` S2 | Xong, chờ Dương xem | 30/11 | S1 hai bước không khoá (DS2-26 b); S5 và chi tiết tra cứu theo P1 → P5; cột phải chỉ dính khi vừa khung nhìn; sửa làm tròn của thanh độ tin cậy. Lint, typecheck, build qua. Không chụp màn (như R1). Chi tiết ở 21.5 |
| R2b | `history` S1 | Xong, chờ Dương xem | 30/11 | Bảng cột mới (Dạng kết quả, Mức độ nguy hại, Độ tin cậy căn giữa), nút "Chọn" xuống hàng công cụ, `DateField`, mô tả "{total} lượt tra cứu". Lint, typecheck, build qua. Không chụp màn. Chi tiết ở 21.6 |
| R2c | `disease_library` S1 → S3 | Xong, chờ Dương xem | 1/12 | Trang chủ **hướng A** (Dương đổi từ C ngày 1/12): hero trắng có ảnh ruộng lúa CC0, không câu hỏi, không chip, không thẻ ví dụ; "Cách hoạt động"; 4 thẻ bệnh. `/library` thẻ `tile` bản 2.1; `/library/detail` breadcrumb, chữ đọc 16/26, cột phải dính khi vừa khung nhìn. Đã sửa `api_disease_library.md` (L2 cỡ 4), OQ-37. Lint, typecheck, build qua. Không chụp màn. Chi tiết ở 21.7 |
| R2d | `my_plants` S1 → S6 | Xong, chờ Dương xem | 1/12 | S3: page header không còn nút, nút vào card thông tin cột phải (DS2-24), breadcrumb "Cây trồng của tôi › {tên cây}", cột phải dính khi vừa khung nhìn. `DateTextField` ở form cây và ghi chú. Thẻ cây bản 2.1, không thêm dòng nhắc việc (P7). Chữ của dòng thời gian, lịch nhắc, thông báo, modal S5 theo thang 2.1. `/profile` không cần sửa. Lint, typecheck, build qua. Không chụp màn. Chi tiết ở 21.8 |
| R2e | `dashboard` S1, S2 | Xong, chờ Dương xem | 1/12 | S1: page header có mô tả "Từ … đến …" và `Segmented`; "Tuỳ chọn" mở hàng `DateField` dưới page header; 4 nhóm L2 cách 32, card L3; KPI, "Chất lượng mô hình" (info row số liệu), donut, hai bảng theo bản 2.1. S2: breadcrumb "Dashboard › …", bảng căn cột, dòng 72. Lint, typecheck, build qua. **Chưa** xem chữ đè biểu đồ trên Chrome/Firefox (không chụp màn). Chi tiết ở 21.9 |
| R2f | `catalog` S1 → S6 | Xong, chờ Dương xem | 1/12 | S1, S4, S6: mô tả số lượng ở page header, "Thêm bệnh", "Thêm loại cây" cỡ L, hàng công cụ 20 24, bảng căn cột, tên `type-title` + meta 14, S4 dòng có ảnh 72. S2: chip nhóm tác nhân, mức độ nguy hại cỡ 40; card "Xuất bản" chỉ dính khi vừa khung nhìn; breadcrumb S2, S5. S3: thanh trên 64 nền `surface`. Lint, typecheck, build qua. **Chưa** đo bảng S1 ở 1024. Chi tiết ở 21.10 |
| R3 | Rà chéo, kiểm trình duyệt, dọn | Xong | 1/12 | Grep sạch 8 mục v2.1; xoá `type-h0`, `type-h4`, `--border-inverse`, `primary-inverse`, `tone="inverse"`, `Kpi` `hero`, `ui/separator.tsx`; sửa lỗi tràn ngang 360/390 ở `Kpi`/dashboard và `design-check`; `lint`/`typecheck`/`build`, `/review-code`, `/cross-check` PASS; DS đổi sang `2.1 · đã áp dụng` và cập nhật `ui-design-rules.md`. Bỏ qua chụp ảnh evidence theo yêu cầu Dương (1/12). Chi tiết ở 21.11 |

### 21.3 Ghi chú cho các phiên R

- **R0 đã đối chiếu review với code (30/11):**
  - "Trạng thái bị lặp" ở review mục 1 không đúng với code: `ResultStatus` chỉ vẽ trên ảnh, trong card là `SeverityPill`. Vẫn chuyển dạng kết quả sang dải đầu card theo P3.
  - Sidebar "dừng giữa trang" chỉ thấy khi chụp cả trang; khi dùng thật `sticky h-dvh` vẫn phủ khung nhìn. Vẫn sửa theo DS 6.5 để ảnh chụp cả trang đúng.
  - Ô ngày còn ở `components/plants/plant-form.tsx`, `plant-sheets.tsx` ngoài lịch sử và dashboard; DS2-28 áp cả hai.
- **Hình mẫu khác quyết định, làm theo DS:** 03 (phần khoá bước 2: DS2-26 b); 04 (gợi ý phóng to: P2; nhãn "Cây trồng đã gắn", "Chưa gắn": P5); 06 ("Số liệu từ …", "Số lượt chẩn đoán theo ngày", cột "#", trục ghi mọi ngày: P8); 01 chỉ lấy khối "Cách hoạt động".
- **Màn hỏng hoặc lệch sau R1** (rà từ code ngày 30/11, chưa chụp màn; R2 xử lý theo cột "Phiên"):

  | Màn | Lệch sau R1 | Phiên |
  |---|---|---|
  | Mọi màn có `CardTitle` (24 chỗ) | Tiêu đề card mặc định là L2 20/600. Card nằm trong nhóm phải đổi sang `level="subsection"`: ~~card con của dashboard~~ (xong R2e), ~~"Các khả năng…" ở `result-cards.tsx`~~ (xong R2a) | — |
  | Mọi `CardDescription` | Nay là 14 `text-fg-subtle` (trước 12 `text-fg-subtlest`): dòng "Chẩn đoán cho cây {tên}" ở card "Loại cây", "Theo danh mục hiện tại" ở dashboard (R2e giữ 14, đúng cỡ meta), mô tả các card form bệnh to hơn (R2f giữ 14) | — |
  | Page header có nút | Nút vẫn cỡ M (32), thấp hơn nút quay lại 40 và lệch với tiêu đề 30: ~~`plants-list-view` "Thêm cây"~~ (xong R2d), ~~`disease-list-view` "Thêm bệnh", `crop-list-view` "Thêm loại cây"~~ (xong R2f). ~~`history-list-view` "Chọn"~~ (xong R2b) | — |
  | ~~Màn chi tiết~~ | ~~Hàng nút ở page header, thiếu breadcrumb~~ (xong: kết quả chẩn đoán, chi tiết tra cứu R2a; thông tin bệnh R2c; chi tiết cây R2d) | — |
  | ~~Trang chủ~~ | ~~Tiêu đề chuyên mục 30/600; làm lại theo hướng C~~ (xong R2c) | — |
  | Bộ lọc loại cây (`FilterChipSelect`) | Chip "Tất cả" khi không lọc nay tô olive-400 có dấu tích (đúng DS 7.7 bản 2.1, hình 05) | — (theo DS) |
  | Nền canvas gray-100 | Trùng màu `surface-sunken` và `bg-neutral-subtlest`: khối đặt thẳng trên nền trang mà dùng hai màu này sẽ chìm (rà ở ~~`plant-timeline`~~ (R2d: nằm trong card trắng, không chìm), ~~`dashboard-diagnoses-view`~~ (R2e: ô xám nằm trong card), `history-list-view`, `camera-view`); `Segmented` khoảng thời gian của dashboard nằm thẳng trên nền (rãnh gray-200 trên gray-100; R2e giữ như hình 06) | R2b, R3 |
  | ~~Thanh chọn nhiều của lịch sử (dưới 768)~~ | ~~Khối nổi tự vẽ, chưa theo card bản 2.1~~ (xong R2b: viền `border-line-card`) | — |
  | Bảng | Header nay 48 weight 600 `text-fg-control`, dòng 52; các ô số còn `className="text-right"` nên vẫn căn phải tới khi chuyển sang `align` theo DS2-27 (~~`history`~~ xong R2b, ~~dashboard~~ xong R2e, ~~danh mục~~ xong R2f) | — |
  | ~~Ô ngày~~ | ~~`input type="date"`~~: đã thay bằng `DateField` ở cả 4 chỗ (`history-filters` R2b; `plant-form`, `plant-sheets` R2d; `range-bar` R2e) | — |

### 21.4 R1 · Nền móng (30/11)

- **Quyết định trong phiên (Dương chốt 30/11):** không thêm `type-display` (theo DS2-22); làm thêm nút Primary trên nền tối và InfoRow bản 2.1; đổi khoảng dính, `scroll-mt` theo thanh trên 64; chip cỡ 40 chỉ cho 3 hàng chip loại cây bắt buộc (chẩn đoán, form cây, form bệnh), các nhóm chip khác để R2d/R2f; không chụp màn.
- **Token, class** (`styles/tokens.css`, `app/globals.css`, DS 10.1, 10.2): canvas gray-100; `--bg-chip-selected(-hover)`, `--border-card`, `--border-chip-selected`, `--border-inverse`, `--elevation-card`, `--elevation-card-highlight`, `--size-topbar`; class `border-line-card`, `border-line-chip-selected`, `border-line-inverse`, `bg-chip-selected(-hover)`, `shadow-card`, `shadow-card-highlight`; utility `type-page-title`, `type-section`, `type-subsection`, `type-body-lg`. **Kiểm trùng tên:** biên dịch thử với Tailwind 4.3.3, `shadow-card` sinh đúng `box-shadow` dù `--color-card` (nền card của shadcn) đã có; các tên mới không trùng biến của Tailwind và shadcn.
- **API component đổi:**
  - `ui/card`: `Card` thêm `highlight="ring"` (card nổi bật kiểu B); thêm `CardBand` (`tone`, `icon`, `aside`; kiểu A); `CardTitle` thêm `level` (`"section"` mặc định, `"subsection"`); `CardDescription` 14 `text-fg-subtle`.
  - `ui/table`: `TableHead`, `TableCell` thêm `align`; `TableRow` thêm `media` (72); thêm `defineTableColumns`, `TableColumnHeads`, kiểu `TableColumn`, `TableAlign`. `className` cũ (`text-right`) vẫn thắng `align` mặc định.
  - `ds/page-header`: bỏ prop `breadcrumb` (chỉ design-check dùng); tiêu đề `type-page-title`; nút quay lại 40; nhóm nút căn giữa.
  - `layout/page-shells`: `UserPageShell`, `AdminPageShell` thêm prop `breadcrumb`; `main` cách thanh trên 32 (`md:pt-8`). Mới `layout/page-breadcrumb.tsx` (`PageBreadcrumbProvider`, `usePageBreadcrumb`, `useCurrentBreadcrumb`).
  - `layout/content-bar`: cao 64, nền `surface`, viền dưới, breadcrumb bên trái. `layout/sidebar`: cột kéo hết trang, phần trong dính; đầu sidebar cao 64 cho thẳng hàng thanh trên.
  - `ds/filter-chip`: đang chọn theo DS 7.7 bản 2.1 (kèm `Check`); `FilterChip`, `FilterChipGroup` thêm `size` (`"filter"` 32, `"choice"` 40) và `tone` (`"inverse"` cho nền tối); chip sổ tô như chip đang chọn.
  - `ds/breadcrumb`: `type-body`, mục hiện tại `font-medium`, `ChevronRight` 16. `ds/info-row`: cao tối thiểu 44, có đường chia, nhãn 150, giá trị `font-medium`.
  - `ui/button`: kiểu mới `primary-inverse`. Mới `ds/date-field.tsx` (`DateField`).
  - Ba biểu đồ: bảng dữ liệu ẩn bọc trong `<div className="sr-only">`.
- **Sửa cơ học ngoài phần dùng chung** (theo các quyết định trên, không đổi bố cục): `size="choice"` và khung chờ chip cao 40 ở `crop-picker`, `plant-form`, `disease-form`; tiêu đề `auth-card` sang `type-page-title`; `lg:top-20` → `lg:top-[calc(var(--size-topbar)+24px)]` ở `disease-form`, `disease-detail-view`, `history-detail-view`, `diagnosis-result-view`; `top-14` → `top-(--size-topbar)` ở thanh chọn nhiều của `history-list-view`; `scroll-mt-20` → theo `--size-topbar` ở `disease-form`, `crop-form`, `crop-picker`; chú thích đường dẫn ở `styles/tokens.css`.
- **Chữ Claude soạn mới (✎, Dương duyệt 30/11):** "Chọn ngày" (nút lịch của `DateField`, nhãn ẩn và tooltip) · "Ngày không hợp lệ" (lỗi dưới `DateField`) · "Đường dẫn trang" (tên vùng breadcrumb cho trình đọc màn hình) · gợi ý "dd/mm/yyyy" (DS 9.2).
- **Kiểm tra:** `npm run typecheck`, `npm run lint`, `npm run build` qua (27 route tĩnh). Server dev trả 200 cho `/dev/design-check`, `/dev/shells/user?layout=detail`, `/dev/shells/admin`, `/login`, `/`. Grep: không còn mã màu thô trong component (trừ `themeColor` ở `app/layout.tsx`, R5); không còn `type-h3` ở page header; không còn `sr-only` trên `<table>`. `type-h3` còn ở `result-cards`, `disease-detail-view`, `donut-chart` (không phải page header; R2a, R2c, R2e). Không chụp màn theo yêu cầu.
- **Prettier:** repo chưa sạch Prettier từ trước R1 (các file `HEAD` đã lệch), nên chỉ format hai file mới (`date-field.tsx`, `page-breadcrumb.tsx`), không format lại cả file cũ.
- **`/dev/design-check`:** thang chữ bản 2.1 (kèm class v2 còn tới R3), khoảng cách theo cấp, card thường, card con L3, card nổi bật kiểu A (3 tone) và kiểu B, chip (nghỉ, hover ép, đang chọn, vô hiệu; cỡ 32 và 40; trên nền tối), nút Primary trên nền tối, bảng căn cột bằng `defineTableColumns` có dòng ảnh 72, `DateField` (M, L, lỗi, vô hiệu), thanh trên có breadcrumb, page header có và không có nút. `/dev/shells/user?layout=detail`, `/dev/shells/admin` có breadcrumb.

### 21.5 R2a · `diagnosis` + chi tiết tra cứu (30/11)

- **Quyết định trong phiên (Dương chốt 30/11, theo đề xuất):** cột phải của màn kết quả chỉ dính khi vừa khung nhìn (ghi vào DS 6.5); sửa làm tròn của thanh độ tin cậy (lỗi có từ trước, ghi vào DS 7.16); không chụp màn.
- **Màn đã đổi:**
  - `/diagnose` S1: page header có mô tả; card bước 1 (ô số, tag "Bắt buộc", mô tả, chip cỡ 40; chưa chọn là card nổi bật kiểu B, đã chọn có dấu tích và "Đã chọn: {tên}"); card bước 2 "Tải ảnh lá cây" với vùng tải ảnh bản 2.1, hai nút trong khung, không khoá (DS2-26 b); "Hướng dẫn chụp" có mô tả, đường chia, mục L3. S3, S4: card ảnh giữ ô số và tiêu đề bước 2.
  - `/diagnose/result` S5 và `/history/detail` S2: breadcrumb ở thanh trên; page header không còn nút, có mô tả "Tra cứu lúc …"; lưới 7 + 5: card ảnh vuông (không tag, không gợi ý phóng to) và card đọc dài bên trái; card kết quả có dải đầu và hàng nút theo P4, card các khả năng (L3, thanh mảnh), card "Thông tin lượt tra cứu", lưu ý bên phải. Dưới 1024 một cột theo thứ tự trong screens.
- **Phần dùng chung đã đổi:** `UserPageShell`, `AdminPageShell` thêm prop `description`; `ds/image-dropzone` (bản 2.1, nút thứ hai); `ds/confidence-meter` (hộp, làm tròn xuống); `components/diagnosis/result-cards` (viết lại: `ResultDetail`, `ResultPhotoCard`, `ResultSkeleton`, `NumberedList`; bỏ `ResultCards`); `NumberedList` mới làm "Bệnh đang mắc" ở chi tiết cây đổi theo; `plants/save-to-plant` thêm `label`, `size`, `className`. Mới: `components/diagnosis/step-card.tsx`.
- **Chữ:** dùng các câu ✎ v2.1 đã duyệt (screens `diagnosis.md`, `history.md`); thêm `PLANTS_TEXT.SAVE_TO_PLANT_SHORT` "Lưu vào cây trồng" (đã duyệt ở R0). Không thêm câu mới.
- **Kiểm tra:** `npm run typecheck`, `npm run lint`, `npm run build` qua (27 route). Server dev trả 200 cho `/diagnose`, `/diagnose/result?id=1`, `/history/detail?id=1`, `/plants/detail?id=1`, `/dev/design-check`. Grep file của nhóm: không mã màu thô, không `font-semibold`, không `type-h0`/`type-h4`; `type-h3` chỉ còn ở số độ tin cậy (DS 7.16); không còn nút ở page header và tag trên ảnh của hai màn chi tiết; `type-footnote` chỉ ở lỗi dưới ô, tag, ô số, lưu ý.
- **Checklist DS 11 (bản 2.1):** đạt các dòng kiểm được bằng code (token, thang chữ, 4 cấp tiêu đề, một Primary mỗi màn, card mới, không nút ở page header màn chi tiết, chip đang chọn, trạng thái có màu và chữ, icon button có nhãn và tooltip, đủ trạng thái đang tải, rỗng, lỗi, mất mạng). **Chưa kiểm:** không vỡ ở 6 bề rộng, dock không che nút cuối trang, ảnh evidence (không chụp theo yêu cầu).
- **Còn lại cho phiên sau:** chi tiết cây vẫn còn nút ở page header (R2d); số độ tin cậy ở danh sách lịch sử dạng thẻ vẫn dùng `type-body font-medium` (R2b).

### 21.6 R2b · `history` S1 (30/11)

- **Quyết định trong phiên (Dương chốt 30/11, theo đề xuất):** mô tả "{total} lượt tra cứu" chỉ hiện khi đã tải xong và `total > 0`; bề rộng cột cố định của screens chỉ áp từ 1280, ở 1024–1279 các cột co theo nội dung; không chụp màn.
- **Màn đã đổi (`/history`):** page header có mô tả tổng theo bộ lọc, không còn nút; hàng công cụ padding 20 24, nút Tertiary Gray "Chọn"/"Xong" có icon `ListChecks` ở cuối hàng 1 (dưới 1024 cùng hàng chip lọc); hai ô ngày là `DateField`; bảng theo DS 7.10 bản 2.1: cột "Kết quả" (ảnh 48, tên `type-title`, meta 14), "Dạng kết quả", "Mức độ nguy hại" (chỉ `DISEASE`, còn lại "—"), "Độ tin cậy" (`type-title font-bold`) căn giữa, "Thời gian tra cứu" căn trái, thao tác căn phải; dòng 72; hàng nhóm cao 40 nền `surface-subtle` chữ 14/600. Danh sách thẻ dưới 1024: meta 14, hàng nhóm mới. Khung chờ theo dòng 72 và cột mới.
- **Phần dùng chung đã đổi:** `ui/table` `TableColumn` thêm `className` (cho bề rộng theo mốc). Không đổi API, hành vi lọc, chọn, xoá, hoàn tác, URL.
- **Chữ:** dùng câu ✎ v2.1 đã duyệt ở R0: "Dạng kết quả", "Mức độ nguy hại", "Thao tác" (tiêu đề ẩn, thay "Xoá"), "{total} lượt tra cứu". Bỏ khoá `COL_STATUS` "Trạng thái" của `history` (không còn chỗ dùng).
- **Kiểm tra:** `npm run typecheck`, `npm run lint`, `npm run build` qua (27 route); server dev trả 200 cho `/history`. Grep file của nhóm: không mã màu thô, không `font-semibold`, không `type-h*`, không còn `text-right` tự căn, không còn `input type="date"`, không còn nút ở page header; `type-footnote` chỉ ở lỗi khoảng ngày và dòng giới hạn 100 mục.
- **Checklist DS 11 (bản 2.1):** đạt các dòng kiểm được bằng code. **Chưa kiểm:** bề rộng bảng ở 1024 với dữ liệu dài nhất (rule "bảng nhiều cột"), không vỡ ở 6 bề rộng, dock và thanh chọn nhiều không che mục cuối, ảnh evidence (không chụp theo yêu cầu).

### 21.7 R2c · `disease_library` (1/12)

- **Quyết định trong phiên (Dương chốt 1/12):** trang chủ theo hướng C nhưng **bỏ khối chọn loại cây** ở hero (hàng chip và tiêu đề "Bước 1 · Chọn loại cây"); hero còn một cột chữ và nút "Chẩn đoán ngay" mở `/diagnose`. Đã sửa specs (US-05, BR-12), screens S1, DS 8 và DS2-21. Trước phiên: vùng tải ảnh ở `/diagnose` dùng lại minh hoạ `upload.png` thay cho icon trong ô tròn (DS 7.17, `screens/diagnosis.md`).
- **Màn đã đổi:**
  - `/`: hero tối (lời chào theo họ tên, câu chính `h1`, mô tả có số loại cây, dòng 3 bước, nút Primary trên nền tối); "Tra cứu gần đây" (3 lượt) + "Cây cần theo dõi" (cây đầu nếu đang có bệnh hoặc đang điều trị), hoặc "Cách hoạt động" khi chưa có lượt nào; "Bệnh cây hay gặp" 4 thẻ `tile`. Mỗi khối có đang tải, lỗi, rỗng riêng.
  - `/library`: thẻ `tile` bản 2.1 (padding 12, tên L3, loại cây 14, mô tả 2 dòng, tag ghim đáy); khung chờ theo thẻ mới.
  - `/library/detail` (và màn "Xem trước" của `catalog`, OQ-58): breadcrumb "Bệnh cây hay gặp › Thông tin bệnh"; tên `type-h2 font-bold`; mô tả và 4 mục `type-body-lg`, tiêu đề mục L2 cách nhau 32; bệnh liên quan tên L3; cột phải chỉ dính khi vừa khung nhìn.
- **Phần dùng chung:** mới `hooks/use-fits-viewport.ts` (dùng ở `result-cards` và chi tiết bệnh). `DiseaseCard` bỏ kiểu `feature`. Xoá `components/library/home-highlights.tsx`, câu "Thư viện bệnh đang được cập nhật.". Chip trên nền tối (`tone="inverse"`, R1) hiện không còn chỗ dùng, để R3 xem xoá.
- **Tài liệu cùng lượt code:** `api_disease_library.md` (trang chủ gọi L2 cỡ 4), `open_questions.md` OQ-37 (ghi đổi 6 → 4), `specs_disease_library.md` v0.5.
- **Kiểm tra:** `npm run typecheck`, `npm run lint`, `npm run build` qua (27 route); server dev trả 200 cho `/`, `/library`, `/library/detail?id=1`. Grep file của nhóm: không mã màu thô, không `font-semibold`, không `type-h0`/`h3`/`h4`; `type-footnote` chỉ ở lưu ý tham khảo và số trong ô tròn.
- **Checklist DS 11 (bản 2.1):** đạt các dòng kiểm được bằng code. **Chưa kiểm:** không vỡ ở 6 bề rộng (nhất là 4 thẻ bệnh ở 1024 và hàng "Tra cứu gần đây" ở 768), dock không che, ảnh evidence (không chụp theo yêu cầu).
- **Đổi sang hướng A (Dương 1/12, sau khi xem bản hướng C):** "Đổi homepage sang phương án A, tìm một ảnh cây đẹp, nét, vẫn bỏ các chip và câu đã đề cập".
  - Trang chủ: hero card trắng 7 + 5 (tag "Nhận diện bệnh qua ảnh lá", câu chính `type-display`, mô tả, "Chẩn đoán ngay" + "Xem bệnh cây hay gặp", dòng số liệu L1/L2) và ảnh bên phải; "Cách hoạt động" luôn hiện; 4 thẻ bệnh. Bỏ thẻ "Ví dụ kết quả" (kết quả giả, chưa có nội dung được duyệt; thêm lại được nếu Dương muốn). Chỉ gọi L1, L2; bỏ H1, P1.
  - Ảnh hero: `frontend/public/images/home-hero.jpg`, thu nhỏ từ "Man rice paddy work.jpg" (Wikimedia Commons, Sasin Tipchai qua Pixabay, **CC0**, không bắt buộc ghi công; 2832 × 4240 → 1068 × 1600, 490 KB). Đã xem các ứng viên khác: ảnh 7 loại cây trong `data/images/crops/` (CC BY, CC BY-SA, phải ghi công), ảnh USDA ARS miền công cộng (lá ngô có hạt chế phẩm, dễ tưởng sâu bệnh; bắp ngô).
  - Thêm lại utility `type-display` (DS 3.3); `HOME_TEXT` đổi sang câu của hướng A; specs v0.6 (mục 1, US-05, BR-12, BR-13; bỏ BR-14); screens S1 viết lại; DS 8, DS2-21. Nút Primary trên nền tối và chip trên nền tối (R1) hiện không còn chỗ dùng, để R3 xem xoá.

### 21.8 R2d · `my_plants` S1 → S6 (1/12)

- **Quyết định trong phiên (Dương duyệt kế hoạch 1/12):** cột phải của chi tiết cây cũng theo quy tắc "chỉ dính khi vừa khung nhìn" (DS 6.5 bản 2.1) như R2a, R2c. Không thêm dòng nhắc việc trên thẻ cây (P7).
- **Màn đã đổi:**
  - `/plants`: thẻ cây bản 2.1 (padding 12, tên L2, meta 14); "Thêm cây" cỡ L; khung chờ theo thẻ mới.
  - `/plants/new`, `/plants/edit`, modal "Thêm ghi chú": "Ngày trồng", "Ngày thực hiện" dùng `DateTextField` (mới trong `components/ds/field.tsx`, bọc `DateField` kèm nhãn, gợi ý, lỗi).
  - `/plants/detail`: page header chỉ còn nút quay lại, tên cây L1 và tag tình trạng. Card thông tin cột phải: Primary L "Chẩn đoán lại" (dưới 768 vẫn dính đáy, không lặp trong card), hàng Secondary Gray "Cập nhật tình trạng" (khi được chuyển) và "Nhắc tôi kiểm tra lại", đường chia, "Chỉnh sửa" và "Xoá cây". Hai hàng nút chia đôi theo bề rộng card (`@container`: hàng Secondary từ 448, hàng Tertiary từ 256), hẹp hơn thì xếp dọc; ở 1024 → 1440 cột phải 4 cột nên hàng Secondary thường xếp dọc, ở tablet chia đôi. Breadcrumb "Cây trồng của tôi › {tên cây}" qua `usePageBreadcrumb`, chỉ có khi đã tải xong. Tên bệnh, "Hướng xử lý", tiêu đề nhắc L3; dòng "Lần tới" meta 14.
  - Dòng thời gian: tiêu đề ngày `type-body font-bold text-fg-subtle`; tiêu đề mục L3.
  - `/notifications`: tiêu đề mục `type-title` (đã đọc weight thường, `text-fg-subtle`), thời gian meta 14; khung chờ khớp cỡ mới.
  - Modal "Lưu vào cây trồng của tôi" (S5): loại cây meta 14.
  - `/profile`: đã rà, không cần sửa.
- **Tài liệu cùng lượt code:** `design_system/screens/my_plants.md` (khối v2.1 ở S1, S3, dòng thời gian, S5, S6; mục "Ghi chú khi code bản 2.1"). Không đổi specs, API.
- **Kiểm tra:** `npm run lint`, `npm run typecheck`, `npm run build` qua (27 route). Các lớp `@md:grid-cols-2`, `@md:col-span-2`, `@3xs:grid-cols-2` có trong CSS đã build. Grep file `plants`, `notifications`, `profile`: không còn `input type="date"`, `type-h3`, `type-h4`, `font-semibold`, `rounded-lg`; `type-footnote` chỉ còn ở dòng lỗi của `/profile` (đúng DS 3.3).
- **Checklist DS 11 (bản 2.1):** đạt các dòng kiểm được bằng code. **Chưa kiểm:** không vỡ ở 6 bề rộng (nhất là hàng nút trong card thông tin ở 1024 và 768), dock không che nút dính đáy, ảnh evidence (không chụp theo yêu cầu).

### 21.9 R2e · `dashboard` S1, S2 (1/12)

- **Quyết định trong phiên (Dương duyệt kế hoạch 1/12):** S1 không có breadcrumb; S2 có "Dashboard › {tiêu đề}". Không thêm chữ chưa duyệt của hình 06 ("Đơn vị: lượt", đơn vị "người"). Chỉ nhóm "Bệnh và danh mục" dùng `items-start`. `Segmented` giữ như hình 06. Theo P8: mô tả "Từ … đến …", tên "Số lượt chẩn đoán", trục ngày đầu/giữa/cuối, tiêu đề ẩn "Hạng".
- **Màn đã đổi:**
  - `/admin`:
    - Page header L1 "Dashboard", mô tả "Từ dd/MM/yyyy đến dd/MM/yyyy", `Segmented` bên phải (dưới 768 xuống dòng, rộng hết). "Tuỳ chọn" mở hàng hai `DateField` ngay dưới page header, căn phải. Bỏ hàng khoảng thời gian riêng.
    - Bốn nhóm L2 ("Tổng quan", "Hoạt động chẩn đoán", "Loại cây và mô hình", "Bệnh và danh mục") cách nhau 32, card L3.
    - KPI theo DS 7.18 bản 2.1. "Chất lượng mô hình" là info row số liệu, phiên bản là tag chữ mono.
    - Donut: số giữa 24 đậm, chấm chú giải tròn 10.
    - Hai bảng khai báo cột một lần (số đếm căn giữa), dòng "Tổng" weight 600. Thẻ dưới 768 meta 14.
    - Khung chờ 4 nhóm.
  - `/admin/diagnoses`:
    - Breadcrumb "Dashboard › Lượt chẩn đoán" (hoặc "Lượt "Chưa xác định"").
    - Bảng: "Dạng kết quả" (đổi từ "Trạng thái") và "Độ tin cậy" căn giữa, độ tin cậy `type-title font-bold`. Dòng có ảnh 72, ảnh 48 bo 8, tên `type-title`, meta 14.
    - Thẻ dưới 768 và hộp thoại ảnh theo chữ mới. Khung chờ header 48, dòng 72.
- **Thành phần dùng chung đổi:**
  - `ds/kpi.tsx`: cũng đổi hai số liệu ở trang Nhãn mô hình (`catalog`).
  - `ds/info-row.tsx`: thêm prop `metric`.
  - `ds/donut-chart.tsx`: hết `type-h3`.
- **Tài liệu cùng lượt code:** `design_system/screens/dashboard.md` (khối chốt R2e ở S1, khối v2.1 ở S2, mục "Ghi chú khi code bản 2.1"). Không đổi specs, API.
- **Kiểm tra:**
  - `npm run lint`, `npm run typecheck`, `npm run build` qua (27 route). Các lớp mới có trong CSS đã build.
  - Grep `components/dashboard` và ba biểu đồ: không có `type-h0`/`h3`/`h4`, `font-semibold`, `input type="date"`, `text-right` tự căn, `sr-only` trên `<table>`.
  - `type-footnote` chỉ còn ở nhãn trục và nhãn cột biểu đồ, tooltip ngày, đơn vị trong donut, "Kỳ trước", lỗi dưới ô ngày.
- **Checklist DS 11 (bản 2.1):** đạt các dòng kiểm được bằng code. **Chưa kiểm:**
  - chữ đè biểu đồ trên Chrome và Firefox;
  - không vỡ ở 6 bề rộng (nhất là hàng ô ngày "Tuỳ chọn" ở 1024 và 768, info row số liệu ở cột 4 tại 1024);
  - ảnh evidence (không chụp theo yêu cầu).

### 21.10 R2f · `catalog` S1 → S6 (1/12)

- **Quyết định trong phiên (Dương duyệt kế hoạch 1/12):**
  - Card "Xuất bản" của S2 chỉ dính khi vừa khung nhìn, như cột phải các màn chi tiết.
  - Breadcrumb chỉ ở màn con: S2 "Danh mục bệnh › Thêm bệnh / Sửa bệnh", S5 "Danh mục loại cây › Thêm loại cây / Sửa loại cây". Ba màn danh sách không có breadcrumb, như dashboard.
  - "{total} bệnh" là tổng theo bộ lọc hiện tại (như `history`, P9).
  - S4 dùng ảnh 48 theo DS 7.10 (review ghi 40).
  - Ô tải trong lưới ảnh S2 giữ kiểu bản gọn.
- **Màn đã đổi:**
  - **S1 `/admin/catalog`:**
    - Mô tả "{total} bệnh" (khi đã tải và > 0); "Thêm bệnh" cỡ L; hàng công cụ 20 24.
    - Bảng khai báo cột một lần (trạng thái, "Nổi bật" căn giữa; thao tác phải). Tên `type-title`, loại cây meta 14.
    - "Hiển thị {a}–{b} trên {tổng}" `type-body text-fg-subtle`. Thẻ dưới 1024 meta 14.
  - **S4 `/admin/catalog/crops`:** mô tả "{n} loại cây"; "Thêm loại cây" cỡ L; bảng căn cột ("Số bệnh", trạng thái giữa); dòng có ảnh 72, ảnh 48, tên `type-title`; thẻ meta 14.
  - **S6 `/admin/catalog/labels`:**
    - Page header chuyển vào view, mô tả "{n} mã lớp"; hàng công cụ 20 24; bảng căn cột.
    - "Gán cho" ở thẻ, danh sách "Không còn trong mô hình", ghi chú chân card lên 14.
    - KPI theo bản 2.1 từ R2e.
  - **S2 form bệnh:** chip "Nhóm tác nhân", "Mức độ nguy hại" cỡ 40; card "Xuất bản" chỉ dính khi vừa khung nhìn; breadcrumb ở thanh trên.
  - **S3 xem trước:** thanh trên cao 64, nền `surface`, viền dưới; tiêu đề "Xem trước" `type-subsection` (hết `type-h4`); nội dung cách thanh 24/32.
  - **S5 form loại cây:** breadcrumb ở thanh trên; phần còn lại đã đúng, không sửa.
- **Thành phần dùng chung đổi:**
  - `ds/pagination.tsx`: dòng tóm tắt `type-body text-fg-subtle`. Chỉ `catalog` truyền dòng này.
  - `catalog/list-parts.tsx`: thêm `TOOLBAR_CLASS`. `RowsSkeleton` có hàng tiêu đề 48 và ba cỡ dòng `text` 52, `meta` 64, `media` 72.
- **Tài liệu cùng lượt code:** `design_system/screens/catalog.md` (khối "Đã làm ở R2f", các mục bảng, S2, S3, S6). Không đổi specs, API.
- **Kiểm tra:**
  - `npm run lint`, `npm run typecheck`, `npm run build` qua (27 route). Các lớp mới có trong CSS đã build.
  - Grep `components/catalog`: không có `type-h0`/`h3`/`h4`, `font-semibold`, `rounded-lg`, `text-right` tự căn. `type-footnote` chỉ còn ở gợi ý và lỗi dưới ô tải ảnh.
- **Checklist DS 11 (bản 2.1):** đạt các dòng kiểm được bằng code. **Chưa kiểm:**
  - bề rộng bảng S1 ở 1024 (header weight 600 và tên 16 làm bảng rộng thêm; nếu tràn thì cắt bớt cột hoặc gộp ngày vào dòng meta);
  - không vỡ ở 6 bề rộng;
  - ảnh evidence (không chụp theo yêu cầu).

### 21.11 R3 · Rà chéo, kiểm trình duyệt, dọn phần cũ (1/12)

- **Grep toàn `frontend/` (mục 1, sạch 8/8):**
  - `type-h3` làm tiêu đề trang: **0** (chỉ còn `type-h3 font-bold` cho số độ tin cậy ở `ds/confidence-meter.tsx`, đúng DS 7.16). `PageHeader` và `AuthCardHeader` đều dùng `type-page-title`.
  - `CardTitle` không có cấp: **0** (`ui/card.tsx` ép prop `level: "section" | "subsection"` bắt buộc, `tsc` qua).
  - `type-footnote` cho meta: **0** (chỉ còn ở tag/badge, trục/nhãn biểu đồ, gợi ý/lỗi dưới ô, lưu ý tham khảo, giới hạn 100 mục, "Kỳ trước" KPI, số thứ tự bước).
  - `sr-only` trên `<table>`: **0** (`bar-chart.tsx`, `line-chart.tsx`, `donut-chart.tsx` bọc `<div className="sr-only">`).
  - `TableHead` và `TableCell` lệch căn: **0** (mọi bảng dùng `defineTableColumns` + `TableColumnHeads` + `TableCell align={...}`).
  - Nút ở `PageHeader` màn chi tiết: **0** (`/diagnose/result`, `/history/detail`, `/plants/detail`, `/library/detail`, `/admin/diagnoses`).
  - Chip đang chọn dùng `bg-item-selected`: **0** (`filter-chip.tsx` dùng `bg-chip-selected`).
  - `input type="date"` hiện trực tiếp: **0** (chỉ còn `<input type="date">` ẩn bên trong `DateField`).
  - Grep phụ `ui-design-rules.md`: `font-semibold` = 0, `rounded-lg` = 0, primitive trong TSX = 0, màu mặc định Tailwind = 0, `transition` thiếu thời lượng = 0, mã màu thô chỉ còn `themeColor` (R5) và 4 màu logo Google.
- **Dọn phần cũ (mục 2):**
  - Xoá utility/token/prop không còn dùng: `type-h0`, `type-h4` (`SheetTitle` và `Logo` cỡ 40 chuyển sang `type-section`), `--border-inverse` / `border-line-inverse`, `Button` variant `primary-inverse`, `FilterChip`/`FilterChipGroup` prop `tone="inverse"`, `Kpi` prop `hero`.
  - Xoá `frontend/components/ui/separator.tsx` (0 nơi import). Cập nhật ghi chú ở `app/dev/design-check/page.dev.tsx`.
  - Giữ `type-h1` (`home-view.tsx` hero `< 768`), `type-h2` (`type-h2 font-bold` tên kết quả/KPI/donut), `type-h3` (`confidence-meter.tsx`) theo DS 3.3 / 7.16; giữ `ui/popover`, `ui/radio-group`, `ui/tabs` (hiển thị ở `/dev/design-check`, thuộc bộ DS 10.4).
- **Kiểm trình duyệt (mục 3) và sửa lỗi phát hiện:**
  - Chạy Playwright trên Chromium (dữ liệu API giả lập) qua **23 route × 6 bề rộng (1440, 1280, 1024, 768, 390, 360) = 138 lượt**: mọi màn thật gồm bảng S1 `catalog` ở 1024 (với mã lớp 39 ký tự), nút dính đáy trên mobile và biểu đồ đều vừa khung.
  - **Lỗi phát hiện & đã sửa:**
    1. `/admin` và `/admin?range=custom` ở **360 px** tràn ngang `368 > 360`: `Kpi` (`components/ds/kpi.tsx`) thiếu `min-w-0 grid-cols-1`, và tag so sánh kỳ trước `"+50,0% so với kỳ trước"` (`whitespace-nowrap`, rộng 163 px) đẩy card KPI 2 cột vượt khung. Đã thêm `min-w-0 grid-cols-1` vào `Kpi` và cho phép tag `Trend` trong `components/dashboard/dashboard-view.tsx` xuống dòng khi `< 640` (`max-sm:whitespace-normal`). Kiểm lại cả 6 bề rộng: `scrollWidth === clientWidth`.
    2. `/dev/design-check` ở **390 px** và **360 px** tràn ngang `447 > 390`: khung grid ngoài, `Section` và hàng card trong mục `#cards` thiếu `grid-cols-1`/`min-w-0` nên `FilterChipGroup` cuộn ngang làm nở trang. Đã thêm `grid-cols-1` và `min-w-0`; kiểm lại cả 6 bề rộng hết tràn.
  - **Firefox (148.0.2):** máy không có binary Firefox của Playwright nên đã kiểm render trực tiếp bằng `firefox --headless` trên `/dev/design-check` (xác nhận nền canvas, card `shadow-card`, `StatusTag`, `Be Vietnam Pro` hiển thị đúng). Các màn cần đăng nhập trên Firefox và bước chụp ảnh evidence (`docs/*/evidence/ui-v2.1/`) được bỏ qua theo xác nhận của Dương (1/12).
- **Kiểm tra chất lượng (mục 4 & 6):**
  - `npm run lint`, `npm run typecheck`, `npm run build` (27 route tĩnh) đều qua sau lần sửa cuối.
  - `/review-code` và `/cross-check` độc lập (subagent riêng ngữ cảnh): **PASS**, không có lỗi Chặn / Quan trọng / Nhỏ.
  - Cập nhật `design_system/web/DESIGN_SYSTEM_WEB.md` (`2.1 · đã áp dụng · 1/12/2026`, chỉnh `DS2-22`), `.claude/rules/frontend/ui-design-rules.md` (bản 2.1 sau R3, bổ sung quy tắc grid `min-w-0` + tag KPI hẹp), và hoàn tất mục `Đợt v2.1` trong `docs/ui_v2_migration.md`.
