# Design — Xem lịch sử tra cứu (`history`)

> **Trạng thái:** REVIEWED (build-first 23/11, review lại ở giai đoạn test). **Bố cục và thành phần cập nhật theo design system web v2 ngày 26/11 (U2), Dương duyệt cùng ngày.** Danh sách màn, câu chữ và hành vi không đổi.
> **Theo:** `design_system/web/DESIGN_SYSTEM_WEB.md` (gọi tắt DS; quyết định ở DS mục 13 thắng các mục khác). **Nơi đặt (DS2-05):** `design_system/screens/history.md`. Nguồn nghiệp vụ: `docs/history/specs_history.md` v0.3. API: `docs/history/api_history.md`.
> **Ưu tiên máy tính (OQ-39):** bố cục desktop là bản chính, kiểm kỹ ở 1440. Từ 360 trở lên không vỡ, không tràn ngang.
> **v2.1 (30/11, DS2-24, DS2-27, DS2-28, P1 → P5, P9):** S1 đổi cột bảng, chuyển nút "Chọn", dùng `DateField`; S2 bố trí lại theo `diagnosis` S5 bản 2.1. Hành vi và API không đổi. Làm ở R2a (S2) và R2b (S1). Các mục ghi "v2.1" thay mô tả v2 tương ứng.
> **v4 "Leafy" (11/12, bản chốt cuối; Figma U4, U4b, O7, M4):** bố cục, màu, chữ, bo góc và kiểu nút theo `design_system/web/DESIGN_SYSTEM_WEB.md` (mục 7, 8) và khung Figma ở `docs/ui_v4_migration.md` mục 3; **phần này thắng mọi mô tả bố cục, màu, cỡ chữ, tên lớp ở dưới, kể cả mục "Cập nhật v3"**. Câu chữ, dữ liệu, trạng thái, hành vi và quyết định nghiệp vụ trong file giữ nguyên. Tên sản phẩm nay là Leafy. Các đường dẫn `docs/ui_v3/…`, `docs/ui_v3_migration.md`, `docs/ui_v2_migration.md`, `design_system/web/review_v2.1/…` nhắc ở dưới là hồ sơ các đợt cũ, đã xoá khỏi repo 11/12 (còn trong lịch sử git; mã DS2-xx, DS3-xx tra ở `docs/ui_v4_migration.md` mục 6).
>
> **v3 "Mầm" (10/12, V2 của `docs/ui_v3_migration.md`; Figma U4, U4b, O7, M4):** bố cục đổi theo mục "Cập nhật v3" ở cuối file; **mục đó thắng các mô tả bố cục ở trên**. Câu chữ, dữ liệu, luồng và hành vi không đổi; S2 có "Chẩn đoán lại" ở hàng tiêu đề theo DS3-07. **Chữ theo DS3-13 (10/12):** Google Sans Flex, độ đậm 400 / 500 / 600; tên lớp trong file đã đổi theo bảng quy đổi ở `docs/ui_v3_migration.md` mục 7.7, trừ các ghi chú lịch sử "(v2…)", "(bản 2.1…)".
> Chữ đánh dấu ✎ là câu Claude soạn (nguồn không có), Dương đã duyệt ngày 23/11 (OQ-44). Chữ không đánh dấu lấy từ C4 UC03 hoặc specs. Chữ đánh dấu ✎ **mới** là câu thêm ở U2, Dương duyệt 26/11.

## Danh sách màn hình

| # | Màn hình | Route | Khuôn trang (DS 6.6) | Vai trò | Phục vụ (US/BR) |
|---|---|---|---|---|---|
| S1 | Lịch sử tra cứu | `/history` | Danh sách | USER, ADMIN | US-01, US-02, US-06 · BR-01 → 04, 08 → 11 |
| S2 | Chi tiết lần tra cứu | `/history/detail?id=<id>` | Chi tiết | USER, ADMIN | US-03, US-04, US-05 · BR-04 → 07 |
| S3 | Hộp thoại xác nhận xoá | trên S1 | Alert dialog (DS 7.11); mobile là sheet | USER, ADMIN | US-06 · BR-08 |

- Route chi tiết dùng query string thay cho `[id]` để build được bản tĩnh (fe-coding-rules mục 3).
- Nút "Lưu vào cây trồng của tôi" ở S2 (US-04, BR-06) do `my_plants` làm (`components/plants/save-to-plant.tsx`); file này chỉ quy định vị trí.
- **Không có** nút xoá ở S2: C4 5d chỉ nêu xoá từ danh sách.

**Thành phần:**

