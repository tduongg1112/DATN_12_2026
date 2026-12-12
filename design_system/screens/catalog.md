# Design — Quản lý danh mục cây trồng & bệnh (`catalog`)

> **Trạng thái:** REVIEWED (build-first 25/11, review lại ở giai đoạn test). **Bố cục và thành phần cập nhật theo design system web v2 ngày 26/11 (U2), Dương duyệt 27/11.** Danh sách màn, câu chữ và hành vi không đổi.
> **v2.1 (30/11, DS 8 bản 2.1, DS2-22 → DS2-25, DS2-27; làm ở R2f):** page header S1, S4, S6 thêm mô tả số lượng; nút Primary L cách thanh trên 32 (DS 6.5); bảng theo DS 7.10 bản 2.1 (header 48 weight 600, căn cột khai báo một lần: chữ và ngày trái, tag, số đếm, cờ "Nổi bật" giữa, thao tác phải với tiêu đề `sr-only` "Thao tác"; thao tác có tooltip); hàng công cụ trong card padding 20 24; "Hiển thị {a}–{b} trên {tổng}" `type-body text-fg-subtle`, trang hiện tại vẫn `bg-item-selected`; chip đang chọn và chip loại cây cỡ 40 ở form theo DS 7.7. S6: card số liệu bên phải gồm hai số `type-h2 font-bold` + nhãn `type-body text-fg-subtle`. Hành vi, API và cột bảng không đổi. **Đã làm ở R2f (1/12)**; chốt thêm khi làm (Dương duyệt 1/12): "{total} bệnh" là tổng theo bộ lọc hiện tại (như `history`, P9), chỉ hiện khi đã tải và > 0 ("{n} loại cây", "{n} mã lớp" cũng vậy); bảng S4 dòng có ảnh 72, ảnh 48 bo 8, tên `type-title` (DS 7.10; review ghi 40); thanh trên có breadcrumb ở S2 "Danh mục bệnh › Thêm bệnh / Sửa bệnh" và S5 "Danh mục loại cây › Thêm loại cây / Sửa loại cây" (màn danh sách không có, như dashboard); S2 chip "Nhóm tác nhân", "Mức độ nguy hại" cỡ 40 như "Loại cây" và card "Xuất bản" chỉ dính khi vừa khung nhìn (DS 6.5 bản 2.1); S3 thanh trên cao 64 nền `surface` viền dưới, tiêu đề `type-subsection`. Các mục ghi v2 bên dưới (header 46, dòng 48/52, cột số căn phải, meta `type-footnote`) thay bằng khối này.
> **v4 "Leafy" (11/12, bản chốt cuối; Figma D3 → D7, D9, MA2 → MA5):** bố cục, màu, chữ, bo góc và kiểu nút theo `design_system/web/DESIGN_SYSTEM_WEB.md` (mục 7, 8) và khung Figma ở `docs/ui_v4_migration.md` mục 3; **phần này thắng mọi mô tả bố cục, màu, cỡ chữ, tên lớp ở dưới, kể cả mục "Cập nhật v3"**. Câu chữ, dữ liệu, trạng thái, hành vi và quyết định nghiệp vụ trong file giữ nguyên. Tên sản phẩm nay là Leafy. Các đường dẫn `docs/ui_v3/…`, `docs/ui_v3_migration.md`, `docs/ui_v2_migration.md`, `design_system/web/review_v2.1/…` nhắc ở dưới là hồ sơ các đợt cũ, đã xoá khỏi repo 11/12 (còn trong lịch sử git; mã DS2-xx, DS3-xx tra ở `docs/ui_v4_migration.md` mục 6).
>
> **v3 "Mầm" (10/12, V2 của `docs/ui_v3_migration.md`; Figma D3 → D7, D9, MA2 → MA4):** bố cục đổi theo mục "Cập nhật v3" ở cuối file; **mục đó thắng các mô tả bố cục ở trên**. Câu chữ, dữ liệu, luồng và hành vi không đổi. **Chữ theo DS3-13 (10/12):** Google Sans Flex, độ đậm 400 / 500 / 600; tên lớp trong file đã đổi theo bảng quy đổi ở `docs/ui_v3_migration.md` mục 7.7, trừ các ghi chú lịch sử "(v2…)", "(bản 2.1…)".
> **Theo:** `design_system/web/DESIGN_SYSTEM_WEB.md` (gọi tắt DS; quyết định ở DS mục 13 thắng các mục khác). **Nơi đặt (DS2-05):** `design_system/screens/catalog.md`. Nguồn nghiệp vụ: `docs/catalog/specs_catalog.md` v0.2, C4 Bảng 4.10. API: `docs/catalog/api_catalog.md`.
> **Khung quản trị (DS 6.3, DS2-02, DS2-12):** sidebar tối chung với khu người dùng, nhóm "Danh mục" có ba mục "Danh mục bệnh", "Danh mục loại cây", "Nhãn mô hình". Nội dung dùng hết bề rộng (không giới hạn 1216) để bảng có chỗ. Dưới 768: thanh trên có nút "Mở menu" mở sidebar dạng drawer trái, **không có dock**.
> **Ưu tiên máy tính (OQ-39):** bố cục desktop là bản chính, kiểm kỹ ở 1440. Từ 360 trở lên không vỡ, không tràn ngang.
> Chữ đánh dấu ✎ là câu Claude soạn, Dương đã duyệt ngày 25/11 (OQ-60). Chữ không đánh dấu lấy từ C4 (Bảng 4.10), specs hoặc đã duyệt ở feature trước. Chữ đánh dấu ✎ **mới** là câu thêm ở U2, Dương duyệt 27/11.

## Danh sách màn hình

| # | Màn hình | Route | Khuôn trang (DS 6.6) | Phục vụ |
|---|---|---|---|---|
| S1 | Danh mục bệnh | `/admin/catalog` | Danh sách | US-01, 05 · BR-01, 08 |
| S2 | Thêm bệnh · Sửa bệnh | `/admin/catalog/diseases/new` (`?classCode=` khi đi từ S6) · `/admin/catalog/diseases/edit?id=` | Biểu mẫu, lưới 8 + 4 có card "Xuất bản" (DS2-11) | US-02, 03, 07 · BR-02 → 06, 09, 10 |
| S3 | Xem trước | lớp phủ toàn màn trên S2 | Chi tiết (của khu người dùng) | US-04 · BR-07 |
| S4 | Danh mục loại cây | `/admin/catalog/crops` | Danh sách | US-06 · BR-11, 12 |
| S5 | Thêm loại cây · Sửa loại cây | `/admin/catalog/crops/new` · `/admin/catalog/crops/edit?id=` | Biểu mẫu (card 720) | US-06, 07 · BR-11 |
| S6 | Nhãn mô hình ✎ (OQ-59) | `/admin/catalog/labels` | Danh sách, lưới 8 + 4 | US-07 · BR-15, 19 |

- Route theo id dùng query string để build được bản tĩnh (fe-coding-rules mục 3). Cả khu `/admin` đã bọc `RequireAuth roles={["ADMIN"]}`; USER mở thì thấy trạng thái "Bạn không có quyền truy cập trang này." (đã làm ở `auth`).
- **Bỏ hàng chip điều hướng `CatalogNav`** (M9, DS2-12): ba phần của danh mục đã là ba mục trong sidebar, mục đang xem được tô (`aria-current="page"`). S2 tô mục "Danh mục bệnh", S5 tô "Danh mục loại cây".
- Mọi nút gửi đang chờ API dùng `loading` (giữ màu và chữ, chặn bấm lặp), không dùng `disabled`. Toast thành công tone `success`; toast lỗi tone `danger`, không tự ẩn (DS 7.13).

