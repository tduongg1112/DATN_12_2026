# Design — Quản lý cây trồng của tôi (`my_plants`)

> **Trạng thái:** REVIEWED (build-first 23/11, review lại ở giai đoạn test). **Bố cục và thành phần cập nhật theo design system web v2 ngày 26/11 (U2), Dương duyệt cùng ngày.** Danh sách màn, câu chữ và hành vi không đổi.
> **v2.1 (30/11, DS2-24, DS2-25, DS2-28, P7):** S3 chuyển nút vào card thông tin; chip loại cây cỡ 40; ô ngày dùng `DateField`; thẻ cây theo DS 7.8 bản 2.1, không thêm dòng nhắc việc. Hành vi và API không đổi. **Đã làm ở R2d (1/12)**, xem "Ghi chú khi code bản 2.1".
> **Theo:** `design_system/web/DESIGN_SYSTEM_WEB.md` (gọi tắt DS; quyết định ở DS mục 13 thắng các mục khác). **Nơi đặt (DS2-05):** `design_system/screens/my_plants.md`. Nguồn nghiệp vụ: `docs/my_plants/specs_my_plants.md` v0.2, phần hoãn của `specs_diagnosis.md` (BR-22 → BR-27) và `specs_history.md` (BR-06). API: `docs/my_plants/api_my_plants.md`.
> **CR 01/12 (Dương yêu cầu; OQ-83 → OQ-85, DS2-32):** S3 card "Bệnh đang mắc": tag mức độ nguy hại cùng dòng với tên bệnh; nút "Nhắc tôi kiểm tra lại" đổi thành "Đặt lịch nhắc" và H4 thành form loại, ngày, giờ, ghi chú; card "Lịch nhắc" có icon loại mới và dòng ghi chú; H2 có thêm "Bị bệnh lại"; H5 chỉ còn tưới, bón. Xem "Ghi chú khi code CR 01/12".
> **v4 "Leafy" (11/12, bản chốt cuối; Figma U5, U5b, U6, U9, O1 → O6, M5, M5b, M6, M11, MS1 → MS5):** bố cục, màu, chữ, bo góc và kiểu nút theo `design_system/web/DESIGN_SYSTEM_WEB.md` (mục 7, 8) và khung Figma ở `docs/ui_v4_migration.md` mục 3; **phần này thắng mọi mô tả bố cục, màu, cỡ chữ, tên lớp ở dưới, kể cả mục "Cập nhật v3"**. Câu chữ, dữ liệu, trạng thái, hành vi và quyết định nghiệp vụ trong file giữ nguyên. Tên sản phẩm nay là Leafy. Các đường dẫn `docs/ui_v3/…`, `docs/ui_v3_migration.md`, `docs/ui_v2_migration.md`, `design_system/web/review_v2.1/…` nhắc ở dưới là hồ sơ các đợt cũ, đã xoá khỏi repo 11/12 (còn trong lịch sử git; mã DS2-xx, DS3-xx tra ở `docs/ui_v4_migration.md` mục 6).
>
> **CR 12/12 (Dương yêu cầu, OQ-120):** H5 có thêm dòng chỉ xem "Kiểm tra lại cây sau {n} ngày" và Alert lưu ý "Khi cây đang bệnh" khi lượt bệnh được áp vào cây; A1, D1 (gắn vào cây đã có) mở H5 dạng chỉ thông tin, tiêu đề "Lịch kiểm tra lại cây", nút "Đã hiểu". Ảnh: `docs/my_plants/evidence/ui-v4/reminder-suggestions-disease-*.png`, `recheck-info-attach-*.png`.
>
> **v3 "Mầm" (10/12, V2 của `docs/ui_v3_migration.md`; Figma U5, U5b, U6, O1 → O6, U9, M5, M5b, M6, MS3, M11):** bố cục đổi theo mục "Cập nhật v3" trước "Luồng màn hình"; **mục đó thắng các mô tả bố cục ở trên**. Câu chữ, dữ liệu, luồng và hành vi không đổi. **Chữ theo DS3-13 (10/12):** Google Sans Flex, độ đậm 400 / 500 / 600; tên lớp trong file đã đổi theo bảng quy đổi ở `docs/ui_v3_migration.md` mục 7.7, trừ các ghi chú lịch sử "(v2…)", "(bản 2.1…)".
> **CR 10/12 (Dương yêu cầu; OQ-117, OQ-118, DS3-14):** S3 mỗi lịch nhắc và mỗi ghi chú chăm sóc có nút "⋯" (Sửa / Xoá), H4 và H3 dùng lại ở chế độ sửa (H4a, H3a), thêm hộp thoại xác nhận H7, H8; S6 không còn là trang: bấm chuông mở **cửa sổ thông báo** dạng thẻ; ô icon 40 và nút Secondary Gray trên card đổi sang nền olive-400 (màu logo). Xem mục "Cập nhật CR 10/12" (thắng các mô tả ở trên).
> **Ưu tiên máy tính (OQ-39):** bố cục desktop là bản chính, kiểm kỹ ở 1440. Từ 360 trở lên không vỡ, không tràn ngang.
> Chữ đánh dấu ✎ là câu Claude soạn, Dương đã duyệt ngày 23/11 (OQ-51). Chữ không đánh dấu lấy từ C4 (UC02, UC03, UC04, Bảng 4.8) hoặc specs. **Đợt** theo TD-30.

## Danh sách màn hình

| # | Màn hình | Route | Khuôn trang (DS 6.6) | Đợt | Phục vụ |
|---|---|---|---|---|---|
| S1 | Cây trồng của tôi | `/plants` | Danh sách | 1 | US-01 · BR-01, 04, 12 |
| S2 | Thêm cây | `/plants/new` (`?diagnosisId=` khi tạo từ kết quả) | Biểu mẫu 720 (M8) | 1 | US-02 · BR-02, 03 · diagnosis BR-22, 27 |
| S3 | Chi tiết cây | `/plants/detail?id=` | Chi tiết | 1 (+ phần nhắc ở 2) | US-03 → 06, 08, 09, 12 · BR-05 → 09, 11, 14, 20 |
| S4 | Sửa cây | `/plants/edit?id=` | như S2 | 1 | US-07 · BR-10 |
| S5 | Lưu vào cây trồng của tôi | modal trên `/diagnose/result` và `/history/detail` | Modal nhập liệu 520 / sheet mobile (DS 7.11) | 1 | diagnosis US-06, BR-22, 23 · history BR-06 |
| S6 | Thông báo | Cửa sổ bật ra từ chuông (từ 10/12; trước đó trang `/notifications`) | Popover / sheet đáy | 2 | US-10 · BR-17, 19 |
| H1 → H6 | Hộp thoại, sheet của S3 | trên S3 | Modal 520 hoặc alert dialog 440 / sheet mobile (DS 7.11) | 1, 2 | xem S3 |

- Route theo id dùng query string để build được bản tĩnh (fe-coding-rules mục 3).
- **Bổ sung màn của feature khác** (đã chuyển giao diện cùng `diagnosis`, `history`):
  - `diagnosis` S1 `/diagnose?plantId=`: chọn sẵn và **khoá** loại cây theo hồ sơ, dòng ✎ "Chẩn đoán cho cây {tên}" dưới tiêu đề card "Loại cây" (BR-24).
  - `diagnosis` S5 và `history` S2: nút Secondary Brand "Lưu vào cây trồng của tôi" ở page header (DS2-10) mở S5; lượt đã gắn cây thì thay bằng dòng ✎ "Đã lưu vào hồ sơ cây {tên}" có liên kết sang S3.

**Thành phần:**

