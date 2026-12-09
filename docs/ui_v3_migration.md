# Chuyển giao diện sang bản v3 (hướng B "Mầm")

> **Trạng thái: ĐÃ DUYỆT (Dương, 09/12/2026: "Đồng ý với các đề xuất của bạn, bắt đầu quá trình xây dựng UI mới ngay, các file rule cần sửa thì update lại luôn").** Chốt phương án A (mục 2.1) và DS3-01 → DS3-12 (mục 2.2). V1 làm xong 10/12 trên nhánh `ui-v3`, **Dương duyệt 10/12** cùng các chỗ lệch L1 → L7 và mặc định DS3-06 ("Đồng ý các chỗ lệch, commit và làm tiếp bước tiếp theo"); đang làm V2 (mục 7).
> **Mở đầu mọi phiên V0 → V3 bằng file này**, giống cách dùng `docs/ui_v2_migration.md` ở hai đợt trước.
> Đợt này **chỉ đổi giao diện**: không đổi nghiệp vụ, API, route, luồng, phân quyền hay câu chữ trong specs.
> Nguồn thiết kế: Figma file Planning, trang "Tùng Dương Playground", Section `2991:80887` (64 khung + khung "T0 · Token để code"). Bản đồ khung ở mục 4.
> Người duyệt: Nguyễn Tùng Dương.

## 1. Bối cảnh và ràng buộc

| Ràng buộc | Hệ quả cho đợt này |
|---|---|
| Nộp quyển 10–17/12; đợt nghiệm thu web W2 → W5 và sửa lỗi iPhone vòng 1 đang chạy trên `tduong-dev` | Làm trên **nhánh riêng `ui-v3`** tách từ `tduong-dev`; việc sửa lỗi nghiệp vụ vẫn ở `tduong-dev` và được merge sang `ui-v3` mỗi ngày |
| Mọi commit trên `main` tự deploy lên production; từ 21/12 không merge vào `main` | `ui-v3` chỉ vào `tduong-dev` rồi `main` sau khi qua cổng ở mục 6; hạn chót vào `main` là 20/12 |
| Luật 8 của `CLAUDE.md` và `.claude/rules/frontend/ui-design-rules.md` đang bắt buộc DS web v2.1 | Bản v3 trái nhiều luật hiện hành (mục 3). Phải có quyết định DS3-xx của Dương và bản DS mới **trước khi code** |
| Tên token ngữ nghĩa và tên class (`bg-surface`, `text-fg-*`, `type-*`, `rounded-xl`…) đang dùng ở 147 file `.tsx` | **Giữ tên, đổi giá trị.** Phần lớn giao diện đổi theo ngay ở V1 mà không phải sửa từng màn |
| Bảng màu v3 dùng lại đúng các dải olive, hazel, crimson, sky của `tokens.css` | Chỉ thêm một dải xám ngả olive mới cho nền, viền và chữ; ánh xạ tone của `StatusTag` giữ nguyên |

## 2. Các điểm đã chốt (09/12)

### 2.1 Thời điểm làm

| Phương án | Nội dung | Được | Mất |
|---|---|---|---|
| **A · Làm ngay, song song** (**đã chốt 09/12**) | V0 → V3 trong 10–14/12 trên `ui-v3`. Có **điểm dừng tối 11/12**: nếu V1 chưa được duyệt thì cất nhánh, quyển dùng bản v2.1, làm tiếp theo phương án B | Ảnh trong quyển, bằng chứng test và bản demo cùng một giao diện | Chạy chung thời gian với W2/W3 và viết quyển; ảnh bằng chứng đã chụp trên v2.1 phải chụp lại |
| B · Sau khi nộp quyển | V0 → V3 trong 17–20/12, vào `main` trước 21/12 | Không đụng tiến độ nộp quyển | Quyển in giao diện v2.1, buổi bảo vệ chạy v3; chỉ còn iPhone vòng 2 (18–20/12) để bắt lỗi trước khi đóng băng |

Ước lượng 4 ngày làm việc là của Claude, dựa trên hai đợt trước: v2 mất 3 ngày (26–28/11), v2.1 mất 2 ngày (30/11–01/12). Chưa được kiểm chứng cho đợt này.

### 2.2 Quyết định thiết kế (đánh số tiếp theo DS2-33)

