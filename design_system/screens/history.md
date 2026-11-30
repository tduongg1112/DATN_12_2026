# Design — Xem lịch sử tra cứu (`history`)

> **Trạng thái:** REVIEWED (build-first 23/11, review lại ở giai đoạn test). **Bố cục và thành phần cập nhật theo design system web v2 ngày 26/11 (U2), Dương duyệt cùng ngày.** Danh sách màn, câu chữ và hành vi không đổi.
> **Theo:** `design_system/DESIGN_SYSTEM_WEB.md` (gọi tắt DS; quyết định ở DS mục 13 thắng các mục khác). **Nơi đặt (DS2-05):** `design_system/screens/history.md`. Nguồn nghiệp vụ: `docs/history/specs_history.md` v0.3. API: `docs/history/api_history.md`.
> **Ưu tiên máy tính (OQ-39):** bố cục desktop là bản chính, kiểm kỹ ở 1440. Từ 360 trở lên không vỡ, không tràn ngang.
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
| `PageHeader` | `ds/page-header.tsx` | S1: tiêu đề + nút "Chọn". S2: nút quay lại + tiêu đề + hàng nút (như `diagnosis` S5, DS2-10). Hàng nút phụ thuộc dữ liệu nên trang tự vẽ page header trong nội dung |
| `Card` | `ui/card.tsx` | S1: một card chứa toolbar và bảng (DS 6.6 khuôn Danh sách, DS 8) |
| `SearchField` | `ds/search-field.tsx` | Ô tìm DS 7.2, rộng 320 (mobile rộng hết) |
| `FilterChipSelect` | `ds/filter-chip.tsx` | Lọc loại cây (DS2-19, 27/11): chip "Tất cả" + chip sổ "Chọn loại cây". Thay hàng chip vì BR-14 nay 7 loại cây (8 lựa chọn, quá ngưỡng 6 của DS 7.7) |
| `Segmented` | `ds/segmented.tsx` | Dạng kết quả (DS 7.7: 2–4 lựa chọn loại trừ nhau, `role="radiogroup"`); S2 đổi ảnh đã chỉnh/ảnh gốc |
| Ô ngày | `ui/input` (`FIELD_CONTROL_CLASS`) | `input type="date"` kiểu ô nhập DS 7.2 (OQ-42), hai ô cạnh nhau cách 8 |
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
- **Bố cục desktop (≥ 1024, khuôn Danh sách, DS 8):**
  1. Page header: tiêu đề "Lịch sử tra cứu"; bên phải nút Tertiary Gray ✎ "Chọn" (bật chế độ chọn nhiều, BR-08). Chỉ hiện khi danh sách có mục.
  2. Một card, padding 0, gồm:
     - **Toolbar** (padding 24, hai hàng cách 16):
       - Hàng 1: `SearchField` rộng 320 (nhãn ẩn ✎ "Tìm theo tên bệnh"), cách 16 là lọc loại cây: chip "Tất cả" + chip sổ "Chọn loại cây" (`FilterChipSelect`, DS2-19, Dương chốt 27/11): bấm chip sổ mở panel DS 7.4 liệt kê loại cây; đã chọn thì chip sổ hiện tên loại cây, tô như chip đang chọn; bấm "Tất cả" để bỏ lọc. Đang tải danh sách loại cây thì hiện khung chờ ở chỗ chip.
       - Hàng 2: `Segmented` dạng kết quả ✎ "Tất cả" · "Phát hiện bệnh" · "Cây khoẻ mạnh" · "Chưa xác định" (chữ theo `ResultStatus`, OQ-40); bên phải khoảng ngày: nhãn ✎ "Từ ngày" + ô ngày, nhãn ✎ "Đến ngày" + ô ngày (nhãn `type-body font-medium text-fg-subtle` đặt bên trái ô, cách 8; ô cao 32, rộng 160). Lỗi khoảng ngày nằm dưới hai ô, `type-footnote text-fg-danger`.
     - **Thanh chọn nhiều** (chỉ khi đang chọn): xem mục "Chế độ chọn nhiều".
     - **Bảng** (DS 7.10) nằm sát mép card, viền trên `border-line-subtlest`, không khung riêng:

       | Cột | Nội dung | Ghi chú |
       |---|---|---|
       | (chọn) | `Checkbox` | Chỉ khi đang chọn; tiêu đề cột ẩn ✎ "Chọn" |
       | ✎ **mới** "Kết quả" | Ảnh đã chỉnh 40 × 40 bo 6 + tiêu đề `type-body font-medium` theo dạng kết quả (OQ-43 ✎: `DISEASE` tên bệnh, `HEALTHY` "Cây khoẻ mạnh", `UNCERTAIN` "Chưa đủ chắc chắn để kết luận"), dưới là dòng meta `type-footnote text-fg-subtlest`: loại cây · tên cây (nếu đã gắn) | Cột rộng nhất; tiêu đề quá dài thì cắt một dòng |
       | ✎ **mới** "Trạng thái" | `ResultStatus`; `DISEASE` thêm `SeverityPill` bên cạnh (Bảng 4.6: mức độ nguy hại có ở DS) | |
       | "Thời gian tra cứu" | `HH:mm, dd/MM/yyyy` (DS 9.2) | |
       | "Độ tin cậy" | Số `type-body font-medium` kèm `%`, căn phải (DS 7.16) | Xác suất hạng 1 × 100, làm tròn **xuống** (như `diagnosis` S5: lượt 0,895 với ngưỡng 0,9 hiện 89%, không hiện 90%) |
       | (xoá) | `IconButton` Text M `Trash2`, `aria-label` và tooltip ✎ "Xoá lần tra cứu: {tiêu đề}" | Ẩn khi đang chọn; tiêu đề cột ẩn "Xoá" |

       - Header cao 46 nền `surface-sunken`. Dòng cao 52, hover `bg-item-hover`, cả dòng bấm được (con trỏ `pointer`) sang S2; liên kết nằm ở tiêu đề và phủ cả dòng, nút xoá nằm trên lớp liên kết.
       - **Nhóm thời gian** "Hôm nay", "7 ngày qua", "Trước đó" (C4 bước 2) là một hàng tiêu đề nhóm trong bảng: nền `surface-sunken`, chữ `type-footnote font-medium text-fg-subtlest`, padding 8 16 (DS 8). Nhóm không có mục thì ẩn.
     - **"Xem thêm"** ✎: còn trang sau thì nút Secondary Gray căn giữa dưới bảng, cách 16, cuối card có padding 24 (OQ-37, DS 7.10).