| Thành phần | Nơi | Ghi chú |
|---|---|---|
| `PageHeader` | `ds/page-header.tsx` | S1: tiêu đề + Primary "Thêm cây". S2, S4: nút quay lại + tiêu đề. S3: nút quay lại, tên cây kèm `HealthStatus`, hàng nút |
| `Card` | `ui/card.tsx` | Viền mảnh bo 12; thẻ cây là card bấm được (hover `shadow-raised`) |
| `PlantCard` | `components/plants/` | Thẻ có ảnh (DS 7.8), xem S1 |
| `HealthStatus` | `ds/health-status.tsx` | Tình trạng cây bằng `StatusTag` (bảng tone dưới), cả màu lẫn chữ |
| `TextField`, `FormError` | `ds/field.tsx` | Ô nhập có nhãn (DS 7.2); dòng lỗi chung bằng `Alert` danger |
| `Textarea`, **`TextareaField` (mới)** | `ui/textarea.tsx`, `ds/field.tsx` | "Vị trí hoặc ghi chú", nội dung ghi chú (H3). `TextareaField` mới: nhãn, ô, dòng lỗi và bộ đếm ký tự `type-footnote` ở góc phải dưới khi có giới hạn (DS 7.2); `ui/textarea` chưa có bộ đếm |
| `FilterChipGroup` | `ds/filter-chip.tsx` | Loại cây (S2, S4), tình trạng (H2), khoảng nhắc (H4) |
| `ImagePicker` | `ds/image-picker.tsx` | Đã viết lại ở U1 theo DS (vùng chọn ảnh nhỏ + ảnh xem trước 96 bo 8, nút bỏ ảnh có tooltip). Chỉ rà lại class |
| `Sheet`, `ConfirmDialog` | `ds/sheet.tsx`, `ds/confirm-dialog.tsx` | Đã theo DS 7.11 từ U1: modal 520 (nhập liệu), 440 (xác nhận), sheet đáy dưới 768 |
| `Checkbox` | `ui/checkbox.tsx` | H5: các gợi ý nhắc (DS 7.3) |
| `InfoList`, `InfoRow` | `ds/info-row.tsx` | Thông tin cây ở S3 (DS 7.9) |
| `PlantTimeline` | `components/plants/` | Dòng thời gian S3, xem dưới |
| `ResultStatus`, `SeverityPill`, `CoverImage` | `ds/` | Dùng lại |
| `EmptyState`, `ErrorState`, `Skeleton` | `ds/states/`, `ui/skeleton.tsx` | Minh hoạ DS 5.2: `plants-empty`, `not-found`, `notifications-empty` |
| `NotificationButton` | `layout/notification-bell.tsx` | Chuông trên thanh trên vùng nội dung, đã làm ở U1 (DS2-02) |

**Tình trạng cây** (Bảng 4.8; tone giữ ánh xạ Dương chốt 21/11, đổi tên theo DS2-07):

| `healthStatus` | Chữ | Tone |
|---|---|---|
| `NOT_DIAGNOSED` | "Chưa chẩn đoán" | `info` |
| `HEALTHY` | "Khoẻ mạnh" | `success` |
| `DISEASED` | "Đang có bệnh" | `danger` |
| `TREATING` | "Đang điều trị" | `warning` |
| `RECOVERED` | "Đã khỏi" | `success` |

---

## S1. Cây trồng của tôi

> **Cập nhật v2.1 (30/11, làm ở R2d; DS 7.8, 8):** tiêu đề trang L1; thẻ cây theo DS 7.8 bản 2.1 (card padding 12, ảnh 16:9 bo 8, tag tình trạng trên ảnh, tên cây L2 `type-section`, meta `type-body text-fg-subtlest` "{loại cây} · Chẩn đoán gần nhất: {dd/MM/yyyy}"); lưới 3 cột cách 24. **Không** thêm dòng nhắc việc trên thẻ (P7: P1 không có dữ liệu nhắc việc, không đổi API). Nút "Thêm cây" ở page header cỡ L (40), ngang nút quay lại và tiêu đề. Mô tả `PlantCard` bên dưới là v2.

- **Bố cục desktop (≥ 1024, khuôn Danh sách, DS 8):**
  - Page header: tiêu đề "Cây trồng của tôi"; bên phải Primary "Thêm cây" (C4 bước 3) → S2.
  - Lưới thẻ cây 3 cột (768–1023: 2 cột; mobile: 1 cột), khoảng cách 24 (mobile 16). Lưới dùng `grid-cols-1` ở mobile (rule "hàng cuộn ngang trong grid").
- **`PlantCard`** (thẻ có ảnh DS 7.8): card bấm được, padding 16. Ảnh đại diện 16:9 bo 8 (không có ảnh: minh hoạ `image-missing` hoặc icon lá trên nền `surface-sunken`, DS 5.3); `HealthStatus` ở góc trái trên ảnh, cách mép 12. Dưới ảnh cách 8: tên cây `type-title` (cắt một dòng); dòng meta `type-footnote text-fg-subtlest`: loại cây · ✎ "Chẩn đoán gần nhất: dd/MM/yyyy" (không có thì bỏ vế này). Liên kết ở tên cây phủ cả thẻ, sang S3.
- **Thứ tự (OQ-45):** "Đang có bệnh" → "Đang điều trị" → còn lại; trong nhóm theo ngày chẩn đoán gần nhất, rồi ngày tạo.
- **Phân trang (OQ-45):** tải 10 cây mỗi lần; còn cây thì Secondary Gray ✎ "Xem thêm" căn giữa cuối lưới, có trạng thái đang xử lý.
- **Mobile (< 768):** "Thêm cây" là Primary L rộng hết, dính đáy ngay trên dock (cách đáy 84 + safe-area); nội dung chừa chỗ. Page header chỉ còn tiêu đề.
- **Trạng thái:**

  | Trạng thái | Thể hiện | Câu |
  |---|---|---|
  | Đang tải | Skeleton đúng hình: 3 thẻ (ảnh 16:9, tag, 2 dòng) | — |
  | Đang tải thêm | Nút "Xem thêm" ở trạng thái đang xử lý (DS 7.1) | — |
  | Chưa có cây (BR-12) | `EmptyState` trong card, minh hoạ `plants-empty`, **hai nút** (DS2-08): Primary "Thêm cây" → S2, Secondary Gray "Chẩn đoán ngay" → `/diagnose`. Page header ẩn nút "Thêm cây" (một Primary mỗi màn) | "Bạn chưa thêm cây nào" |
  | Lỗi | `ErrorState` | `message` |
  | Mất mạng | `OfflineBanner` | "Đang ngoại tuyến." |

## S2. Thêm cây · S4. Sửa cây

- **Khuôn Biểu mẫu (DS 8, M8):** page header có nút quay lại và tiêu đề ✎ "Thêm cây" / "Sửa thông tin cây"; nội dung là một card rộng tối đa 720 (`--size-form`), căn trái dưới page header như `/profile`, padding 24 (mobile 16, rộng hết). Có sidebar, thanh trên và dock như mọi trang khu người dùng.
- **Trường** (dọc, cách nhau 20; C4 bước 4, BR-02):
  1. "Tên gọi" (bắt buộc, `*` màu `text-fg-danger`; `autocomplete="off"`, tối đa 100).
  2. "Loại cây" (bắt buộc): nhãn rồi hàng chip các loại cây đang hiển thị từ L1 (7 cây, OQ-66) (`FilterChipGroup`; v2.1: chip lựa chọn cao 40, đang chọn tô `bg-chip-selected` có dấu tích, DS 7.7), mobile cuộn ngang (DS2-19, Dương chốt 29/11 giữ cuộn ngang).
  3. "Ngày trồng": `DateField` (DS 7.2 bản 2.1, DS2-28; v2 là `input type="date"`), rộng 200 (mobile rộng hết), `max` hôm nay, giá trị gửi API vẫn `yyyy-MM-dd`.
  4. "Ảnh đại diện": `ImagePicker`.
  5. "Vị trí hoặc ghi chú": `Textarea` 3 dòng, bộ đếm ký tự (tối đa 255).
  - Ô nhập cao 32 từ 768, 40 (L) trên mobile.