**Thành phần:**

| Thành phần | Nơi | Ghi chú |
|---|---|---|
| `AdminPageShell`, `PageHeader` | `layout/page-shells.tsx`, `ds/page-header.tsx` | S1, S4: tiêu đề + Primary; trang tự vẽ page header trong nội dung vì nút "Thêm bệnh" ẩn khi danh mục rỗng. S2, S5: nút quay lại + tiêu đề |
| `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardFooter` | `ui/card.tsx` | Bỏ `ds/card-stack` (wrapper tạm) |
| `Table` … `TableCell` (`framed={false}`) | `ui/table.tsx` | Bảng DS 7.10 nằm sát mép card chứa toolbar. Bỏ `ds/admin-table` (wrapper tạm) |
| `SearchField` | `ds/search-field.tsx` | S1, rộng 320 (mobile rộng hết) |
| `FilterChipSelect` (**mới**) | `ds/filter-chip.tsx` | S1 lọc loại cây (DS2-19): chip "Tất cả" + chip sổ "Chọn loại cây" mở panel DS 7.4 (dựng trên `@base-ui/react/select`, như `ui/select`) |
| `Segmented` | `ds/segmented.tsx` | S1 lọc trạng thái (4 lựa chọn), S2 trạng thái "Nháp"/"Công khai", S6 lọc "Tất cả"/"Chưa gán" (DS 7.7: 2–4 lựa chọn loại trừ nhau) |
| `FilterChipGroup` | `ds/filter-chip.tsx` | S2 loại cây, nhóm tác nhân, mức độ nguy hại (chọn một, bắt buộc, chưa có giá trị mặc định). Thay `ds/filter-chips` (wrapper tạm) |
| `StatusTag`, `Tag` | `ds/status-tag.tsx` | `PublishStatus`, `CropStatus` vẽ bằng `StatusTag` theo tone mới (DS2-07). Tag nổi bật "Nổi bật" (S1), tag trung tính "Ảnh bìa" (S2) |
| `Pagination` | `ds/pagination.tsx` | S1, đã theo DS 7.10 từ U1 |
| `IconButton` | `ds/icon-button.tsx` | Nút chỉ có icon ở cột thao tác, có `aria-label` và tooltip |
| `TextField`, `TextareaField`, `FormError` | `ds/field.tsx` | `TextareaField` (thêm ở `my_plants`) thay `catalog/form-fields` `TextAreaField`; bộ đếm `{n}/{max}` dưới ô |
| `SelectField` | `ds/select-field.tsx` | "Mã lớp mô hình", "Mã lớp khoẻ mạnh": `select` gốc kiểu ô nhập DS 7.2 (danh sách mã dài, chọn được bằng bảng chọn của điện thoại) |
| `SwitchField` | `ds/switch.tsx` | "Đánh dấu nổi bật", `ui/switch` 40 × 22 |
| `ImagePicker` | `ds/image-picker.tsx` | S5 "Ảnh loại cây" (đã theo DS ở `my_plants`) |
| `ImageGallery` | `catalog/image-gallery.tsx` | S2, vẽ lại theo DS 7.8 (ảnh) và 7.17 (ô tải) |
| `Kpi` | `ds/kpi.tsx` | S6 hai số tóm tắt. Thay `ds/stat-row` (wrapper tạm) |
| `Alert` | `ds/alert.tsx` | S3 dải "Bản xem trước" (`info`), S6 câu nhắc gán mã (`warning`), lỗi chung của form (`FormError`, `danger` gọn) |
| `ConfirmDialog` | `ds/confirm-dialog.tsx` | Alert dialog 440 / sheet mobile (DS 7.11), đã theo DS từ U1. Xoá bệnh: Primary Negative; ẩn loại cây, cập nhật theo mô hình: Primary |
| `CoverImage` | `ds/cover-image.tsx` | Ảnh loại cây trong bảng, ảnh trong `ImageGallery` |
| `EmptyState`, `ErrorState`, `Skeleton`, `OfflineBanner` | `ds/states/`, `ui/skeleton.tsx` | Minh hoạ DS 5.2: `library-empty`, `search-empty`, `not-found`, `done`, `error` |
| `DiseaseDetailContent` | `library/disease-detail-view.tsx` | Phần hiển thị của trang chi tiết bệnh (đã theo DS ở `disease_library`), S3 dùng chung để xem trước đúng như người dùng thấy (BR-07) |

**Thêm một thành phần dùng chung:** `FilterChipSelect` (DS2-19, Dương chốt 27/11). Xoá `catalog/catalog-nav.tsx`, `catalog/form-fields.tsx` (`ChipField` thay bằng `Field` + `FieldLabel` của `ui/field`, `TextAreaField` thay bằng `TextareaField`).

**Tông trạng thái** (giữ ánh xạ đã duyệt 25/11, chỉ đổi tên tone theo DS2-07; luôn có chữ):

| Giá trị | Chữ | Tone |
|---|---|---|
| Bệnh `DRAFT` | "Nháp" (C4) | `info` |
| Bệnh `PUBLISHED`, loại cây `ACTIVE` | "Công khai" (C4) · ✎ "Hiển thị" | `success` |
| Bệnh `HIDDEN`, loại cây `HIDDEN` | "Ẩn" (C4) | `warning` |
| Nhãn đã gán · chưa gán (S6) | ✎ "Đã gán" · ✎ "Chưa gán" | `success` · `warning` |

**Nhãn dùng lại của `disease_library`:** nhóm tác nhân ("Nấm", "Vi khuẩn", "Virus", "Côn trùng, nhện hại", "Sinh lý", "Nấm noãn", "Tuyến trùng"; hai nhóm cuối thêm 26/11, OQ-71). Chip mức độ nguy hại trong form: "Thấp", "Trung bình", "Cao" (C4).

**Bảng ở mọi màn (DS 7.10):** header cao 46 nền `surface-sunken`, chữ `type-body font-medium text-fg-subtle`; dòng 48 (chỉ chữ) hoặc 52 (có ảnh 40), viền trên `border-line-subtlest`, hover `bg-item-hover`. Tên ở cột đầu là liên kết phủ cả dòng (cả dòng bấm được, con trỏ `pointer`); nút ở cột thao tác nằm trên lớp phủ, luôn hiện, dùng được bằng bàn phím. Cột số căn phải, `tabular-nums`. **S1, S4 dùng bảng từ 1024, S6 từ 768** (đo khi code 27/11: bảng S1 rộng 1043, S4 rộng 710, không vừa card ở 768–1023 và cột nút bị khuất; S6 vừa từ 768). **Dưới mốc đó:** danh sách thẻ (DS 7.10 "Danh sách"): mục padding 16 0, cách nhau đường 1px `border-line-subtlest`, hover `bg-item-hover` bo 8; nút thao tác cỡ L. Chuỗi dài không có khoảng trắng (mã lớp) ngắt được ở bất kỳ đâu (`overflow-wrap: anywhere`) để không đẩy nút ra khỏi card.

---

## S1. Danh mục bệnh

