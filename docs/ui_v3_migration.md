# Chuyển giao diện sang bản v3 (hướng B "Mầm")

> **Trạng thái: ĐÃ DUYỆT (Dương, 09/12/2026: "Đồng ý với các đề xuất của bạn, bắt đầu quá trình xây dựng UI mới ngay, các file rule cần sửa thì update lại luôn").** Chốt phương án A (mục 2.1) và DS3-01 → DS3-12 (mục 2.2). V1 làm xong 10/12 trên nhánh `ui-v3`, **Dương duyệt 10/12** cùng các chỗ lệch L1 → L7 và mặc định DS3-06 ("Đồng ý các chỗ lệch, commit và làm tiếp bước tiếp theo"). V2 code xong cả 7 lượt 10/12, **Dương duyệt 10/12** cùng các chỗ lệch L8 → L48 ("Đồng ý các chỗ lệch, commit v2 và lên plan bước tiếp"). V3a, V3b, V3d xong 10/12. **Dương chốt 10/12** ("1 push, 2 bỏ, 3 duyệt, 4 mặc định. Ko cần làm v3c và v3f đâu, … sau đó push lên server và tôi sẽ trực tiếp UAT trên server luôn"): push `tduong-dev`; bỏ DS3-12; duyệt dòng rule "Mốc bề rộng tự đặt"; ảnh cho quyển theo danh sách mặc định; bỏ V3c, V3f, thay bằng UAT của Dương trên production; rà code lần cuối (mục 7.6) rồi đưa lên `main`. **Dương chốt font 10/12** (DS3-13, mục 7.7): "Sử dụng Phương án C, update hết lại vào Figma … Triển khai lên code, sửa đổi, check lỗi, remove các phần thừa … và deploy lên server. Update lại rule, trong tất cả cả file và design liên quan": Google Sans Flex thay Plus Jakarta Sans, độ đậm chỉ 400 / 500 / 600.
> **Mở đầu mọi phiên V0 → V3 bằng file này**, giống cách dùng `docs/ui_v2_migration.md` ở hai đợt trước.
> Đợt này **chỉ đổi giao diện**: không đổi nghiệp vụ, API, route, luồng, phân quyền hay câu chữ trong specs.
> Nguồn thiết kế: Figma file Planning, trang "Tùng Dương Playground", Section `2991:80887` (62 khung màn hình, khung ảnh mẫu "Assets" và khung "T0 · Token để code"; 10/12 đã xoá D2 và 8 khung thử font). Bản đồ khung ở mục 4.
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
| DS3-13 | Font chữ giao diện (thêm 10/12, sau V3) | **Google Sans Flex** cho chữ (trục `opsz`), Geist Mono giữ cho chữ số. Độ đậm chỉ 400 / 500 / 600: tiêu đề 600, nhãn, nút, tag, tên trong dòng 500, chữ thường 400; bỏ giãn chữ âm. Dương chọn phương án C trong 4 phương án vẽ thử trên Figma (mục 7.7) | DS3-01 (phần chữ), DS3-02 (độ đậm) |
| DS3-14 | Nút, icon trùng màu nền (thêm 10/12, CR của Dương) | Figma vẽ Secondary Gray và ô icon 40 nền stone, gần trùng nền trang `#E9EBDD`. **Đổi sang olive-400 `#CBD77E`** (màu logo): nút Secondary Gray trên card, sheet; ô icon 40 | Màu Secondary Gray (DS 7.1); L22, L43 ("Huỷ" nền xám) |
| DS3-12 | Hình mẫu trong repo | ~~Xuất khung Figma thành PNG vào `design_system/web/v3/mockups/` như `review_v2.1/mockups/`~~ **Bỏ (Dương, 10/12)**: repo công khai, file Figma là file công ty | Không |

Mọi dòng trong bảng đã được Dương đồng ý ngày 09/12; DS3-06 là mặc định của Claude, Dương duyệt ở điểm dừng V1 (10/12). DS3-12 Dương bỏ ngày 10/12. DS3-13 Dương chốt ngày 10/12.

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

### V3 · Dọn dẹp, hồi quy, ảnh cho quyển (kế hoạch 10/12; Dương cho chạy V3a, V3b trước: "chạy trước V3a và V3b")

Khảo sát 10/12 sau khi commit V2 (`b8728b8`): `tduong-dev` và `origin/tduong-dev` chưa có commit nào sau điểm tách nhánh (`9be9893`), nên `ui-v3` vào được `tduong-dev` bằng fast-forward. `themeColor`, `manifest` đã đổi ở V1; icon PWA (nền lime, lá tối) đã khớp logo v3. Playwright mới có `e2e/smoke.spec.ts` (2 test × 2 khổ); khoảng 250 test của W3 chưa viết.