| Thành phần | Nơi | Ghi chú |
|---|---|---|
| `PageHeader` | `ds/page-header.tsx` | **v2.1:** S1: tiêu đề + mô tả "{total} lượt tra cứu" (nút "Chọn" xuống hàng công cụ). S2: nút quay lại + tiêu đề + mô tả "Tra cứu lúc …", không có nút (DS2-24). v2: S1 có nút "Chọn", S2 có hàng nút |
| `Card` | `ui/card.tsx` | S1: một card chứa toolbar và bảng (DS 6.6 khuôn Danh sách, DS 8) |
| `SearchField` | `ds/search-field.tsx` | Ô tìm DS 7.2, rộng 320 (mobile rộng hết) |
| `FilterChipSelect` | `ds/filter-chip.tsx` | Lọc loại cây (DS2-19, 27/11): chip "Tất cả" + chip sổ "Chọn loại cây". Thay hàng chip vì BR-14 nay 7 loại cây (8 lựa chọn, quá ngưỡng 6 của DS 7.7) |
| `Segmented` | `ds/segmented.tsx` | Dạng kết quả (DS 7.7: 2–4 lựa chọn loại trừ nhau, `role="radiogroup"`); S2 đổi ảnh đã chỉnh/ảnh gốc |
| Ô ngày | `ds/date-field.tsx` (mới ở R1) | **v2.1 (DS2-28):** `DateField` dạng `dd/mm/yyyy` có nút lịch (DS 7.2), giá trị ra ngoài vẫn `yyyy-MM-dd`; hai ô cạnh nhau cách 8 (OQ-42). v2: `input type="date"` |
| `Table` … `TableCell` | `ui/table.tsx` | Bảng DS 7.10 (≥ 1024). **Thêm prop `framed`** (mặc định có khung) để bảng nằm sát mép card, không lồng hai lớp viền |
| `Checkbox` | `ui/checkbox.tsx` | Ô chọn 16 (DS 7.3), vùng chạm 44 trên mobile |
| `IconButton` | `ds/icon-button.tsx` | Nút xoá từng mục: Text, icon `Trash2`, có tooltip (DS 7.1) |
| `ConfirmDialog` | `ds/confirm-dialog.tsx` | S3: alert dialog 440 / sheet mobile, Secondary Gray "Huỷ" + Primary Negative "Xoá" (đã theo DS từ U1) |
| `notify` có nút | `ds/toast.tsx` | Toast "Hoàn tác" 5 giây (BR-08); lỗi dùng tone `danger`, không tự ẩn (DS 7.13) |
| `CoverImage`, `ResultStatus`, `SeverityPill`, `InfoList`/`InfoRow` | `ds/` | Dùng lại |
| `ResultCards`, `resultLinks`, `ResultLinkButton`, `ResultSkeleton` | `components/diagnosis/result-cards.tsx` | Dùng chung với `diagnosis` S5. `ResultActions` (hàng nút cuối cột) bỏ sau khi S2 chuyển lên page header |
| `EmptyState`, `ErrorState`, `Skeleton` | `ds/states/`, `ui/skeleton.tsx` | Minh hoạ DS 5.2: `history-empty`, `search-empty`, `not-found` |

---

## S1. Lịch sử tra cứu