- **Bố cục desktop (khuôn Danh sách, DS 8 "Quản trị"):**
  1. Page header: tiêu đề "Danh mục bệnh" (C4 bước 1); v2.1 thêm mô tả ✎ "{total} bệnh" (`total` của danh sách); bên phải Primary L "Thêm bệnh" (C4 bước 3) → S2. Ẩn nút khi danh mục chưa có bệnh nào (trạng thái rỗng đã có nút, giữ 1 Primary mỗi màn).
  2. Một card, padding 0, gồm:
     - **Toolbar** (padding 24, các khối cách 16, xuống dòng khi thiếu chỗ):
       - `SearchField` rộng 320, nhãn ẩn ✎ "Tìm theo tên bệnh" (dùng lại của thư viện).
       - Lọc loại cây (DS2-19): chip "Tất cả", cách 8 là chip sổ "Chọn loại cây" + `ChevronDown` 16. Bấm chip sổ mở panel DS 7.4 liệt kê mọi loại cây (cả đang ẩn), mục đang chọn có dấu `Check`. Đã chọn một loại thì chip sổ hiện tên loại đó và tô như chip đang chọn; bấm "Tất cả" để bỏ lọc. Tên nhóm cho trình đọc màn hình "Lọc theo loại cây".
       - `Segmented` trạng thái "Tất cả", "Nháp", "Công khai", "Ẩn" (BR-01), tên nhóm "Lọc theo trạng thái"; căn phải.
     - **Bảng** sát mép card, viền trên `border-line-subtlest`:

       | Cột | Nội dung |
       |---|---|
       | "Tên bệnh" | Tên bệnh `type-body font-medium` (liên kết sang S2), dưới là loại cây `type-footnote text-fg-subtlest` (như cột "Kết quả" của `history`); dòng 52; cột rộng nhất, chữ dài thì cắt một dòng. *Chỉnh khi code 27/11, chờ Dương xác nhận:* bỏ cột "Loại cây" riêng để bảng vừa 1024 |
       | "Mã lớp" | `type-code text-fg-subtle`, cắt một dòng ở 192 (mã thật dài tới 39 ký tự), mã đầy đủ ở `title`, ở S2 và S6; chưa gán thì ✎ "Chưa gán" `text-fg-subtlest` |
       | "Trạng thái" | `StatusTag` theo bảng tông |
       | "Nổi bật" | Có: tag nổi bật ✎ "Nổi bật" (`Tag variant="highlight"`, loại tag nổi bật duy nhất của màn, DS 7.6). Không: "—" `text-fg-subtlest` |
       | "Ngày cập nhật" | `dd/MM/yyyy` |
       | (thao tác, tiêu đề ẩn "Thao tác") | `IconButton` M: bệnh "Công khai" có `EyeOff` ✎ "Ẩn {tên bệnh}", bệnh "Ẩn" có `Eye` ✎ "Hiện {tên bệnh}" (C4 3c, B5); rồi `Pencil` ✎ "Chỉnh sửa {tên bệnh}" → S2. Bệnh "Nháp" công khai ở S2 |

     - **Phân trang** (DS 7.10) dưới bảng, padding 12 24, viền trên `border-line-subtlest`: trái là "Hiển thị {a}–{b} trên {tổng}" `type-footnote text-fg-subtlest` (câu của DS 7.10, Dương chốt hiện); phải là nút trang. 20 bệnh mỗi trang ✎. Chỉ một trang thì không hiện hàng này.
- **Dưới 1024:** danh sách thẻ thay bảng. **Mobile (< 768):** page header xếp dọc, nút "Thêm bệnh" cỡ L dưới tiêu đề. Toolbar xếp dọc: ô tìm rộng hết; hàng chip loại cây; `Segmented` cuộn ngang. Mỗi mục của danh sách thẻ:
  - Dòng 1: tên bệnh `type-title` (liên kết phủ cả mục); bên phải các nút thao tác cỡ L.
  - Dòng 2: `StatusTag` trạng thái, tag "Nổi bật" nếu có.
  - Dòng 3 `type-footnote text-fg-subtlest`: loại cây · mã lớp (hoặc "Chưa gán") · ngày cập nhật.
- Ẩn, hiện xong: toast ✎ "Đã ẩn bệnh" / ✎ "Đã hiện bệnh", tải lại trang hiện tại. Hiện bệnh thiếu nội dung: toast lỗi "Vui lòng nhập đầy đủ thông tin bắt buộc" (C4 6.1).
- **Trạng thái:**

  | Trạng thái | Thể hiện | Câu |
  |---|---|---|
  | Đang tải | Trong card: `Skeleton` toolbar + 6 dòng bảng | — |
  | Chưa có bệnh nào | `EmptyState` trong card, minh hoạ `library-empty`, Primary "Thêm bệnh"; ẩn toolbar và nút trên page header | ✎ "Chưa có bệnh nào trong danh mục." |
  | Lọc không ra | Giữ toolbar; thay bảng bằng `EmptyState` cỡ nhỏ, minh hoạ `search-empty` | "Không tìm thấy bệnh phù hợp" (C4 UC05 4.1) |
  | Lỗi | `ErrorState` trong card, nút thử lại | `message` |
  | Mất mạng | `OfflineBanner` | "Đang ngoại tuyến." |

## S2. Thêm bệnh · Sửa bệnh

- **Page header:** nút quay lại (về S1), tiêu đề "Thêm bệnh" / ✎ "Sửa bệnh". Không có nút ở page header: mọi nút ở card "Xuất bản".
- **Desktop (≥ 1024, lưới 12, cách 24, DS2-11):** trái 8 cột là ba card nhóm trường; phải 4 cột là card ✎ "Xuất bản", dính khi cuộn (cách mép trên 24 dưới thanh trên). Trong card, các trường xếp dọc cách 20 (DS 8 "Biểu mẫu"). Tiêu đề card `type-title` (DS 7.8), cách thân 16.
- **Dưới 1024:** một cột theo thứ tự các card, card "Xuất bản" cuối cùng. **Dưới 768:** nút "Lưu" cỡ L rộng hết dính đáy (cách đáy 16 + safe-area, khu quản trị không có dock); nội dung chừa 64 ở cuối (`pb-16`, thang DS 4.1) để nút không che.
- **Card ✎ "Thông tin chung":**
  - "Loại cây" (bắt buộc): `FilterChipGroup` mọi loại cây, xuống dòng khi thiếu chỗ; loại đang ẩn có thêm chữ ✎ "(đang ẩn)". Khi `cropLocked`: chỉ còn chip của loại cây hiện tại, khoá, dòng gợi ý ✎ "Không đổi được loại cây của bệnh đã gán mã lớp."
  - "Tên bệnh" (bắt buộc, tối đa 150, `autocomplete="off"`).
  - "Tác nhân gây bệnh" (tối đa 150, gợi ý trong ô ✎ "Ví dụ: nấm Phytophthora infestans" theo ERD-doc 4.3).
  - "Nhóm tác nhân" (bắt buộc): `FilterChipGroup` 7 nhóm.
  - "Mức độ nguy hại" (bắt buộc): `FilterChipGroup` "Thấp", "Trung bình", "Cao".
  - "Mã lớp mô hình": `SelectField`, mục đầu ✎ "Chưa gán", các mục sau là mã của M1. Mã đã gán chỗ khác hiện kèm ✎ "· đã gán cho {tên bệnh}" hoặc ✎ "· khoẻ mạnh – {tên loại cây}"; vẫn chọn được, khi lưu backend trả câu C4 6.2 dưới trường. Dòng gợi ý ✎ "Chọn từ danh sách nhãn của mô hình đang dùng." (lấy ý C4 bước 4). Đi từ S6 (`?classCode=`) thì chọn sẵn mã đó. M1 lỗi: trường chỉ còn ✎ "Chưa gán" và mã đang gán (nếu có) (OQ-93), dòng lỗi ✎ "Không lấy được danh sách nhãn của mô hình. Vui lòng thử lại sau." và nút Text S ✎ "Thử lại" (dưới 768 cỡ L); phần còn lại của form vẫn lưu được.