| # | Câu hỏi | Bản v3 trong Figma | Luật hiện hành bị thay |
|---|---|---|---|
| DS3-01 | Font | **Plus Jakarta Sans** cho chữ; **Geist Mono** cho số liệu khu quản trị. Cả hai có sẵn trong `next/font/google` kèm bộ `vietnamese` (đã kiểm trong `node_modules/next`), không thêm dependency | DS2-01 (giữ Be Vietnam Pro) |
| DS3-02 | Thang chữ | Dùng SemiBold, Bold, ExtraBold và cỡ 13. Giữ tên `type-*`, đổi giá trị | "Không dùng `font-semibold`, cỡ 11, 13"; bảng 4 cấp tiêu đề DS2-22 |
| DS3-03 | Hình khối | Card bo 28, nút và ô nhập dạng viên thuốc, tag bo tròn có chấm màu | "Không dùng card bo 32, nút viên thuốc"; `rounded-xl` = 12 |
| DS3-04 | Nền và card | Nền trang `#E9EBDD`; card trắng **không viền, không bóng**; nền chìm `#F3F4EC` | DS2-23 (viền `border-line-card` + `shadow-card`) |
| DS3-05 | Khung điều hướng từ 768 | Sidebar **trắng, nổi, bo 28, rộng 248**; menu tài khoản ở đáy sidebar. **Bỏ thanh trên 64**: nút ngôn ngữ và chuông nằm cùng hàng tiêu đề trang | DS2-02 (sidebar tối 240/64), DS2-24 (thanh trên) |
| DS3-06 | Sidebar thu gọn và breadcrumb | Figma **chưa vẽ** trạng thái thu gọn và không có breadcrumb. **Mặc định Claude chọn ở V1, Dương duyệt ở điểm dừng 10/12:** giữ nút thu/mở (thu còn 72, tự thu ở 768–1279 như cũ) vì ở 768–1024 sidebar 248 chiếm quá nhiều chỗ; **không vẽ breadcrumb** vì thanh trên đã bỏ, màn chi tiết đã có nút quay lại. Prop `breadcrumb` và `usePageBreadcrumb` vẫn nhận dữ liệu nên bật lại không phải sửa từng trang | Quy cách sidebar ở `ui_v2_migration.md` mục 1.3 |
| DS3-07 | Nút ở màn chi tiết | Kết quả chẩn đoán và chi tiết tra cứu có "Chẩn đoán lại" **ở hàng tiêu đề trang**; chi tiết cây giữ nút trong card thông tin | "Màn chi tiết không có nút ở page header" (DS2-24, P4) |
| DS3-08 | Card kết quả | Card nền tối, nút chính màu olive (`accent`), nút phụ nền trắng. Cần thêm kiểu nút `accent` và nút nền trắng trên nền tối (`primary-inverse`, đã xoá ở R3) | Danh sách kiểu nút DS 7.1 |
| DS3-09 | Khu quản trị | Kiểu "D1": card bo 20 có viền mảnh, số liệu mono, tiêu đề bảng nền chìm | Card và bảng dùng chung một kiểu |
| DS3-10 | Dưới 768 | Thanh trên **sáng**; dock đáy tối, mục đang chọn có nhãn chữ; bottom sheet bo 28. Bỏ seam, notch, nền sage của bộ homai | DS2-33 (lớp da homai), `styles/mobile.css`, `theme_color #282828` |
| DS3-11 | Minh hoạ trạng thái rỗng | **Giữ 14 minh hoạ đang có** trong `public/empty-states/`. Figma vẽ icon tròn chỉ vì thiếu ảnh | Không |
| DS3-12 | Hình mẫu trong repo | Xuất khung Figma thành PNG vào `design_system/web/v3/mockups/` như `review_v2.1/mockups/`. Lưu ý: repo công khai, file Figma là file công ty | Không |

Mọi dòng trong bảng đã được Dương đồng ý ngày 09/12; DS3-06 là mặc định của Claude, Dương duyệt ở điểm dừng V1 (10/12). DS3-12 chưa làm: việc xuất hình mẫu để sau điểm dừng V1.

Các điểm Claude đã tự quyết khi vẽ (ô chọn loại cây bằng ảnh, đăng nhập có ô ảnh, vùng tải ảnh trên mobile bỏ dòng "Kéo ảnh vào đây hoặc", lịch sử mobile dạng thẻ) được rà lại từng mục ở phiên V2 của feature tương ứng.

### 2.3 File được bảo vệ (luật 9)

