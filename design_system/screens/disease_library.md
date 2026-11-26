# Design — Xem bệnh cây hay gặp (`disease_library`)

> **Trạng thái:** REVIEWED (build-first 22/11, review lại ở giai đoạn test) · Theo design system `../design/` (xem `code/design_overview.md`).
> **Nơi đặt (TD-11):** `design/screens/disease_library.md`, ngoài git. Nguồn nghiệp vụ: `code/docs/disease_library/specs_disease_library.md`. API: `code/docs/disease_library/api_disease_library.md`.
> Chữ đánh dấu ✎ là câu Claude soạn (nguồn không có), Dương đã duyệt ngày 22/11 (OQ-37, OQ-38). Chữ không đánh dấu lấy từ specs hoặc `data_model.md`.
> **Ưu tiên máy tính (OQ-39, chốt 22/11):** bố cục desktop là bản chính của lần build này, hoàn thiện và kiểm tra kỹ ở 1440. Ở 390 chỉ cần không vỡ, không tràn ngang; tối ưu cho điện thoại làm sau.

## Danh sách màn hình

| # | Màn hình | Route | Khuôn trang (design/06) | Vai trò | Phục vụ (US/BR) |
|---|---|---|---|---|---|
| S1 | Trang chủ, chuyên mục "Bệnh cây hay gặp" | `/` | Trung tâm (nền sage) | USER, ADMIN | US-01 · BR-02, 03, 04, 08, 10 |
| S2 | Bệnh cây hay gặp ("Xem tất cả") | `/library` | Danh sách | USER, ADMIN | US-02 · BR-01, 05, 11 |
| S3 | Chi tiết bệnh | `/library/detail?id=<id>` | Chi tiết | USER, ADMIN | US-03, US-04 · BR-06, 07, 09 |

S3 dùng query string thay cho `[id]` để build được bản tĩnh (fe-coding-rules mục 3). Trang chi tiết này dùng chung với kết quả chẩn đoán ("Xem chi tiết bệnh", `diagnosis` BR-21) và lịch sử.

**Thành phần mới:**

| Thành phần | Đặt ở | Class (design/05) | Ghi chú |
|---|---|---|---|
| `SearchField` | `components/ds/` | `.field__input` dạng viên thuốc 52 + icon `search` đầu ô | `type="search"`, `inputmode="search"`, `enterkeyhint="search"`. Nhãn ẩn cho trình đọc màn hình ✎ "Tìm theo tên bệnh" (ô tìm kiếm không nằm trong form nên dùng `aria-label` thay nhãn hiện). Có chữ thì hiện nút xoá tròn, `aria-label` ✎ "Xoá nội dung tìm kiếm" |
| `FilterChips` | `components/ds/` | `.chips`, `.chip` | Chọn một, `aria-pressed`. Mobile cuộn ngang, không xuống dòng (design/05) |
| `CoverImage` | `components/ds/` | `.photo-card` | Thẻ `img` (không dùng `next/image`, fe-coding-rules mục 3). Không có ảnh thì hiện khối `--neutral-200` với icon `leaf` ở giữa. `alt` là tên bệnh |
| `SeverityPill` | `components/ds/` | `.status` | Mức độ nguy hại bằng cả màu lẫn chữ (specs mục 5). Bảng màu ✎ ở dưới |
| `DiseaseCard` | `components/library/` | `.card`, `.photo-card`, `.tag` | 3 kiểu: `feature` (ảnh lớn), `row` (ảnh nhỏ 84 × 84 bo 16 bên trái), `tile` (ảnh 4:3 phía trên). Cả thẻ là một liên kết tới S3 |

**Mức độ nguy hại ✎:** chữ theo specs (Thấp, Trung bình, Cao). Màu chọn theo cột "Dùng khi" của design/01:

| `severity` | Chữ trên viên | Tông |
|---|---|---|
| `LOW` | "Nguy hại thấp" | `info` |
| `MEDIUM` | "Nguy hại trung bình" | `watch` |
| `HIGH` | "Nguy hại cao" | `severe` |

**Nhóm tác nhân** (data_model mục 1): `FUNGUS` "Nấm", `BACTERIA` "Vi khuẩn", `VIRUS` "Virus", `PEST` "Côn trùng, nhện hại", `PHYSIOLOGICAL` "Sinh lý".

**Nhãn "Đang phổ biến"** (BR-04): `.tag` (nền oliu, chữ `overline`) đè góc trên trái ảnh. Bệnh nổi bật không có nhãn riêng, vì specs chỉ quy định thứ tự.

---

## S1. Trang chủ