| # | Việc | Ai | Khi | Xong khi |
|---|---|---|---|---|
| V3a | **Dọn code.** Xoá `--size-topbar` (`tokens.css`, chú thích ở `catalog/disease-preview.tsx`); `--surface-hero`, `--seam-h` và đoạn "tên cũ" trong `mobile.css`; khối `--sidebar-*` của shadcn trong `globals.css` (0 chỗ dùng). Giữ `PageBreadcrumb`, `usePageBreadcrumb` (DS3-06 cố ý giữ). `/dev/design-check`: chữ còn ghi "v2.1" và số đo cũ đổi sang v3 | Claude | 11/12 | Grep chứng minh không còn token, class ở cột "Cũ" của DS 10.4 và không còn tên ở dòng này; 4 lệnh kiểm sạch |
| V3b | **Hồi quy giao diện.** `npx playwright test` (smoke, hai khổ). Script chụp mọi route khu người dùng × 1440, 1280, 1024, 768, 390, 360 × hai ngôn ngữ: đo tràn ngang, nút vượt mép card. Chạy thật các luồng chính với backend và AI service trên máy: đăng nhập, chẩn đoán, lưu vào cây, đặt nhắc, ghi chú, xoá lịch sử, đổi ngôn ngữ, mất mạng | Claude | 11/12 | Bảng kết quả ở mục 7; lỗi chia Chặn / Quan trọng / Nhỏ, Chặn sửa ngay |
| V3c | ~~**Kiểm khu quản trị bằng ADMIN thật**~~ **Bỏ (Dương, 10/12): Dương UAT khu quản trị trên production.** (Claude không đăng nhập được, mục 7.4): ẩn, hiện, lưu nháp, xuất bản, xoá bệnh; thêm, sửa loại cây có ảnh; "Cập nhật theo mô hình" ở nhãn; đổi khoảng ngày ở dashboard; mở ảnh lượt chẩn đoán. Xem ở 1440 và trên điện thoại | Dương | Trước V3d | Dương báo đạt hoặc gửi lỗi |
| V3d | **Đưa `ui-v3` vào `tduong-dev`** (fast-forward, trên máy; push khi Dương bảo; `tduong-dev` không tự deploy). Làm trước khi sửa lỗi W2 trên `tduong-dev`, để W2, W3 làm trên giao diện v3 và không phải gộp hai nhánh cùng sửa một component | Claude, Dương duyệt | Sau V3a, V3b | `git log` của `tduong-dev` có `b8728b8` và commit V3a |
| V3e | **Ảnh cho quyển và `evidence/`** (hạn nộp 17/12). Hiện có 189 ảnh bản v2 ở `docs/<feature>/evidence/ui-v2/`. Chụp bản v3 vào `evidence/ui-v3/` theo danh sách hình Dương chọn cho quyển (Dương chọn danh sách mặc định 22 hình của Claude, 10/12; chụp sau vòng UAT để ảnh khớp bản cuối). Khu quản trị: script đọc email, mật khẩu ADMIN từ biến môi trường do Dương đặt trên dòng lệnh và Dương tự chạy; Claude không đọc `.env`, không thấy mật khẩu | Claude chụp, Dương chạy phần ADMIN | 12–14/12 | Đủ ảnh theo danh sách, dữ liệu thật, không lộ email tài khoản thử |
| V3f | ~~**iPhone thật.**~~ **Bỏ (Dương, 10/12): Dương UAT trên production, kể cả iPhone.** `ui-v3` chưa lên production nên dùng đường hầm của `mobile_app_plan.md` mục 12 (Caddy :8080 + ngrok, hoặc cloudflared), bản build (`npm run build` rồi `npm run start`). Sửa dòng 8 của bảng kịch bản (còn tả seam, notch của bộ homai) theo v3 trước khi thử; cài lại PWA để nhận icon và màu mới | Dương cầm máy, Claude mở đường hầm | 13–15/12 | Bảng kịch bản mục 12 đạt, trừ các mục đã biết (Q8) |
| V3g | **Nợ của V0.** Viết lại DS mục 1 → 7 và 10.1, 10.4 cho khớp code v3 (hiện mục 0.1 và 13 thắng). DS3-12 (xuất hình Figma vào repo): **bỏ** (Dương, 10/12) | Claude | Sau V3e, trước 20/12 | Dương duyệt DS |

Thứ tự gợi ý: V3a → V3b → (V3c song song) → V3d → V3e → V3f → V3g. Sau V3d, cổng ở mục 6 áp cho PR `tduong-dev` → `main` của W5; hạn chót vào `main` vẫn là 20/12.

Lưu ý cho W3: `web_test_plan.md` mục 6.3 định tạo ADMIN cho Playwright bằng `docker exec postgres_db psql`; ngày 10/12 lệnh nâng quyền ADMIN trong CSDL máy bị bộ kiểm quyền của Claude chặn. Tới W3 cần Dương cho phép rõ ràng hoặc tự chạy bước đó.

## 6. Cổng trước khi vào `main`

Dương đổi cổng ngày 10/12 ("Ko cần làm v3c và v3f đâu, … push lên server và tôi sẽ trực tiếp UAT trên server luôn"): UAT trên production thay cho kiểm ADMIN trên máy, buổi iPhone qua đường hầm và hồi quy W4 trước khi merge. Lỗi UAT sửa trên `tduong-dev` rồi đưa lên `main` như thường lệ.

- [x] V1 → V3a, V3b xong; rà code lần cuối (mục 7.6)
- [x] `lint`, `typecheck`, `build`, `check:i18n`, Playwright sạch trên `tduong-dev` (mục 7.6)
- [ ] ~~Hồi quy W4 không có lỗi Chặn~~ thay bằng UAT của Dương trên production
- [ ] ~~Đã xem trên iPhone thật~~ thay bằng UAT của Dương trên production
- [x] Dương yêu cầu đưa lên server (10/12), trước hạn 20/12

## 7. Tiến độ và ghi chú

| Giai đoạn | Trạng thái |
|---|---|
| V0 | Xong 10/12: nhánh `ui-v3`; quyết định DS3-xx ghi vào DS mục 13; rule và file hướng dẫn đã sửa (mục 2.3). **Chưa làm:** viết lại chi tiết DS mục 1 → 7 (hiện mục 13 thắng), xuất hình mẫu DS3-12 |
| V1 | Xong 10/12, **Dương duyệt 10/12** (qua điểm dừng của phương án A). Chi tiết ở 7.1 |
| V2 `auth` · `disease_library` · `diagnosis` · `history` · `my_plants` · `dashboard` · `catalog` | Xong cả 7 lượt 10/12, **Dương duyệt 10/12** cùng L8 → L48, đã commit trên `ui-v3`. `dashboard`, `catalog` mới kiểm bằng dữ liệu mẫu (tài khoản thử không phải ADMIN); Dương kiểm lại bằng tài khoản ADMIN thật ở V3. Chi tiết ở 7.4 |
| V3 | Kế hoạch ở mục 5. **V3a, V3b xong 10/12** (chi tiết ở 7.5). **V3d 10/12:** `tduong-dev` được fast-forward tới commit V3a, V3b của `ui-v3` trên máy (Dương: "commit và tiếp tục làm v3d"), chưa push; từ đây sửa lỗi W2, W3 làm trên `tduong-dev`. **10/12:** V3c, V3f bỏ (Dương UAT trên production); rà code lần cuối (mục 7.6); `tduong-dev` push và đưa lên `main` theo yêu cầu của Dương. Còn V3e (ảnh cho quyển, sau UAT) và V3g (viết lại DS mục 1 → 7) |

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

### 7.2b Chỗ lệch mới ở V2 (Dương duyệt 10/12)

