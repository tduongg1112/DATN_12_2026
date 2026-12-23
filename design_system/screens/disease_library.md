# Design — Xem bệnh cây hay gặp (`disease_library`)

> **Trạng thái:** REVIEWED (build-first 22/11, review lại ở giai đoạn test). **Bố cục và thành phần cập nhật theo design system web v2 ngày 26/11 (U2), chờ Dương duyệt.** Danh sách màn, câu chữ và hành vi không đổi.
> **v2.1 (30/11, DS2-21 → DS2-29; trang chủ chốt hướng A ngày 1/12):** S1 đổi thành trang giới thiệu (thêm nội dung, specs US-05, BR-12, BR-13, BR-15); S2, S3 chỉ đổi cách trình bày (khối "Cập nhật v2.1" ở đầu mỗi màn). Bố cục mô tả bên dưới các khối đó vẫn là v2 cho tới khi phiên R2c làm xong.
> **v4 "Leafy" (11/12, bản chốt cuối; Figma U1, U7, U8, M1, M7, M8):** bố cục, màu, chữ, bo góc và kiểu nút theo `design_system/web/DESIGN_SYSTEM_WEB.md` (mục 7, 8) và khung Figma ở `docs/ui_v4_migration.md` mục 3; **phần này thắng mọi mô tả bố cục, màu, cỡ chữ, tên lớp ở dưới, kể cả mục "Cập nhật v3"**. Câu chữ, dữ liệu, trạng thái, hành vi và quyết định nghiệp vụ trong file giữ nguyên. Tên sản phẩm nay là Leafy. Các đường dẫn `docs/ui_v3/…`, `docs/ui_v3_migration.md`, `docs/ui_v2_migration.md`, `design_system/web/review_v2.1/…` nhắc ở dưới là hồ sơ các đợt cũ, đã xoá khỏi repo 11/12 (còn trong lịch sử git; mã DS2-xx, DS3-xx tra ở `docs/ui_v4_migration.md` mục 6).
>
> **v3 "Mầm" (10/12, V2 của `docs/ui_v3_migration.md`; Figma U1, U7, U8, M1, M7, M8):** bố cục đổi theo mục "Cập nhật v3" ở cuối file; **mục đó thắng các mô tả bố cục ở trên**. Câu chữ, dữ liệu và hành vi không đổi. **Chữ theo DS3-13 (10/12):** Google Sans Flex, độ đậm 400 / 500 / 600; tên lớp trong file đã đổi theo bảng quy đổi ở `docs/ui_v3_migration.md` mục 7.7, trừ các ghi chú lịch sử "(v2…)", "(bản 2.1…)".
> **Theo:** `design_system/web/DESIGN_SYSTEM_WEB.md` (gọi tắt DS; quyết định ở DS mục 13 thắng các mục khác). **Nơi đặt (DS2-05):** `design_system/screens/disease_library.md`. Nguồn nghiệp vụ: `docs/disease_library/specs_disease_library.md`. API: `docs/disease_library/api_disease_library.md`.
> Chữ đánh dấu ✎ là câu Claude soạn (nguồn không có), Dương đã duyệt ngày 22/11 (OQ-37, OQ-38). Chữ không đánh dấu lấy từ specs hoặc `data_model.md`.
> **Ưu tiên máy tính (OQ-39):** bố cục desktop là bản chính, kiểm kỹ ở 1440. Từ 360 trở lên không vỡ, không tràn ngang.

## Danh sách màn hình

| # | Màn hình | Route | Khuôn trang (DS 6.6) | Vai trò | Phục vụ (US/BR) |
|---|---|---|---|---|---|
| S1 | Trang chủ (v2.1, DS2-21 hướng A): khối giới thiệu, "Cách hoạt động", chuyên mục "Bệnh cây hay gặp" | `/` | Tổng quan | USER, ADMIN | US-01, US-05 · BR-02, 03, 04, 08, 10, 12, 13, 15 |
| S2 | Bệnh cây hay gặp ("Xem tất cả") | `/library` | Danh sách | USER, ADMIN | US-02 · BR-01, 05, 11 |
| S3 | Chi tiết bệnh | `/library/detail?id=<id>` | Chi tiết | USER, ADMIN | US-03, US-04 · BR-06, 07, 09 |