- **Card ✎ "Nội dung hiển thị":** mô tả card (`type-footnote text-fg-subtlest`, DS 7.8) ✎ "Mỗi ý một dòng. Ba mục Mô tả ngắn, Triệu chứng, Biện pháp xử lý bắt buộc khi công khai." (BR-06). Các ô nhiều dòng (`TextareaField`, DS 7.2), bộ đếm ✎ "{n}/{tối đa}" ở góc phải dưới ô:
  - "Mô tả ngắn" (tối đa 500, 3 dòng).
  - "Triệu chứng", "Nguyên nhân và điều kiện phát sinh", "Biện pháp phòng ngừa", "Biện pháp xử lý" (C4 bước 4; tối đa 5000, 5 dòng).
- **Card "Ảnh minh hoạ"** (`ImageGallery`):
  - Lưới ô ảnh 4:3: 3 cột từ 768, 2 cột dưới 768, cách 16. Mỗi ô:
    - Ảnh bo 8 (`CoverImage`). Ô đầu có tag trung tính ✎ "Ảnh bìa" ở góc trái trên, cách mép 12 (DS 7.8; tag có nền riêng nên đặt được trên ảnh, DS 5.3) (ERD-doc 4.4).
    - Góc phải trên ảnh: `IconButton` Secondary Gray S (có nền trắng để nổi trên ảnh) `X` "Bỏ ảnh" (đã duyệt ở OQ-51), có tooltip.
    - Dưới ảnh, cách 8: ô nhập ✎ "Chú thích" (tối đa 255), cỡ M (dưới 768 cỡ L).
    - Hàng nút `IconButton` Tertiary Gray `ArrowLeft`, `ArrowRight` ✎ "Đưa lên trước", "Đưa ra sau" (đổi thứ tự bằng nút, dùng được bằng bàn phím), có tooltip.
  - Ô cuối là vùng tải (DS 7.17 bản gọn): viền nét đứt 1.5 `border-line-default`, bo 12, nền `surface-subtle`, tỉ lệ 4:3, căn giữa: icon `ImageUp` 24 `icon-subtle`, nút Secondary Gray S "Tải ảnh lên" (không dùng Primary vì màn đã có "Lưu"), dòng `type-footnote text-fg-subtlest` "JPG, PNG, tối đa 10 MB" (đã duyệt ở `my_plants`). Chọn được nhiều ảnh. Đủ 10 ảnh thì ẩn ô tải, hiện `type-footnote text-fg-subtlest` ✎ "Tối đa 10 ảnh".
  - Ảnh sai định dạng: dòng lỗi `type-footnote text-fg-danger` dưới lưới, "Chỉ hỗ trợ ảnh JPG, PNG, dung lượng tối đa 10 MB".
- **Card ✎ "Xuất bản"** (phải):
  - "Trạng thái": khi thêm và khi bệnh còn "Nháp": `Segmented` "Nháp", "Công khai" (C4 bước 4, mặc định "Nháp" BR-06). Bệnh đã công khai hoặc đang ẩn: `StatusTag` hiện tại, bên phải nút Secondary Gray S "Ẩn" / "Hiện" (gọi B5 ngay, không chờ "Lưu"; OQ-54 ✎; dưới 768 cỡ L).
  - "Đánh dấu nổi bật" (C4): `SwitchField`, gợi ý ✎ "Bệnh nổi bật được xếp trước trên trang chủ khi công khai."
  - "Số ngày gợi ý kiểm tra lại" (BR-02): `TextField` `type="number"` `inputmode="numeric"`, gợi ý ✎ "Dùng để gợi ý nhắc kiểm tra lại khi người dùng lưu kết quả bệnh này vào cây."
  - Lỗi chung (`FormError`, alert `danger` gọn) ngay trên nhóm nút.
  - Nhóm nút (footer card, cách thân 24):
    - Secondary Brand rộng hết "Xem trước" (C4 5b) → S3 (hành động phụ cùng hướng với "Lưu", ui-design-rules mục 2).
    - Hàng Secondary Gray ✎ "Huỷ" (về S1) + Primary "Lưu" (C4 bước 5), chia đôi bề rộng, "Lưu" bên phải. Dưới 768 chỉ còn "Huỷ" rộng hết; "Lưu" là nút dính đáy.
    - Chỉ khi sửa: đường kẻ `border-line-subtlest`, dưới là nút Tertiary Negative ✎ "Xoá bệnh" (OQ-57) căn trái.
- **Kiểm tra (C4 6.1):** thiếu trường bắt buộc (gồm ba trường nội dung khi chọn "Công khai") thì đánh dấu từng trường (ô nhập: `aria-invalid`, viền `border-danger`; nhóm chip: viền các chip `border-line-danger`), cuộn tới trường đầu tiên và hiện **một** dòng lỗi trên nhóm nút: "Vui lòng nhập đầy đủ thông tin bắt buộc". Câu này không lặp lại dưới từng trường (như `my_plants` U2). Lỗi khác từ API (độ dài, khoảng số, trùng tên) hiện dưới đúng trường; mã lớp đã gán: "Mã lớp này đã được gán cho bệnh [tên bệnh]" (C4 6.2).
- **Sau khi lưu:** thêm → toast "Thêm bệnh thành công" (C4 bước 7), sang S2 sửa của bệnh vừa tạo ✎; sửa → toast "Cập nhật thành công" (C4 5a), ở lại form với dữ liệu mới. Đang gửi: "Lưu" ở trạng thái `loading`; các nút khác khoá.
- **Xoá bệnh (OQ-57 ✎):** `ConfirmDialog` (alert dialog Negative) tiêu đề ✎ "Xoá bệnh {tên}?"; nội dung ✎ "Bệnh, ảnh minh hoạ và mã lớp đã gán sẽ bị xoá. Không thể hoàn tác."; Secondary Gray "Huỷ" + Primary Negative ✎ "Xoá bệnh". Xong toast ✎ "Đã xoá bệnh", về S1. Bị chặn (409): đóng hộp thoại, toast lỗi ✎ "Bệnh đã có dữ liệu chẩn đoán nên không thể xoá. Bạn có thể ẩn bệnh."
- **Trạng thái của màn sửa:**

  | Trạng thái | Thể hiện | Câu |
  |---|---|---|
  | Đang tải | `Skeleton` đúng hình: 3 card trái + card "Xuất bản" (≥ 1024) | — |
  | Không tìm thấy (404, id sai) | `EmptyState` trong card, minh hoạ `not-found`, nút Secondary Gray ✎ "Về danh mục bệnh" | "Không tìm thấy dữ liệu" |
  | Lỗi | `ErrorState` | `message` |
  | Mất mạng | `OfflineBanner` | "Đang ngoại tuyến." |

## S3. Xem trước (OQ-58 ✎)

- Mở từ nút "Xem trước" ở S2, **không** cần lưu trước. Lớp phủ toàn màn (`z-modal`), nền `canvas` như trang chi tiết của người dùng, giữ tiêu điểm bên trong, `Esc` để đóng, đóng thì tiêu điểm về nút "Xem trước" (DS 7.11).
- **Thanh trên** (cao 56, nền `canvas`, dính khi cuộn): `IconButton` Tertiary Gray `X` ✎ "Đóng xem trước" (có tooltip) và tiêu đề ✎ "Xem trước" `type-h4`.
- Nội dung đặt trong khung như khu người dùng (rộng tối đa 1216, padding ngang 16 / 24 / 32, DS 6.4):
  - `Alert` `info` ✎ "Bản xem trước. Người dùng chỉ thấy trang này khi bệnh ở trạng thái Công khai." (bệnh đang công khai thì không hiện), cách nội dung 24.
  - `DiseaseDetailContent` (chế độ `preview`) dựng từ **nội dung đang nhập**: tên, tác nhân, loại cây, mức độ, các mục nội dung (mục rỗng ẩn như trang thật), ảnh theo thứ tự trong form (ảnh mới chọn dùng URL tạm của trình duyệt), "Các bệnh liên quan" lấy từ B7 theo loại cây và nhóm tác nhân đang chọn. Liên kết và nút của trang thật ("Chẩn đoán cây của bạn", thẻ bệnh liên quan) **không bấm được** trong xem trước ✎.