| # | Màn | Đang làm | Bản vẽ | Lý do |
|---|---|---|---|---|
| L8 | Đăng nhập, tạo tài khoản (A1, A2) | Ô ảnh bên phải dùng ảnh và hai câu của hero trang chủ | Câu riêng do Claude thêm khi vẽ | Không thêm chữ mới trong đợt v3 |
| L9 | Trang chủ (U1) | Không có tiêu đề trang "Trang chủ"; `h1` là câu hero | Như bản vẽ | Ghi lại để biết: trang chủ là trang duy nhất không có `PageHeader` |
| L10 | Chi tiết bệnh (M8), chẩn đoán S3 (M2b), kết quả (M3) | Dưới 768 nút Primary dính đáy trên dock | Nút nằm trong card | DS3-07 giữ nút dính đáy; đổi thì sửa DS3-07 |
| L11 | Chẩn đoán, bước 1 (U2, M2) | Chip lựa chọn 40, xuống dòng | Ô ảnh tròn cho từng loại cây | L1 `GET /crops` không trả ảnh; thêm ảnh là đổi API |
| L12 | Chẩn đoán, vùng tải ảnh (U2, M2) | Minh hoạ `upload.png` | Ô tròn olive có icon | Dương chốt 1/12 giữ minh hoạ (DS 7.17) |
| L13 | Kết quả (M3) | Card kết quả nền tối ở mọi bề rộng; ảnh vuông | Card trắng; ảnh khung ngang | DS3-08; ảnh vuông theo quyết định 4 và P1 của `screens/diagnosis.md` |
| L14 | Kết quả (U3, U3b, U3c) | Tên kết quả và số độ tin cậy 28 px (`type-h2`) | Khoảng 40 và 52 px | Thang chữ trong rule chỉ cho `type-h2` ở tên kết quả; muốn to hơn thì thêm lớp chữ vào DS 0.1 |
| L15 | Kết quả (U3) | "Thông tin lượt tra cứu" vẫn có "Nhóm tác nhân" (và "Tên cây" khi đã gắn) | Chỉ "Loại cây", "Thời gian" | Bảng 4.6; không bỏ dữ liệu |
| L16 | Kết quả (U3) | Số độ tin cậy và chấm danh sách trên card tối dùng màu `accent-bold` làm màu chữ (`text-accent-bold`) | Olive như bản vẽ | Chưa có token chữ màu nhấn trên nền tối; nếu cần thì thêm `--text-accent` vào DS 2 và `tokens.css` |
| L17 | Lịch sử (U4) | Nút "Chọn" ở cuối hàng 1 của hàng công cụ trong card | Ở hàng tiêu đề trang | DS3-07 và rule: thao tác trên dữ liệu nằm ở hàng công cụ; hàng tiêu đề chỉ có nút ngôn ngữ, chuông |
| L18 | Lịch sử (U4, M4) | Hàng công cụ hai hàng; lọc loại cây là chip "Tất cả" + chip sổ; hai ô ngày có nhãn "Từ ngày", "Đến ngày" | Một hàng; ô chọn loại cây kiểu select; một ô khoảng ngày | DS2-19 (chip sổ), DS2-28 (`DateField`), OQ-42 (hai ô có nhãn); một hàng không vừa 1280 với các control này |
| L19 | Lịch sử (U4) | "Dạng kết quả" và "Mức độ nguy hại" hai cột; độ tin cậy chỉ có số, đứng trước "Thời gian tra cứu" | Hai tag chung một cột; số kèm thanh nhỏ; thời gian trước độ tin cậy | DS2-27 (mỗi cột một loại thông tin); thứ tự cột theo `screens/history.md` bản 2.1 |
| L20 | Lịch sử (U4, M4) | Nút "Xem thêm" | Phân trang số và dòng "Hiển thị 1–7 trên 38" | OQ-37 chốt "Xem thêm"; đổi là đổi hành vi |
| L21 | Lịch sử (M4) | Hàng công cụ vẫn trong card trắng; mỗi thẻ có nút xoá; có nút "Chọn" (thiếu chỗ thì xuống dòng riêng) | Bộ lọc nằm thẳng trên nền trang; thẻ không có nút xoá; không có "Chọn" | BR-08 (xoá từng mục và nhiều mục từ danh sách); một kiểu hàng công cụ cho mọi bề rộng |
| L22 | Hộp thoại xoá (O7) | "Huỷ" là Secondary Gray (nền xám) | Nút trắng có viền | DS 7.11: nút huỷ của hộp thoại là Secondary Gray; `ConfirmDialog` dùng chung mọi màn |
| L23 | Cây trồng của tôi (M5) | Dưới 768 "Thêm cây" là Primary L dính đáy trên dock | Nút ở hàng tiêu đề trang | DS3-07 (như L10) |
| L24 | Chi tiết cây (M6) | "Chẩn đoán lại" dính đáy trên dock; "Cập nhật tình trạng", "Đặt lịch nhắc" mỗi nút một hàng rộng hết | Primary trong card; hai nút phụ chia đôi một hàng | DS3-07 (như L10); nút cỡ L (48) chia đôi không đủ chỗ cho chữ ở 360 |
| L25 | Chi tiết cây (U6) | "Chỉnh sửa", "Xoá cây" là nút có viền (Tertiary Gray, Tertiary Negative) | Nút chữ không viền | M6 vẽ nút có viền; chọn một kiểu cho mọi bề rộng, khớp DS2-24 |
| L26 | Chi tiết cây (M6) | "Lịch nhắc" và "Dòng thời gian" giữ ô icon 40 theo loại, hàng phẳng có đường chia | Lịch nhắc là khối chìm có icon chuông; dòng thời gian dùng chấm nhỏ | Một kiểu cho mọi bề rộng như U6; icon theo loại nhắc (CR 01/12, OQ-83) mang thông tin mà chuông chung không có |
| L27 | Mọi sheet dưới 768 (MS3) | Primary ở trên, "Huỷ" ở dưới | "Huỷ" ở trên, Primary ở dưới | `Sheet`, `ConfirmDialog` dùng chung và các màn đã xong V2 theo thứ tự này; muốn đổi thì đổi một chỗ cho mọi sheet |
| L28 | Sheet ghi chú (O2) | `ImagePicker` không có khung nét đứt, nút "Tải ảnh lên" Tertiary Gray | Khung nét đứt | Component dùng chung với form thêm cây; theo U5b, M5b để mọi nơi cùng một kiểu |
| L29 | Sheet ghi chú, đặt lịch nhắc (O2, O3, MS3) | Bộ đếm ký tự dưới ô nhập, bên phải | Bộ đếm nằm trong ô | `TextareaField` của V1 dùng chung mọi form |
| L30 | Thông báo (U9) | Card rộng tối đa 720 (`--size-form`); thời gian chữ 14 | Card 760; thời gian chữ 13 | Dùng token bề rộng có sẵn; thời gian là meta `type-body` (rule mục 2) |
| L31 | Dashboard S1 (D1, MA1) | Giữ card "Số bệnh đang công khai", rộng hết hàng cuối, dạng dải ô theo loại cây + ô "Tổng" | Không có card này | Chỉ số của Bảng 4.12; không bỏ dữ liệu |
| L32 | Dashboard S1 (D1) | Tiêu đề card 18 / 700 (`type-section`) | Khoảng 16 / 600 | Rule: card đứng riêng là tiêu đề L2 |
| L33 | Dashboard S1 (D1) | Cột "Số lượt" của bảng bệnh nhiều nhất căn giữa | Căn phải | DS2-27: số đếm căn giữa |
| L34 | Dashboard, danh mục (D1, D3, D5, D8, MA2) | Loại cây dưới tên bệnh và meta chữ 14 | 12–13 | Rule: meta là `type-body text-fg-subtlest` |
| L35 | Dashboard S2 (D8) | Có "Hiển thị {a}–{b} trên {tổng}" bên trái nút trang | Chỉ có nút trang | Q2 của `catalog` (Dương chốt 27/11); `Pagination` dùng chung |
| L36 | Hộp thoại ảnh (D8b) | Nút đóng kiểu chung của `Dialog` | Nút tròn nền chìm | `Dialog` dùng chung mọi màn |
| L37 | Danh mục S1, S4 (MA2, MA3) | Dưới 768 "Thêm bệnh", "Thêm loại cây" xuống dòng dưới tiêu đề, cỡ L | Cạnh tiêu đề, nút nhỏ khoảng 32 | `PageHeader` chung xếp dọc dưới 768; vùng chạm ≥ 44; tiêu đề và nút L không vừa một hàng ở 360 |
| L38 | Danh mục S1 (MA2) | Lọc loại cây là chip "Tất cả" + chip sổ | Chỉ chip sổ | DS2-19; không có "Tất cả" thì không bỏ lọc được |
| L39 | Danh mục S1 (MA2) | Tên bệnh trên thẻ xuống dòng khi dài | Một dòng | Hai nút 44 chiếm chỗ; màn chạm không có `title` để đọc phần bị cắt |
| L40 | Nhãn mô hình S6 (MA4) | Mã chưa gán có nút "Thêm bệnh với mã này" | Nút bút chì | Giữ hành động và chữ của bản 2.1 |
| L41 | Nhãn mô hình S6 (D6) | Chữ trong alert màu `text-fg` | Chữ nâu cảnh báo | `Alert` dùng chung (DS 7.12) |
| L42 | Form bệnh S2 (D4) | "Xem trước" Secondary Brand (lime nhạt) | Olive đậm | `accent` chỉ dùng trên nền tối (DS3-08) |
| L43 | Form bệnh, form loại cây (D4, D7) | "Huỷ", "Ẩn"/"Hiện" là Secondary Gray (nền xám) | Nút trắng có viền | Như L22; cùng kiểu form cây của `my_plants` |
| L44 | Form bệnh S2 (D4) | "Xoá bệnh" có viền (Tertiary Negative) + icon `Trash2` | Nút chữ có icon | Như L25 |
| L45 | Form bệnh S2 (D4) | Bệnh đã gán mã lớp chỉ hiện chip loại cây hiện tại (khoá) | Đủ 7 chip | `cropLocked` của bản 2.1 (hành vi) |
| L46 | Form bệnh, form loại cây (D4, D7) | Bộ đếm ký tự dưới ô; ô nhiều dòng cao cố định, có tay kéo | Bộ đếm trong ô; ô tự cao | Như L29 |
| L47 | Form loại cây S5 (D7) | Bỏ ảnh bằng nút chữ "Bỏ ảnh" dưới ảnh | Nút `X` trên ảnh | `ImagePicker` dùng chung với `my_plants` |
| L48 | Danh mục, dashboard (D1, D3, D5, D6, D8) | Mép chữ của bảng và hàng công cụ lùi 24 | 20 | Padding card khu quản trị 24 (DS3-09): bảng thẳng hàng với tiêu đề card |