- **Mục đích:** xem mọi lần tra cứu của mình, mới nhất ở trên, nhóm theo thời gian (BR-01, BR-02); tìm, lọc (BR-03); xoá một hoặc nhiều mục (BR-08).
- **Bố cục desktop (≥ 1024, khuôn Danh sách, DS 8 bản 2.1; đổi 30/11 theo DS2-27, DS2-28, P9; làm ở R2b; hình `design_system/web/review_v2.1/mockups/05-lich-su-tra-cuu.png`):**
  1. Page header: tiêu đề L1 "Lịch sử tra cứu"; mô tả ✎ "{total} lượt tra cứu" (`total` của H1 **theo bộ lọc hiện tại**, trừ mục vừa xoá, P9; số ngăn nghìn bằng dấu chấm). Chỉ hiện khi đã tải xong và `total > 0` (Dương chốt 30/11, R2b): đang tải, lỗi, rỗng thì không có mô tả. **Không còn nút ở page header**: nút "Chọn" chuyển xuống hàng công cụ (DS 6.5).
  2. Một card, padding 0, gồm:
     - **Hàng công cụ** (padding 20 24, hai hàng cách 16):
       - Hàng 1: `SearchField` rộng 320 (nhãn ẩn ✎ "Tìm theo tên bệnh"), cách 16 là lọc loại cây: chip "Tất cả" + chip sổ "Chọn loại cây" (`FilterChipSelect`, DS2-19; chip đang chọn theo DS 7.7 bản 2.1). Đẩy sang phải: nút Tertiary Gray M ✎ "Chọn" (icon `ListChecks`; bật chế độ chọn nhiều, BR-08; đang chọn thì là ✎ "Xong", `aria-pressed`). Nút chỉ hiện khi danh sách có mục.
       - Hàng 2: `Segmented` dạng kết quả ✎ "Tất cả" · "Phát hiện bệnh" · "Cây khoẻ mạnh" · "Chưa xác định" bên trái; bên phải khoảng ngày: nhãn ✎ "Từ ngày" + `DateField`, nhãn ✎ "Đến ngày" + `DateField` (DS 7.2 bản 2.1, DS2-28; nhãn `type-body font-medium text-fg-subtle` bên trái ô, cách 8; ô cao 32, rộng 160). Lỗi khoảng ngày nằm dưới hai ô, `type-footnote text-fg-danger`.
     - **Thanh chọn nhiều** (chỉ khi đang chọn): xem mục "Chế độ chọn nhiều".
     - **Bảng** (DS 7.10 bản 2.1) nằm sát mép card, viền trên `border-line-subtlest`, không khung riêng. Mỗi cột khai báo căn **một lần** cho cả header và ô:

       | Cột | Rộng | Căn | Nội dung |
       |---|---|---|---|
       | (chọn) | 48 | giữa | `Checkbox`, chỉ khi đang chọn; tiêu đề cột ẩn ✎ "Chọn" |
       | ✎ "Kết quả" | còn lại | trái | Ảnh đã chỉnh 48 bo 8 + tiêu đề `type-title` theo dạng kết quả (OQ-43 ✎: `DISEASE` tên bệnh, `HEALTHY` "Cây khoẻ mạnh", `UNCERTAIN` "Chưa đủ chắc chắn để kết luận"), dưới là meta `type-body text-fg-subtlest`: loại cây · tên cây (nếu đã gắn). Tiêu đề quá dài thì cắt một dòng |
       | ✎ "Dạng kết quả" (đổi từ "Trạng thái") | 170 | giữa | `ResultStatus` |
       | ✎ "Mức độ nguy hại" (cột mới, DS2-27) | 190 | giữa | `SeverityPill`, **chỉ với lượt `DISEASE`**; `HEALTHY`, `UNCERTAIN` hiện "—" `text-fg-subtlest` (lượt `UNCERTAIN` vẫn có `disease` trong H1 nhưng không dùng, OQ-43) |
       | "Độ tin cậy" | 120 | giữa | `type-title font-semibold tabular-nums` kèm `%`. Xác suất hạng 1 × 100, làm tròn **xuống** (như `diagnosis` S5) |
       | "Thời gian tra cứu" | 190 | trái | `HH:mm, dd/MM/yyyy` (DS 9.2) |
       | (thao tác) | 64 | phải | `IconButton` Text M `Trash2`, `aria-label` và tooltip ✎ "Xoá lần tra cứu: {tiêu đề}". Ẩn khi đang chọn; tiêu đề cột `sr-only` "Thao tác" |

       - Header cao 48 nền `surface-sunken`, chữ 14 weight 500 `text-fg-control`. Dòng cao 72 (có ảnh 48), hover `bg-item-hover`, cả dòng bấm được (con trỏ `pointer`) sang S2; liên kết nằm ở tiêu đề và phủ cả dòng, nút xoá nằm trên lớp liên kết.
       - **Bề rộng cột** (Dương chốt 30/11, R2b): bề rộng cố định trong bảng trên chỉ áp **từ 1280**; ở 1024–1279 các cột co theo nội dung, cột "Kết quả" lấy phần còn lại và cắt tên một dòng (ở 1024 vùng nội dung chỉ khoảng 896).
       - **Nhóm thời gian** "Hôm nay", "7 ngày qua", "Trước đó" (C4 bước 2) là hàng nhóm trong bảng: cao 40, nền `surface-subtle`, chữ 14 weight 500 `text-fg-subtle` (DS 7.10). Nhóm không có mục thì ẩn.
     - **"Xem thêm"** ✎: còn trang sau thì nút Secondary Gray căn giữa dưới bảng, cách 16, cuối card có padding 24 (OQ-37, DS 7.10).
  - *(v2, thay bởi đoạn trên: nút "Chọn" ở page header; cột "Trạng thái" gộp `ResultStatus` và `SeverityPill`; độ tin cậy căn phải; header 46; dòng 52; ô ngày `input type="date"`.)*