- **Mục đích:** chuyên mục "Bệnh cây hay gặp" dạng tin nổi bật (US-01).
- **Bố cục mobile:** nền sage, có dock. Thứ tự:
  1. Thanh đầu trang như hiện có: avatar (menu tài khoản) bên trái; ADMIN có nút "Khu quản trị" bên phải.
  2. Hàng tiêu đề: "Bệnh cây hay gặp" (`type-h2`) bên trái, liên kết "Xem tất cả" (`btn--ghost` kèm `arrow-right`) bên phải, tới `/library`.
  3. Card đầu (`notch`): `DiseaseCard` kiểu `feature` cho bệnh thứ nhất. Gồm ảnh bìa 16:10, tên bệnh `type-h3`, dòng phụ là tên loại cây, mô tả ngắn tối đa 3 dòng, `SeverityPill`.
  4. Card thứ hai (nối `seam`): các bệnh còn lại (tối đa 5, tổng 6 ✎ OQ-37), mỗi bệnh một `DiseaseCard` kiểu `row`, ngăn bằng đường đứt nét. Dòng phụ: tên loại cây. Mô tả tối đa 2 dòng.
- **Bố cục desktop (≥1024):** lưới 12 cột, bỏ `seam`. Card `feature` 7 cột, card danh sách 5 cột, khoảng cách 20.
- **Không có action pill.** Theo design/05, action pill dành cho "một việc cần làm ngay". Để dành cho nhắc việc của `my_plants`, không dùng làm nút quảng bá chẩn đoán (dock đã có "Chẩn đoán").
- **Dữ liệu:** L2 `GET /diseases?page=1&pageSize=6`.
- **Trạng thái:**

  | Trạng thái | Thể hiện | Câu |
  |---|---|---|
  | Đang tải | `Skeleton` đúng hình card `feature` và 3 hàng `row` | — |
  | Rỗng (`total = 0`) | Ẩn chuyên mục (BR-10). Trang còn trống nên hiện `EmptyState` icon `book-open` kèm nút tới `/diagnose` ✎ | ✎ "Thư viện bệnh đang được cập nhật." · nút "Chẩn đoán bằng hình ảnh" |
  | Lỗi tải | `ErrorState` trong khung card, nút "Thử lại" | `message` của lỗi |
  | Mất mạng | `OfflineBanner` (đã có); dữ liệu đã tải vẫn hiện | "Đang ngoại tuyến." |

## S2. Bệnh cây hay gặp ("Xem tất cả")

- **Mục đích:** xem mọi bệnh công khai, lọc theo loại cây, tìm theo tên (US-02).
- **Bố cục mobile:** nền `#F7F7F7`, có dock. Thứ tự:
  1. Thanh đầu trang: avatar bên trái, tiêu đề "Bệnh cây hay gặp".
  2. `SearchField`.
  3. `FilterChips`: "Tất cả" + loại cây từ L1 theo thứ tự trả về (Lúa, Ngô, Cà chua, Ớt, Khoai tây, BR-05).
  4. Danh sách `DiseaseCard`: dưới 640 dùng kiểu `row`, mỗi bệnh một card. Từ 640 dùng kiểu `tile`, lưới 2 cột (tablet) và 3 cột (desktop).
  5. Còn trang sau thì có nút phụ ✎ "Xem thêm" (`Button` `secondary`) cuối danh sách để tải tiếp. Không dùng phân trang số, vì kiểu đó dành cho bảng quản trị (design/05).
- **Bố cục desktop:** ô tìm kiếm rộng tối đa 480 nằm cùng hàng với chip. Chip giữ nguyên, không đổi thành sidebar (design/06).
- **Hành vi:**
  - Gõ tìm: chờ 300 ms sau phím cuối mới gọi L2 ✎. Đổi chip thì gọi ngay. Mỗi lần đổi bộ lọc thì về trang 1.
  - Bộ lọc ghi lên URL (`/library?crop=<id>&q=<chữ>`) ✎, để quay lại từ S3 vẫn giữ bộ lọc.
  - Bấm thẻ thì sang S3.
- **Trạng thái:**

  | Trạng thái | Thể hiện | Câu |
  |---|---|---|
  | Đang tải lần đầu | `Skeleton` 4 thẻ đúng kiểu theo bề rộng | — |
  | Đang tải lại do đổi bộ lọc | Giữ danh sách cũ, làm mờ nhẹ; ô tìm và chip vẫn dùng được | — |
  | Đang tải thêm | Nút "Xem thêm" bị khoá | — |
  | Không có kết quả (`total = 0`) | `EmptyState` icon `search-x`, nút tới `/diagnose` (BR-11) | "Không tìm thấy bệnh phù hợp" · nút "Chẩn đoán bằng hình ảnh" |
  | Lỗi tải | `ErrorState` thay chỗ danh sách, giữ ô tìm và chip | `message` của lỗi |
  | Mất mạng | `OfflineBanner` | "Đang ngoại tuyến." |

## S3. Chi tiết bệnh