**Đổi so với V1 (theo bản vẽ, đã sửa ở V2):** chip đang chọn từ olive sang nền tối (`--bg-chip-selected` stone-850, chữ trắng; Figma U5b, U7), viền `Card highlight` tách sang token mới `--border-highlight` (olive-400); logo vuông bo 10 thay tròn; ô nhập chỉ đọc nền `field`, không viền.

### 7.3 Việc đã thấy, để lại cho V2

| Màn | Việc |
|---|---|
| `history` | ~~Nhãn "Từ ngày", "Đến ngày" lệch lên so với ô ngày cao 40~~ Đã sửa ở V2 |
| `my_plants` | ~~Nhãn "Ảnh đại diện" ở form thêm cây chưa cùng kiểu với các nhãn trường khác (13 / 600)~~ Đã sửa ở V2 |
| Mọi màn | Gỡ `seam-before`, `card-notch`, `--seam-h`, `tone="hero"`; áp bố cục DS3-07, DS3-08 |
| `/dev/design-check` | Chữ chú thích trong trang còn ghi số đo của v2.1 |
| `my_plants` | ~~Sheet "Lưu vào cây trồng của tôi" và "Gợi ý lịch nhắc" (O5, O6, MS5) mở từ màn kết quả: làm cùng `my_plants` vì component thuộc feature đó~~ Đã làm ở V2; O6 chưa chụp được vì dữ liệu trên máy chưa có chu kỳ tưới, bón của loại cây |
| `history` | ~~Chi tiết tra cứu đã đổi theo `ResultDetail` mới; danh sách `history` chưa làm~~ Đã làm ở V2 |
| Mọi màn có `useFitsViewport` | ~~Hằng số chừa chỗ đã bỏ thanh trên 64 (còn 24 + 24); chi tiết cây và form bệnh quản trị kiểm lại khi tới lượt~~ Đã kiểm ở V2: chi tiết cây 1440 × 900 dính ở 24, 1280 × 720 cuộn cùng trang; form bệnh (card "Xuất bản" cao 545) dính ở 24 ở 1440 × 900, 1280 × 720, 1024 × 768 |
| `catalog` S3 | ~~Thanh trên của "Xem trước" dùng `h-(--size-topbar)`, token đã về 0 ở V1 nên thanh co lại, nút đóng và tiêu đề bị đẩy khỏi màn~~ Đã sửa ở V2 (`h-16`). Token `--size-topbar` không còn chỗ dùng trong code (chỉ còn trong `tokens.css`); xoá ở V3 |

### 7.4 V2 đã làm (10/12)