- B7 lỗi: phần "Các bệnh liên quan" ẩn, phần còn lại vẫn hiện.

## S4. Danh mục loại cây

- **Page header:** tiêu đề "Danh mục loại cây" (C4 1d); v2.1 thêm mô tả ✎ "{n} loại cây" (số mục của C1); Primary L ✎ "Thêm loại cây" → S5.
- **Một card, padding 0, chỉ có bảng** (C4 2d: tên, ảnh, số bệnh, trạng thái). Không có toolbar, không phân trang:

  | Cột | Nội dung |
  |---|---|
  | "Tên" | Ảnh 40 bo 8 (`CoverImage`; không có ảnh thì icon `Leaf`) + tên `type-body font-medium` (liên kết sang S5); dòng 52. Bỏ cột "Ảnh" riêng (Dương chốt 27/11) |
  | ✎ "Mã" | `type-code text-fg-subtle` |
  | "Số bệnh" | Số, căn phải |
  | "Mã lớp khoẻ mạnh" | `type-code text-fg-subtle`; chưa gán ✎ "Chưa gán" `text-fg-subtlest` |
  | "Trạng thái" | `StatusTag` ("Hiển thị" / "Ẩn") |
  | (thao tác) | `IconButton` M `EyeOff` "Ẩn {tên}" hoặc `Eye` "Hiện {tên}" (C5); `Pencil` "Chỉnh sửa {tên}" → S5 |

- **Dưới 1024:** danh sách thẻ; mỗi mục: ảnh 56 bo 8; tên `type-title` + `StatusTag`; dòng `type-footnote text-fg-subtlest` mã · "Số bệnh" {n} · "Mã lớp khoẻ mạnh" {mã | "Chưa gán"}; nút thao tác cỡ L bên phải.
- **Ẩn loại cây (BR-12, C4 3d1):**
  - Còn bệnh đang công khai: `ConfirmDialog` tiêu đề ✎ "Ẩn loại cây {tên}?"; nội dung ✎ "{n} bệnh đang công khai của loại cây này cũng sẽ bị ẩn. Người dùng sẽ không chọn được loại cây này khi chẩn đoán hoặc thêm cây."; Secondary Gray "Huỷ" + Primary ✎ "Ẩn loại cây" (không phải thao tác xoá nên không dùng Negative).
  - Không còn bệnh công khai: ẩn ngay.
  - Xong: toast ✎ "Đã ẩn loại cây". Hiện lại: toast ✎ "Đã hiện loại cây" (tự công khai lại các bệnh từng công khai và đủ nội dung bắt buộc; bệnh nháp và nháp đã ẩn giữ nguyên, OQ-56 sửa 12/12).
- **Trạng thái:** đang tải `Skeleton` 5 dòng trong card; lỗi `ErrorState` trong card; mất mạng `OfflineBanner`. Luôn có loại cây seed (BR-14) nên không có trạng thái rỗng riêng.

## S5. Thêm loại cây · Sửa loại cây

- **Khuôn Biểu mẫu (DS 6.6, M8):** page header có nút quay lại (về S4), tiêu đề ✎ "Thêm loại cây" / "Sửa loại cây"; một card rộng tối đa 720, các trường xếp dọc cách 20. Footer card căn phải: Secondary Gray ✎ "Huỷ" (về S4) + Primary "Lưu". Dưới 768 hai nút rộng hết, "Lưu" ở trên (như form cây của `my_plants`); form ngắn hơn S2 nên không dính đáy.
- **Trường** (C4 3d; specs BR-11; ERD-doc 4.2; OQ-53 ✎):
  - ✎ "Mã loại cây" (bắt buộc, `autocapitalize="characters"`, tối đa 30, tự viết hoa). Gợi ý ✎ "Mã gửi cho mô hình AI, ví dụ TOMATO. Chỉ gồm chữ in hoa, số và dấu gạch dưới."
  - ✎ "Tên loại cây" (bắt buộc, tối đa 100).
  - ✎ "Ảnh loại cây" (`ImagePicker`). Ảnh đang có bỏ được bằng nút Text S "Bỏ ảnh" (gửi `removeImage`; dưới 768 cỡ L).
  - "Mô tả" (`TextareaField`, tối đa 2000, có bộ đếm).
  - "Hướng dẫn chăm sóc" (ERD-doc 4.2; `TextareaField`, tối đa 5000). Gợi ý ✎ "Hiện ở kết quả chẩn đoán "Cây khoẻ mạnh"."
  - ✎ "Chu kỳ tưới (ngày)", ✎ "Chu kỳ bón phân (ngày)" (BR-11), `inputmode="numeric"`, hai ô cạnh nhau từ 768. Gợi ý chung dưới hai ô ✎ "Dùng để gợi ý nhắc tưới, bón khi người dùng thêm cây."
  - "Mã lớp khoẻ mạnh" (OQ-17): `SelectField` từ M1, cùng cách hiển thị và xử lý lỗi như "Mã lớp mô hình" ở S2.
- **Kiểm tra, sau khi lưu:** như S2 (một dòng lỗi chung trên footer, trường thiếu chỉ viền đỏ); thêm → toast ✎ "Thêm loại cây thành công", về S4; sửa → toast "Cập nhật thành công", về S4. "Lưu" dùng `loading`.
- **Trạng thái của màn sửa:** đang tải `Skeleton` card 720; không tìm thấy `EmptyState` minh hoạ `not-found`, nút Secondary Gray "Về danh mục loại cây", câu "Không tìm thấy dữ liệu"; lỗi `ErrorState`; mất mạng `OfflineBanner`.

## S6. Nhãn mô hình ✎ (OQ-59)

