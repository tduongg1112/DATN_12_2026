# Design — Xem bệnh cây hay gặp (`disease_library`)

> **Trạng thái:** REVIEWED (build-first 22/11, review lại ở giai đoạn test). **Bố cục và thành phần cập nhật theo design system web v2 ngày 26/11 (U2), chờ Dương duyệt.** Danh sách màn, câu chữ và hành vi không đổi.
> **v2.1 (30/11, DS2-21 → DS2-29):** S1 đổi thành trang tổng hợp (thêm nội dung, specs US-05, BR-12 → BR-15); S2, S3 chỉ đổi cách trình bày (khối "Cập nhật v2.1" ở đầu mỗi màn). Bố cục mô tả bên dưới các khối đó vẫn là v2 cho tới khi phiên R2c làm xong.
> **Theo:** `design_system/web/DESIGN_SYSTEM_WEB.md` (gọi tắt DS; quyết định ở DS mục 13 thắng các mục khác). **Nơi đặt (DS2-05):** `design_system/screens/disease_library.md`. Nguồn nghiệp vụ: `docs/disease_library/specs_disease_library.md`. API: `docs/disease_library/api_disease_library.md`.
> Chữ đánh dấu ✎ là câu Claude soạn (nguồn không có), Dương đã duyệt ngày 22/11 (OQ-37, OQ-38). Chữ không đánh dấu lấy từ specs hoặc `data_model.md`.
> **Ưu tiên máy tính (OQ-39):** bố cục desktop là bản chính, kiểm kỹ ở 1440. Từ 360 trở lên không vỡ, không tràn ngang.

## Danh sách màn hình

| # | Màn hình | Route | Khuôn trang (DS 6.6) | Vai trò | Phục vụ (US/BR) |
|---|---|---|---|---|---|
| S1 | Trang chủ tổng hợp (v2.1, DS2-21): khối chẩn đoán nhanh, "Tra cứu gần đây", "Cây cần theo dõi", chuyên mục "Bệnh cây hay gặp" | `/` | Tổng quan | USER, ADMIN | US-01, US-05 · BR-02, 03, 04, 08, 10, 12 → 15 |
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
| `Tag` `highlight` | `ds/status-tag.tsx` | Nhãn "Đang phổ biến" (BR-04): nền `bg-highlight`, chữ `text-fg`, không viết hoa toàn bộ. Một màn chỉ có loại tag nổi bật này |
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

## S1. Trang chủ (v2.1: trang tổng hợp, DS2-21 hướng C)

> **Đổi 30/11/2026 (DS2-21, P6; specs US-05, BR-12 → BR-15).** Thay bố cục v2 (page header "Bệnh cây hay gặp" + lưới 7 + 5 gồm thẻ `feature` và danh sách `row`). Làm ở phiên R2c. Hình mẫu: `design_system/web/review_v2.1/mockups/02-trang-chu-huong-C.png`.