- **Bố cục dưới 1024** (tablet và mobile): bảng chuyển thành **danh sách thẻ** (DS 7.10 "Danh sách"; bảng 5 cột không đủ chỗ dưới 1024):
  - Toolbar: ô tìm rộng hết; lọc loại cây (hai chip) và nút "Chọn" cùng hàng (v2.1); segmented một hàng, cuộn ngang khi không đủ chỗ; hai `DateField` cạnh nhau chia đôi, nhãn nằm trên ô (mobile: ô cỡ L).
  - Mỗi nhóm thời gian là một dải tiêu đề như hàng nhóm của bảng, tràn hết bề ngang card.
  - Mỗi mục: padding 16 0, cách nhau đường liền `border-line-subtlest`; ảnh 56 bo 8; bên phải ảnh: tiêu đề `type-title` (cắt một dòng) và độ tin cậy `type-body font-medium` ở cuối dòng; hàng tag `ResultStatus` (+ `SeverityPill` với `DISEASE`); dòng meta `type-body text-fg-subtlest` (v2.1, meta 14; v2 là `type-footnote`): loại cây · tên cây · thời gian. Cuối mục là nút xoá (Text, icon). Cả mục bấm được, hover `bg-item-hover` bo 8.
  - Có dock: nội dung chừa 88 ở đáy.
- **Chế độ chọn nhiều (BR-08). Vị trí thanh thao tác (DS2-18, Dương chốt 26/11):** từ 768 là một hàng trong card, ngay trên bảng (DS 7.10), nền `bg-item-selected`, dính dưới thanh trên khi cuộn; dưới 768 dính đáy ngay trên dock (như bản cũ), bo 12, nền `surface`, `shadow-overlay`.
  - Bấm "Chọn" (hàng công cụ, v2.1): nút đổi thành ✎ "Xong" (`aria-pressed`); mỗi dòng hiện ô chọn ở đầu, ẩn nút xoá từng mục; bấm dòng thì chọn hoặc bỏ chọn thay vì mở S2; dòng đang chọn nền `bg-item-selected`.
  - Thanh thao tác: ✎ "Đã chọn {n}" `type-body font-medium`; bên phải Secondary Gray S ✎ "Chọn tất cả" (các mục đang hiện) và Primary Negative S "Xoá" (C4 5d), vô hiệu khi chưa chọn mục nào.
  - Tối đa 100 mục mỗi lần xoá (TD-27). Chọn đủ 100 thì các ô còn lại bị khoá, thanh thao tác thêm dòng ✎ "Mỗi lần xoá được tối đa 100 lần tra cứu." `type-footnote text-fg-subtle`.
- **Hành vi:**
  - Gõ tìm: chờ 300 ms sau phím cuối mới gọi H1 (DS 7.2). Đổi chip, segmented, ngày thì gọi ngay. Đổi bộ lọc thì về trang 1 và bỏ mọi mục đang chọn.
  - Bộ lọc ghi lên URL ✎ (`/history?q=&crop=&result=&from=&to=`, ngày dạng `yyyy-MM-dd`) để quay lại từ S2 vẫn giữ.
  - "Từ ngày" lớn hơn "Đến ngày": báo dưới hai ô ✎ "Ngày bắt đầu phải trước ngày kết thúc", viền hai ô `border-line-danger`, không gọi API.
  - Nhóm thời gian theo giờ máy người dùng (OQ-42 ✎): "Hôm nay" = cùng ngày; "7 ngày qua" = 6 ngày liền trước; "Trước đó" = cũ hơn.
- **Xoá (BR-08):**
  1. Bấm nút xoá ở một mục, hoặc "Xoá" ở thanh thao tác → S3.
  2. Xác nhận → gọi H2 → các mục biến khỏi danh sách, `total` giảm; tắt chế độ chọn.
  3. Toast ✎ "Đã xoá {n} lần tra cứu" kèm nút "Hoàn tác" trong **5 giây** (C4 8d, DS 7.13).
  4. Bấm "Hoàn tác" → gọi H3 → tải lại danh sách từ trang 1 với bộ lọc hiện tại, toast ✎ "Đã khôi phục {n} lần tra cứu" (tone `success`).
  5. H2, H3 hoặc "Xem thêm" lỗi: toast tone `danger` bằng `message` của lỗi; nếu H2 gặp 404 `DIAGNOSIS_NOT_FOUND` (lượt đã xoá ở tab khác, OQ-111) thì tự bỏ chọn và tải lại danh sách, các lỗi khác giữ nguyên danh sách.