| Feature | Khung | Việc chính | Ảnh |
|---|---|---|---|
| `auth` (kèm hồ sơ) | A1, A2, U10, M9, M10, M12 | `AuthScreen` hai card (form + ô ảnh) thay `AuthCardHeader`; `FormShell` chỉ còn nền; hồ sơ: nút phụ Tertiary Gray, ô chỉ đọc | `docs/ui_v3/auth/` |
| Trang chủ + `disease_library` | U1, U7, U8, M1, M7, M8 | Hero hai ô, "Cách hoạt động" ba ô, bệnh hay gặp kiểu bento (`DiseaseCard` thêm `feature`, `entry`, `compact`); chi tiết bệnh: card thông tin tách ra từ 1024 (`lg:contents`), "Chẩn đoán" có icon; `InfoRow` dưới 768 nhãn trái giá trị phải | `docs/ui_v3/disease_library/` |
| `diagnosis` | U2 → U3c, M2 → M3 | Lưới 1 : 0,44; thân bước rộng hết card; vùng tải ảnh mobile dạng khung; nút công cụ kiểu chữ, khoá khi đang phân tích; kết quả: card nền tối, "Chẩn đoán lại" ở hàng tiêu đề, lưới 0,56 : 1, ảnh gộp thông tin dưới 1024 (`screens/diagnosis.md` mục "Cập nhật v3") | `docs/ui_v3/diagnosis/` |
| `history` | U4, U4b, O7, M4 | Card chỉ còn hàng công cụ; bảng nằm trên nền trang, mỗi dòng là khối trắng (`Table rows="cards"` mới trong `ui/table.tsx`, kèm `CARD_ROW_CLASS` cho dòng); thẻ mobile trắng bo 20 (thời gian bên phải, nút xoá cuối hàng tag); thanh chọn nhiều thành khối dính `top-6`; nhãn ô ngày thẳng giữa ô 40; dưới 380 hai ô ngày xếp dọc; chi tiết dùng chung kết quả chẩn đoán (`screens/history.md` mục "Cập nhật v3") | `docs/ui_v3/history/` |
| `my_plants` (kèm thông báo) | U5, U5b, U6, O1 → O6, U9, M5, M5b, M6, MS3, M11 | Thẻ cây: từ 768 ảnh 16:9 có tag tình trạng trên ảnh, dưới 768 thẻ ngang ảnh 84; "Thêm cây" có icon. Chi tiết cây: nút có icon, dưới 768 tag tình trạng xuống dưới ảnh và thông tin thành 2 cột; tên bệnh là tên kết quả; "Hướng xử lý" dạng khối; nhắc lặp có tag "mỗi n ngày"; dính ở `top-6`. `ImagePicker` bỏ khung nét đứt (ảnh hưởng cả sheet ghi chú và form loại cây của `catalog`); tiêu đề `Sheet` thành `type-section` (mọi sheet). Thông báo: card 720, link "Đánh dấu tất cả đã đọc", "Xem thêm" Tertiary Gray (`screens/my_plants.md` mục "Cập nhật v3") | `docs/ui_v3/my_plants/` |
| `dashboard` | D1, D8, D8b, MA1 | Bỏ 4 tiêu đề nhóm; KPI rồi lưới 3 cột (`1fr : 1,22fr : 1fr`): số lượt (trải 2 cột) + tỷ lệ dạng kết quả; loại cây · bệnh nhiều nhất · chất lượng mô hình; "Số bệnh đang công khai" rộng hết dạng dải ô. Biểu đồ: đường có vùng tô và chỉ chấm điểm đang trỏ; donut dày 18; **cột thành thanh ngang ở mọi bề rộng** (`ds/bar-chart.tsx` viết lại), link loại cây xuống cuối card. Bảng bệnh nhiều nhất gộp loại cây dưới tên. S2: tên lượt `font-semibold`, thời gian, độ tin cậy `type-num`; hộp thoại ảnh dùng `InfoRow spread` (prop mới, nhãn trái giá trị phải). Component chung đổi: `Pagination` trang hiện tại viên tối (mọi bảng có phân trang), bảng trong khu quản trị lùi mép theo padding card (`ui/table.tsx`) (`screens/dashboard.md` mục "Cập nhật v3") | `docs/ui_v3/dashboard/` |
| `catalog` | D3 → D7, D9, MA2 → MA4 | "Thêm bệnh", "Thêm loại cây" có icon, cỡ mặc định. Bảng: tên `font-semibold`, mã `text-fg`, ngày và số `type-num`; mã lớp S1 rộng theo mốc (192 / 240 / 320). Dưới mốc có bảng: mỗi mục một thẻ trắng riêng trên nền trang, bỏ dòng meta nối "·" (`list-parts.tsx`: `CardList`, `LIST_ITEM_CLASS` mới, `CardListSkeleton` mới); hàng công cụ S1, S6 nằm trên nền trang dưới mốc. S6 bỏ lưới 8 + 4: hàng KPI + alert, card "Không còn trong mô hình", card bảng rộng hết. Form bệnh: lưới cách 16, "Xoá bệnh" có icon, ô tải ảnh icon `Upload` nút nền trắng; dính ở `top-6`. S3: sửa thanh trên co về 0 (xem 7.3) (`screens/catalog.md` mục "Cập nhật v3") | `docs/ui_v3/catalog/` |

**Kiểm tra `dashboard`, `catalog`:** tài khoản thử trên máy là USER; lệnh nâng tài khoản đó lên ADMIN trong CSDL máy bị bộ kiểm quyền của Claude chặn, nên Claude không đăng nhập được khu quản trị. Thay vào đó dựng tạm các trang dev trỏ tới đúng trang quản trị (đã xoá sau khi chụp) và trả **dữ liệu mẫu** cho mọi request API quản trị ngay trong trình duyệt (không request nào tới backend). Đã kiểm ở 1440, 1280, 1024, 768, 390, 360, bản tiếng Anh, trạng thái rỗng, lỗi, đang tải: không tràn ngang, không nút nào vượt mép card hay thẻ, bảng vừa card. **Còn lại:** Dương kiểm bằng tài khoản ADMIN thật với dữ liệu thật; các thao tác ghi (ẩn, hiện, lưu, xoá, cập nhật theo mô hình) chưa chạy vì mọi request đều là dữ liệu mẫu.

Kiểm tra trên máy: backend, frontend dev và AI service chạy cục bộ; tài khoản thử tạo lượt chẩn đoán thật (`DISEASE`, `UNCERTAIN`; không có ảnh lá khoẻ qua được lớp lọc nên `HEALTHY` chỉ kiểm bằng code). Chụp ở 1440, 1024, 768, 390, 360 và bản tiếng Anh; không màn nào tràn ngang.

### 7.5 V3a, V3b đã làm (10/12)

**V3a · Dọn code.**

- Xoá token không còn chỗ dùng: `--size-topbar` (`tokens.css`); `--surface-hero`, `--seam-h`, `--size-m-dock`, `--size-m-dock-btn`, `--radius-m-thumb` và đoạn chú thích "tên cũ" (`mobile.css`; dock dùng thẳng nút 44, không dùng hai token dock); khối `--sidebar-*`, `--color-sidebar-*` của shadcn (`globals.css`, 0 chỗ dùng). Khối 10.1 của DS sửa cùng lúc. Giữ `PageBreadcrumb`, `usePageBreadcrumb` (DS3-06). DS mục 6.5 còn tả thanh trên 64 (`--size-topbar`) của bản 2.1: viết lại ở V3g.
- `/dev/design-check`: tiêu đề và chú thích đổi từ "v2.1" sang v3; thang chữ ghi đúng cỡ và độ đậm trong `globals.css` (vd `type-page-title` 28/36 · 700, `type-footnote` 13/18); thêm dòng `type-h2 type-num`; chip lọc 36; viền card nổi bật olive-400. Sửa chú thích cỡ chip ở `ds/filter-chip.tsx`.
- Grep chứng minh (script quét `app`, `components`, `hooks`, `lib`, `styles`, 222 file): 0 chỗ cho mọi tên ở cột "Cũ" của DS 10.4, `seam-before`, `card-notch`, `--surface-hero`, `tone="hero"`, `--size-topbar`, `--sidebar-*`, `content-bar`, class màu mặc định của Tailwind. 18 chỗ còn lại là tên v3 trùng tên cũ, đúng ý: `border-line` (viền mặc định v3, DS 10.3), `type-display` (câu hero v3), `border-dashed` chỉ ở 3 vùng tải ảnh (DS 10.4 cho phép), chú thích lịch sử trong `mobile.css` và `globals.css`.