- **Page header:** tiêu đề ✎ "Nhãn mô hình"; v2.1 thêm mô tả ✎ "{n} mã lớp" (số mã lớp của M1). Không có nút.
- **Desktop (≥ 1024, lưới 8 + 4, cách 24):**
  - **Trái 8 cột, card bảng** (padding 0):
    - Toolbar (padding 24): `Segmented` ✎ "Tất cả", ✎ "Chưa gán", tên nhóm "Lọc mã lớp".
    - Bảng sát mép card:

      | Cột | Nội dung |
      |---|---|
      | "Mã lớp" | `type-code`, xuống dòng được (mã dài) |
      | ✎ "Gán cho" | {tên bệnh} – {loại cây}, hoặc ✎ "Khoẻ mạnh – {loại cây}", hoặc "—" `text-fg-subtlest` |
      | "Trạng thái" | `StatusTag` ✎ "Đã gán" (`success`) / ✎ "Chưa gán" (`warning`) |
      | (thao tác) | Chưa gán: nút Secondary Gray S ✎ "Thêm bệnh với mã này" → S2 `?classCode=` (dưới 768 cỡ L). Đã gán cho bệnh: `IconButton` `Pencil` "Chỉnh sửa {mã lớp}" → S2 của bệnh đó; khoẻ mạnh → S5 của loại cây |

    - Chân card (padding 16 24, viền trên): `type-footnote text-fg-subtlest` ✎ "Mã khoẻ mạnh gán trong form loại cây."
    - Lọc "Chưa gán" mà không còn mã nào: thay bảng bằng `EmptyState` cỡ nhỏ, minh hoạ `done`, câu ✎ **mới** "Mọi mã lớp đã được gán."
  - **Phải 4 cột:**
    - **Card tóm tắt:** hai `Kpi` cạnh nhau: ✎ "Mã lớp của mô hình" (số), ✎ "Chưa gán" (số). Còn mã chưa gán: dưới hai số là `Alert` `warning` ✎ "Mọi mã lớp của mô hình, kể cả mã khoẻ mạnh của từng loại cây, phải được gán trước khi đưa mô hình vào dùng." (theo ý C4 sau Bảng 4.10).
    - **Card ✎ "Không còn trong mô hình"** (chỉ khi `stale` có mục), dưới card tóm tắt: tiêu đề card `type-title`; danh sách mỗi dòng một mã (`type-code`) và bệnh hoặc loại cây đang gán (`type-footnote text-fg-subtle`), cách nhau đường `border-line-subtlest`; footer card: Primary ✎ "Cập nhật theo mô hình" (M2, Primary duy nhất của màn) → `ConfirmDialog` ✎ "Ngừng dùng {n} nhãn không còn trong mô hình?", nội dung ✎ "Lịch sử chẩn đoán cũ vẫn giữ nguyên.", Secondary Gray "Huỷ" + Primary "Cập nhật theo mô hình"; xong toast ✎ "Đã ngừng dùng {n} nhãn không còn trong mô hình".
- **Dưới 1024:** một cột theo thứ tự card tóm tắt → card bảng → card "Không còn trong mô hình". **Dưới 768:** bảng thành danh sách thẻ: mã lớp `type-code` + `StatusTag`; dòng "Gán cho" `type-footnote text-fg-subtle`; nút thao tác cỡ L.
- **Trạng thái:** đang tải `Skeleton` đúng hình (card tóm tắt + card bảng 8 dòng); M1 lỗi: `ErrorState` (minh hoạ `error`) ✎ "Không lấy được danh sách nhãn của mô hình. Vui lòng thử lại sau." kèm nút thử lại; mất mạng `OfflineBanner`.

## Luồng màn hình

```
Sidebar "Danh mục bệnh" ──► S1 ── "Thêm bệnh" ──► S2 (thêm) ── "Lưu" ──► S2 (sửa)
S1 ── tên bệnh / "Chỉnh sửa" ──► S2 (sửa) ── "Xem trước" ──► S3 ── đóng ──► S2
S1 ── "Ẩn" / "Hiện" ──► ở lại S1
S2 (sửa) ── "Xoá bệnh" ──► S1
Sidebar "Danh mục loại cây" ──► S4 ── "Thêm loại cây" / tên / "Chỉnh sửa" ──► S5 ──► S4
S4 ── "Ẩn" (còn bệnh công khai) ──► hộp thoại xác nhận ──► S4
Sidebar "Nhãn mô hình" ──► S6 ── "Thêm bệnh với mã này" ──► S2 ?classCode=
                          └─ "Cập nhật theo mô hình" ──► hộp thoại ──► S6
```

## Ghi chú khi code (25/11, build-first; class cũ thay ở U2 26/11)

- Code: `frontend/components/catalog/` (`disease-list-view`, `disease-form`, `image-gallery`, `disease-preview`, `class-code-field`, `crop-list-view`, `crop-form`, `labels-view`, `form-views`, `list-parts`). `library/disease-detail-view.tsx` tách `DiseaseDetailContent` (có chế độ `preview`) để S3 dùng chung. U2 bỏ `catalog-nav`, `form-fields`, `header-actions` (nút đặt trong `PageHeader`).
- S2: "Xem trước" cần đủ loại cây, tên, nhóm tác nhân, mức độ (để dựng được trang); thiếu thì đánh dấu như khi lưu. Lưu thêm xong chuyển sang S2 sửa của bệnh vừa tạo. Ảnh đổi thứ tự bằng nút mũi tên.
- S5: ảnh đang có bỏ được bằng nút "Bỏ ảnh" (gửi `removeImage`); ô mã loại cây tự viết hoa.
- **U2 (27/11):** ảnh ở `docs/catalog/evidence/ui-v2/` chụp bằng tài khoản ADMIN thật (Dương cấp 27/11) với dữ liệu thật; trạng thái rỗng, lỗi, đang tải giả lập bằng cách chặn response. Dữ liệu thật chưa có bệnh nháp, bệnh ẩn hay nhãn "không còn trong mô hình", nên 6 ảnh `s2-edit-draft`, `s2-edit-hidden`, `s3-preview-draft-*`, `s6-sync-confirm-*` còn là dữ liệu giả lập (dựng từ dữ liệu thật). Mọi request ghi khi chụp đều bị chặn, CSDL không đổi.
- Nhãn chỉ cho trình đọc màn hình (OQ-60): "Lọc theo loại cây", "Lọc theo trạng thái", "Lọc mã lớp" (tên nhóm lọc), "Thao tác" (tiêu đề cột nút), "Phân trang" (vùng số trang), "Bỏ ảnh {n}", "Chú thích {n}", "Đưa lên trước {n}", "Đưa ra sau {n}" (nút của ảnh thứ n), "Chỉnh sửa {mã lớp}" (S6). "Phần của danh mục" (tên hàng chip điều hướng) bỏ cùng `CatalogNav`.

- **R2f, bản 2.1 (1/12):** bảng khai báo cột bằng `defineTableColumns` ở `disease-list-view`, `crop-list-view`, `labels-view`; hàng công cụ dùng `TOOLBAR_CLASS`, khung chờ `RowsSkeleton` (hàng tiêu đề 48, cỡ dòng `text` / `meta` / `media`) ở `list-parts.tsx`. Page header S6 chuyển vào `LabelsView` (mô tả lấy từ M1). Breadcrumb S2, S5 truyền qua prop `breadcrumb` của shell trong 4 file `page.tsx`. Mô tả card "Nội dung hiển thị" giữ 14 `text-fg-subtle` theo `CardDescription` bản 2.1 (R1). Dòng "Hiển thị {a}–{b} trên {tổng}" đổi cỡ trong `ds/pagination.tsx`.

## Chữ Claude soạn (OQ-60, duyệt 25/11)