- **Trạng thái** (đều nằm trong card, dưới toolbar):

  | Trạng thái | Thể hiện | Câu |
  |---|---|---|
  | Đang tải lần đầu | Skeleton đúng hình: ≥ 1024 là header bảng + 5 dòng (ô ảnh 40, 2 dòng chữ, tag, số); dưới 1024 là 4 mục thẻ | — |
  | Đang tải lại do đổi bộ lọc | Giữ danh sách cũ, mờ 60% (`dur-base`); toolbar vẫn dùng được | — |
  | Đang tải thêm | Nút "Xem thêm" ở trạng thái đang xử lý (spinner, DS 7.1) | — |
  | Chưa có lượt nào (không có bộ lọc, `total = 0`) | `EmptyState` minh hoạ `history-empty`, nút Primary tới `/diagnose` (BR-10) | "Bạn chưa thực hiện chẩn đoán nào" · nút "Chẩn đoán ngay" |
  | Không có kết quả phù hợp (có bộ lọc, `total = 0`) | `EmptyState` minh hoạ `search-empty`, nút Primary xoá mọi bộ lọc (BR-11; như `disease_library` S2) | "Không tìm thấy lần tra cứu phù hợp" · nút "Xoá bộ lọc" |
  | Lỗi tải | `ErrorState` thay chỗ bảng, giữ toolbar | `message` của lỗi |
  | Mất mạng | `OfflineBanner` | "Đang ngoại tuyến." |

## S2. Chi tiết lần tra cứu

- **Mục đích:** xem đủ thông tin một lượt theo Bảng 4.6 cột CT (BR-04, BR-05); lưu vào cây (BR-06); chẩn đoán lại (BR-07).
- **Dữ liệu:** D2 `GET /diagnoses/:id` (có trường `plant`).
- **Bố cục desktop (≥ 1024, khuôn Chi tiết, DS 8 bản 2.1; đổi 30/11 theo DS2-24, P1 → P5; làm ở R2a; hình `design_system/web/review_v2.1/mockups/04-chi-tiet-tra-cuu.png`):** dùng chung bố cục và `ResultCards` với `diagnosis` S5 bản 2.1 (thứ tự khối, card kết quả có dải đầu, hàng nút theo dạng kết quả P4, card các khả năng, card đọc dài). Khác S5:
  - Thanh trên: breadcrumb ✎ "Lịch sử tra cứu › Chi tiết tra cứu" (hai tên màn đã có).
  - Page header: nút quay lại (về trang trước trong app, giữ bộ lọc; mở thẳng thì về `/history`), tiêu đề L1 ✎ "Chi tiết tra cứu", mô tả ✎ "Tra cứu lúc {HH:mm, dd/MM/yyyy}". **Không có nút** (DS2-24).
  - Card ảnh: ảnh vuông, mặc định là ảnh đã chỉnh; dưới ảnh cách 12 là `Segmented` ✎ "Ảnh đã chỉnh" · ✎ "Ảnh gốc" (Bảng 4.6: ảnh gốc chỉ ở CT). Không có tag trên ảnh (P3), không có gợi ý phóng to (P2).
  - Card ✎ "Thông tin lượt tra cứu" (L3) ở **vị trí 3** cột phải, sau card kết quả và card các khả năng (P5; thay quyết định 4 "card thông tin đầu cột phải"): ✎ "Loại cây", ✎ "Tên cây" (chỉ khi đã gắn; giữ nhãn Bảng 4.6, P5), ✎ "Thời gian tra cứu" (`dd/MM/yyyy HH:mm`), với `DISEASE` thêm ✎ "Nhóm tác nhân" (`PATHOGEN_GROUP_LABEL` của thư viện).
  - Cuối cột: "Kết quả chỉ mang tính tham khảo." `type-footnote text-fg-subtlest`. **Không** có dòng "Kết quả đã được lưu vào Lịch sử tra cứu."
  - Nút (cuối card kết quả, P4): như `diagnosis` S5 bản 2.1. "Chẩn đoán lại" mở `/diagnose?cropId=<loại cây của lượt>` (BR-07). Lượt `UNCERTAIN` giữ nút chính "Chẩn đoán lại" (C4 7c), khác S5 ("Chụp lại").
  - Code (R2a, 30/11): `components/history/history-detail-view.tsx` dùng `ResultDetail` của `diagnosis` (cột phải chỉ dính khi vừa khung nhìn, DS 6.5).