**V3b · Hồi quy.**

| Việc | Kết quả |
|---|---|
| `npx playwright test` (`e2e/smoke.spec.ts`, khổ `desktop` và `mobile`) | 4/4 đạt |
| Quét 17 màn khu người dùng (đăng nhập, tạo tài khoản, trang chủ, chẩn đoán, 2 kết quả, lịch sử, chi tiết tra cứu, bệnh cây, chi tiết bệnh, cây trồng, thêm cây, chi tiết cây, sửa cây, thông báo, hồ sơ, `/admin` bằng USER) × 1440, 1280, 1024, 768, 390, 360 × tiếng Việt, tiếng Anh: tràn ngang, nút hay ô nhập vượt mép card hoặc khung nhìn, ảnh hỏng, lỗi JS | Lượt đầu: **1 lỗi thật** (chi tiết bệnh ở 1024 tràn ngang 4 px, sửa bên dưới) và 3 loại báo nhầm của script (ô nhập ẩn 1 px của `Select`, `DateField`; card `display: contents`; 401 khi chưa đăng nhập ở màn đăng nhập). Sau khi sửa: **204/204 lượt sạch** (102 mỗi ngôn ngữ) |
| Luồng thật trên máy (backend, AI service; tài khoản thử USER): đăng nhập; đổi ngôn ngữ Anh ↔ Việt; chẩn đoán thật ở 1440 và 390 (Nho, ảnh `Grape_0.jpg`, khoảng 3 giây); lưu kết quả vào cây; thêm ghi chú; đặt lịch nhắc; mất mạng (banner "Đang ngoại tuyến." hiện rồi tắt); API lỗi khi chuyển màn (báo lỗi có "Thử lại", bấm lại tải được); xoá lượt vừa chẩn đoán ở lịch sử (390); đăng xuất rồi vào lại trang cần đăng nhập | 12/12 bước đạt, không có lỗi JS. Lần chạy đầu có 3 bước báo lỗi do script (toast của Base UI mang `role="dialog"` nên bộ chọn bắt nhầm; Next dev không phục vụ trang khi máy ngoại tuyến hẳn nên mất mạng lúc chuyển màn được mô phỏng bằng chặn request API), không phải lỗi giao diện |

**Lỗi tìm thấy và đã sửa:**

| # | Màn | Lỗi | Sửa |
|---|---|---|---|
| R1 | Chi tiết bệnh (`/library/detail`) ở 1024 | Card cột phải rộng 313 trong cột 4/12 rộng 285: nút "Chẩn đoán cây của bạn" cỡ L không xuống dòng (khoảng 257 px) không vừa phần trong card (229). Trang tràn ngang 4 px; ở 1280 vừa khít từng pixel | Lưới 7 + 5 ở 1024 – 1439, giữ 8 + 4 từ 1440 như Figma U8 (cả skeleton). `screens/disease_library.md` mục "Cập nhật v3". Ảnh `docs/ui_v3/disease_library/v3b-chi-tiet-benh-1024.png` |
| R2 | Mọi chỗ dùng `min-[1440px]:` (chi tiết bệnh mới thêm; cột mã lớp S1 `catalog` từ V2) | Tailwind xếp biến thể `min-[1440px]:` (px) **trước** `lg:`, `xl:` (rem) trong CSS nên bị ghi đè: ở 1440 cột mã lớp S1 vẫn 240, không phải 320 như 7.4 ghi | Đổi sang `min-[90rem]:` (cùng đơn vị với các mốc); đã kiểm thứ tự trong CSS dev. Đo lại S1 bằng dữ liệu mẫu qua trang dev tạm (đã xoá): 1440 bảng 1126 / card 1128, 1280 bảng 966 / 968, không nút nào vượt mép; bản tiếng Anh như nhau. Ảnh `docs/ui_v3/catalog/v3b-s1-ma-lop-320-1440.png` |

Kiểm sau khi sửa: `npm run lint`, `typecheck`, `build`, `check:i18n` sạch. Dữ liệu tài khoản thử trên máy có thêm: 1 lượt chẩn đoán Nho đã lưu vào cây "Lúa ruộng trên" (lưu khác loại cây được, có cảnh báo), 1 ghi chú, 3 lịch nhắc giống nhau ở cây id 547 (bước đặt lịch chạy 3 lần trong lúc sửa script); lượt chẩn đoán ở 390 đã xoá. Khu quản trị chưa kiểm lại (V3c, Dương).

### 7.6 Rà code lần cuối trước khi vào `main` (10/12)

Dương: "bắt đầu check xem code các tính năng theo UI mới đã xong chưa, còn phần việc nào cần thực hiện ko thì chạy sửa lỗi code và clean các code cũ ko còn dùng". Quét bằng script trên toàn bộ `frontend/` (`app`, `components`, `lib`, `hooks`, `styles`, `e2e`, `scripts`; 229 file).