- **Footer card** (căn phải, cách thân 24): Secondary Gray ✎ "Huỷ" (quay lại trang trước) + Primary "Lưu" (C4 bước 5). Mobile: hai nút L rộng hết, xếp dọc, "Lưu" ở trên.
- **Kiểm tra (C4 6.1):** thiếu tên gọi hoặc loại cây thì đánh dấu trường thiếu (ô nhập: `aria-invalid`, viền `border-line-danger`; nhóm chip loại cây: viền các chip `border-line-danger`, prop `invalid` của `FilterChipGroup`, thêm 27/11) và hiện **một lần** `FormError` ngay trên footer: "Vui lòng nhập tên gọi và chọn loại cây" (bản cũ lặp câu này dưới từng trường, đã sửa ở U2). Lỗi khác (từ API, ngày trồng sau hôm nay) hiện dưới đúng trường (`type-footnote text-fg-danger`).
- **Tạo từ kết quả (`?diagnosisId=`):** loại cây điền sẵn theo lượt (C4 UC02 bước 14), vẫn đổi được; gửi A2 thay cho P2. Xong thì toast "Đã lưu vào hồ sơ cây" và sang S3.
- **Sau khi lưu:** toast tone `success`.
  - Thêm: "Đã thêm cây" (BR-03). Đợt 2: có gợi ý tưới, bón thì mở H5 ở S3.
  - Sửa: "Đã cập nhật" (BR-10), về S3.
- **Đang gửi:** "Lưu" ở trạng thái đang xử lý (`loading`, rule 26/11), không dùng `disabled`.
- **S4 đang tải / không tìm thấy:** skeleton đúng hình card form; 404 như S3.

## S3. Chi tiết cây

> **Bố cục (DS2-16, M5, Dương chốt 26/11):** một trang cuộn, lưới 8 + 4, không dùng tabs.
>
> **Cập nhật v2.1 (30/11, DS2-24; đã làm ở R2d 1/12).** Thay page header và vị trí nút của v2 (quyết định 3 bên dưới). Giữ đúng các nút và câu chữ đang có, chỉ đổi chỗ:
> - Thanh trên: breadcrumb "Cây trồng của tôi › {tên cây}" (chỉ hiện khi đã tải xong cây; đang tải, 404, lỗi thì thanh trên không có breadcrumb).
> - Page header chỉ còn nút quay lại, tên cây L1 `type-page-title` và `HealthStatus` ngay cạnh tên. **Không có nút.**
> - Card thông tin ở cột phải (dính khi cuộn), dưới `InfoList` (info row DS 7.9 bản 2.1): Primary L rộng hết "Chẩn đoán lại" → `/diagnose?plantId=`; hàng 2 nút Secondary Gray chia đôi "Cập nhật tình trạng" (chỉ khi được chuyển, OQ-47; không có thì nút còn lại rộng hết) và "Đặt lịch nhắc" (trước 01/12: "Nhắc tôi kiểm tra lại"); đường chia `border-subtlest`; rồi "Chỉnh sửa" (Tertiary Gray) → S4 và "Xoá cây" (Tertiary Negative) → H1, chia đôi. Mọi nút cỡ L. Cột phải hẹp (4 cột) nên hai hàng nút chỉ chia đôi khi card đủ rộng (hàng Secondary Gray từ 448, hàng Tertiary từ 256), hẹp hơn thì xếp dọc để chữ không tràn (như hàng nút của `diagnosis` S5).
> - Cột phải chỉ dính khi cả card vừa khung nhìn (DS 6.5 bản 2.1, như `diagnosis` S5); cao hơn thì cuộn cùng trang.
> - "Thêm ghi chú" giữ ở header card "Dòng thời gian".
> - Các card trái ("Bệnh đang mắc", "Lịch nhắc", "Dòng thời gian") tiêu đề L2 `type-section`; mục trong card dùng L3 `type-subsection` + `type-body`; meta `type-body text-fg-subtlest`. Cụ thể: tên bệnh và "Hướng xử lý" L3 (v2: `type-h4`, `type-body font-medium`); tiêu đề nhắc L3, dòng "Lần tới" meta 14 (v2: `type-footnote`).
> - Tablet: hàng nút nằm trong card thông tin như desktop. Mobile: "Chẩn đoán lại" vẫn là Primary L dính đáy trên dock (không lặp trong card); "Chỉnh sửa" chuyển vào card thông tin.
> - Mô tả page header và vị trí nút ngay dưới đây là v2, thay bởi các dòng trên.

- **Page header:** nút quay lại (về trang trước trong app; mở thẳng thì về `/plants`); tiêu đề là tên cây `type-h3`, ngay sau tiêu đề là `HealthStatus` (DS 8). Bên phải: Tertiary Gray "Chỉnh sửa" → S4, Primary "Chẩn đoán lại" (C4 bước 8, 9a) → `/diagnose?plantId=`.
- **Bố cục desktop (≥ 1024, khuôn Chi tiết, lưới 12 cột, khoảng cách 24):**
  - **Trái 8 cột** (nội dung):
    1. Card ✎ "Bệnh đang mắc" (chỉ khi có `currentDisease`, OQ-46): tên bệnh `type-h4`, `SeverityPill` **cùng dòng, ngay sau tên bệnh, cách 12** (01/12; tên dài thì tag xuống dòng dưới); ✎ "Hướng xử lý" (tiêu đề `type-body font-medium`) là danh sách đánh số như `diagnosis` S5; card header bên phải là link "Xem chi tiết bệnh" kèm `ArrowRight` 16 khi `detailAvailable` (DS 7.8).
    2. Card ✎ "Lịch nhắc" (đợt 2, chỉ khi có nhắc đang bật, OQ-49; gồm lịch nhắc mặc định BR-20): mỗi hàng là icon 20 trong ô tròn 40 nền `bg-neutral-subtlest` (`Stethoscope` kiểm tra lại, `Droplets` tưới, `Sprout` bón, `SprayCan` phun, bôi thuốc, `Bell` việc khác), tiêu đề `type-body font-medium`, dòng ✎ "Lần tới: HH:mm, dd/MM/yyyy" (nhắc lặp thêm ✎ "mỗi {n} ngày") `type-footnote text-fg-subtlest`, rồi ghi chú (nếu có, 01/12) `type-body text-fg-subtle` giữ xuống dòng. Hàng cách nhau đường liền `border-line-subtlest`. Chỉ xem.
    3. Card ✎ "Dòng thời gian" (`PlantTimeline`); card header bên phải là Secondary Gray S "Thêm ghi chú" (H3). Xem mục "Dòng thời gian".
  - **Phải 4 cột:** một card thông tin:
    - Ảnh đại diện 4:3 bo 8 (DS 5.3; không có ảnh: minh hoạ `image-missing`). `alt` ✎ "Ảnh của {tên cây}".
    - `InfoList` xếp nhãn trên giá trị (cột hẹp): ✎ "Loại cây", "Ngày trồng", "Vị trí hoặc ghi chú", "Chẩn đoán gần nhất". Hàng không có giá trị thì ẩn.
    - Các nút Secondary Gray rộng hết, cách nhau 8: "Cập nhật tình trạng" (chỉ khi được chuyển, OQ-47) → H2; "Đặt lịch nhắc" (đợt 2; tên mới 01/12) → H4.
    - Cuối card, cách 16: Tertiary Negative "Xoá cây" rộng hết → H1.