Dương cho phép sửa thẳng ngày 09/12 ("các file rule cần sửa thì update lại luôn theo bản mới nhất này"). Đã sửa ở V0/V1 (10/12): `CLAUDE.md` (luật 8, bản đồ repo, bảng "Đọc gì"), `frontend/CLAUDE.md`, `.claude/rules/frontend/ui-design-rules.md` (viết lại cho v3), `.claude/rules/frontend/fe-coding-rules.md` (bảng thư mục, nguồn), `design_overview.md`. Các đề xuất R1 → R16 đang chờ ở `docs/mobile_app_plan.md` mục 10 **chưa gộp** (không thuộc phạm vi Dương cho phép lần này).

## 3. Bảng khoảng cách (khảo sát 09/12)

### 3.1 Token

| Nhóm | v2.1 | v3 | Cách đổi |
|---|---|---|---|
| Xám nền, viền, chữ | `gray-0 … gray-900` trung tính | Dải mới ngả olive: nền `#E9EBDD`, chìm `#F3F4EC`, viền `#E4E6D9` và `#D2D5C4`, chữ `#1C1C1A`, `#2A2A28`, `#5B5E55`, `#8B8E84` | Thêm primitive, trỏ lại semantic |
| Nút chính | `gray-800` | `#262626` | Đổi giá trị |
| Màu nhấn, trạng thái, biểu đồ | olive, hazel, crimson, sky | Giữ nguyên | Không đổi |
| Bo góc | 4 / 6 / 8 / 12 / 16 | Card 28 (quản trị 20), ô lồng 20, ảnh nhỏ 16, control 999 | Đổi giá trị thang, thêm token card |
| Bóng | `elevation-card` nhẹ | Card không bóng; giữ bóng cho lớp nổi | Đổi giá trị |
| Kích thước | sidebar 240/64, thanh trên 64, khung 1216 | sidebar 248/72 nổi cách mép 16, không thanh trên; **giữ giới hạn khung 1216** (1128 trong Figma chỉ là bề rộng còn lại ở 1440) | Đổi giá trị, bỏ token thừa ở V3 |

Giá trị đầy đủ lấy từ khung "T0 · Token để code" khi viết DS v3 ở V0.

### 3.2 Số chỗ dùng trong `app/` và `components/` (grep 09/12)

| Class | Số chỗ | Ghi chú |
|---|---|---|
| `rounded-md` 66 · `rounded-full` 59 · `rounded-xl` 19 · `rounded-sm` 11 · `rounded-2xl` 3 | 158 | Đổi theo token; rà riêng `rounded-md` vì dùng cho cả nút lẫn ô nhỏ |
| `type-*` (footnote 61, title 44, section 18, body-lg 18, h1/2/3 18, subsection 15, page-title 7, display 4) | 185 | Đổi giá trị utility trong `globals.css` |
| `font-medium` 78 · `font-bold` 38 | 116 | Rà theo thang chữ mới |
| `max-md:` 97 · `rounded-(--radius-m-*)` 9 · seam/notch 11 | 117 | Lớp da homai dưới 768, rà lại theo DS3-10 |
| `bg-surface-inverse` | 26 | Sidebar và thanh trên mobile, đổi theo DS3-05, DS3-10 |
| `<Card` 114 · `<Button` 116 · `<Table` 9 · `<StatusTag` 12 | | Đổi tại component gốc |

### 3.3 Component

| Nhóm | File | Việc |
|---|---|---|
| Gốc (19 file `components/ui/`) | `button`, `card`, `input`, `textarea`, `select`, `field`, `dialog`, `sheet`, `alert-dialog`, `table`, `tabs`, `checkbox`, `radio-group`, `switch`, `dropdown-menu`, `popover`, `tooltip`, `skeleton`, `label` | Đổi hình khối, cỡ, trạng thái; thêm kiểu nút theo DS3-08 |
| Dùng chung (`components/ds/`) | `status-tag`, `filter-chip`, `segmented`, `page-header`, `pagination`, `alert`, `toast`, `kpi`, ba biểu đồ, `info-row`, `confidence-meter`, `progress`, `image-dropzone`, `image-picker`, `date-field`, `time-field`, `states/*`, `logo`, `mobile-dock` | Đổi theo khung Figma; `page-header` nhận thêm nút ngôn ngữ và chuông (DS3-05) |
| Khung trang (`components/layout/`) | `sidebar`, `content-bar`, `mobile-bar`, `page-shells`, `user-menu`, `page-breadcrumb`, `notification-bell`, `language-toggle` | Làm lại theo DS3-05, DS3-06, DS3-10 |
| CSS | `styles/tokens.css`, `styles/mobile.css`, `app/globals.css`, `app/layout.tsx` (font, `themeColor`), `app/manifest.ts` | Mục 3.1 |