- **Chung:** "Nhãn mô hình" · "Chưa gán" · "Hiển thị" (trạng thái loại cây `ACTIVE`) · "Trang trước" · "Trang sau" · "Huỷ"
- **S1:** "Tìm theo tên bệnh" (đã duyệt ở OQ-38) · "Nổi bật" (chữ trong bảng) · "Chỉnh sửa {tên}" · "Ẩn {tên}" · "Hiện {tên}" · "Đã ẩn bệnh" · "Đã hiện bệnh" · "Chưa có bệnh nào trong danh mục."
- **S2:** "Sửa bệnh" · "Thông tin chung" · "Nội dung hiển thị" · "Xuất bản" · "(đang ẩn)" · "Không đổi được loại cây của bệnh đã gán mã lớp." · "Ví dụ: nấm Phytophthora infestans" · "· đã gán cho {tên bệnh}" · "· khoẻ mạnh – {tên loại cây}" · "Chọn từ danh sách nhãn của mô hình đang dùng." · "Thử lại" · "{n}/500" · "Mỗi ý một dòng. Ba mục Mô tả ngắn, Triệu chứng, Biện pháp xử lý bắt buộc khi công khai." · "Ảnh bìa" · "Chú thích" · "Đưa lên trước" · "Đưa ra sau" · "Tối đa 10 ảnh" · "Bệnh nổi bật được xếp trước trên trang chủ khi công khai." · "Dùng để gợi ý nhắc kiểm tra lại khi người dùng lưu kết quả bệnh này vào cây." · "Xoá bệnh" · "Xoá bệnh {tên}?" · "Bệnh, ảnh minh hoạ và mã lớp đã gán sẽ bị xoá. Không thể hoàn tác." · "Đã xoá bệnh" · "Về danh mục bệnh"
- **S3:** "Xem trước" (tiêu đề; chữ nút lấy từ C4) · "Đóng xem trước" · "Bản xem trước. Người dùng chỉ thấy trang này khi bệnh ở trạng thái Công khai."
- **S4, S5:** "Thêm loại cây" · "Mã" · "Ẩn loại cây {tên}?" · "{n} bệnh đang công khai của loại cây này cũng sẽ bị ẩn. Người dùng sẽ không chọn được loại cây này khi chẩn đoán hoặc thêm cây." · "Ẩn loại cây" · "Đã ẩn loại cây" · "Đã hiện loại cây" · "Mã loại cây" · "Mã gửi cho mô hình AI, ví dụ TOMATO. Chỉ gồm chữ in hoa, số và dấu gạch dưới." · "Tên loại cây" · "Ảnh loại cây" · "Hiện ở kết quả chẩn đoán "Cây khoẻ mạnh"." · "Chu kỳ tưới (ngày)" · "Chu kỳ bón phân (ngày)" · "Dùng để gợi ý nhắc tưới, bón khi người dùng thêm cây." · "Thêm loại cây thành công"
- **Bổ sung 25/11 (`/review-code`, chờ duyệt):** "Về danh mục loại cây" (nút của `EmptyState` khi không tìm thấy loại cây ở S5, cùng kiểu "Về danh mục bệnh")
- **S6:** "Mã lớp của mô hình" · "Mọi mã lớp của mô hình, kể cả mã khoẻ mạnh của từng loại cây, phải được gán trước khi đưa mô hình vào dùng." · "Tất cả" · "Gán cho" · "Khoẻ mạnh – {loại cây}" · "Đã gán" · "Thêm bệnh với mã này" · "Mã khoẻ mạnh gán trong form loại cây." · "Không còn trong mô hình" · "Cập nhật theo mô hình" · "Ngừng dùng {n} nhãn không còn trong mô hình?" · "Lịch sử chẩn đoán cũ vẫn giữ nguyên." · "Đã ngừng dùng {n} nhãn không còn trong mô hình"
- **Lỗi API mới:** "Mã lớp này đã được gán cho nhãn khoẻ mạnh của [tên loại cây]" · "Mã lớp này thuộc loại cây [tên loại cây]" · "Không thể đổi loại cây của bệnh đã gán mã lớp" · "Không thể chuyển sang trạng thái này" · "Bệnh đã có dữ liệu chẩn đoán nên không thể xoá. Bạn có thể ẩn bệnh." · "Tên bệnh đã có trong loại cây này" · "Tên loại cây đã tồn tại" · "Mã loại cây đã tồn tại" · "Không lấy được danh sách nhãn của mô hình. Vui lòng thử lại sau."
- **Lỗi theo trường (độ dài, khoảng số):** "Tên bệnh tối đa 150 ký tự" · "Tác nhân gây bệnh tối đa 150 ký tự" · "Mô tả ngắn tối đa 500 ký tự" · "Nội dung tối đa 5000 ký tự" · "Chú thích tối đa 255 ký tự" · "Số ngày từ 1 đến 365" · "Mã loại cây chỉ gồm chữ in hoa, số và dấu gạch dưới" · "Tên loại cây tối đa 100 ký tự" · "Mô tả tối đa 2000 ký tự"
- **v2.1 (Dương duyệt 30/11 theo đề xuất review v2.1 mục 7):** "{total} bệnh" (S1) · "{n} loại cây" (S4) · "{n} mã lớp" (S6) · "Thao tác" (tiêu đề cột `sr-only`)
- **U2 (duyệt 27/11):** "Mọi mã lớp đã được gán." (S6, lọc "Chưa gán" không còn mã nào) · "Hiển thị {a}–{b} trên {tổng}" (S1, câu của DS 7.10) · "Chọn loại cây" (S1, chữ của chip sổ, Dương đặt)
- **Lấy từ C4 hoặc đã duyệt, không phải soạn:** "Danh mục bệnh", "Danh mục loại cây", "Thêm bệnh", "Lưu", "Thêm bệnh thành công", "Chỉnh sửa", "Cập nhật thành công", "Xem trước", "Công khai", "Ẩn", "Nháp", "Vui lòng nhập đầy đủ thông tin bắt buộc", "Mã lớp này đã được gán cho bệnh [tên bệnh]", tên các trường của form bệnh (C4 bước 4), "Thấp / Trung bình / Cao", "Không tìm thấy bệnh phù hợp", "Tải ảnh lên", "JPG, PNG, tối đa 10 MB", "Bỏ ảnh", "Chỉ hỗ trợ ảnh JPG, PNG, dung lượng tối đa 10 MB", "Không tìm thấy dữ liệu", "Đang ngoại tuyến."

## Checklist (DS mục 11)

Chỉ token Semantic; thang chữ DS 3.3 (mã lớp, mã loại cây dùng `type-code`); mỗi màn tối đa 1 Primary (S1 "Thêm bệnh", S2 "Lưu", S4 "Thêm loại cây", S5 "Lưu", S6 "Cập nhật theo mô hình") và 1 loại tag nổi bật (S1 "Nổi bật"); card theo DS 7.8 bản 2.1 (viền `border-line-card`, bóng `shadow-card`; v2: viền mảnh không bóng); trạng thái có cả màu lẫn chữ; mọi icon button có `aria-label` và tooltip; trường bắt buộc có `aria-invalid`; hộp thoại và lớp phủ xem trước giữ tiêu điểm bên trong; bảng từ 1024 (S1, S4) hoặc 768 (S6), dưới đó là danh sách thẻ; nút ở cột thao tác không bị card cắt; không tràn ngang ở 360; nút dính đáy không che nội dung; chụp 1440 và 390 vào `docs/catalog/evidence/ui-v2/`; grep file của feature không còn class, token, wrapper cũ (DS 10.4).

## Quyết định khi chuyển sang DS v2 (Dương chốt 27/11)

| # | Câu hỏi | Chốt |
|---|---|---|
| Q1 | BR-14 nay có 7 loại cây (OQ-66), bộ lọc loại cây có 8 lựa chọn, quá ngưỡng 6 chip của DS 7.7 | S1: chip "Tất cả" + chip sổ "Chọn loại cây" mở dropdown (`FilterChipSelect`, ghi vào DS mục 13 là DS2-19). Chip chọn loại cây trong form S2 giữ nguyên, xuống dòng |
| Q2 | Có hiện "Hiển thị {a}–{b} trên {tổng}" bên trái phân trang không | Có |
| Q3 | S4 tách cột "Ảnh" hay gộp vào cột "Tên" | Gộp, như cột "Kết quả" của `history` |
| Q4 | S6 lọc "Chưa gán" mà không còn mã nào | `EmptyState` cỡ nhỏ minh hoạ `done`, câu ✎ "Mọi mã lớp đã được gán." |

## Cập nhật v3 (10/12, thắng các mô tả bố cục ở trên)