- **Tablet (768–1023):** một cột: card thông tin (ảnh và các hàng thông tin chia hai cột), bệnh đang mắc, lịch nhắc, dòng thời gian. Hàng nút ở page header.
- **Mobile (< 768):** một cột như tablet, ảnh trên thông tin. "Chỉnh sửa" ở page header (xuống dòng dưới tiêu đề); "Chẩn đoán lại" là Primary L rộng hết dính đáy ngay trên dock.
- **Trạng thái:** đang tải: skeleton đúng hình (cột trái 2 card, cột phải card ảnh); 404 (`EmptyState` trong card, minh hoạ `not-found`, Secondary Gray ✎ "Về cây trồng của tôi", câu "Không tìm thấy dữ liệu"); lỗi `ErrorState`; mất mạng `OfflineBanner`.

### Dòng thời gian (`PlantTimeline`)

> **v2.1 (R2d, 1/12):** tiêu đề ngày `type-body font-bold text-fg-subtle`; tiêu đề mục (tiêu đề lượt chẩn đoán, "Ghi chú chăm sóc", "Cập nhật tình trạng: …") L3 `type-subsection`. Thay các class tương ứng bên dưới. Dòng thời gian nằm trong card trắng nên ô icon `bg-neutral-subtlest` không chìm vào nền canvas gray-100.

- Nhóm theo ngày, mới nhất trên. Tiêu đề ngày `type-footnote font-medium text-fg-subtlest` (`dd/MM/yyyy`). Ngày của ghi chú là "ngày thực hiện"; của lượt chẩn đoán, cập nhật tình trạng là ngày tạo theo giờ máy.
- Mỗi mục là hàng danh sách (DS 7.10), cách nhau đường liền `border-line-subtlest`:
  - **Lượt chẩn đoán:** ảnh 1:1 56 bo 8, tiêu đề như `history` (OQ-43) `type-body font-medium`, `ResultStatus`, độ tin cậy `type-body font-medium` bên phải. Cả hàng bấm được (hover `bg-item-hover` bo 8) sang `/history/detail?id=`.
  - **Ghi chú chăm sóc:** icon `NotebookPen` 20 trong ô tròn 40 nền `bg-neutral-subtlest`, ✎ "Ghi chú chăm sóc" `type-body font-medium`, nội dung `type-body` giữ xuống dòng, ảnh 1:1 64 bo 8 nếu có (mở ảnh lớn ở tab mới như hiện tại).
  - **Cập nhật tình trạng:** icon `Activity` trong ô tròn 40, ✎ "Cập nhật tình trạng: {Đang điều trị | Đã khỏi | Bị bệnh lại}".
- Rỗng: ✎ "Chưa có hoạt động nào." `type-body text-fg-subtle` trong card.

### Hộp thoại và sheet của S3

Khung theo DS 7.11 (đã có ở `ds/sheet.tsx`): modal 520 (nhập liệu) hoặc alert dialog 440 (xác nhận), bo 16, padding 24, tiêu đề `type-title`; dưới 768 là sheet đáy có thanh nắm. Footer căn phải: Secondary Gray (huỷ, để sau) + một Primary (hoặc Primary Negative); nút gửi dùng `loading` khi chờ API.

| # | Mở từ | Nội dung | Kết quả |
|---|---|---|---|
| H1 Xoá cây (BR-11) | "Xoá cây" | `ConfirmDialog`: tiêu đề ✎ "Xoá cây {tên}?"; nội dung ✎ "Các lần chẩn đoán của cây vẫn được giữ trong lịch sử tra cứu. Nhật ký chăm sóc và lịch nhắc của cây sẽ bị xoá."; Secondary Gray "Huỷ", Primary Negative "Xoá cây" | Toast "Đã xoá cây", về S1 |
| H2 Cập nhật tình trạng (BR-08) | "Cập nhật tình trạng" | Modal: chip "Đang điều trị", "Đã khỏi", ✎ "Bị bệnh lại" (chỉ các lựa chọn được phép, OQ-47, OQ-85: cây "Đã khỏi" chỉ có "Bị bệnh lại"); Primary ✎ "Lưu" | Toast ✎ "Đã cập nhật tình trạng" (tone `success`); dòng thời gian có mục mới; "Bị bệnh lại" thì card "Bệnh đang mắc" hiện lại và "Lịch nhắc" có lịch mặc định |
| H3 Thêm ghi chú (BR-09) | "Thêm ghi chú" | Modal: ✎ "Nội dung" (`Textarea`, gợi ý "Phun thuốc lần 1" theo C4, bộ đếm 1000), ✎ "Ngày thực hiện" (`DateField` từ v2.1, DS2-28; mặc định hôm nay, `max` hôm nay), ✎ "Ảnh (tuỳ chọn)" (`ImagePicker`); Primary "Lưu". Thiếu nội dung: ✎ "Vui lòng nhập nội dung ghi chú" dưới ô | Toast ✎ "Đã thêm ghi chú" |
| H4 Đặt lịch nhắc (BR-14, OQ-83; thay "Nhắc tôi kiểm tra lại" từ 01/12) | "Đặt lịch nhắc" | Modal: ✎ "Loại lịch nhắc" (`SelectField`, mặc định "Tưới nước"; thứ tự Tưới nước · Bón phân · Phun, bôi thuốc · Kiểm tra lại cây · Việc khác); hàng ✎ "Ngày nhắc" (`DateTextField`, `min` hôm nay, `max` +365 ngày) và ✎ "Giờ nhắc" (`TimeTextField`, DS2-32) cạnh nhau cách 8 từ 640 (dưới 640 xếp dọc), mặc định tròn giờ kế tiếp; ✎ "Ghi chú (tuỳ chọn)" (`Textarea` 3 dòng, bộ đếm 500, gợi ý ✎ "Ví dụ: Phun thuốc gốc đồng, pha 20 ml cho bình 8 lít"); Secondary Gray "Huỷ", Primary "Lưu". Lỗi dưới ô: ✎ "Vui lòng chọn ngày và giờ nhắc", ✎ "Thời gian nhắc phải sau thời điểm hiện tại"; lỗi theo trường của backend (`type`, `remindAt` → ô giờ, `note`) | Toast ✎ "Đã đặt lịch nhắc"; card "Lịch nhắc" có mục mới |
| H5 Gợi ý lịch nhắc (BR-18, BR-20, diagnosis BR-27, đợt 2; CR 12/12 OQ-120) | Sau S2 và sau S5 khi tạo cây mới (khi có gợi ý tưới, bón hoặc lượt bệnh); từ 12/12 cả sau S5 chọn cây đã có và sau chẩn đoán từ hồ sơ cây khi lượt có bệnh | Modal: tiêu đề ✎ "Gợi ý lịch nhắc"; mỗi gợi ý là `Checkbox` (mặc định đã chọn) với nhãn bên phải ✎ "Tưới nước mỗi {n} ngày", "Bón phân mỗi {n} ngày"; Secondary Gray ✎ "Bỏ qua", Primary ✎ "Tạo lịch nhắc". **Lượt bệnh (OQ-120):** dòng đầu chỉ xem, không phải checkbox: icon `CalendarClock` 16 màu brand cùng cột checkbox, ✎ "Kiểm tra lại cây sau {n} ngày", dòng phụ `text-fg-subtle` ✎ "Hệ thống đã tự đặt · {HH:mm, dd/MM/yyyy}" (lịch mặc định đã tạo, BR-20); dưới danh sách là `Alert` tone info, tiêu đề ✎ "Khi cây đang bệnh", nội dung ✎ "Tưới vào gốc, vào buổi sáng, tránh làm ướt lá. Không bón thừa phân đạm cho đến khi cây khỏi." Không có gợi ý tưới, bón (A1, D1) thì tiêu đề ✎ "Lịch kiểm tra lại cây", chỉ một nút Primary ✎ "Đã hiểu" | Toast ✎ "Đã tạo lịch nhắc"; "Đã hiểu" hoặc "Bỏ qua" chỉ đóng hộp |
| H6 Đã khỏi? (Bảng 4.8, OQ-48) | Lượt khoẻ được gắn vào cây đang bệnh hoặc đang điều trị | Alert dialog: tiêu đề ✎ "Cây đã khỏi bệnh?"; nội dung ✎ "Lần chẩn đoán này cho kết quả khoẻ mạnh. Chuyển {tên} sang "Đã khỏi"?"; Secondary Gray ✎ "Để sau", Primary "Đã khỏi" | Đồng ý: gọi P6 `RECOVERED` |