## 4. Bản đồ route → khung Figma

| Feature | Route | Web | Mobile |
|---|---|---|---|
| `auth` | `/login`, `/register`, `/profile` | A1, A2, U10 | M9, M10, M12 |
| `disease_library` | `/` | U1 | M1 |
| | `/library`, `/library/detail` | U7, U8 | M7, M8 |
| `diagnosis` | `/diagnose` | U2, U2b, U2c, U2d | M2, M2b, M2c, M2d |
| | `/diagnose/result` | U3, U3b, U3c; O5, O6 | M3; MS5 |
| `history` | `/history`, `/history/detail` | U4, U4b; O7 | M4 |
| `my_plants` | `/plants`, `/plants/new`, `/plants/edit` | U5, U5b | M5, M5b |
| | `/plants/detail` | U6; O1 → O4 | M6; MS1 → MS4 |
| | `/notifications` | U9 | M11 |
| `dashboard` | `/admin`, `/admin/diagnoses` | D1, D8, D8b | MA1 |
| `catalog` | `/admin/catalog`, `…/diseases/*` | D3, D4 | MA2 |
| | `…/crops`, `…/crops/*`, `…/labels` | D5, D7, D9, D6 | MA3, MA4 |
| Chung | khung trang, trạng thái | S0 (18 ô); menu quản trị mobile MA5 | |

**Chưa có khung Figma** (việc vẽ mobile tạm dừng 09/12): kết quả khoẻ mạnh, kết quả chưa xác định và chi tiết tra cứu trên mobile; form quản trị trên mobile; màn "Xem trước" bệnh; chế độ chọn nhiều ở lịch sử; skeleton; menu tài khoản; các form ở trạng thái thêm mới. Các màn này dựng bằng component đã đổi ở V1 và giữ bố cục hiện tại; không chặn tiến độ.

## 5. Kế hoạch

### V0 · Chốt và viết DS (nửa phiên, không sửa code chạy)

1. Dương chốt mục 2.1 và DS3-01 → DS3-12.
2. Tạo nhánh `ui-v3` từ `tduong-dev`.
3. Viết bản DS v3: cập nhật `design_system/web/DESIGN_SYSTEM_WEB.md` (mục 1 → 7, khối 10.1, thêm DS3-xx vào mục 13) theo khung T0 và các khung ở mục 4. Mục nào chưa kịp sửa thì quyết định ở mục 13 thắng, như cách hai đợt trước đã làm.
4. Xuất hình mẫu nếu DS3-12 được duyệt.
5. Soạn đề xuất sửa các file ở mục 2.3.

Xong khi: Dương duyệt DS v3 và đề xuất sửa rule.

### V1 · Nền móng (2 phiên)

1. `tokens.css`, `globals.css`, font ở `app/layout.tsx` (đọc hướng dẫn font trong `node_modules/next/dist/docs/` trước, theo `frontend/AGENTS.md`).
2. 19 component gốc, rồi component dùng chung (mục 3.3).
3. Khung trang: sidebar, hàng tiêu đề trang, thanh trên và dock mobile, menu trượt của khu quản trị.
4. Kiểu khu quản trị (DS3-09): ghi đè token theo phạm vi tại `AdminPageShell`, không nhân đôi component.
5. Cập nhật `/dev/design-check` và `/dev/shells/*` làm bảng đối chiếu.

Xong khi: `npm run lint && npm run typecheck && npm run build && npm run check:i18n` sạch; `/dev/design-check` ở 1440 và 390 khớp khung T0; mọi route còn mở được, không tràn ngang ở 390 và 360; Dương duyệt. **Đây là điểm dừng của phương án A.**

### V2 · Mỗi feature một lượt

Thứ tự: `auth` (kèm hồ sơ) → trang chủ và `disease_library` → `diagnosis` → `history` → `my_plants` (kèm thông báo) → `dashboard` → `catalog`.

Mỗi lượt:

1. Đọc `design_system/screens/<feature>.md`, specs và các khung ở mục 4.
2. Sửa bố cục cho khớp khung; không đổi câu chữ, không đổi hành vi. Chỗ khung Figma lệch specs thì specs thắng và ghi vào mục 7.
3. Sửa `screens/<feature>.md` ở những chỗ bố cục đổi.
4. Kiểm ở 1440, 1280, 1024, 768, 390, 360 và cả hai ngôn ngữ; đủ loading, rỗng, lỗi, mất mạng.
5. Chụp 1440 và 390 lưu `docs/ui_v3/`; chạy bộ lệnh kiểm ở V1.