- **Tablet, mobile:** như `diagnosis` S5 bản 2.1 (thêm `Segmented` dưới ảnh). Dưới 768 Primary dính đáy ngay trên dock.
- *(v2, thay bởi đoạn trên: page header có hàng nút; trái 7 cột ảnh dính có `ResultStatus`; phải 5 cột card thông tin đầu tiên rồi các card kết quả.)*
- **Trạng thái:** page header chỉ có nút quay lại và tiêu đề.

  | Trạng thái | Thể hiện | Câu |
  |---|---|---|
  | Đang tải | `ResultSkeleton` (ảnh vuông + 2 card) | — |
  | Không tìm thấy (404: id sai, đã xoá, của người khác) | `EmptyState` trong card, minh hoạ `not-found.png`, nút Secondary Gray ✎ "Về lịch sử tra cứu" → `/history` (như `diagnosis` S5) | "Không tìm thấy dữ liệu" (OQ-29) |
  | Lỗi khác | `ErrorState`, nút "Thử lại" | `message` của lỗi |
  | Mất mạng | `OfflineBanner` | "Đang ngoại tuyến." |

## S3. Hộp thoại xác nhận xoá

- **Thể hiện:** `ConfirmDialog` (DS 7.11): desktop alert dialog rộng 440, bo 16, padding 24, nền mờ `overlay-backdrop`; dưới 768 là sheet từ đáy có thanh nắm. Tiêu điểm vào nút "Huỷ" khi mở; `Esc` hoặc bấm nền mờ thì đóng.
- **Nội dung ✎:**
  - Tiêu đề `type-title`: một mục "Xoá lần tra cứu này?"; nhiều mục "Xoá {n} lần tra cứu?".
  - Mô tả `type-body text-fg-subtle`: "Lần tra cứu sẽ bị xoá khỏi lịch sử. Bạn có thể hoàn tác ngay sau khi xoá." Có mục đã gắn cây thì thêm: "Lần tra cứu đã gắn cây cũng được gỡ khỏi dòng thời gian của cây." (C4 8d).
  - Footer: Secondary Gray "Huỷ", Primary Negative "Xoá". Đang gọi H2: "Xoá" ở trạng thái đang xử lý (spinner), "Huỷ" khoá, không đóng được.

## Luồng màn hình

```
Dock "Lịch sử tra cứu" ──► S1 /history
S1 ── bấm một mục ──► S2 /history/detail?id=
S1 ── nút xoá một mục / "Chọn" → chọn → "Xoá" ──► S3 ── "Xoá" ──► S1 + thông báo "Hoàn tác" (5 giây)
S1 (rỗng) ── "Chẩn đoán ngay" ──► /diagnose
S2 ── "Xem chi tiết bệnh" ──► /library/detail?id=
S2 ── "Chẩn đoán lại" ──► /diagnose?cropId=
```

## Ghi chú khi code (23/11, build-first)

- Code: `frontend/components/history/` (`history-list-view.tsx`, `history-filters.tsx`, `history-row.tsx`, `history-detail-view.tsx`), `components/ds/confirm-dialog.tsx`, `notify()` có nút trong `components/ds/toast.tsx`. Khối kết quả của S2 dùng chung `components/diagnosis/result-cards.tsx` với màn kết quả chẩn đoán.
- S1 ≥ 1024 vẽ bằng bảng, dưới 1024 vẽ bằng danh sách thẻ; cùng dữ liệu, cùng hành vi chọn và xoá.
- Sau khi xoá hoặc hoàn tác: mục vừa xoá ẩn ngay, rồi danh sách tải lại từ trang 1 (các trang đã "Xem thêm" thu về trang 1), vì phân trang theo số trang sẽ lệch khi có mục bị xoá.
- Hộp thoại xoá dựng trên `Sheet` (không dùng `AlertDialog`) để bấm nền mờ đóng được, đúng mô tả S3.
- Thông báo có nút "Hoàn tác" được đọc ngay cho trình đọc màn hình (`priority: high`) để kịp bấm trong 5 giây.
- Ô ngày có `min`/`max` theo ô còn lại; gõ tay ngày bắt đầu sau ngày kết thúc thì hiện câu lỗi và không gọi API.
- Nhãn chỉ cho trình đọc màn hình (chờ Dương xem, ghi ở OQ-44): "Lọc theo dạng kết quả"; nút xoá từng mục đọc là "Xoá lần tra cứu: <tiêu đề mục>"; tiêu đề cột ẩn "Chọn", "Thao tác" (v2.1, trước là "Xoá").
- **R2b, bản 2.1 (30/11):** cột bảng khai báo một lần ở `HISTORY_COLUMNS` (`history-row.tsx`, `defineTableColumns`), bề rộng từ 1280 qua `className` của cột (`xl:w-[…]`); hàng nhóm của bảng là `th` (giữ `table-cell`), của danh sách thẻ là `h2`; nút "Chọn" truyền vào hàng công cụ qua prop `selectButton` của `HistoryFilters`; ô ngày là `DateField` (nhãn trái ô từ 1024, căn theo dòng 32); mô tả page header ẩn khi `total = 0`.