S3 dùng query string thay cho `[id]` để build được bản tĩnh (fe-coding-rules mục 3). Trang chi tiết dùng chung với kết quả chẩn đoán ("Xem chi tiết bệnh", `diagnosis` BR-21), lịch sử, và màn "Xem trước" của `catalog` (OQ-58: xem trước giống hệt người dùng thấy, nên đổi theo).

**Thành phần:**

| Thành phần | Nơi | Ghi chú |
|---|---|---|
| `PageHeader` | `ds/page-header.tsx` | S1 vẽ trong nội dung (ẩn cùng chuyên mục khi rỗng, BR-10); S2, S3 qua `UserPageShell` |
| `Card` | `ui/card.tsx` | Card viền mảnh bo 12 (DS 7.8). Card bấm được: hover `shadow-raised`, viền `border-line-subtle` |
| `CoverImage` | `ds/cover-image.tsx` | Thẻ `img` (fe-coding-rules mục 3); nền chờ `bg-skeleton`; không có ảnh thì minh hoạ `image-missing` (ô lớn) hoặc icon `Leaf` (ô nhỏ), nền `surface-sunken` (DS 5.3). `alt` là tên bệnh |
| `SeverityPill` | `ds/severity-pill.tsx` | Mức độ nguy hại bằng `StatusTag` (DS 7.6), cả màu lẫn chữ. Bảng tone ở dưới |
| `Tag` `highlight` | `ds/status-tag.tsx` | Nhãn "Đang phổ biến" (BR-04): nền `bg-highlight`, chữ `text-fg`, không viết hoa toàn bộ. Một màn chỉ có loại tag nổi bật này, trừ tag hero của trang chủ (OQ-94) |
| `DiseaseCard` | `components/library/` | 3 kiểu: `feature`, `tile` (thẻ có ảnh, DS 7.8) và `row` (mục danh sách, DS 7.10). Liên kết nằm ở tên bệnh và phủ cả thẻ (cả thẻ bấm được, trình đọc màn hình chỉ đọc tên bệnh) |
| `SearchField` | `ds/search-field.tsx` | Ô tìm DS 7.2: icon `Search` 16 đầu ô, nút xoá `X` có tooltip. Nhãn ẩn ✎ "Tìm theo tên bệnh"; nút xoá ✎ "Xoá nội dung tìm kiếm" |
| `FilterChipSelect` | `ds/filter-chip.tsx` | Lọc loại cây (DS2-19, 27/11): chip "Tất cả" + chip sổ "Chọn loại cây", tên nhóm "Lọc theo loại cây". Thay hàng chip vì BR-14 nay 7 loại cây (8 lựa chọn, quá ngưỡng 6 của DS 7.7) |
| `InfoList`, `InfoRow` | `ds/info-row.tsx` | Hàng thông tin ở S3 (DS 7.9) |
| `EmptyState`, `ErrorState`, `Skeleton` | `ds/states/`, `ui/skeleton.tsx` | Minh hoạ theo DS 5.2 |

**Mức độ nguy hại ✎** (chữ OQ-38; tone giữ ánh xạ đã duyệt, đổi tên theo DS2-07):

| `severity` | Chữ | Tone |
|---|---|---|
| `LOW` | "Nguy hại thấp" | `info` |
| `MEDIUM` | "Nguy hại trung bình" | `warning` |
| `HIGH` | "Nguy hại cao" | `danger` |

**Nhóm tác nhân** (data_model mục 1): `FUNGUS` "Nấm", `BACTERIA` "Vi khuẩn", `VIRUS` "Virus", `PEST` "Côn trùng, nhện hại", `PHYSIOLOGICAL` "Sinh lý", `OOMYCETE` "Nấm noãn", `NEMATODE` "Tuyến trùng" (hai nhóm cuối thêm 26/11, OQ-71).

**Thẻ bệnh (`DiseaseCard`):**