### V3 · Dọn dẹp và hồi quy (1 phiên)

1. Xoá token, class, file không còn dùng (phần homai trong `mobile.css` nếu DS3-10 được duyệt, token sidebar tối, font cũ); chứng minh bằng grep.
2. Đổi `themeColor`, `manifest.ts`; kiểm lại icon PWA.
3. Chạy `npx playwright test` và lượt hồi quy W4 của `docs/web_test_plan.md` trên `ui-v3`.
4. Thử trên iPhone thật theo `docs/mobile_app_plan.md` mục 12.
5. Chụp lại ảnh dùng cho quyển và `evidence/` của các feature.

## 6. Cổng trước khi vào `main`

- [ ] V1 → V3 xong, checklist DS mục 11 (bản v3) tick hết cho từng feature
- [ ] `lint`, `typecheck`, `build`, `check:i18n`, Playwright đều sạch trên `ui-v3` sau khi merge `tduong-dev` mới nhất
- [ ] Hồi quy W4 không có lỗi Chặn
- [ ] Đã xem trên iPhone thật
- [ ] Dương duyệt và yêu cầu merge; không merge sau 20/12

## 7. Tiến độ và ghi chú

| Giai đoạn | Trạng thái |
|---|---|
| V0 | Xong 10/12: nhánh `ui-v3`; quyết định DS3-xx ghi vào DS mục 13; rule và file hướng dẫn đã sửa (mục 2.3). **Chưa làm:** viết lại chi tiết DS mục 1 → 7 (hiện mục 13 thắng), xuất hình mẫu DS3-12 |
| V1 | Xong 10/12, **Dương duyệt 10/12** (qua điểm dừng của phương án A). Chi tiết ở 7.1 |
| V2 `auth` · `disease_library` · `diagnosis` · `history` · `my_plants` · `dashboard` · `catalog` | Chưa |
| V3 | Chưa |

### 7.1 V1 đã làm gì (10/12)

- **Token** (`frontend/styles/tokens.css`): dải `stone` ngả olive thay `gray`; semantic trỏ lại; thêm `--bg-accent-bold*`, `--text-on-accent`, `--radius-inner-v`, `--space-card`, `--size-shell-gap`; bo góc 6 / 10 / 16 / 20 / 28; control 32 / 40 / 48; card không viền không bóng; khối `[data-area="admin"]` cho kiểu D1 (bo 20, viền mảnh, padding 24).
- **`app/globals.css`**: độ đậm 400 / 500 / 600 / 700 / 800 (`font-bold` từ 600 lên 700); thang `type-*` mới; `type-num` (Geist Mono); `rounded-lg` = 20; class mới `bg-accent-bold*`, `text-fg-on-accent`.
- **Font** (`app/layout.tsx`): Plus Jakarta Sans + Geist Mono qua `next/font/google` (font biến thiên). `themeColor` và `manifest` đổi sang `#E9EBDD`, thanh trạng thái iOS `default`.
- **`styles/mobile.css`**: bỏ seam, notch, nền sage, nút 52. Giữ tên `--seam-h`, `--surface-hero`, `--radius-m-*`, `--size-m-*` với giá trị trung tính; lớp `seam-before`, `card-notch` còn trong vài màn nhưng không còn CSS (vô hại), gỡ ở V2.
- **19 component gốc**: nút viên thuốc 32 / 40 / 48, thêm kiểu `accent` và `inverse` (DS3-08); ô nhập viên thuốc nền chìm; card `p-(--space-card)`, card lồng trong card thành khối chìm; modal và sheet bo 28; bảng header 44 chữ 13, dòng 56 (quản trị 48); menu, select, tooltip, checkbox, radio, nhãn.
- **Component dùng chung**: `StatusTag` / `Tag` viên thuốc 26; chip 36 / 40, chip đang chọn cùng một kiểu ở mọi bề rộng; segmented viên thuốc; `Kpi` số mono; logo tròn 34; `Avatar` thêm cỡ 36.
- **Khung trang**: sidebar trắng nổi 248 / 72, mục đang chọn là viên thuốc tối; **bỏ `content-bar.tsx`**; nút ngôn ngữ và chuông ở hàng tiêu đề trang; menu tài khoản ở đáy sidebar; thanh trên mobile sáng; dock có nhãn ngắn cho mục đang chọn; drawer quản trị nền trắng.
- **Tiện ích ở hàng tiêu đề** (`PageHeaderSlotContext` trong `components/ds/page-header.tsx`): khung trang đưa nút ngôn ngữ và chuông xuống **mọi** `PageHeader` nằm trong khung, kể cả page header do view tự vẽ (cây trồng, chi tiết cây, chi tiết lịch sử, kết quả chẩn đoán, dashboard, danh mục). Trang không có page header nào (trang chủ) thì khung vẽ một hàng chỉ có hai nút đó. Nhờ vậy không màn nào có hai hàng tiêu đề.
- **Hai chỗ sửa sớm của V2** (một thuộc tính mỗi chỗ): hàng tìm kiếm của `disease_library` và hai nút chọn ảnh trên mobile của `diagnosis` gắn `data-on="canvas"` để không chìm vào nền trang.
- **Kiểm chứng**: `npm run lint`, `typecheck`, `build`, `check:i18n` đều sạch. `/dev/design-check` không tràn ngang ở 1440, 1280, 1024, 768, 390, 360. Đã xem `/dev/design-check`, `/dev/shells/user`, `/dev/shells/admin`, `/login` ở 1440 và 390. Đã chạy backend trên máy và xem các màn người dùng bằng một tài khoản thử: trang chủ, chẩn đoán (bước đầu), lịch sử (rỗng), bệnh cây hay gặp, cây trồng (rỗng), thêm cây, hồ sơ, thông báo (rỗng) ở 1440 và 390; trang chủ, chẩn đoán, bệnh cây, thêm cây, hồ sơ ở 360: không màn nào tràn ngang. Ảnh ở `docs/ui_v3/v1/`. **Chưa xem:** các màn quản trị với dữ liệu thật (mới xem qua `/dev/shells/admin`), các màn cần có dữ liệu (kết quả chẩn đoán, chi tiết lịch sử, chi tiết cây, chi tiết bệnh), bản tiếng Anh; chưa chạy Playwright.