Thứ tự khi có nhiều bước sau một lần lưu: H6 trước, rồi H5.

## S5. Lưu vào cây trồng của tôi

- **Mở từ:** Secondary Brand "Lưu vào cây trồng của tôi" ở page header của `diagnosis` S5 và `history` S2 (DS2-10), chỉ khi lượt chưa gắn cây (C4 UC02 bước 14, UC03 7a). Lượt đã gắn: dòng ✎ "Đã lưu vào hồ sơ cây {tên}" là nút Link (icon `Check` 16, `text-icon-success`) sang S3.
- **Khung:** modal nhập liệu 520 (DS 7.11), dưới 768 là sheet.
- **Nội dung:**
  - Tiêu đề "Lưu vào cây trồng của tôi".
  - Danh sách cây (P1, 10 cây mỗi lần, Secondary Gray "Xem thêm" ở cuối) dạng hàng chọn một (`role="radiogroup"`): ảnh 1:1 40 bo 8, tên `type-body font-medium`, loại cây `type-body text-fg-subtlest` (v2.1, R2d; v2: `type-footnote`), `HealthStatus` bên phải. Hàng cao tối thiểu 56, bo 8, viền `border-line-subtlest`, cách nhau 8; hover `bg-item-hover`; đang chọn viền `border-line-selected`, nền `bg-brand-subtlest` (card đang chọn, DS 7.8).
  - Chọn cây **khác loại cây** của lượt thì ngay dưới hàng đó hiện alert gọn tone `warning` (DS 7.12) ✎ "Cây này là {loại cây}, khác loại cây của lần chẩn đoán ({loại cây của lượt})." Vẫn cho lưu (OQ-50).
  - Footer: Secondary Gray ✎ "Tạo cây mới" → S2 `?diagnosisId=`; Primary "Lưu" (vô hiệu khi chưa chọn; đang gửi thì `loading`).
  - Đang tải danh sách: 3 hàng skeleton. Chưa có cây nào: ✎ "Bạn chưa có cây nào." `type-body text-fg-subtle` và chỉ còn nút "Tạo cây mới" (Primary). Tải danh sách lỗi: alert `danger` hiện `message` kèm nút Secondary Gray "Thử lại" (chữ đã duyệt của `diagnosis`); "Tạo cây mới" giữ Secondary Gray (sửa 29/11 sau cross-check).
- **Sau khi lưu:** toast "Đã lưu vào hồ sơ cây" (BR-22); đóng modal; nút trên page header đổi thành dòng "Đã lưu vào hồ sơ cây {tên}". Rồi H6 / H5 nếu có.
- **Lỗi:** 409 (đã gắn ở nơi khác) toast `message` (tone `danger`) và tải lại màn; lỗi khác toast `message`, giữ modal.

## S6. Thông báo (đợt 2)

> **v2.1 (R2d, 1/12):** tiêu đề mục `type-title` (16): chưa đọc `text-fg`, đã đọc về weight thường và `text-fg-subtle` (M10 giữ nguyên ý: chưa đọc đậm hơn); thời gian là meta `type-body text-fg-subtlest`. Thay các class tương ứng bên dưới.

- **Chuông:** đã làm ở U1 (DS2-02): icon button `Bell` trên thanh trên vùng nội dung (mobile: thanh trên nền tối), badge đếm `bg-indicator-danger` tối đa "99+". `aria-label` ✎ "Thông báo" hoặc "Thông báo, {n} chưa đọc". Số chưa đọc tải lại khi đổi trang và mỗi 60 giây khi tab đang hiện ✎.
- **Trang `/notifications`** (khuôn Danh sách, DS 8): page header tiêu đề ✎ "Thông báo". Một card danh sách:
  - Header card (chỉ khi có chưa đọc): bên phải nút Text ✎ "Đánh dấu tất cả đã đọc" (DS 8, M3).
  - Mỗi mục (DS 7.10 "Danh sách"): padding 16 0, cách nhau đường liền `border-line-subtlest`; chấm 8 `bg-indicator-info` nếu chưa đọc (M10), tiêu đề `type-body` (chưa đọc: `font-medium`, `text-fg`; đã đọc: `text-fg-subtle`), nội dung `type-body text-fg-subtle`, thời gian `type-footnote text-fg-subtlest` (`HH:mm, dd/MM/yyyy`). Cả mục bấm được, hover `bg-item-hover` bo 8.
  - Bấm: đánh dấu đã đọc (N3); có `plantId` thì sang S3 của cây đó (BR-19).
  - Còn trang sau thì Secondary Gray "Xem thêm" căn giữa, có trạng thái đang xử lý.
- **Trạng thái:** rỗng `EmptyState` trong card, minh hoạ `notifications-empty`, ✎ "Chưa có thông báo nào.", không có nút; đang tải: skeleton 4 mục; lỗi `ErrorState`; mất mạng `OfflineBanner`.

## Cập nhật v3 (10/12, thắng các mô tả bố cục ở trên)

Khung Figma: S1 U5 / M5, S2 và S4 U5b / M5b, S3 U6 / M6 (sheet O1 → O4, MS1 → MS4), S5 O5 / MS5, H5 O6, S6 U9 / M11. Ảnh chụp ở `docs/ui_v3/my_plants/`. Chỗ lệch bản vẽ ở `docs/ui_v3_migration.md` 7.2b (L23 → L30).

### S1 Cây trồng của tôi

- **Lưới:** 1 cột cách 12 (dưới 768), 2 cột cách 16 (768–1023), 3 cột cách 16 (từ 1024).
- **Thẻ cây** (card trắng không viền, bo 28, padding 12; hover `shadow-raised`; cả thẻ là một link, focus bàn phím là vòng focus ôm thẻ): từ 768 ảnh 16:9 bo 16 ở trên, `HealthStatus` nằm góc trên trái của ảnh; dưới đó tên cây `type-section` (cắt một dòng) và hàng meta `type-body text-fg-subtlest` gồm loại cây bên trái, "Chẩn đoán gần nhất" bên phải. Dưới 768 thẻ nằm ngang (M5): ảnh 84 bo 16 bên trái; bên phải là `HealthStatus`, tên cây, rồi loại cây và "Chẩn đoán gần nhất" xếp hai dòng.
- **"Thêm cây":** Primary có icon `Plus` ở hàng tiêu đề trang (từ 768); dưới 768 là Primary L dính đáy trên dock như bản 2.1. "Xem thêm" là Secondary Gray trên nền trang (`data-on="canvas"`).
- **Khung chờ:** 3 thẻ đúng hình theo từng bề rộng (ngang dưới 768, dọc từ 768).

### S2 Thêm cây · S4 Sửa cây

- Card form rộng tối đa `--size-form` (720) như bản 2.1. Chip loại cây cỡ 40 **xuống dòng** (không cuộn ngang).
- "Ảnh đại diện" (`ImagePicker`, dùng chung với sheet ghi chú và form loại cây của `catalog`): nhãn cùng kiểu nhãn trường (13 / 600 `text-fg-control`); bỏ khung nét đứt; ảnh xem trước 96 bo 16 bên trái; nút Tertiary Gray "Tải ảnh lên" có icon `Upload`, dòng gợi ý định dạng dưới nút.
- Footer: từ 768 "Huỷ" (Secondary Gray) và "Lưu" (Primary) căn phải; dưới 768 hai nút cỡ L chia đôi một hàng.