- **Bố cục dưới 1024** (tablet và mobile): bảng chuyển thành **danh sách thẻ** (DS 7.10 "Danh sách"; bảng 5 cột không đủ chỗ dưới 1024):
  - Toolbar: ô tìm rộng hết; lọc loại cây (hai chip) và segmented mỗi thứ một hàng, segmented cuộn ngang khi không đủ chỗ; hai ô ngày cạnh nhau chia đôi, nhãn nằm trên ô (mobile: ô cỡ L).
  - Mỗi nhóm thời gian là một dải tiêu đề như hàng nhóm của bảng, tràn hết bề ngang card.
  - Mỗi mục: padding 16 0, cách nhau đường liền `border-line-subtlest`; ảnh 56 bo 8; bên phải ảnh: tiêu đề `type-title` (cắt một dòng) và độ tin cậy `type-body font-medium` ở cuối dòng; hàng tag `ResultStatus` (+ `SeverityPill`); dòng meta `type-footnote text-fg-subtlest`: loại cây · tên cây · thời gian. Cuối mục là nút xoá (Text, icon). Cả mục bấm được, hover `bg-item-hover` bo 8.
  - Có dock: nội dung chừa 88 ở đáy.
- **Chế độ chọn nhiều (BR-08). Vị trí thanh thao tác (DS2-18, Dương chốt 26/11):** từ 768 là một hàng trong card, ngay trên bảng (DS 7.10), nền `bg-item-selected`, dính dưới thanh trên khi cuộn; dưới 768 dính đáy ngay trên dock (như bản cũ), bo 12, nền `surface`, `shadow-overlay`.
  - Bấm "Chọn": nút đổi thành ✎ "Xong" (`aria-pressed`); mỗi dòng hiện ô chọn ở đầu, ẩn nút xoá từng mục; bấm dòng thì chọn hoặc bỏ chọn thay vì mở S2; dòng đang chọn nền `bg-item-selected`.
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
  5. H2, H3 hoặc "Xem thêm" lỗi: toast tone `danger` bằng `message` của lỗi; danh sách giữ nguyên.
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
- **Bố cục desktop (≥ 1024, khuôn Chi tiết, DS 8 "Như trang kết quả, cột phải thêm info row"):**
  - Page header: nút quay lại (về trang trước trong app, giữ bộ lọc; mở thẳng thì về `/history`), tiêu đề ✎ "Chi tiết tra cứu". Hàng nút bên phải như `diagnosis` S5 (DS2-10): Secondary Brand "Lưu vào cây trồng của tôi" (lượt đã gắn cây thì là dòng "Đã lưu vào hồ sơ cây {tên}" có liên kết), Secondary Gray "Chẩn đoán lại" (chỉ `DISEASE`), Primary theo dạng kết quả:
    - `DISEASE`: "Xem chi tiết bệnh" (khi `detailAvailable`, Bảng 4.6).
    - `HEALTHY`, `UNCERTAIN`: "Chẩn đoán lại" (C4 7c).
    - "Chẩn đoán lại" mở `/diagnose?cropId=<loại cây của lượt>` (BR-07).
  - Lưới 12 cột, khoảng cách 24, **7 + 5**:
    - **Trái 7 cột, dính khi cuộn:** ảnh vuông bo 12, mặc định là ảnh đã chỉnh, `ResultStatus` ở góc dưới trái cách mép 12. Dưới ảnh cách 12: `Segmented` ✎ "Ảnh đã chỉnh" · ✎ "Ảnh gốc" để đổi ảnh (Bảng 4.6: ảnh gốc chỉ ở CT).
    - **Phải 5 cột:** card thông tin (`InfoList`, DS 7.9): ✎ "Loại cây", ✎ "Tên cây" (chỉ khi đã gắn), ✎ "Thời gian tra cứu" (`dd/MM/yyyy HH:mm`, DS 9.2 cho info row), với `DISEASE` thêm ✎ "Nhóm tác nhân" (`PATHOGEN_GROUP_LABEL` của thư viện). Rồi các card kết quả **giống hệt** `diagnosis` S5 (`ResultCards`, không có dòng meta vì đã có info row). Cuối cột: "Kết quả chỉ mang tính tham khảo." `type-footnote text-fg-subtlest`. **Không** có dòng "Kết quả đã được lưu vào Lịch sử tra cứu."