### 7.2 Chỗ lệch khỏi bản vẽ (Dương duyệt 10/12)

| # | Chỗ | V1 đang làm | Lý do |
|---|---|---|---|
| L1 | Chữ phụ nhạt nhất (`text-fg-subtlest`) | `#666A5E`, không phải `#8B8E84` của bản vẽ | `#8B8E84` chỉ đạt khoảng 3,3:1 trên nền trắng; `#666A5E` đạt 4,5:1 trên cả card lẫn nền trang. `#8B8E84` còn dùng cho placeholder |
| L2 | Chữ cảnh báo (`text-fg-warning`) | giữ `hazel-800` của v2.1, không phải `#926E43` | `#926E43` trên nền `#F9EEDC` khoảng 4:1 |
| L3 | Nhãn ngắn của dock | "Trang chủ", "Chẩn đoán", "Lịch sử", "Cây trồng", **"Bệnh cây"** | Bản vẽ ghi "Thư viện" nhưng app không có chữ này; "Bệnh cây" là phần đầu của tên mục "Bệnh cây hay gặp", khớp tên trợ năng. Dương duyệt 10/12 |
| L4 | Khu quản trị, đầu sidebar | dòng "Quản trị" nằm dưới tên sản phẩm | Tên + tag cùng hàng không vừa bề rộng 248 |
| L5 | Nút Secondary Gray và ô nhập nằm thẳng trên nền trang | nền trắng (vùng có `data-on="canvas"`) | Nền `stone-100` gần trùng nền trang `stone-150` |
| L6 | Breadcrumb | không vẽ (DS3-06) | Xem bảng 2.2 |
| L7 | Số KPI và số trong bảng | Geist Mono ở cả khu người dùng (`Kpi`) | `Kpi` là component chung; nếu chỉ muốn mono ở khu quản trị thì đổi theo `data-area` |

### 7.3 Việc đã thấy, để lại cho V2

| Màn | Việc |
|---|---|
| `history` | Nhãn "Từ ngày", "Đến ngày" lệch lên so với ô ngày cao 40 |
| `my_plants` | Nhãn "Ảnh đại diện" ở form thêm cây chưa cùng kiểu với các nhãn trường khác (13 / 600) |
| Mọi màn | Gỡ `seam-before`, `card-notch`, `--seam-h`, `tone="hero"`; áp bố cục DS3-07, DS3-08 |
| `/dev/design-check` | Chữ chú thích trong trang còn ghi số đo của v2.1 |