### S3 Chi tiết cây

- **Lưới 8 + 4** như bản 2.1; card thông tin cột phải dính ở `top-6` khi vừa khung nhìn.
- **Card thông tin:** ảnh bo 16; `InfoList` thẳng một cột (từ 768). Nút: "Chẩn đoán lại" Primary L có icon `Camera`; "Cập nhật tình trạng", "Đặt lịch nhắc" Secondary Gray; đường chia; "Chỉnh sửa" (icon `Pencil`, Tertiary Gray) và "Xoá cây" (icon `Trash2`, Tertiary Negative) chia đôi.
- **Dưới 768 (M6):** card thông tin lên đầu; `HealthStatus` chuyển từ hàng tiêu đề trang xuống ngay dưới ảnh; `InfoList` thành lưới 2 cột không kẻ chia; "Chẩn đoán lại" vẫn dính đáy trên dock (L10).
- **"Bệnh đang mắc":** tên bệnh là tên kết quả (`type-h2 font-semibold` từ 768, `type-section font-semibold` dưới 768) kèm tag mức độ nguy hại; "Hướng xử lý" là nhãn 14 / 500 `text-fg-subtle`, các bước là `NumberedList boxed` (mỗi bước một khối `surface-sunken` bo 20). Dưới 768 có đường chia trên "Hướng xử lý"; link "Xem chi tiết bệnh" nhỏ (cao 32, chữ 13, không mũi tên) để cùng hàng với tiêu đề card, thiếu chỗ thì xuống dòng.
- **"Lịch nhắc":** mỗi hàng icon trong ô tròn 40, tiêu đề L3, dòng "Lần tới" meta; nhắc lặp có tag "mỗi {n} ngày" bên phải tiêu đề (bản 2.1 ghép vào dòng meta bằng dấu "·").
- **"Dòng thời gian":** "Thêm ghi chú" là Tertiary Gray có icon `Plus` ở header card (dưới 768 cỡ L); các mục giữ ô icon 40 như bản 2.1.
- **Sheet O1 → O4:** tiêu đề `type-section` (`ds/sheet.tsx`, mọi sheet); chip tình trạng cỡ 40 xuống dòng; ô ngày, ô giờ, textarea theo V1; "Huỷ" Secondary Gray (L22); dưới 768 Primary ở trên, "Huỷ" ở dưới (L27).

### S5 Lưu vào cây trồng của tôi · H5 Gợi ý lịch nhắc

- Giữ bố cục bản 2.1 trong khung modal / sheet của V1. Tên cây trong hàng chọn `type-body font-medium`; hàng đang chọn viền `border-line-selected`, nền `bg-brand-subtlest`.
- Trên card kết quả nền tối (DS3-08), nút mở S5 và dòng "Đã lưu vào hồ sơ cây {tên}" dùng kiểu `inverse` (`SaveToPlant tone="inverse"`; nút có icon `Sprout`).
- H5 (O6) giữ cấu trúc bản 2.1 (checkbox, "Bỏ qua" Secondary Gray, "Tạo lịch nhắc" Primary). CR 12/12 (OQ-120): dòng "Kiểm tra lại cây" và Alert "Khi cây đang bệnh" chưa có trong bản vẽ Figma, dựng theo DS 7.3 (cột 16 như checkbox) và DS 7.12 (Alert info). Chữ của dòng kiểm tra lại cùng cỡ nhãn checkbox (13 px; `Label` dùng `type-footnote`). Ảnh: `docs/my_plants/evidence/ui-v4/reminder-suggestions-disease-1440.png`, `-390.png`, `recheck-info-attach-1440.png`, `-390.png`.

### S6 Thông báo

- Một card danh sách rộng tối đa `--size-form` (720). Header card: link olive "Đánh dấu tất cả đã đọc" sát mép phải (bản 2.1: nút Text).
- Mỗi mục: chấm 8 `bg-indicator-info` khi chưa đọc; tiêu đề `type-title` (chưa đọc weight 500 `text-fg`, đã đọc weight thường `text-fg-subtle`); nội dung `type-body text-fg-subtle`; thời gian meta `type-body text-fg-subtlest`. Đường chia `border-line-subtlest` thẳng mép nội dung; nền hover `bg-item-hover` bo 16 rộng hơn chữ 8 mỗi bên.
- "Xem thêm" là nút Tertiary Gray (trắng có viền) căn giữa cuối card.

## Luồng màn hình

```
Dock "Cây trồng của tôi" ──► S1 ── "Thêm cây" ──► S2 ──► (H5) ──► S3
S1 ── bấm thẻ ──► S3 ── "Chỉnh sửa" ──► S4 ──► S3
S3 ── "Chẩn đoán lại" ──► /diagnose?plantId= ──► kết quả (tự gắn cây) ──► (H6, H5)
S3 ── H1 xoá ──► S1 · H2, H3, H4 ở lại S3
Kết quả chẩn đoán / chi tiết lịch sử ── "Lưu vào cây trồng của tôi" ──► S5 ── chọn cây ──► (H6, H5)
                                                                          └─ "Tạo cây mới" ──► S2 ?diagnosisId= ──► S3
Chuông ──► S6 (cửa sổ) ── bấm thẻ có cây ──► S3
S3 ── "⋯" lịch nhắc ──► H4a sửa · H7 xoá ── ở lại S3
S3 ── "⋯" ghi chú ──► H3a sửa · H8 xoá ── ở lại S3
```

## Cập nhật CR 10/12 (thắng các mô tả ở trên)

Dương yêu cầu 10/12; nghiệp vụ ở specs BR-09a, BR-14a, BR-19 (OQ-117, OQ-118); API R3, R4, P8, P9, N1. Chưa có khung Figma; chỗ lệch ghi ở `docs/ui_v3_migration.md` mục 7.2.

### S3: sửa, xoá lịch nhắc và ghi chú

- **Nút "⋯"** (`ItemActions`, `components/plants/item-actions.tsx`): icon button Text cỡ S (32; dưới 768 vùng chạm 44) icon `Ellipsis`, tooltip và `aria-label` ✎ "Tuỳ chọn cho {tên mục}". Đặt ở cuối mỗi hàng của card "Lịch nhắc" (sau tag "mỗi {n} ngày") và cuối mỗi mục "Ghi chú chăm sóc" của "Dòng thời gian". Lượt chẩn đoán và dòng "Cập nhật tình trạng" không có nút.
- **Menu** (dropdown DS 7.4, căn phải nút): ✎ "Sửa" (icon `Pencil`), ✎ "Xoá" (icon `Trash2`, kiểu nguy hiểm).
- **Ô icon 40** (`IconTile`: lịch nhắc, ghi chú, cập nhật tình trạng, thẻ thông báo) nền `bg-accent-bold` (olive-400 `#CBD77E`), icon `text-fg-on-accent` (DS3-14; trước đó `bg-neutral-subtlest` gần trùng nền trang).