- **Mục đích:** người mới biết ngay app làm gì và bắt đầu chẩn đoán; người dùng cũ thấy việc của mình; chuyên mục "Bệnh cây hay gặp" (US-01, US-05).
- **Bố cục desktop (≥ 1024, khuôn Tổng quan, DS 8 bản 2.1):** không có page header riêng; ba hàng cách nhau 32.
  1. **Hero:** nền `surface-inverse`, bo 16, padding 32 40, lưới trong hero 7 + 5.
     - Trái: lời chào ✎ "Chào {tên}," `type-body text-fg-inverse-subtle` (tên lấy từ tài khoản đang đăng nhập); câu chính ✎ "Lá cây có dấu hiệu lạ? Chụp ảnh để biết bệnh." `type-h1 font-bold text-fg-inverse` (thẻ `h1` của trang); mô tả ✎ "Hệ thống nhận diện bệnh trên {n} loại cây, cho biết độ tin cậy và gợi ý hướng xử lý." `type-body-lg text-fg-inverse-subtle` ({n} = số loại cây của L1); dòng 3 bước ✎ "Chọn loại cây" › "Chụp ảnh lá" › "Nhận kết quả" (ô số 20 bo tròn, chữ `type-body text-fg-inverse-subtle`, ngăn bằng `ChevronRight` 16).
     - Phải: khối nền `surface-inverse-hover`, bo 12, padding 24: tiêu đề ✎ "Bước 1 · Chọn loại cây" `type-subsection text-fg-inverse`; chip loại cây trên nền tối (DS 7.7, chọn một, theo thứ tự L1); nút **Primary trên nền tối** L rộng hết (DS 7.1): đã chọn thì ✎ "Chẩn đoán cây {tên}" → `/diagnose?cropId=<id>`, chưa chọn thì ✎ "Chẩn đoán ngay" → `/diagnose` (BR-12). Đây là nút Primary duy nhất của màn.
  2. **Hàng cá nhân** (lưới 12, cách 24):
     - Card ✎ "Tra cứu gần đây" (tiêu đề L2, 8 cột); header phải là link ✎ "Xem lịch sử" + `ArrowRight` 16 → `/history`. 3 dòng (BR-13), dòng cách nhau đường `border-subtlest`, cả dòng bấm được → `/history/detail?id=`. Mỗi dòng: ảnh đã chỉnh 48 bo 8; tiêu đề theo dạng kết quả `type-title` (OQ-43); meta `type-body text-fg-subtlest` "{loại cây} · {tên cây}" (tên cây khi đã gắn); `ResultStatus`; độ tin cậy `type-body font-bold tabular-nums` (làm tròn xuống như `history` S1); thời gian `HH:mm, dd/MM/yyyy` `type-body text-fg-subtlest`.
     - Card ✎ "Cây cần theo dõi" (tiêu đề L2, 4 cột); header phải là link ✎ "Tất cả" + `ArrowRight` 16 → `/plants` (BR-14). Thẻ: ảnh 16:9 bo 8; tên cây `type-section`; `HealthStatus` cạnh tên; meta như thẻ cây ("{loại cây} · Chẩn đoán gần nhất {dd/MM/yyyy}", `type-body text-fg-subtlest`); nút Secondary Gray M "Chẩn đoán lại" (icon `Camera`) → `/diagnose?plantId=<id>`. Không có cây cần theo dõi: ẩn card, "Tra cứu gần đây" rộng 12 cột.
     - Chưa có lượt nào (H1 `total = 0`): thay cả hàng bằng khối ✎ "Cách hoạt động": tiêu đề L2 + 3 card 4 cột, mỗi card gồm ô số 40 nền `bg-brand-subtle`, tiêu đề L3 và mô tả `type-body text-fg-subtle` (câu ở mục "Chữ Claude soạn"). Hình: khối giữa của `mockups/01-trang-chu-huong-A.png`.
  3. **"Bệnh cây hay gặp":** tiêu đề L2 + link "Xem tất cả" (nút Link, `ArrowRight` 16) → `/library`; 4 thẻ `tile` một hàng (BR-15), thứ tự BR-03, tag "Đang phổ biến" như S2. Chưa có bệnh công khai: ẩn cả hàng (BR-10).