## Chữ Claude soạn (OQ-44, duyệt 23/11)

- **S1:** "Chọn" · "Xong" · "Tìm theo tên bệnh" (nhãn ẩn) · chip dạng kết quả "Tất cả", "Phát hiện bệnh", "Cây khoẻ mạnh", "Chưa xác định" · "Từ ngày" · "Đến ngày" · "Ngày bắt đầu phải trước ngày kết thúc" · "Xem thêm" · "Xoá lần tra cứu" (nhãn nút icon) · "Đã chọn {n}" · "Chọn tất cả" · "Mỗi lần xoá được tối đa 100 lần tra cứu." · "Đã xoá {n} lần tra cứu" · "Đã khôi phục {n} lần tra cứu" · tiêu đề mục `UNCERTAIN` "Chưa đủ chắc chắn để kết luận" (lấy từ Bảng 4.4, OQ-43)
- **S2:** "Chi tiết tra cứu" · "Ảnh đã chỉnh" · "Ảnh gốc" · "Loại cây" · "Tên cây" · "Thời gian tra cứu" · "Nhóm tác nhân" · "Về lịch sử tra cứu"
- **Mới ở U2, Dương duyệt 26/11:** tiêu đề cột bảng "Kết quả", "Trạng thái" (hai cột còn lại dùng câu đã có: "Thời gian tra cứu", "Độ tin cậy")
- **v2.1 (Dương duyệt 30/11 theo đề xuất review v2.1 mục 7):** "{total} lượt tra cứu" · tiêu đề cột "Dạng kết quả" (thay "Trạng thái"), "Mức độ nguy hại" (cột mới) · "Tra cứu lúc {HH:mm, dd/MM/yyyy}" · "Thông tin lượt tra cứu" · "Thao tác" (tiêu đề cột `sr-only`). **Không dùng** (P5): "Cây trồng đã gắn", "Chưa gắn"
- **S3:** "Xoá lần tra cứu này?" · "Xoá {n} lần tra cứu?" · "Lần tra cứu sẽ bị xoá khỏi lịch sử. Bạn có thể hoàn tác ngay sau khi xoá." · "Lần tra cứu đã gắn cây cũng được gỡ khỏi dòng thời gian của cây." · "Huỷ"
- **Lấy từ C4, không phải soạn:** "Lịch sử tra cứu", "Hôm nay", "7 ngày qua", "Trước đó", "Xoá", "Hoàn tác", "Chẩn đoán lại", "Bạn chưa thực hiện chẩn đoán nào", "Chẩn đoán ngay", "Không tìm thấy lần tra cứu phù hợp", "Xoá bộ lọc"

## Checklist (DS mục 11)

Áp cho S1 → S3:

- Chỉ dùng token Semantic.
- Tối đa 1 nút Primary mỗi màn: S1 chỉ có Primary ở trạng thái rỗng; khi đang chọn, "Xoá" là Primary Negative; S2 theo dạng kết quả; S3 "Xoá" Primary Negative.
- Card theo DS 7.8 bản 2.1: viền `border-line-card`, bóng `shadow-card` khi nghỉ (DS2-23; v2: viền mảnh, không bóng); bảng không lồng hai lớp viền.
- Dạng kết quả và mức độ nguy hại có cả màu lẫn chữ.
- Icon button có `aria-label` và tooltip; ô chọn, segmented, ô ngày dùng được bằng bàn phím; focus nhìn thấy được; hộp thoại giữ focus bên trong.
- Có đủ loading, rỗng (2 loại), lỗi, mất mạng.
- Không vỡ ở 1440, 1280, 1024, 768, 390, 360 (hàng chip, segmented cuộn ngang; rule "hàng cuộn ngang trong `grid`").
- Nút dính đáy S2 và thanh chọn nhiều không bị dock che.
- Chụp 1440 và 390 vào `docs/history/evidence/ui-v2/`.

## Quyết định khi chuyển sang DS v2 (Dương chốt 26/11)

1. **Thanh chọn nhiều (DS2-18):** từ 768 nằm trong card ngay trên bảng, dính khi cuộn; dưới 768 dính đáy trên dock.
2. **Tiêu đề cột mới** "Kết quả", "Trạng thái"; `SeverityPill` đặt cạnh `ResultStatus` ở cột "Trạng thái".
3. **Bảng từ 1024**, dưới 1024 là danh sách thẻ.
4. **S2:** card thông tin đầu cột phải.
5. **S2:** đổi ảnh bằng `Segmented`, bỏ hai nút có ảnh nhỏ.
6. **"Xoá bộ lọc"** là Primary.
7. **`ui/table`** thêm prop `framed`.