| Mã | Mở từ | Nội dung |
|---|---|---|
| H4a Sửa lịch nhắc (BR-14a) | "⋯" → "Sửa" ở card "Lịch nhắc" | Form H4, tiêu đề ✎ "Sửa lịch nhắc", điền sẵn loại, ngày, giờ (theo giờ máy), ghi chú của lịch nhắc. Lưu (R3) → toast ✎ "Đã cập nhật lịch nhắc", tải lại cây |
| H7 Xoá lịch nhắc (BR-14a) | "⋯" → "Xoá" ở card "Lịch nhắc" | Hộp thoại xác nhận (DS 7.11): ✎ "Xoá lịch nhắc "{tiêu đề}"?", ✎ "Lịch nhắc sẽ không còn gửi thông báo. Các thông báo đã nhận vẫn được giữ.", "Huỷ" / Primary Negative ✎ "Xoá". Đồng ý (R4) → toast ✎ "Đã xoá lịch nhắc" |
| H3a Sửa ghi chú (BR-09a) | "⋯" → "Sửa" ở mục ghi chú | Form H3, tiêu đề ✎ "Sửa ghi chú", điền sẵn nội dung, ngày; `ImagePicker` hiện ảnh đang có, chọn ảnh mới thì thay; nút Text ✎ "Xoá ảnh" dưới ô ảnh để bỏ ảnh đang có. Lưu (P8) → toast ✎ "Đã cập nhật ghi chú" |
| H8 Xoá ghi chú (BR-09a) | "⋯" → "Xoá" ở mục ghi chú | Hộp thoại xác nhận: ✎ "Xoá ghi chú chăm sóc?", ✎ "Ghi chú và ảnh kèm theo sẽ bị xoá khỏi dòng thời gian.", "Huỷ" / Primary Negative ✎ "Xoá". Đồng ý (P9) → toast ✎ "Đã xoá ghi chú" |

Lỗi khi sửa: như H3, H4 (lỗi theo trường dưới ô, lỗi khác ở cuối form). Lỗi khi xoá: toast nguy hiểm với `message` của API, đóng hộp thoại.

### S6: cửa sổ thông báo (thay trang `/notifications`)

- **Mở:** bấm chuông (hàng tiêu đề trang từ 768; thanh trên dưới 768). Từ 768: panel thả xuống căn mép phải chuông, rộng 400 (tối đa bề rộng màn trừ 32), cao tối đa min(640, 80% màn), cuộn bên trong; nền `surface-overlay`, viền `border-subtlest`, bo 16, `shadow-overlay`. Dưới 768: sheet đáy, cao tối đa 90% màn. Mỗi lần mở tải lại trang 1.
- **Hàng đầu:** tiêu đề ✎ "Thông báo"; bên phải link "Đánh dấu tất cả đã đọc" khi còn chưa đọc (N4).
- **Thẻ thông báo** (mỗi thông báo một thẻ, cách nhau 8): khối `bg-surface-sunken` bo 20 padding 16, cả thẻ là nút (hover `bg-neutral`, focus vòng brand). Bên trái `IconTile` theo loại lịch nhắc (`RECHECK` `Stethoscope`, `WATERING` `Droplets`, `FERTILIZING` `Sprout`, `TREATMENT` `SprayCan`, `OTHER` và thông báo không gắn lịch nhắc `Bell`; `components/plants/reminder-icons.ts`). Bên phải: tiêu đề `type-title` (chưa đọc `text-fg`, đã đọc weight thường `text-fg-subtle`) kèm chấm 8 `bg-indicator-info` và chữ ẩn ✎ "Chưa đọc"; **toàn bộ nội dung** `type-body text-fg-subtle` (không cắt, giữ xuống dòng); dòng meta `type-body text-fg-subtlest` "{tên cây} · {HH:mm, dd/MM/yyyy}" (không gắn cây thì chỉ thời gian).
- **Bấm thẻ:** đánh dấu đã đọc (N3); có `plantId` thì đóng cửa sổ và sang S3 của cây.
- **Cuối danh sách:** còn trang sau thì "Xem thêm" căn giữa, có trạng thái đang xử lý.
- **Trạng thái:** đang tải 3 thẻ khung chờ đúng hình; rỗng `EmptyState` cỡ nhỏ, minh hoạ `notifications-empty`, ✎ "Chưa có thông báo nào."; lỗi `ErrorState` trong khối chìm.
- Code: `components/layout/notification-bell.tsx` (`NotificationButton`, `placement` `header` / `bar`), `components/notifications/notifications-panel.tsx`. Đã xoá `app/(user)/notifications/page.tsx`, `components/notifications/notifications-view.tsx`, `ROUTES.notifications`.

### Chữ Claude soạn CR 10/12 (✎, chờ duyệt)

"Tuỳ chọn cho {tên}" · "Sửa" · "Xoá" · "Sửa lịch nhắc" · "Đã cập nhật lịch nhắc" · "Xoá lịch nhắc "{tiêu đề}"?" · "Lịch nhắc sẽ không còn gửi thông báo. Các thông báo đã nhận vẫn được giữ." · "Đã xoá lịch nhắc" · "Sửa ghi chú" · "Đã cập nhật ghi chú" · "Xoá ghi chú chăm sóc?" · "Ghi chú và ảnh kèm theo sẽ bị xoá khỏi dòng thời gian." · "Đã xoá ghi chú" · "Xoá ảnh" · "Chưa đọc" (chỉ trình đọc màn hình). Bản tiếng Anh ở `frontend/lib/plants/text.ts`, `lib/notifications/`.

## Ghi chú khi code đợt 1 (23/11, build-first; vị trí nút và class cũ đã thay ở U2 26/11)

- Code: `frontend/components/plants/` (`plants-list-view.tsx`, `plant-card.tsx`, `plant-form.tsx`, `plant-form-views.tsx`, `plant-detail-view.tsx`, `plant-timeline.tsx`, `plant-sheets.tsx` cho H2, H3, H6, `save-to-plant.tsx` cho S5); `components/ds/sheet.tsx` (`ConfirmDialog` nay dựng trên `Sheet`), `components/ds/image-picker.tsx`; `EmptyState` có thêm nút phụ.
- `ImagePicker` dùng lại chữ đã duyệt của chẩn đoán: nút "Tải ảnh lên", dòng "JPG, PNG, tối đa 10 MB".
- S3: "Xoá cây" là nút chữ màu đỏ cuối card thao tác; mục chẩn đoán trên dòng thời gian mở chi tiết lịch sử (`/history/detail?id=`).
- S4: chip loại cây gồm các loại cây đang hiện. Cây có loại cây đã bị quản trị viên ẩn thì thêm chip loại cây hiện tại của cây (đang chọn), để vẫn lưu được thay đổi khác; P4 chỉ kiểm loại cây khi đổi sang loại khác (sửa 29/11 sau cross-check).
- S5: nút "Lưu vào cây trồng của tôi" đặt dưới hàng nút kết quả, ở cả `diagnosis` S5 và `history` S2.
- Nhãn chỉ cho trình đọc màn hình (chờ Dương xem, ghi ở OQ-51): "Bỏ ảnh", "Ảnh của {tên cây}".

## Ghi chú khi code đợt 2 (24/11, build-first)

- Code: `components/plants/reminder-sheets.tsx` (H4 `RecheckSheet`, H5 `SuggestionsSheet`, `PlantFollowUps` hỏi H6 rồi H5), `components/notifications/notifications-view.tsx`, `components/layout/notification-bell.tsx`, `hooks/use-unread-count.ts`.
- Chuông nằm cạnh các nút khác trên thanh đầu trang của `UserPageShell` và `AdminPageShell`; chỉ hiện khi có phiên (trang `/dev/*` không có).
- Card "Lịch nhắc": icon theo loại (`stethoscope` kiểm tra lại, `droplets` tưới, `sprout` bón), dòng "Lần tới: HH:mm, dd/MM/yyyy".
- Sau khi tạo cây (S2), gợi ý tưới, bón mở ở S3 ngay sau khi chuyển trang.
- Trang thông báo: bấm thông báo không gắn cây thì chỉ đánh dấu đã đọc, không chuyển trang.

## Ghi chú khi code bản 2.1 (R2d, 1/12)