- **Tablet (768–1023):** một cột: ảnh vuông (tối đa 480), segmented, card thông tin, card kết quả, lưu ý. Hàng nút ở page header.
- **Mobile (< 768):** một cột như tablet, ảnh rộng hết. Nút phụ ở page header xuống dòng dưới tiêu đề; Primary L rộng hết dính đáy ngay trên dock.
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
- Nhãn chỉ cho trình đọc màn hình (chờ Dương xem, ghi ở OQ-44): "Lọc theo dạng kết quả"; nút xoá từng mục đọc là "Xoá lần tra cứu: <tiêu đề mục>"; tiêu đề cột ẩn "Chọn", "Xoá".

## Chữ Claude soạn (OQ-44, duyệt 23/11)

- **S1:** "Chọn" · "Xong" · "Tìm theo tên bệnh" (nhãn ẩn) · chip dạng kết quả "Tất cả", "Phát hiện bệnh", "Cây khoẻ mạnh", "Chưa xác định" · "Từ ngày" · "Đến ngày" · "Ngày bắt đầu phải trước ngày kết thúc" · "Xem thêm" · "Xoá lần tra cứu" (nhãn nút icon) · "Đã chọn {n}" · "Chọn tất cả" · "Mỗi lần xoá được tối đa 100 lần tra cứu." · "Đã xoá {n} lần tra cứu" · "Đã khôi phục {n} lần tra cứu" · tiêu đề mục `UNCERTAIN` "Chưa đủ chắc chắn để kết luận" (lấy từ Bảng 4.4, OQ-43)
- **S2:** "Chi tiết tra cứu" · "Ảnh đã chỉnh" · "Ảnh gốc" · "Loại cây" · "Tên cây" · "Thời gian tra cứu" · "Nhóm tác nhân" · "Về lịch sử tra cứu"
- **Mới ở U2, Dương duyệt 26/11:** tiêu đề cột bảng "Kết quả", "Trạng thái" (hai cột còn lại dùng câu đã có: "Thời gian tra cứu", "Độ tin cậy")
- **S3:** "Xoá lần tra cứu này?" · "Xoá {n} lần tra cứu?" · "Lần tra cứu sẽ bị xoá khỏi lịch sử. Bạn có thể hoàn tác ngay sau khi xoá." · "Lần tra cứu đã gắn cây cũng được gỡ khỏi dòng thời gian của cây." · "Huỷ"
- **Lấy từ C4, không phải soạn:** "Lịch sử tra cứu", "Hôm nay", "7 ngày qua", "Trước đó", "Xoá", "Hoàn tác", "Chẩn đoán lại", "Bạn chưa thực hiện chẩn đoán nào", "Chẩn đoán ngay", "Không tìm thấy lần tra cứu phù hợp", "Xoá bộ lọc"

## Checklist (DS mục 11)

Áp cho S1 → S3:

- Chỉ dùng token Semantic.
- Tối đa 1 nút Primary mỗi màn: S1 chỉ có Primary ở trạng thái rỗng; khi đang chọn, "Xoá" là Primary Negative; S2 theo dạng kết quả; S3 "Xoá" Primary Negative.
- Card viền mảnh, không bóng ở trạng thái nghỉ; bảng không lồng hai lớp viền.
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