## Quyết định đợt v2.1 (Dương chốt 30/11)

- **DS2-27:** cột "Trạng thái" tách thành "Dạng kết quả" và "Mức độ nguy hại" (thay quyết định 2); số, %, tag căn giữa; căn cột khai báo một lần.
- **DS2-28:** ô ngày dùng `DateField`.
- **DS2-24:** S1 nút "Chọn" xuống hàng công cụ; S2 không có nút ở page header, nút nằm trong card kết quả.
- **P5:** S2 card thông tin ở vị trí 3 cột phải (thay quyết định 4), giữ nhãn "Tên cây". **P9:** "{total} lượt tra cứu" theo bộ lọc hiện tại.

## Cập nhật v3 (10/12, thắng các mô tả bố cục ở trên)

Khung Figma: S1 U4 / M4, S2 U4b (như kết quả chẩn đoán, `screens/diagnosis.md` mục "Cập nhật v3"), S3 O7. Ảnh chụp ở `docs/ui_v3/history/`. Chỗ lệch bản vẽ ở `docs/ui_v3_migration.md` 7.2b (L17 → L22).

### S1 Lịch sử tra cứu

- **Bố cục:** card trắng chỉ chứa **hàng công cụ** (padding 20 24; dưới 768 là 16), cách 16 là phần danh sách **nằm thẳng trên nền trang** (bản 2.1: toolbar và bảng chung một card). Thanh chọn nhiều từ 768 là một khối `bg-item-selected` bo 28 giữa toolbar và danh sách, dính ở `top-6` khi cuộn (v3 không còn thanh trên); dưới 768 vẫn dính đáy trên dock.
- **Hàng công cụ:** giữ hai hàng như bản 2.1 (hàng 1: ô tìm 320, chip "Tất cả" + chip sổ "Chọn loại cây", nút "Chọn" đẩy sang phải; hàng 2: segmented dạng kết quả, hai ô ngày có nhãn). Nhãn "Từ ngày", "Đến ngày" thẳng giữa ô cao 40. Dưới 1024: ô tìm rộng hết một hàng; chip lọc và "Chọn" cùng hàng, không đủ chỗ (điện thoại, nút cỡ L) thì "Chọn" xuống dòng và vẫn căn phải. Dưới 380 hai ô ngày xếp dọc (chia đôi thì ô cỡ L không đủ chỗ cho "dd/mm/yyyy").
- **Bảng (từ 1024):** `Table rows="cards"` (`ui/table.tsx`, kiểu mới của v3): header trong suốt chữ 13 weight 500; **mỗi dòng là khối trắng cao 72 bo 16, cách nhau 8**; nhãn nhóm thời gian ("Hôm nay"…) là hàng chữ 14 weight 500 `text-fg-subtle` trên nền trang, không có nền. Hover: ô đổi sang `surface-subtle`; đang chọn `bg-item-selected`; focus bàn phím là vòng focus ôm khối của dòng. Cột, căn và bề rộng giữ như bản 2.1 (DS2-27); độ tin cậy dùng `type-num`.
- **Danh sách thẻ (dưới 1024, M4):** mỗi lượt là **khối trắng bo 20** (padding 12; từ 768 là 16) cách nhau 8, nhãn nhóm thời gian trên nền trang. Trong thẻ: ảnh 56 bo 16; dòng 1 tiêu đề `type-title` (cắt một dòng) và độ tin cậy `type-title font-semibold type-num`; dòng 2 loại cây (· tên cây) `type-body text-fg-subtlest` bên trái, thời gian bên phải; dòng 3 hàng tag và nút xoá ở cuối. Hover `surface-subtle`, đang chọn `bg-item-selected`.
- **"Xem thêm":** nút Secondary Gray căn giữa dưới danh sách, cách 24, nằm trong vùng `data-on="canvas"` (nền trắng).
- **Trạng thái:** rỗng, không có kết quả và lỗi nằm trong một card dưới hàng công cụ; khung chờ là các khối trắng đúng hình dòng bảng (từ 1024) hoặc thẻ (dưới 1024).

### S3 Hộp thoại xác nhận xoá

- Giữ `ConfirmDialog` của V1 (O7): hộp 440 bo 28 từ 768, sheet dưới 768. Nút "Huỷ" là Secondary Gray theo DS 7.11 (bản vẽ: nút viền trắng).

