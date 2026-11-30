# Design — Xem bệnh cây hay gặp (`disease_library`)

> **Trạng thái:** REVIEWED (build-first 22/11, review lại ở giai đoạn test). **Bố cục và thành phần cập nhật theo design system web v2 ngày 26/11 (U2), chờ Dương duyệt.** Danh sách màn, câu chữ và hành vi không đổi.
> **Theo:** `design_system/DESIGN_SYSTEM_WEB.md` (gọi tắt DS; quyết định ở DS mục 13 thắng các mục khác). **Nơi đặt (DS2-05):** `design_system/screens/disease_library.md`. Nguồn nghiệp vụ: `docs/disease_library/specs_disease_library.md`. API: `docs/disease_library/api_disease_library.md`.
> Chữ đánh dấu ✎ là câu Claude soạn (nguồn không có), Dương đã duyệt ngày 22/11 (OQ-37, OQ-38). Chữ không đánh dấu lấy từ specs hoặc `data_model.md`.
> **Ưu tiên máy tính (OQ-39):** bố cục desktop là bản chính, kiểm kỹ ở 1440. Từ 360 trở lên không vỡ, không tràn ngang.

## Danh sách màn hình

| # | Màn hình | Route | Khuôn trang (DS 6.6) | Vai trò | Phục vụ (US/BR) |
|---|---|---|---|---|---|
| S1 | Trang chủ, chuyên mục "Bệnh cây hay gặp" | `/` | Tổng quan | USER, ADMIN | US-01 · BR-02, 03, 04, 08, 10 |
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
| `feature` | S1, thẻ đầu | Card bấm được, padding 16. Ảnh 16:9 bo 8, tag "Đang phổ biến" ở góc trái trên ảnh cách mép 12. Dưới ảnh, cách nhau 8: `SeverityPill`, tên `type-h4`, loại cây `type-footnote text-fg-subtlest`, mô tả ngắn `type-body text-fg-subtle` tối đa 3 dòng |
| `tile` | S2 | Thẻ có ảnh DS 7.8: card bấm được, padding 16; ảnh 16:9 bo 8 (tag "Đang phổ biến" góc trái trên); tên `type-title` tối đa 2 dòng; loại cây `type-footnote text-fg-subtlest`; mô tả `type-body text-fg-subtle` tối đa 2 dòng; `SeverityPill` cuối thẻ |
| `row` | S1 (cột phải), S3 (bệnh liên quan) | Mục danh sách DS 7.10: ảnh 1:1 56 bo 8 bên trái; tên `type-title` tối đa 2 dòng; dòng meta: loại cây `type-footnote text-fg-subtlest` + tag "Đang phổ biến" nếu có; mô tả `type-body text-fg-subtle` tối đa 2 dòng. Cả mục bấm được: hover `bg-item-hover`, bo 8, lề âm để không lệch hàng. Các mục cách nhau bằng đường liền 1px `border-line-subtlest` (không nét đứt) |

---

## S1. Trang chủ

- **Mục đích:** chuyên mục "Bệnh cây hay gặp" dạng tin nổi bật (US-01).
- **Bố cục desktop (khuôn Tổng quan, DS 8):**
  - Page header: tiêu đề "Bệnh cây hay gặp" `type-h3`; bên phải link "Xem tất cả" (nút Link, kèm `ArrowRight` 16) tới `/library`.
  - Lưới 12 cột, khoảng cách 24: trái 7 cột là `DiseaseCard` kiểu `feature` cho bệnh thứ nhất; phải 5 cột là một card chứa các bệnh còn lại (tối đa 5, tổng 6 ✎ OQ-37) dạng `row`.
- **Bố cục mobile (< 768):** một cột, khoảng cách 16: page header (link "Xem tất cả" xuống dòng dưới tiêu đề, DS 6.5), thẻ `feature`, card danh sách. Có dock; nội dung chừa 88 ở đáy.
- **Không có action pill** (đã bỏ trong DS v2).
- **Dữ liệu:** L2 `GET /diseases?page=1&pageSize=6`.
- **Trạng thái:**

  | Trạng thái | Thể hiện | Câu |
  |---|---|---|
  | Đang tải | Skeleton đúng hình: dòng tiêu đề, thẻ `feature` (ảnh 16:9 + 3 dòng) và 3 mục `row` | — |
  | Rỗng (`total = 0`) | Ẩn chuyên mục (cả page header, BR-10). Trang còn trống nên hiện `EmptyState` trong card: minh hoạ `library-empty.png` 120, nút Primary tới `/diagnose` ✎ | ✎ "Thư viện bệnh đang được cập nhật." · nút "Chẩn đoán bằng hình ảnh" |
  | Lỗi tải | `ErrorState` (minh hoạ `error.png` 80), nút Secondary Gray "Thử lại" | `message` của lỗi |
  | Mất mạng | `OfflineBanner` (alert `warning` đầu màn); dữ liệu đã tải vẫn hiện | "Đang ngoại tuyến." |

## S2. Bệnh cây hay gặp ("Xem tất cả")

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
- Card viền mảnh, không bóng ở trạng thái nghỉ.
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