| Kiểu | Dùng ở | Cấu tạo |
|---|---|---|
| `feature` | S1 bản v2, thẻ đầu (**v2.1 không còn dùng**: S1 dùng 4 thẻ `tile`; R2c xoá nếu không còn nơi dùng) | Card bấm được, padding 16. Ảnh 16:9 bo 8, tag "Đang phổ biến" ở góc trái trên ảnh cách mép 12. Dưới ảnh, cách nhau 8: `SeverityPill`, tên `type-h4`, loại cây `type-footnote text-fg-subtlest`, mô tả ngắn `type-body text-fg-subtle` tối đa 3 dòng |
| `tile` | S2; S1 từ v2.1 (BR-15) | Thẻ có ảnh DS 7.8: card bấm được, padding 16; ảnh 16:9 bo 8 (tag "Đang phổ biến" góc trái trên); tên `type-title` tối đa 2 dòng; loại cây `type-footnote text-fg-subtlest`; mô tả `type-body text-fg-subtle` tối đa 2 dòng; `SeverityPill` cuối thẻ |
| `row` | S3 (bệnh liên quan); S1 bản v2 (cột phải) | Mục danh sách DS 7.10: ảnh 1:1 56 bo 8 bên trái; tên `type-title` tối đa 2 dòng; dòng meta: loại cây `type-footnote text-fg-subtlest` + tag "Đang phổ biến" nếu có; mô tả `type-body text-fg-subtle` tối đa 2 dòng. Cả mục bấm được: hover `bg-item-hover`, bo 8, lề âm để không lệch hàng. Các mục cách nhau bằng đường liền 1px `border-line-subtlest` (không nét đứt) |

---

## S1. Trang chủ (v2.1: hướng A, DS2-21)

> **Đổi 30/11/2026 (DS2-21, P6), chốt lại 1/12: hướng A** (Dương xem bản hướng C rồi đổi). Hình mẫu: `design_system/web/review_v2.1/mockups/01-trang-chu-huong-A.png`, **bỏ** câu "Bạn đang trồng cây gì?", hàng chip loại cây và thẻ "Ví dụ kết quả" (Dương 1/12; thẻ ví dụ là kết quả giả, chưa có nội dung được duyệt). Specs: US-05, BR-12, BR-13, BR-15 (BR-14 bỏ). Code: `components/library/home-view.tsx`.

- **Mục đích:** người mới biết ngay app làm gì, cách dùng, và bắt đầu chẩn đoán; chuyên mục "Bệnh cây hay gặp" (US-01, US-05).
- **Bố cục desktop (≥ 1024, khuôn Tổng quan, DS 8 bản 2.1):** không có page header riêng; ba hàng cách nhau 32.
  1. **Hero:** card trắng bo 16 (viền `border-line-card`, `shadow-card`), lưới 7 + 5.
     - Trái (padding 40): tag nổi bật ✎ "Nhận diện bệnh qua ảnh lá"; câu chính ✎ "Chẩn đoán bệnh cây từ một tấm ảnh lá" `type-display` (thẻ `h1` của trang; dưới 768 dùng `type-h1 font-semibold`); mô tả ✎ "Chọn loại cây, chụp hoặc tải ảnh lá có dấu hiệu bệnh. Hệ thống nhận diện bệnh, cho biết độ tin cậy và gợi ý hướng xử lý." `type-body-lg text-fg-subtle`; hai nút L: Primary ✎ "Chẩn đoán ngay" (icon `Camera`) → `/diagnose`, Tertiary Gray ✎ "Xem bệnh cây hay gặp" → `/library` (dưới 768 rộng hết); dòng số liệu `type-body text-fg-subtlest`, icon 16: ✎ "{n} loại cây" (L1), ✎ "{n} bệnh trong thư viện" (`total` của L2), ✎ "Kết quả kèm độ tin cậy" (BR-12). Không có "Bạn đang trồng cây gì?" và hàng chip.
     - Phải (padding 16): ảnh cây bo 12 phủ kín cột (`object-cover`, cao tối thiểu 448). Ảnh trang trí, `alt=""`.
  2. **"Cách hoạt động"** ✎ (luôn hiện, BR-13): tiêu đề L2 + 3 card 4 cột, mỗi card gồm ô số 40 nền `bg-brand-subtle`, tiêu đề L3 và mô tả `type-body text-fg-subtle` (câu ở mục "Chữ Claude soạn").
  3. **"Bệnh cây hay gặp":** tiêu đề L2 + link "Xem tất cả" (nút Link, `ArrowRight` 16) → `/library`; 4 thẻ `tile` một hàng (BR-15), thứ tự BR-03, tag "Đang phổ biến" như S2. Chưa có bệnh công khai: ẩn cả hàng (BR-10).