- **Ô ngày (DS2-28):** `DateTextField` mới trong `components/ds/field.tsx` (nhãn, gợi ý, lỗi quanh `DateField`), dùng cho "Ngày trồng" (`plant-form.tsx`) và "Ngày thực hiện" (`plant-sheets.tsx`). Giá trị vào ra vẫn `yyyy-MM-dd`, `max` hôm nay như cũ.
- **S1:** `plant-card.tsx` theo DS 7.8 bản 2.1; nút "Thêm cây" `size="lg"`; khung chờ theo thẻ mới.
- **S3:** `PlantDetailHeader` bỏ prop `actions`. Breadcrumb do `DetailContent` đặt bằng `usePageBreadcrumb` (tên cây là động), nên chỉ có khi đã tải xong. Cột phải dùng `hooks/use-fits-viewport.ts` như `diagnosis` S5 và `disease_library` S3. Khung chờ có thêm hai thanh nút.
- **S5, S6:** chỉ đổi class chữ (xem các khối v2.1 ở trên).
- **`/profile`:** đã rà, không cần sửa (tiêu đề card mặc định L2, dòng lỗi `type-footnote` đúng DS 3.3).

## Ghi chú khi code CR 01/12

- Code: `components/plants/reminder-sheets.tsx` (`ReminderSheet` thay `RecheckSheet`), `plant-detail-view.tsx` (tag cùng dòng, icon `SprayCan`, dòng ghi chú, `key` mới mỗi lần mở H4 để giờ mặc định tính lại), `components/ds/time-field.tsx` + `TimeTextField` trong `components/ds/field.tsx` (DS2-32), chữ ở `lib/plants/text.ts` (`REMINDER_TYPE_LABEL`, `USER_REMINDER_TYPES`, `MANUAL_STATUS_LABEL.DISEASED`) và `lib/i18n/common-text.ts` (`UI_TEXT.TIME`).
- Thời điểm nhắc ghép từ ngày và giờ theo giờ máy, gửi `toISOString()`; ô giờ và ô ngày căn đầu (`items-start`) để dòng lỗi của một ô không đẩy ô kia lệch.
- Đã kiểm ở 1440, 390, 360 (không tràn ngang), cả tiếng Anh; ảnh ở `docs/my_plants/evidence/CR-0112_*.png`.

## Chữ Claude soạn (OQ-51, duyệt 23/11)

- **S1:** "Chẩn đoán gần nhất: dd/MM/yyyy"
- **S2, S4:** "Thêm cây" (tiêu đề trang, chữ nút lấy từ C4) · "Sửa thông tin cây" · "Huỷ" · "Ngày trồng không được sau hôm nay" · "Tên gọi tối đa 100 ký tự" · "Vị trí hoặc ghi chú tối đa 255 ký tự"
- **S3:** "Loại cây" · "Ngày trồng" · "Vị trí hoặc ghi chú" · "Chẩn đoán gần nhất" · "Bệnh đang mắc" · "Hướng xử lý" · "Lịch nhắc" · "Lần tới: …" · "mỗi {n} ngày" · "Dòng thời gian" · "Ghi chú chăm sóc" · "Cập nhật tình trạng: …" · "Chưa có hoạt động nào." · "Về cây trồng của tôi"
- **H1 → H6:** như bảng trên (các câu có ✎)
- **S5:** "Cây này là {loại cây}, khác loại cây của lần chẩn đoán ({…})." · "Tạo cây mới" · "Bạn chưa có cây nào." · "Đã lưu vào hồ sơ cây {tên}" · "Lần tra cứu này đã được lưu vào hồ sơ cây" (409)
- **Chẩn đoán từ cây:** "Chẩn đoán cho cây {tên}"
- **S6:** "Thông báo" · "Thông báo, {n} chưa đọc" · "Đánh dấu tất cả đã đọc" · "Chưa có thông báo nào."
- **Lỗi API mới:** `PLANT_STATUS_NOT_ALLOWED` "Không thể chuyển sang tình trạng này" · "Vui lòng nhập nội dung ghi chú" · "Ngày thực hiện không được sau hôm nay" · "Nội dung tối đa 1000 ký tự"
- **CR 01/12 (✎, chờ duyệt):** "Bị bệnh lại" · "Loại lịch nhắc" · "Tưới nước", "Bón phân", "Phun, bôi thuốc", "Kiểm tra lại cây", "Việc khác" · "Ngày nhắc" · "Giờ nhắc" · "Ghi chú (tuỳ chọn)" · "Ví dụ: Phun thuốc gốc đồng, pha 20 ml cho bình 8 lít" · "Vui lòng chọn loại lịch nhắc" · "Vui lòng chọn ngày và giờ nhắc" · "Thời gian nhắc phải sau thời điểm hiện tại" · "Chỉ đặt được lịch nhắc trong vòng 365 ngày tới" · "Ghi chú tối đa 500 ký tự" · "Đã đặt lịch nhắc" · ô giờ: "hh:mm", "Chọn giờ", "Giờ không hợp lệ". "Đặt lịch nhắc" do Dương đặt.
- **Nội dung thông báo nhắc:** `code/docs/my_plants/template_my_plants.md`
- **Lấy từ C4, không phải soạn:** "Cây trồng của tôi", "Thêm cây", "Lưu", "Đã thêm cây", "Chẩn đoán lại", "Cập nhật tình trạng", "Đang điều trị", "Đã khỏi", "Thêm ghi chú", "Phun thuốc lần 1", "Chỉnh sửa", "Đã cập nhật", "Xoá cây", "Đã xoá cây", "Nhắc tôi kiểm tra lại" (thay bằng "Đặt lịch nhắc" từ 01/12), "Bạn chưa thêm cây nào", "Chẩn đoán ngay", "Vui lòng nhập tên gọi và chọn loại cây", "Lưu vào cây trồng của tôi", "Đã lưu vào hồ sơ cây", các nhãn tình trạng Bảng 4.8

## Checklist (DS mục 11)

Áp cho S1 → S6 và H1 → H6:

- Chỉ dùng token Semantic.
- Tối đa 1 nút Primary mỗi màn hoặc mỗi modal: S1 "Thêm cây" (trạng thái rỗng: Primary + Secondary Gray, DS2-08); S3 "Chẩn đoán lại"; H1 Primary Negative.
- Card theo DS 7.8 bản 2.1: viền `border-line-card`, bóng `shadow-card` khi nghỉ (DS2-23; v2: viền mảnh, không bóng); thẻ cây khi hover dùng `shadow-raised`.
- Tình trạng cây, dạng kết quả và mức độ nguy hại có cả màu lẫn chữ.
- Icon button có `aria-label` và tooltip; trường bắt buộc có `aria-invalid`; modal giữ focus bên trong; focus nhìn thấy được.
- Có đủ loading, rỗng, lỗi, mất mạng.
- Không vỡ ở 1440, 1280, 1024, 768, 390, 360 (hàng chip cuộn ngang).
- Nút dính đáy (S1 "Thêm cây", S3 "Chẩn đoán lại") không bị dock che.
- Chụp 1440 và 390 vào `docs/my_plants/evidence/ui-v2/`.

## Quyết định khi chuyển sang DS v2 (Dương chốt 26/11)

1. **Chi tiết cây (DS2-16, M5):** một trang cuộn 8 + 4, không dùng tabs.
2. **Thẻ cây:** giữ dòng "loại cây · Chẩn đoán gần nhất" (API P1 không có dữ liệu nhắc việc, không đổi API).
3. ~~**Nút ở S3:** page header "Chỉnh sửa" (Tertiary Gray) + "Chẩn đoán lại" (Primary); "Thêm ghi chú" ở header card "Dòng thời gian"; "Cập nhật tình trạng", "Nhắc tôi kiểm tra lại" (Secondary Gray) và "Xoá cây" (Tertiary Negative) trong card bên phải.~~ **Thay bởi DS2-24 (30/11):** mọi nút vào card thông tin cột phải (xem khối "Cập nhật v2.1" ở S3); "Thêm ghi chú" giữ chỗ cũ.
4. **S1 rỗng:** ẩn "Thêm cây" trên page header.
5. **Thông báo:** "Đánh dấu tất cả đã đọc" là nút Text ở header card.
6. **`TextareaField`** mới trong `ds/field.tsx`.