| Hạng mục | Cách kiểm | Kết quả |
|---|---|---|
| Tiến độ theo kế hoạch | Mục 5, 7 | 7/7 feature xong V2 (Dương duyệt); V3a, V3b, V3d xong; V3c, V3f bỏ. Còn V3e (ảnh cho quyển) và V3g (viết lại DS mục 1 → 7), không chặn UAT |
| File không ai import | Đồ thị import từ mọi `page`, `layout`, trang dev, `e2e/`, `scripts/` | 0 |
| Export không ai dùng | Tên export không có ở file nào khác (đã bỏ chú thích khi so) | Chết hẳn 1: `useCurrentBreadcrumb`. Giữ cùng component `Breadcrumb` và chữ `BREADCRUMB`, vì DS3-06 giữ bộ breadcrumb để bật lại không phải sửa từng trang. 52 tên khác chỉ thừa chữ `export` (có dùng trong chính file) hoặc là thành phần shadcn chưa dùng (`SelectGroup`, `TableFooter`…): giữ |
| Key chữ (vi, en) không ai dùng | 12 file chữ | 2 key của `catalog` mồ côi từ đợt v2 (U2, 27/11): `COL_CROP`, `COUNTER`. **Đã xoá** cả bản vi lẫn en |
| Token CSS, lớp theme | `tokens.css`, `mobile.css`, `globals.css` | Không còn token cũ. Chưa dùng nhưng giữ: vài bậc màu primitive, thang `--space-*`, `--size-control-*` (bộ token đầy đủ của DS 10.1), biến nền của shadcn. `--radius-m-*` tính ở `:root` (không đổi theo khu quản trị) chỉ dùng cho sheet và toast, hai lớp này nằm ngoài `[data-area]` nên đúng giá trị |
| Ảnh trong `public/` | Tìm tên file trong code | 20/20 đang dùng |
| Dependency | Tìm `import` | 10/10 đang dùng. Hai nguồn `cn` (gói `cn` ở 20 file, `@/lib/utils` ở 65 file) có từ trước v3, không đổi |
| Luật giao diện | Grep theo `ui-design-rules.md`: cỡ chữ thô, mã màu, primitive, khoảng cách, bo góc tự đặt, `strokeWidth`, `type="date"`/`"time"`, `sr-only` trên bảng, `disabled={saving}`, `type-h1`/`h2`/`h3`, `CardTitle` thiếu cấp, card tự thêm viền hay bóng, seam/notch, chuyển động thiếu token, mốc `min-[…px]:`, chữ trắng trên nền accent | **Sửa 1:** `rounded-[18px]` ở ảnh nhỏ của chi tiết bệnh → `rounded-[calc(var(--radius-md-v)+2px)]` (vẫn 18 px, nay theo token). Ngoại lệ hợp lệ: mã màu của cờ, logo Google, `themeColor`; `strokeWidth` của biểu đồ, spinner, logo (SVG tự vẽ, không phải icon Lucide); ô ngày giờ gốc bên trong `DateField`, `TimeField`; `disabled={saving}` chỉ ở nút Huỷ và ô nhập trong lúc lưu (nút gửi đều dùng `loading`); `pl-9`, `pr-9` → `pr-11` chừa chỗ icon trong ô nhập; `min-[380px]:` không trùng thuộc tính với mốc có tên. Hai chỗ chữ ở bảng dưới |

**Hai chỗ chữ ngoài thang của luật, giữ như bản Dương đã duyệt ở V2 (xem khi UAT):**

| # | Màn | Đang làm | Luật | Đề xuất |
|---|---|---|---|---|
| L49 | Trang chủ, thẻ bệnh lớn (`DiseaseCard variant="feature"`, U1) | Tên `type-h3 font-bold` (22 / 30) theo Figma U1 | `type-h3` chỉ cho số độ tin cậy | Giữ và thêm ngoại lệ vào luật; hoặc đổi sang `type-section` (18 / 26), tên khi đó nhỏ đi rõ |
| L50 | Chi tiết bệnh (U8) | Tên `type-h2 font-extrabold`, ghi ở `screens/disease_library.md` | Tên kết quả `type-h2 font-bold`; 800 chỉ cho câu chính | Đổi sang `font-bold` (gần như không khác bằng mắt) và sửa file screens |

**Rule:** thêm dòng "Mốc bề rộng tự đặt" vào `ui-design-rules.md` mục 2 (Dương duyệt 10/12); câu trạng thái đợt v3 ở đầu file đó, `frontend/CLAUDE.md` và `design_overview.md` đổi sang "xong phần code 10/12". DS mục 13: DS3-12 ghi "Bỏ".

**Kiểm chứng** (`tduong-dev` cộng các sửa trên): `npm run lint`, `npm run typecheck`, `npm run check:i18n` (0 chữ viết thẳng), `npm run build` (mọi route build tĩnh) đều sạch; `npx playwright test` 4/4 đạt (dùng dev server đang chạy). Không đổi API, route, luồng, phân quyền hay câu chữ. Backend và `ai_service` không đổi so với `main`; frontend thêm `@playwright/test` vào `devDependencies` (server sẽ `npm ci` lại, gói này không tự tải trình duyệt), không có biến môi trường mới.

### 7.7 Đổi font sang Google Sans Flex (DS3-13, 10/12)

**Quyết định.** Dương gửi ảnh Botcake dùng Google Sans Flex, nhờ thử trên Trang chủ. Claude vẽ 4 phương án cạnh nhau trên Figma (khung F1 web, F2 mobile): 0 giữ Plus Jakarta Sans; A Google Sans Flex giữ độ đậm v3 (700 / 800); B tiêu đề và nhãn 500 như Botcake; C tiêu đề 600, nhãn 500. Dương chọn **C** ("độ thanh và đậm là vừa đủ, font dễ nhìn và … phần dấu câu chỉn chu, ko bị lem").

**Quy đổi độ đậm** (một bảng cho cả Figma lẫn code):

| Plus Jakarta Sans (cũ) | Google Sans Flex | Lớp Tailwind |
|---|---|---|
| Regular 400 | Regular 400 | `font-normal` (mặc định) |
| Medium 500 | Medium 500 | `font-medium` |
| SemiBold 600 (nhãn, nút, tag, tên trong dòng) | Medium 500 | `font-semibold` → `font-medium` |
| Bold 700 (tiêu đề) | SemiBold 600 | `font-bold` → `font-semibold` |
| ExtraBold 800 (câu chính) | SemiBold 600 | `font-extrabold` → `font-semibold` |

Chữ số Geist Mono (`type-num`, `type-code`) không đổi font; trên Figma Geist Mono chỉ dùng tới SemiBold nên trong code `font-bold` của chữ số cũng về `font-semibold`, `font-semibold` giữ nguyên. Mọi `letter-spacing` âm về 0.

**Figma** (Section `2991:80887`): đổi 2.753 đoạn chữ ở 63 khung (mọi khung trừ Assets) theo bảng trên, 34 chỗ giãn chữ âm về 0; khung T0 ghi "Google Sans Flex" và độ đậm mới. Xoá 8 khung thử font (F1, F2) và D2 "Dashboard · thuần B (không chọn)"; D1 bỏ chữ "(đã chọn …)"; T0 dời vào chỗ của D2; Section thu về 18 800 × 12 109. Không tạo Variables, Styles hay component.

**Code** (`frontend/`):