- **Dưới 1024:** một cột: chữ của hero, rồi ảnh tỉ lệ 4:3 trong cùng card; "Cách hoạt động" 3 card xếp dọc dưới 768 (3 cột từ 768); thẻ bệnh 2 cột từ 768. Các hàng cách nhau 24 dưới 768. Có dock, nội dung chừa 88 ở đáy.
- **Ảnh hero (v4, 11/12):** `frontend/public/images/home-hero-v4.jpg` (1000 × 1333), ảnh ruộng ngô Dương đưa cùng bản vẽ Leafy, lấy từ Pinterest; Dương chốt dùng 11/12 (đồ án, phi thương mại). Dùng chung cho ô ảnh màn đăng nhập, đăng ký. Ảnh của các bản trước (đã xoá 11/12, còn trong lịch sử git): `frontend/public/images/home-hero.jpg` (1068 × 1600, khoảng 490 KB), thu nhỏ từ ảnh gốc 2832 × 4240 "Man rice paddy work.jpg" trên Wikimedia Commons (https://commons.wikimedia.org/wiki/File:Man_rice_paddy_work.jpg; tác giả Sasin Tipchai, nguồn Pixabay), giấy phép **CC0**, không bắt buộc ghi công. Chọn ngày 1/12 theo yêu cầu "ảnh cây đẹp, nét"; muốn đổi thì thay file cùng tên.
- **Dữ liệu** (hai request độc lập, không thêm API): L1 `GET /crops` (lấy {n} loại cây); L2 `GET /diseases?page=1&pageSize=4` (4 thẻ, `total` cho dòng số liệu; P6, trước là `pageSize=6`, OQ-37).
- **Trạng thái:**

  | Khối | Đang tải | Rỗng | Lỗi |
  |---|---|---|---|
  | Hero, dòng số liệu (L1, L2) | Khung chờ một dòng ở chỗ số liệu | Số bằng 0 thì bỏ mục đó | Bỏ mục số liệu lỗi; "Kết quả kèm độ tin cậy" vẫn hiện |
  | "Bệnh cây hay gặp" (L2) | 4 thẻ skeleton | Ẩn hàng (BR-10) | `ErrorState`, nút "Thử lại" |
  | Mất mạng | `OfflineBanner`; dữ liệu đã tải vẫn hiện | | "Đang ngoại tuyến." |

- Trạng thái rỗng cũ của S1 (✎ "Thư viện bệnh đang được cập nhật." + nút "Chẩn đoán bằng hình ảnh") **không còn dùng** từ v2.1: trang chủ luôn có hero.

## S2. Bệnh cây hay gặp ("Xem tất cả")

> **Cập nhật v2.1 (30/11, làm ở R2c; DS 7.7, 7.8, 8):** tiêu đề trang L1; thẻ `tile` theo DS 7.8 bản 2.1 (card padding 12, tên L3 `type-subsection`, loại cây `type-body text-fg-subtlest`, mô tả 2 dòng, `SeverityPill` ghim đáy để thẻ cùng hàng thẳng nhau); chip đang chọn theo DS 7.7. Hành vi không đổi.

- **Mục đích:** xem mọi bệnh công khai, lọc theo loại cây, tìm theo tên (US-02).
- **Bố cục desktop (khuôn Danh sách, DS 8):**
  - Page header: tiêu đề "Bệnh cây hay gặp".
  - Toolbar nằm trên lưới, không đặt trong card: `SearchField` rộng 320, cạnh đó là lọc loại cây: chip "Tất cả" + chip sổ "Chọn loại cây" (`FilterChipSelect`, DS2-19, Dương chốt 27/11): bấm chip sổ mở panel DS 7.4 liệt kê loại cây; đã chọn thì chip sổ hiện tên loại cây, tô như chip đang chọn; bấm "Tất cả" để bỏ lọc. Loại cây trong panel theo thứ tự L1 trả về (BR-05). Đang tải danh sách loại cây thì hiện khung chờ ở chỗ chip.
  - Lưới thẻ `tile`: 4 cột (≥ 1280), 3 cột (1024–1279), 2 cột (768–1023), khoảng cách 24 (tablet 16).
  - Còn trang sau thì có nút ✎ "Xem thêm" Secondary Gray, căn giữa cuối lưới (DS 7.10, OQ-37). Không dùng phân trang số.
- **Bố cục mobile (< 768):** ô tìm rộng hết; hàng hai chip lọc loại cây; lưới 1 cột thẻ `tile`; khoảng cách 16. Có dock.
- **Hành vi** (không đổi):
  - Gõ tìm: chờ 300 ms sau phím cuối mới gọi L2 ✎. Đổi chip thì gọi ngay. Mỗi lần đổi bộ lọc thì về trang 1.
  - Bộ lọc ghi lên URL (`/library?crop=<id>&q=<chữ>`) ✎, để quay lại từ S3 vẫn giữ bộ lọc.
  - Bấm thẻ thì sang S3.
- **Trạng thái:**

  | Trạng thái | Thể hiện | Câu |
  |---|---|---|
  | Đang tải lần đầu | Skeleton 4 thẻ `tile` trong lưới | — |
  | Đang tải lại do đổi bộ lọc | Giữ lưới cũ, làm mờ nhẹ; ô tìm và chip vẫn dùng được | — |
  | Đang tải thêm | Nút "Xem thêm" ở trạng thái đang xử lý (DS 7.1) | — |
  | Không có kết quả (`total = 0`) | `EmptyState` trong card: minh hoạ `search-empty.png` 120, nút Primary tới `/diagnose` (BR-11) | "Không tìm thấy bệnh phù hợp" · nút "Chẩn đoán bằng hình ảnh" |
  | Lỗi tải | `ErrorState` thay chỗ lưới, giữ ô tìm và chip | `message` của lỗi |
  | Lỗi khi tải thêm | Toast `danger` (không tự ẩn, DS 7.13) | `message` của lỗi |
  | Mất mạng | `OfflineBanner` | "Đang ngoại tuyến." |

## S3. Chi tiết bệnh

> **Cập nhật v2.1 (30/11, làm ở R2c; DS 6.5, 7.9, 8):** thanh trên có breadcrumb "Bệnh cây hay gặp › Thông tin bệnh"; tên bệnh `type-h2 font-bold`, tác nhân `type-body text-fg-subtle`, mô tả `type-body-lg`; 4 mục nội dung tiêu đề L2 cách nhau 32, đoạn `type-body-lg`; card thông tin dùng info row DS 7.9 bản 2.1 (cao 44, có đường chia); card "Các bệnh liên quan" tiêu đề L2, mục `row` có tên L3. Nút "Chẩn đoán cây của bạn" vẫn ở cuối card thông tin (đã đúng DS2-24).

- **Mục đích:** đọc thông tin một bệnh (US-03), rồi chuyển sang chẩn đoán (US-04).
- **Page header:** nút quay lại (Tertiary Gray, tooltip "Quay lại") + tiêu đề ✎ "Thông tin bệnh". Mở từ trong app thì quay về trang trước; mở thẳng bằng đường dẫn thì về `/library` ✎.
- **Bố cục desktop (khuôn Chi tiết, DS 8, DS2-09):** lưới 12 cột, khoảng cách 24.
  - **Cột trái 8:**
    1. Ảnh 16:9 bo 12, `SeverityPill` ở góc trái dưới ảnh (tag có nền riêng, DS 5.3). Có từ 2 ảnh trở lên thì thêm dải ảnh nhỏ 1:1 64 bo 8 dưới ảnh, bấm để đổi ảnh lớn ✎; ảnh đang chọn có viền 2px `border-line-selected`.
    2. Card tên: tên bệnh `type-h3`; dòng "Tác nhân gây bệnh: <tên>" `type-body text-fg-subtle`, tên tác nhân in nghiêng (ẩn nếu `null`); mô tả ngắn `type-body`.
    3. Card nội dung: các mục theo BR-06 ("Triệu chứng nhận biết", "Nguyên nhân và điều kiện phát sinh", "Biện pháp phòng ngừa", "Biện pháp xử lý"), mỗi mục là tiêu đề `type-h4` + đoạn văn `type-body` giữ xuống dòng; các mục cách nhau 24, không kẻ đường chia. Mục `null` thì ẩn.
    4. Lưu ý `type-footnote text-fg-subtlest`: "Nội dung chỉ mang tính tham khảo." (BR-06).
  - **Cột phải 4, dính khi cuộn** (cách thanh trên 24):
    1. Card thông tin: `InfoRow` "Loại cây", "Nhóm tác nhân", "Mức độ nguy hại" (`SeverityPill`); dưới cùng nút Primary L rộng hết "Chẩn đoán cây của bạn" (BR-09) mở `/diagnose?cropId=<loại cây của bệnh>` ✎. Đây là nút Primary duy nhất của màn.
    2. Card "Các bệnh liên quan" (BR-07, tiêu đề card `type-title`): các bệnh dạng `row`. Không có thì ẩn card.
- **Bố cục mobile (< 768):** một cột: ảnh, card tên (kèm các `InfoRow` ngay dưới mô tả), card nội dung, card bệnh liên quan, lưu ý. Nút "Chẩn đoán cây của bạn" Primary L dính đáy ngay trên dock (cách đáy 84 + safe-area), nội dung chừa chỗ để nút không che chữ.
- **Dữ liệu:** L3 `GET /diseases/:id`. `id` trên URL thiếu hoặc không phải số thì coi như không tìm thấy, không gọi API.
- **Trạng thái:**

  | Trạng thái | Thể hiện | Câu |
  |---|---|---|
  | Đang tải | Skeleton đúng hình: ảnh 16:9, card tên, card nội dung; cột phải card thông tin | — |
  | Không tìm thấy (404, bệnh bị ẩn) | `EmptyState` trong card: minh hoạ `not-found.png` 120, nút Secondary Gray tới `/library` ✎ | "Không tìm thấy dữ liệu" (OQ-29) · nút "Xem tất cả" |
  | Lỗi tải khác | `ErrorState`, nút "Thử lại" | `message` của lỗi |
  | Mất mạng | `OfflineBanner` | "Đang ngoại tuyến." |
  | Rỗng | Không áp dụng (bệnh công khai luôn có triệu chứng và cách xử lý) | — |

## Luồng màn hình

```
Đăng nhập (USER) ──► S1 /
S1 ── "Xem tất cả" ──► S2 /library ── chip / tìm ──► S2 (lọc)
S1 ── bấm thẻ ──► S3 /library/detail?id=…
S2 ── bấm thẻ ──► S3 ── quay lại ──► S2 (giữ bộ lọc)
S3 ── bệnh liên quan ──► S3 (bệnh khác)
S3 ── "Chẩn đoán cây của bạn" ──► /diagnose (feature diagnosis)
S1 rỗng, S2 không có kết quả ── "Chẩn đoán bằng hình ảnh" ──► /diagnose
Kết quả chẩn đoán, lịch sử ── "Xem chi tiết bệnh" ──► S3 (làm ở diagnosis, history)
```

## Chữ Claude soạn (OQ-38, duyệt 22/11)

**v2.1, trang chủ hướng A (Dương chọn hướng A ngày 1/12, câu theo review v2.1 mục 7 phần "Hướng A" và hình 01):** "Nhận diện bệnh qua ảnh lá" · "Chẩn đoán bệnh cây từ một tấm ảnh lá" · "Chọn loại cây, chụp hoặc tải ảnh lá có dấu hiệu bệnh. Hệ thống nhận diện bệnh, cho biết độ tin cậy và gợi ý hướng xử lý." · "Chẩn đoán ngay" · "Xem bệnh cây hay gặp" · "{n} loại cây", "{n} bệnh trong thư viện", "Kết quả kèm độ tin cậy" · khối "Cách hoạt động": "Chọn loại cây" / "Chọn đúng loại cây giúp kết quả chính xác hơn."; "Chụp hoặc tải ảnh lá" / "Một lá rõ nét, đủ sáng, trên nền đơn giản."; "Nhận kết quả và hướng xử lý" / "Lưu vào cây trồng của tôi để theo dõi tiếp." **Không dùng:** "Bạn đang trồng cây gì?", "Ví dụ kết quả" (Dương 1/12) và toàn bộ câu riêng của hướng C ("Chào {tên},", "Lá cây có dấu hiệu lạ? …", "Tra cứu gần đây", "Xem lịch sử", "Cây cần theo dõi", "Tất cả", "Bước 1 · Chọn loại cây", "Chẩn đoán cây {tên}").

"Nguy hại thấp", "Nguy hại trung bình", "Nguy hại cao" · "Thông tin bệnh" (tiêu đề S3) · "Tìm theo tên bệnh" (nhãn ẩn của ô tìm) · "Xoá nội dung tìm kiếm" · "Xem thêm" · "Thư viện bệnh đang được cập nhật." (S1 rỗng) · nút "Xem tất cả" ở S3 khi không tìm thấy · "Chẩn đoán cây của bạn" chọn sẵn loại cây của bệnh (`?cropId=`).

## Ghi chú khi code

- **Nút quay lại S3:** `UserPageShell` với `backBehavior="history"`. App đếm số trang đã mở từ lần tải trang gần nhất (`lib/navigation-history.ts`): có trang trước thì lùi lịch sử (giữ bộ lọc và vị trí cuộn của S2), mở thẳng thì về `/library`.
- **Tải dữ liệu:** hook `useApiRequest` (`frontend/hooks/use-api-request.ts`) huỷ request cũ khi đổi bộ lọc và giữ danh sách cũ (làm mờ) trong lúc tải lại.
- **Chữ chỉ dành cho trình đọc màn hình** (ghi ở OQ-38): tên nhóm chip "Lọc theo loại cây"; nút ảnh nhỏ dùng chú thích ảnh, không có chú thích thì "<tên bệnh> – ảnh n".
- **Màn "Xem trước" của `catalog`** dựng bằng `DiseaseDetailContent` ở chế độ `preview` (nút và liên kết không bấm được, nút chính không dính đáy), nên tự theo bố cục mới.
- **R2c, bản 2.1 (1/12):** trang chủ ở `components/library/home-view.tsx` (thay `home-highlights.tsx`, đã xoá), hướng A; ảnh hero là thẻ `img` (`fetchPriority="high"`), không dùng `next/image` (fe-coding-rules mục 3). Bản hướng C dựng trước đó trong cùng phiên (hero tối, "Tra cứu gần đây", "Cây cần theo dõi") đã bỏ. Bỏ kiểu thẻ `feature` và câu "Thư viện bệnh đang được cập nhật." (hết chỗ dùng); `HOME_CARD_COUNT` = 4. S3: cột phải chỉ dính khi vừa khung nhìn qua hook dùng chung `hooks/use-fits-viewport.ts` (cũng dùng ở kết quả chẩn đoán); breadcrumb truyền qua shell trong `app/(user)/library/detail/page.tsx`. Mục `row` (bệnh liên quan) tên L3, loại cây 14.

## Checklist (DS mục 11)

Áp cho S1, S2, S3:

- Chỉ dùng token Semantic.
- Tối đa 1 nút Primary mỗi màn: S1 chỉ có Primary ở trạng thái rỗng; S2 chỉ ở trạng thái không có kết quả; S3 là "Chẩn đoán cây của bạn".
- Tối đa 1 loại tag nổi bật ("Đang phổ biến"). Riêng trang chủ có thêm tag hero ✎ "Nhận diện bệnh qua ảnh lá" ở vùng giới thiệu, khác vai trò với "Đang phổ biến" (OQ-94).
- Card theo DS 7.8 bản 2.1: viền `border-line-card`, bóng `shadow-card` khi nghỉ (DS2-23; v2: viền mảnh, không bóng).
- Mức độ nguy hại có cả màu lẫn chữ.
- Icon button có `aria-label` và tooltip.
- Có đủ loading, rỗng, lỗi, mất mạng.
- Không vỡ ở 1440, 1280, 1024, 768, 390, 360 (hàng chip cuộn ngang).
- Nút dính đáy S3 và nút cuối trang không bị dock che.
- Chụp 1440 và 390 vào `docs/disease_library/evidence/ui-v2/`.

## Quyết định khi chuyển sang DS v2 (Dương chốt 26/11)

1. **"Không tìm thấy dữ liệu" ở S3:** minh hoạ `not-found.png`.
2. **Nút ở trạng thái rỗng và không có kết quả** (S1, S2, "Chẩn đoán bằng hình ảnh"): Primary, vì là hành động duy nhất còn lại của màn.
3. **Mục nội dung S3:** gộp vào một card, tách mục bằng khoảng trắng.
4. **Thẻ ở S2 trên mobile:** thẻ có ảnh 16:9, lưới 1 cột (DS 8).
5. **`specs_disease_library.md` mục 5** còn tả khuôn "Trung tâm (nền sage)" theo design/06 cũ. Bố cục theo DS (DS2-09); specs giữ nguyên.

## Cập nhật v3 (10/12, thắng các mô tả bố cục ở trên)

**S1 Trang chủ** (Figma U1, M1; `components/library/home-view.tsx`):
- Không có tiêu đề trang "Trang chủ" (Figma U1 có): `h1` của trang là câu chính của hero; hàng trên chỉ có nút đổi ngôn ngữ và chuông.
- **Hero:** từ 1024 là card chữ (padding 40) + ảnh thành **khối riêng** bo 28 cao bằng card (tỉ lệ cột ~1.85 : 1). Dòng số liệu từ 768 là các viên nền chìm cao 36. Dưới 1024 ảnh nằm trong card, dưới số liệu, bo 20.
- **Cách hoạt động:** từ 768 là 3 card, ô số 52 (bước 1 nền `bg-highlight`, bước 2–3 nền chìm). Dưới 768 là **một card** chứa tiêu đề và danh sách 3 bước, ô số 28. Bỏ seam và notch.
- **Bệnh cây hay gặp** (vẫn 4 bệnh đầu của L2): từ 1024 là thẻ lớn cho bệnh đầu tiên (ảnh bo 20 có tag "Đang phổ biến", tag mức nguy hại, tên `type-h3 font-semibold`, loại cây, mô tả 2 dòng) + một card liệt kê 3 bệnh còn lại (ảnh 88, tên + tag mức nguy hại, loại cây + "Đang phổ biến", mô tả 1 dòng, mũi tên trang trí). Dưới 1024 mỗi bệnh một thẻ ngang (ảnh 76, tên, loại cây, hàng tag), từ 768 hai cột. Loại cây luôn hiện (BR-02) dù Figma U1 không vẽ ở thẻ lớn.

**S2 Bệnh cây hay gặp** (Figma U7, M7): giữ lưới thẻ `tile`. Chip đang chọn nền tối (DS 0.1). Dưới 768 ảnh tỉ lệ 9 : 4, tag "Đang phổ biến" xuống hàng tag cuối thẻ thay vì đặt trên ảnh. Hàng tìm kiếm và chip nằm trên nền trang (`data-on="canvas"`).

**S3 Chi tiết bệnh** (Figma U8, M8):
- Từ 1440: lưới 8 + 4 (Figma U8); **1024 – 1439: lưới 7 + 5** (V3b, 10/12: ở 1024 cột 4/12 hẹp hơn nút "Chẩn đoán cây của bạn" cỡ L, card cột phải tràn trang 4 px; ở 1280 vừa khít từng pixel). Các card cách nhau 16. Ảnh nằm trong card trắng (padding 12, ảnh bo 20, ảnh nhỏ 64 bo 16, tag mức nguy hại trên ảnh). Tên `type-h2 font-semibold`. Các mục nội dung cách nhau 24, tiêu đề cách đoạn 8. Lưu ý "chỉ mang tính tham khảo" có icon `Info`. Nút "Chẩn đoán cây của bạn" có icon `Camera`.
- Dưới 1024: ảnh, tag mức nguy hại, tên, tác nhân, mô tả và hàng thông tin gộp **một card**; hàng thông tin nhãn trái, giá trị phải (dưới 768). Các mục nội dung cách nhau bằng đường liền. "Các bệnh liên quan" là tiêu đề trên nền trang, mỗi bệnh một thẻ (từ 768 hai cột). Dưới 768 nút chính vẫn dính đáy trên dock (DS3-07; Figma M8 vẽ nút nằm trong trang).
- Ảnh chụp: `docs/ui_v3/disease_library/`.
- **Cập nhật 23/12 (V36, Dương yêu cầu):** từ 1280 cột phải chỉ còn card thông tin, kéo dài bằng đáy thẻ ảnh, nút "Chẩn đoán cây của bạn" sát đáy card. "Các bệnh liên quan" xuống cuối trang ở **mọi bề rộng** (sau lưu ý), cùng kiểu với bản dưới 1280: tiêu đề L2 trên nền trang, mỗi bệnh một thẻ `row` có mô tả, từ 768 hai cột (từ 1280 hai cột cách 24 cho thẳng lưới các mục nội dung). Lý do: 4 bệnh liên quan làm cột phải cao khoảng 1000 px, gấp đôi thẻ ảnh 480, đẩy 4 mục nội dung xuống y = 1164 ở 1440 × 900; nay các mục bắt đầu ở y = 639 bất kể số bệnh liên quan. Ảnh chụp: `docs/disease_library/evidence/ui-v4/disease-detail-1440.png`.