Khung Figma: S1 D3 / MA2, S2 D4, S4 D5 / MA3, S5 D7, S6 D6 / MA4, hộp thoại ẩn loại cây D9 (`ConfirmDialog` chung, đã đổi ở V1). S3 và form trên mobile chưa có khung: giữ bố cục, chỉ đổi theo component. Ảnh chụp ở `docs/ui_v3/catalog/` (dữ liệu mẫu, xem ghi chú cuối mục). Chỗ lệch bản vẽ ở `docs/ui_v3_migration.md` 7.2b (L34, L37 → L48).

### Chung cho S1, S4, S6

- **Nút "Thêm bệnh", "Thêm loại cây"** ở page header: Primary cỡ mặc định (40 từ 768, 48 dưới 768) có icon `Plus` (bản 2.1: L 48, không icon). Dưới 768 vẫn xuống dòng dưới tiêu đề (`PageHeader` chung).
- **Bảng (từ 1024 ở S1, S4; từ 768 ở S6):** một card, bảng sát mép; mép chữ cột đầu, cột cuối lùi theo padding card 24 (`ui/table.tsx`); hàng công cụ trong card padding 16 24 (`TOOLBAR_CLASS`); hàng phân trang, chân card padding 12 24. Cột thao tác cách mép card 12 để icon thẳng mép chữ. Tên ở cột đầu `type-body font-medium` (bản 2.1: `type-title`); mã lớp, mã loại cây `type-code text-fg` (bản 2.1: `text-fg-subtle`); ngày, số đếm `type-num`.
- **Dưới mốc có bảng: mỗi mục là một thẻ trắng riêng** trên nền trang (bo theo card 20, viền mảnh, padding 16, cách nhau 12; hover `surface-subtle`), thay cho danh sách nhiều dòng trong một card. Không còn dòng meta nối "·": mỗi thông tin một dòng hoặc một cặp nhãn – giá trị. Nút thao tác trên thẻ là nút tròn Secondary Gray (44 dưới 768, 40 từ 768). Khung chờ là các thẻ cùng hình (`CardListSkeleton` mới trong `list-parts.tsx`).
- `ErrorState` tự là một card: không bọc thêm card (trừ S1 từ 1024, lỗi nằm dưới hàng công cụ trong card bảng).

### S1 Danh mục bệnh

- **Từ 1024 (D3):** card gồm hàng công cụ (ô tìm 320, chip "Tất cả" + chip sổ "Chọn loại cây", segmented trạng thái đẩy sang phải; thiếu chỗ thì segmented xuống hàng 2), bảng, phân trang ("Hiển thị {a}–{b} trên {tổng}" trái, nút trang phải; trang hiện tại viên tối). Cột "Mã lớp" cắt một dòng ở 192 (1024–1279), 240 (1280–1439), 320 (từ 1440, đủ mã dài 39 ký tự), mã đầy đủ ở `title`; đo ở 1024, 1280, 1440: bảng vừa card khi sidebar mở.
- **Dưới 1024 (MA2):** hàng công cụ nằm thẳng trên nền trang (`data-on="canvas"`): ô tìm rộng hết → segmented trạng thái → chip lọc loại cây. Thẻ bệnh: tên `type-title` (xuống dòng khi dài, không cắt "…") và loại cây meta 14 bên trái, nút "Ẩn"/"Hiện", "Chỉnh sửa" bên phải; dưới là mã lớp `type-code` rộng hết thẻ (ngắt ở bất kỳ đâu; chưa gán thì "Chưa gán"); hàng cuối: tag trạng thái, tag "Nổi bật" và ngày cập nhật `type-num` bên phải. Phân trang trên nền trang dưới các thẻ.
- Trạng thái rỗng, không khớp, lỗi: trong một card (từ 1024 nằm dưới hàng công cụ trong card bảng).

### S4 Danh mục loại cây

- **Từ 1024 (D5):** dòng cao 64, ảnh 40 bo 10, tên `type-body font-medium`; "Số bệnh" `type-num` căn giữa.
- **Dưới 1024 (MA3):** thẻ loại cây: ảnh 44 bo 10, tên `type-title` và mã `type-code` dưới tên; tag trạng thái góc phải trên; hàng dưới là hai cặp nhãn `type-footnote text-fg-subtlest` – giá trị: "Số bệnh" (`type-num font-semibold`), "Mã lớp khoẻ mạnh" (`type-code`, chưa gán thì "Chưa gán"); nút thao tác góc phải dưới. Mã dài (ớt chuông) đẩy cặp thứ hai xuống dòng.

### S6 Nhãn mô hình

- **Bố cục (D6, MA4):** bỏ lưới 8 + 4. Từ trên xuống:
  1. **Hàng tóm tắt:** hai card KPI "Mã lớp của mô hình", "Chưa gán" (số `type-num`; "Chưa gán" lớn hơn 0 thì số màu `text-fg-warning`), cạnh đó `Alert warning` câu nhắc gán, bo 20, padding ngang 24, chữ căn giữa theo chiều dọc. Từ 1024 ba ô một hàng (`1fr : 1fr : 2,6fr`); dưới 1024 hai KPI một hàng, alert xuống hàng riêng rộng hết. Số KPI bám đáy card để thẳng hàng khi nhãn xuống dòng (bản tiếng Anh ở 360).
  2. **Card "Không còn trong mô hình"** (chỉ khi có), rộng hết, nút "Cập nhật theo mô hình" ở chân card.
  3. **Từ 768: card bảng rộng hết** (hàng công cụ có segmented, bảng, chân card "Mã khoẻ mạnh gán trong form loại cây."). Cột "Mã lớp" tối thiểu 176 để mã không gãy giữa chữ ở 768. **Dưới 768:** segmented, các thẻ mã lớp (mã `type-code font-semibold` + tag trạng thái; "Gán cho" `type-body text-fg-subtle`; nút thao tác góc phải dưới) và câu ghi chú nằm thẳng trên nền trang.
- Nút "Thêm bệnh với mã này": Tertiary Gray S (nút trắng có viền, như D6; bản 2.1: Secondary Gray), dưới 768 cỡ L.

### S2 Thêm bệnh · Sửa bệnh, S3 Xem trước, S5 Thêm loại cây · Sửa loại cây

- S2 (D4): lưới 8 + 4 cách 16 (bản 2.1: 24); card "Xuất bản" dính ở `top-6`. "Xoá bệnh" có icon `Trash2`, giữ kiểu Tertiary Negative có viền (như "Xoá cây" ở `my_plants`, L25). Ô tải ảnh của `ImageGallery`: icon `Upload`, bo 16 như ảnh, nút "Tải ảnh lên" Secondary Gray nền trắng (ô gắn `data-on="canvas"`).
- S3: thanh trên cao 64 ghi thẳng `h-16` (V1 đặt `--size-topbar` về 0 làm thanh co lại, nút đóng và tiêu đề bị đẩy khỏi màn; sửa ở lượt này).
- S5 (D7): giữ như bản 2.1 (component đã đổi ở V1).

### Ghi chú kiểm tra (10/12)

Ảnh trong `docs/ui_v3/catalog/` chụp bằng **dữ liệu mẫu** (7 loại cây, 26 bệnh, 31 mã lớp, 1 nhãn không còn trong mô hình) qua trang dev tạm (đã xoá sau khi chụp); mọi request tới API quản trị được trả dữ liệu mẫu ngay trong trình duyệt, không request nào tới backend. Tài khoản thử trên máy là USER, Claude không được nâng lên ADMIN. Dương kiểm lại bằng tài khoản ADMIN thật. Đã kiểm ở 1440, 1280, 1024, 768, 390, 360, bản tiếng Anh, trạng thái rỗng, lỗi, đang tải: không tràn ngang, không nút nào vượt mép card hoặc thẻ, bảng vừa card.