- **Mục đích:** đọc thông tin một bệnh (US-03), rồi chuyển sang chẩn đoán (US-04).
- **Bố cục mobile:** khuôn Chi tiết, nền `--neutral-150`, có dock. Thanh đầu trang: nút quay lại + tiêu đề ✎ "Thông tin bệnh". Cụm card nối `seam`:
  1. `CoverImage` 4:3 trong `.photo-card`, `SeverityPill` đè góc dưới trái. Có từ 2 ảnh trở lên thì thêm dải ảnh nhỏ cuộn ngang dưới ảnh bìa, bấm để đổi ảnh lớn ✎.
  2. Card `notch`: tên bệnh `type-h2`; dòng "Tác nhân gây bệnh" + `pathogen` (ẩn nếu `null`); các hàng thông tin "Loại cây", "Nhóm tác nhân", "Mức độ nguy hại"; mô tả ngắn.
  3. Card cho từng mục, tiêu đề `type-h3` theo BR-06: "Triệu chứng nhận biết", "Nguyên nhân và điều kiện phát sinh", "Biện pháp phòng ngừa", "Biện pháp xử lý". Mục có giá trị `null` thì ẩn. Văn bản giữ xuống dòng (`white-space: pre-line`).
  4. Card "Các bệnh liên quan" (BR-07): `DiseaseCard` kiểu `row`. Không có bệnh liên quan thì ẩn card.
  5. Lưu ý dạng `type-caption`, `text-ink-secondary`: "Nội dung chỉ mang tính tham khảo." (BR-06).
  6. Nút chính "Chẩn đoán cây của bạn" (BR-09) mở `/diagnose?cropId=<loại cây của bệnh>` ✎. Chọn loại cây giờ là bắt buộc (OQ-05 đổi 22/11), nên chọn sẵn để người dùng đỡ một bước; vẫn đổi được ở màn chẩn đoán. Nút dính đáy, nằm ngay trên dock (design/06: Chi tiết có nút chính cố định đáy) và không bị dock che.
- **Bố cục desktop:** lưới 12 cột. Cột trái 8: ảnh, card tên và các mục nội dung. Cột phải 4, dính khi cuộn: card thông tin (loại cây, nhóm tác nhân, mức độ nguy hại), nút "Chẩn đoán cây của bạn", card "Các bệnh liên quan". Bỏ `seam`.
- **Nút quay lại:** mở từ trong app thì quay về trang trước (trang chủ, danh sách, kết quả chẩn đoán…). Mở thẳng bằng đường dẫn thì về `/library` ✎.
- **Dữ liệu:** L3 `GET /diseases/:id`. `id` trên URL thiếu hoặc không phải số thì coi như không tìm thấy, không gọi API.
- **Trạng thái:**

  | Trạng thái | Thể hiện | Câu |
  |---|---|---|
  | Đang tải | `Skeleton` ảnh 4:3 + card tên + 2 card nội dung | — |
  | Không tìm thấy (404, bệnh bị ẩn) | `EmptyState` icon `book-open`, nút tới `/library` ✎ | "Không tìm thấy dữ liệu" (OQ-29) · nút "Xem tất cả" |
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

## Ghi chú khi code (22/11)

- **Nút quay lại S3:** `UserPageShell` có thêm `backBehavior="history"`. App đếm số trang đã mở từ lần tải trang gần nhất (`lib/navigation-history.ts`): có trang trước thì lùi lịch sử (giữ bộ lọc và vị trí cuộn của S2), mở thẳng thì về `/library`.
- **Nút "Chẩn đoán cây của bạn" trên mobile:** `position: fixed` ngay trên dock (cách đáy 84 + safe-area), nội dung chừa chỗ phía dưới. Desktop nằm trong cột phải, dính khi cuộn.
- **Tải dữ liệu:** hook `useApiRequest` (`frontend/hooks/use-api-request.ts`) huỷ request cũ khi đổi bộ lọc và giữ danh sách cũ (làm mờ) trong lúc tải lại.
- **Chữ phát sinh khi code, chỉ dành cho trình đọc màn hình** (chờ Dương xem, ghi ở OQ-38): tên nhóm chip "Lọc theo loại cây"; nút ảnh nhỏ dùng chú thích ảnh, không có chú thích thì "<tên bệnh> – ảnh n".

## Checklist (design/README)

Áp cho S1, S2, S3: chỉ dùng token; tối đa một vùng oliu lớn (nhãn "Đang phổ biến" là `.tag` nhỏ); một nút đen mỗi khu vực (S3 chỉ có "Chẩn đoán cây của bạn"); mức độ nguy hại có cả màu lẫn chữ; không tràn ngang ở 360 (hàng chip cuộn ngang); nút chỉ có icon có `aria-label`; `:focus-visible` rõ; nút dính đáy S3 không bị dock che; chụp 390 và 1440 làm evidence.