| File | Đổi |
|---|---|
| `app/layout.tsx` | `Google_Sans_Flex` (bộ `latin`, `vietnamese`, trục `opsz`, biến `--font-google-sans-flex`) thay `Plus_Jakarta_Sans`. Đã kiểm kiểu trong `node_modules/next/dist/compiled/@next/font/dist/google/index.d.ts` và `font-data.json`; không thêm dependency |
| `styles/tokens.css` | `--font-family-sans` trỏ `--font-google-sans-flex` |
| `app/globals.css` | Thang chữ: `type-display`, `type-page-title`, `type-section`, `type-subsection`, `type-h1`, `type-h2`, `type-h3` 600; `type-title`, `type-badge` 500; bỏ `letter-spacing` âm ở `type-display`, `type-page-title`, `type-section`, `type-h1`, `type-h2`. Theme chỉ khai báo 400 / 500 / 600 |
| 41 file trong `app/`, `components/` | Đổi lớp độ đậm theo bảng trên (91 dòng, kể cả chú thích nhắc tên lớp). Sau khi đổi không còn `font-bold`, `font-extrabold` |
| `components/catalog/image-gallery.tsx` | Ô "Tải ảnh lên" của form bệnh (D4): font mới rộng hơn nên nút cỡ L tràn khỏi ô ở 390 (ô rộng 146, nút 131). Nút giữ cỡ S ở mọi bề rộng (cả ô đã là vùng chạm), lề ngang của ô dưới 768 còn 6 để "Upload photo" vừa ở 360 |
| `app/dev/design-check/page.dev.tsx` | Nhãn thang chữ ghi độ đậm mới |

Build báo một cảnh báo "Failed to find font override values for font `Google Sans Flex`": `next/font` chưa có số đo của font này nên không dựng font dự phòng chỉnh cỡ (tắt `adjustFontFallback` cũng không hết, Turbopack tra số đo trước); vô hại, đã ghi trong `layout.tsx`. Font tự host: bộ `latin` 136 KB, `vietnamese` 26 KB (tải trước), các bộ khác chỉ tải khi trang có ký tự của bộ đó.

**L49, L50 (mục 7.6) xong theo C.** L50: tên ở chi tiết bệnh và tên kết quả cùng `type-h2 font-semibold`, hết lệch; `screens/disease_library.md` sửa theo. L49: thẻ bệnh lớn ở trang chủ giữ `type-h3 font-semibold` (22 / 30) như khung U1 Dương vừa duyệt ở phương án C; luật thêm ngoại lệ này.

**Rule và tài liệu:** `ui-design-rules.md` (dòng chữ: font, chỉ 3 độ đậm, cấm `font-bold`, `font-extrabold`; tên lớp tiêu đề; ngoại lệ `type-h3`), DS mục 0.1, ghi chú đầu mục 3, khối 10.1 (biến font; kèm 2 dòng token chip đang chọn lệch `tokens.css` từ V2, nay chép lại cho khớp), mục 7 – 8 (tên lớp), mục 13 (DS3-13; DS3-01, DS3-02 ghi phần bị thay), `design_system/screens/*.md` (tên lớp), `frontend/CLAUDE.md`, `design_overview.md`, `design_system/README.md`.

**Ảnh:** chụp lại cả 114 ảnh trong `docs/ui_v3/` (trừ `v1/`, hồ sơ V1) bằng font mới, cùng tên file, cùng trạng thái: khu người dùng bằng tài khoản thử trên máy (không gửi chẩn đoán, hộp thoại xoá chỉ mở rồi đóng); khu quản trị bằng dữ liệu mẫu qua trang dev tạm (đã xoá). Ảnh cho quyển (V3e) chụp sau UAT như kế hoạch.

**Kiểm chứng:** `npm run lint`, `npm run typecheck`, `npm run check:i18n` (0 chữ viết thẳng), `npm run build` (mọi route build tĩnh) sạch; `npx playwright test` 4/4 đạt. Quét 17 route × 6 bề rộng (1440 → 360) × 2 ngôn ngữ trên tài khoản thử: 204 lượt đo, 0 tràn ngang, 0 nút vượt mép card, 0 lỗi trong trang. Khu quản trị (dữ liệu mẫu, 1440 / 1024 / 390 / 360): không tràn; sau khi sửa ô tải ảnh, 0 nút vượt mép ở 390 và 360, cả hai ngôn ngữ.

### 7.8 CR 10/12: sửa, xoá lịch nhắc và ghi chú; cửa sổ thông báo; màu olive (DS3-14)

Dương yêu cầu 10/12 sau khi v3 lên `main`. Nghiệp vụ: `docs/my_plants/specs_my_plants.md` v0.7 (OQ-116 → OQ-118); mô tả màn: `design_system/screens/my_plants.md` mục "Cập nhật CR 10/12".

| Việc | Code (`frontend/`) |
|---|---|
| Nút "⋯" Sửa / Xoá trên lịch nhắc và ghi chú chăm sóc | `components/plants/item-actions.tsx` (mới); `plant-detail-view.tsx` (card "Lịch nhắc", hộp thoại xoá, sheet sửa); `plant-timeline.tsx` (mục ghi chú); `reminder-sheets.tsx`, `plant-sheets.tsx` (chế độ sửa); `lib/api/plants.ts` (R3, R4, P8, P9); chữ ở `lib/plants/text.ts` |
| Cửa sổ thông báo thay trang `/notifications` | `components/layout/notification-bell.tsx`, `components/notifications/notifications-panel.tsx` (mới), `components/plants/reminder-icons.ts` (mới); xoá `app/(user)/notifications/page.tsx`, `components/notifications/notifications-view.tsx`, `ROUTES.notifications` |
| DS3-14 olive-400 | `components/ui/button.tsx` (`SECONDARY_GRAY`), `plant-timeline.tsx` (`IconTile`), `diagnosis/pick-photo.tsx` (ô icon hướng dẫn chụp), `library/disease-card.tsx` (ô mũi tên), `app/dev/design-check/page.dev.tsx` |

**Chỗ lệch bản vẽ mới:**

| # | Màn | Đang làm | Figma | Lý do |
|---|---|---|---|---|
| L51 | Chi tiết cây (U6, M6) | Nút "⋯" cuối mỗi lịch nhắc và mỗi ghi chú chăm sóc | Không có | CR 10/12 (OQ-117); chưa vẽ khung |
| L52 | Thông báo (U9, M11) | Cửa sổ bật ra từ chuông (≥ 768 panel 400, < 768 sheet đáy), mỗi thông báo một thẻ có icon theo loại và tên cây | Trang riêng, danh sách phẳng | CR 10/12 (OQ-118); thay L30 |
| L53 | Mọi màn có Secondary Gray trên card, sheet; ô icon 40 | Nền olive-400 | Nền stone | DS3-14; thay phần màu của L22, L43 |

**Ảnh:** `docs/ui_v3/my_plants/cr1012-*.png` (1440, 390; tiếng Anh 1440). Ảnh cũ `notifications-*.png` (trang riêng) là hồ sơ trước CR, không chụp lại.