- **Dưới 1024:** một cột theo thứ tự hero → "Tra cứu gần đây" → "Cây cần theo dõi" → "Bệnh cây hay gặp"; chip trong hero cuộn ngang dưới 768; có dock, nội dung chừa 88 ở đáy. Số đo chi tiết ở 768 và 390 chốt khi làm R2c (DS chưa nói, ghi vào DS mục 13 nếu cần quy tắc mới).
- **Dữ liệu** (bốn request độc lập, không thêm API): L1 `GET /crops` (chip, {n}); H1 `GET /diagnoses?page=1&pageSize=3`; P1 `GET /plants?page=1&pageSize=1`; L2 `GET /diseases?page=1&pageSize=4` (P6; trước là `pageSize=6`, OQ-37).
- **Trạng thái** (mỗi khối riêng, một khối lỗi không chặn các khối khác):

  | Khối | Đang tải | Rỗng | Lỗi |
  |---|---|---|---|
  | Hero (L1) | Chip skeleton cao 40; câu mô tả là khung chờ một dòng | — | Thay hàng chip bằng `message` và nút Secondary Gray S "Thử lại"; nút chính là "Chẩn đoán ngay" |
  | "Tra cứu gần đây" (H1) | 3 dòng skeleton đúng hình | Khối "Cách hoạt động" (BR-13) | `ErrorState` cỡ nhỏ trong card, nút "Thử lại" |
  | "Cây cần theo dõi" (P1) | Card skeleton đúng hình | Ẩn card (BR-14) | `ErrorState` cỡ nhỏ trong card, nút "Thử lại" |
  | "Bệnh cây hay gặp" (L2) | 4 thẻ skeleton | Ẩn hàng (BR-10) | `ErrorState` cỡ nhỏ, nút "Thử lại" |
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

**v2.1, trang chủ hướng C (Dương duyệt 30/11 theo đề xuất review v2.1 mục 7):** "Chào {tên}," · "Lá cây có dấu hiệu lạ? Chụp ảnh để biết bệnh." · "Hệ thống nhận diện bệnh trên {n} loại cây, cho biết độ tin cậy và gợi ý hướng xử lý." · "Chọn loại cây", "Chụp ảnh lá", "Nhận kết quả" (dòng 3 bước) · "Bước 1 · Chọn loại cây" · "Chẩn đoán cây {tên}", "Chẩn đoán ngay" · "Tra cứu gần đây", "Xem lịch sử" · "Cây cần theo dõi", "Tất cả" · khối "Cách hoạt động": "Chọn loại cây" / "Chọn đúng loại cây giúp kết quả chính xác hơn."; "Chụp hoặc tải ảnh lá" / "Một lá rõ nét, đủ sáng, trên nền đơn giản."; "Nhận kết quả và hướng xử lý" / "Lưu vào cây trồng của tôi để theo dõi tiếp." Câu của hướng A không dùng.

"Nguy hại thấp", "Nguy hại trung bình", "Nguy hại cao" · "Thông tin bệnh" (tiêu đề S3) · "Tìm theo tên bệnh" (nhãn ẩn của ô tìm) · "Xoá nội dung tìm kiếm" · "Xem thêm" · "Thư viện bệnh đang được cập nhật." (S1 rỗng) · nút "Xem tất cả" ở S3 khi không tìm thấy · "Chẩn đoán cây của bạn" chọn sẵn loại cây của bệnh (`?cropId=`).

## Ghi chú khi code

- **Nút quay lại S3:** `UserPageShell` với `backBehavior="history"`. App đếm số trang đã mở từ lần tải trang gần nhất (`lib/navigation-history.ts`): có trang trước thì lùi lịch sử (giữ bộ lọc và vị trí cuộn của S2), mở thẳng thì về `/library`.
- **Tải dữ liệu:** hook `useApiRequest` (`frontend/hooks/use-api-request.ts`) huỷ request cũ khi đổi bộ lọc và giữ danh sách cũ (làm mờ) trong lúc tải lại.
- **Chữ chỉ dành cho trình đọc màn hình** (ghi ở OQ-38): tên nhóm chip "Lọc theo loại cây"; nút ảnh nhỏ dùng chú thích ảnh, không có chú thích thì "<tên bệnh> – ảnh n".
- **Màn "Xem trước" của `catalog`** dựng bằng `DiseaseDetailContent` ở chế độ `preview` (nút và liên kết không bấm được, nút chính không dính đáy), nên tự theo bố cục mới.

## Checklist (DS mục 11)

Áp cho S1, S2, S3:

- Chỉ dùng token Semantic.
- Tối đa 1 nút Primary mỗi màn: S1 chỉ có Primary ở trạng thái rỗng; S2 chỉ ở trạng thái không có kết quả; S3 là "Chẩn đoán cây của bạn".
- Tối đa 1 loại tag nổi bật ("Đang phổ biến").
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
