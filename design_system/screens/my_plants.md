# Design — Quản lý cây trồng của tôi (`my_plants`)

> **Trạng thái:** REVIEWED (build-first 23/11, review lại ở giai đoạn test) · Theo design system `../design/` (xem `code/design_overview.md`).
> **Nơi đặt (TD-11):** `design/screens/my_plants.md`, ngoài git. Nguồn nghiệp vụ: `code/docs/my_plants/specs_my_plants.md` v0.2, phần hoãn của `specs_diagnosis.md` (BR-22 → BR-27) và `specs_history.md` (BR-06). API: `code/docs/my_plants/api_my_plants.md`.
> **Ưu tiên máy tính (OQ-39):** hoàn thiện ở 1440; ở 390 không vỡ, không tràn ngang.
> Chữ đánh dấu ✎ là câu Claude soạn, Dương đã duyệt ngày 23/11 (OQ-51). Chữ không đánh dấu lấy từ C4 (UC02, UC03, UC04, Bảng 4.8) hoặc specs. **Đợt** theo TD-30.

## Danh sách màn hình

| # | Màn hình | Route | Khuôn trang (design/06) | Đợt | Phục vụ |
|---|---|---|---|---|---|
| S1 | Cây trồng của tôi | `/plants` | Danh sách | 1 | US-01 · BR-01, 04, 12 |
| S2 | Thêm cây | `/plants/new` (`?diagnosisId=` khi tạo từ kết quả) | Biểu mẫu trong khung có dock ✎ | 1 | US-02 · BR-02, 03 · diagnosis BR-22, 27 |
| S3 | Chi tiết cây | `/plants/detail?id=` | Chi tiết | 1 (+ phần nhắc ở 2) | US-03 → 06, 08, 09 · BR-05 → 09, 11, 14 |
| S4 | Sửa cây | `/plants/edit?id=` | như S2 | 1 | US-07 · BR-10 |
| S5 | Lưu vào cây trồng của tôi | sheet trên `/diagnose/result` và `/history/detail` | `.sheet` / `.dialog` | 1 | diagnosis US-06, BR-22, 23 · history BR-06 |
| S6 | Thông báo | `/notifications` + chuông trên thanh đầu trang | Danh sách | 2 | US-10 · BR-17, 19 |
| H1 → H6 | Hộp thoại, sheet của S3 | trên S3 | `.dialog` desktop, `.sheet` mobile (`ConfirmDialog`, sheet mới) | 1, 2 | xem S3 |

- Route theo id dùng query string để build được bản tĩnh (fe-coding-rules mục 3).
- **Bổ sung màn của feature khác:**
  - `diagnosis` S1/S3 `/diagnose?plantId=`: chọn sẵn và **khoá** loại cây theo hồ sơ, dòng ✎ "Chẩn đoán cho cây {tên}" (BR-24, US-04 của my_plants).
  - `diagnosis` S5 và `history` S2: nút "Lưu vào cây trồng của tôi" mở S5; lượt đã gắn cây thì thay bằng dòng ✎ "Đã lưu vào hồ sơ cây {tên}" có liên kết sang S3.

**Thành phần mới:**

| Thành phần | Đặt ở | Class (design/05) | Ghi chú |
|---|---|---|---|
| `PlantCard` | `components/plants/` | `.card` "Thẻ cây" | Ảnh 84 × 104 bo 16, `HealthStatus`, tên `title`, dòng phụ. Không có `.scrubber` (không có số liệu tiến độ điều trị) |
| `PlantForm` | `components/plants/` | `.field` | Dùng cho S2, S4 |
| `ImagePicker` | `components/ds/` | `.dropzone` thu nhỏ + ảnh xem trước | Chọn một ảnh JPG/PNG ≤ 10 MB, nén trước khi gửi (TD-17); dùng cho ảnh đại diện và ảnh ghi chú |
| `Sheet` | `components/ds/` | `.sheet` (mobile), `.dialog` (desktop) | Khung chung cho H2 → H6 và S5, cùng cách dựng với `ConfirmDialog` |
| `NotificationBell` | `components/layout/` | `.icon-btn` + chấm số | Đợt 2. Trên `UserPageShell` và `AdminPageShell` |
| `PlantTimeline` | `components/plants/` | `.list` tuỳ biến | Gộp lượt chẩn đoán và nhật ký, nhóm theo ngày |

---

## S1. Cây trồng của tôi

- **Desktop (≥1024):** nền xám, dock dọc. Thanh đầu trang: avatar, tiêu đề "Cây trồng của tôi", bên phải nút chính "Thêm cây" (C4 bước 3). Lưới thẻ 3 cột (tablet 2, mobile 1), khoảng cách 20.
- **`PlantCard`:** ảnh đại diện (không có thì ảnh thay thế `leaf`); `HealthStatus` (Bảng 4.8, màu đã chốt 21/11); tên cây; dòng phụ `type-caption`: loại cây · ✎ "Chẩn đoán gần nhất: dd/MM/yyyy" (không có thì bỏ vế này). Bấm thẻ sang S3.
- **Thứ tự (OQ-45):** "Đang có bệnh" → "Đang điều trị" → còn lại; trong nhóm theo ngày chẩn đoán gần nhất, rồi ngày tạo.
- **Phân trang (OQ-45, Dương chốt 23/11):** tải 10 cây mỗi lần; còn cây thì nút phụ ✎ "Xem thêm" cuối lưới (như thư viện, lịch sử; phân trang số chỉ dành cho bảng quản trị, design/05).
- **Mobile:** một cột thẻ; "Thêm cây" là nút chính dính đáy trên dock.
- **Trạng thái:**

  | Trạng thái | Thể hiện | Câu |
  |---|---|---|
  | Đang tải | `Skeleton` 3 thẻ | — |
  | Đang tải thêm | Nút "Xem thêm" bị khoá | — |
  | Chưa có cây (BR-12) | `EmptyState` icon `sprout`, **hai nút**: chính "Thêm cây" → S2, phụ "Chẩn đoán ngay" → `/diagnose` | "Bạn chưa thêm cây nào" |
  | Lỗi | `ErrorState` | `message` |
  | Mất mạng | `OfflineBanner` | "Đang ngoại tuyến." |

## S2. Thêm cây · S4. Sửa cây

- **Khung ✎:** trong khu người dùng vẫn có dock và thanh đầu trang (nút quay lại, tiêu đề ✎ "Thêm cây" / "Sửa thông tin cây"). Nội dung là một card form rộng tối đa 560 giữa vùng nội dung (biến thể của khuôn "Biểu mẫu"), mobile rộng hết.
- **Trường (C4 bước 4, BR-02):** "Tên gọi" (bắt buộc, `autocomplete="off"`, tối đa 100); "Loại cây" (bắt buộc, `FilterChips` 5 loại cây từ L1); "Ngày trồng" (`input type="date"`, `max` hôm nay); "Ảnh đại diện" (`ImagePicker`); "Vị trí hoặc ghi chú" (tối đa 255). Nút chính "Lưu" (C4 bước 5), nút phụ ✎ "Huỷ" quay lại trang trước.
- **Kiểm tra (C4 6.1):** thiếu tên gọi hoặc loại cây thì đánh dấu trường thiếu (`aria-invalid`, viền đỏ) và hiện một dòng lỗi trên nút "Lưu": "Vui lòng nhập tên gọi và chọn loại cây". Lỗi khác từ API hiện dưới đúng trường.
- **Tạo từ kết quả (`?diagnosisId=`):** loại cây điền sẵn theo lượt (C4 UC02 bước 14), vẫn đổi được; gửi A2 thay cho P2. Xong thì báo "Đã lưu vào hồ sơ cây" và sang S3.
- **Sau khi lưu:**
  - Thêm: báo "Đã thêm cây" (BR-03). Đợt 2: có gợi ý tưới, bón thì mở H5 trước khi sang S3.
  - Sửa: báo "Đã cập nhật" (BR-10), về S3.
- **Đang gửi:** khoá nút "Lưu".

## S3. Chi tiết cây

- **Desktop:** thanh đầu trang: nút quay lại (về trang trước trong app; mở thẳng thì về `/plants`), tiêu đề là tên cây. Lưới 12 cột:
  - **Trái, 5 cột, dính khi cuộn:**
    - `.photo-card` tỉ lệ 4:5 ảnh đại diện, `HealthStatus` đè góc dưới trái.
    - Card thông tin, các hàng ✎: "Loại cây", "Ngày trồng", "Vị trí hoặc ghi chú", "Chẩn đoán gần nhất". Hàng không có giá trị thì ẩn.
    - Card thao tác:
      - Nút chính "Chẩn đoán lại" (C4 bước 8, 9a) → `/diagnose?plantId=`.
      - Các nút phụ: "Cập nhật tình trạng" (chỉ khi được chuyển, OQ-47), "Thêm ghi chú", "Nhắc tôi kiểm tra lại" (đợt 2), "Chỉnh sửa" → S4.
      - Nút chữ màu đỏ "Xoá cây" ở cuối.
  - **Phải, 7 cột:**
    1. Card ✎ "Bệnh đang mắc" (chỉ khi `currentDisease` có, OQ-46): tên bệnh `type-h3`, `SeverityPill`, ✎ "Hướng xử lý" dạng `.list-row` đánh số, nút chữ "Xem chi tiết bệnh" khi `detailAvailable`.
    2. Card ✎ "Lịch nhắc" (đợt 2, chỉ khi có nhắc đang bật, OQ-49): mỗi hàng icon theo loại, tiêu đề, ✎ "Lần tới: HH:mm, dd/MM/yyyy", nhắc lặp thêm ✎ "mỗi {n} ngày". Chỉ xem.
    3. Card ✎ "Dòng thời gian" (`PlantTimeline`): nhóm theo ngày, mới nhất trên. Ngày của ghi chú là "ngày thực hiện"; của lượt chẩn đoán, cập nhật tình trạng là ngày tạo theo giờ máy. Ba loại mục:
       - Lượt chẩn đoán: ảnh nhỏ 56, `ResultStatus`, tiêu đề như `history` (OQ-43), `%`. Bấm sang `/history/detail?id=`.
       - Ghi chú chăm sóc: icon `notebook-pen`, ✎ "Ghi chú chăm sóc", nội dung giữ xuống dòng, ảnh nhỏ nếu có (bấm xem lớn).
       - Cập nhật tình trạng: icon `activity`, ✎ "Cập nhật tình trạng: {Đang điều trị | Đã khỏi}".
       - Rỗng: ✎ "Chưa có hoạt động nào."
- **Mobile:** một cột: ảnh → thông tin → bệnh đang mắc → lịch nhắc → nút phụ (hàng cuộn ngang) → dòng thời gian. "Chẩn đoán lại" dính đáy trên dock.
- **Trạng thái:** đang tải `Skeleton` ảnh + 2 card; 404 `EmptyState` icon `sprout`, nút ✎ "Về cây trồng của tôi", câu "Không tìm thấy dữ liệu"; lỗi `ErrorState`; mất mạng `OfflineBanner`.

### Hộp thoại và sheet của S3

| # | Mở từ | Nội dung | Kết quả |
|---|---|---|---|
| H1 Xoá cây (BR-11) | "Xoá cây" | `ConfirmDialog`: tiêu đề ✎ "Xoá cây {tên}?"; nội dung ✎ "Các lần chẩn đoán của cây vẫn được giữ trong lịch sử tra cứu. Nhật ký chăm sóc và lịch nhắc của cây sẽ bị xoá."; nút "Huỷ", nút nguy hiểm "Xoá cây" | Báo "Đã xoá cây", về S1 |
| H2 Cập nhật tình trạng (BR-08) | "Cập nhật tình trạng" | Sheet: chip "Đang điều trị", "Đã khỏi" (chỉ các lựa chọn được phép, OQ-47); nút chính ✎ "Lưu" | Báo ✎ "Đã cập nhật tình trạng"; dòng thời gian có mục mới |
| H3 Thêm ghi chú (BR-09) | "Thêm ghi chú" | Sheet: ✎ "Nội dung" (`textarea`, gợi ý "Phun thuốc lần 1" theo C4), ✎ "Ngày thực hiện" (mặc định hôm nay, `max` hôm nay), ✎ "Ảnh (tuỳ chọn)"; nút "Lưu". Thiếu nội dung: ✎ "Vui lòng nhập nội dung ghi chú" | Báo ✎ "Đã thêm ghi chú" |
| H4 Nhắc tôi kiểm tra lại (BR-14, đợt 2) | "Nhắc tôi kiểm tra lại" | Sheet: chip ✎ "Sau 3 ngày", "Sau 7 ngày", "Sau 14 ngày"; nút ✎ "Đặt nhắc" | Báo ✎ "Đã đặt nhắc kiểm tra lại"; card "Lịch nhắc" có mục mới |
| H5 Gợi ý lịch nhắc (BR-18, diagnosis BR-26, đợt 2) | Sau S2, S5, chẩn đoán từ hồ sơ cây | Sheet: tiêu đề ✎ "Gợi ý lịch nhắc"; ô chọn (mặc định đã chọn) ✎ "Tưới nước mỗi {n} ngày", "Bón phân mỗi {n} ngày", "Kiểm tra lại sau {n} ngày"; nút chính ✎ "Tạo lịch nhắc", nút phụ ✎ "Bỏ qua" | Báo ✎ "Đã tạo lịch nhắc" |
| H6 Đã khỏi? (Bảng 4.8, OQ-48) | Lượt khoẻ được gắn vào cây đang bệnh hoặc đang điều trị | Hộp thoại: tiêu đề ✎ "Cây đã khỏi bệnh?"; nội dung ✎ "Lần chẩn đoán này cho kết quả khoẻ mạnh. Chuyển {tên} sang "Đã khỏi"?"; nút chính "Đã khỏi", nút phụ ✎ "Để sau" | Đồng ý: gọi P6 `RECOVERED` |

Thứ tự khi có nhiều bước sau một lần lưu: H6 trước, rồi H5.

## S5. Lưu vào cây trồng của tôi

- **Mở từ:** nút phụ "Lưu vào cây trồng của tôi" trên `diagnosis` S5 và `history` S2, chỉ khi lượt chưa gắn cây (C4 UC02 bước 14, UC03 7a).
- **Nội dung:**
  - Tiêu đề "Lưu vào cây trồng của tôi".
  - Danh sách cây của mình (P1, 10 cây mỗi lần, "Xem thêm" ở cuối) dạng hàng chọn một: ảnh nhỏ, tên, loại cây, `HealthStatus`.
  - Chọn cây **khác loại cây** của lượt thì hiện ngay dưới hàng đó dòng cảnh báo ✎ "Cây này là {loại cây}, khác loại cây của lần chẩn đoán ({loại cây của lượt})." Vẫn cho lưu (OQ-50).
  - Nút chính "Lưu" (khoá khi chưa chọn); nút phụ ✎ "Tạo cây mới" → S2 `?diagnosisId=`.
  - Chưa có cây nào: ✎ "Bạn chưa có cây nào." và chỉ còn nút "Tạo cây mới".
- **Sau khi lưu:** báo "Đã lưu vào hồ sơ cây" (BR-22); đóng sheet; nút trên màn đổi thành dòng "Đã lưu vào hồ sơ cây {tên}". Rồi H6 / H5 nếu có.
- **Lỗi:** 409 (đã gắn ở nơi khác) báo `message` và tải lại màn; lỗi khác báo `message`, giữ sheet.

## S6. Thông báo (đợt 2)

- **Chuông:** nút tròn `bell` bên phải thanh đầu trang của mọi trang có khung (khu người dùng và khu quản trị). Có chưa đọc thì chấm số nền `severe` (tối đa "99+"). `aria-label` ✎ "Thông báo" hoặc "Thông báo, {n} chưa đọc". Số chưa đọc tải lại khi đổi trang và mỗi 60 giây khi tab đang hiện ✎.
- **Trang `/notifications`:** khuôn Danh sách, tiêu đề ✎ "Thông báo", nút phụ ✎ "Đánh dấu tất cả đã đọc" trên thanh đầu trang (khi có chưa đọc).
  - Mỗi hàng: chấm oliu nếu chưa đọc, tiêu đề `title` (đậm hơn khi chưa đọc), nội dung `body-sm`, thời gian `HH:mm, dd/MM/yyyy`.
  - Bấm: đánh dấu đã đọc (N3); có `plantId` thì sang S3 của cây đó (BR-19).
  - Còn trang sau thì "Xem thêm".
- **Trạng thái:** rỗng `EmptyState` icon `bell` ✎ "Chưa có thông báo nào."; đang tải, lỗi, mất mạng như S1.

## Luồng màn hình

```
Dock "Cây trồng của tôi" ──► S1 ── "Thêm cây" ──► S2 ──► (H5) ──► S3
S1 ── bấm thẻ ──► S3 ── "Chỉnh sửa" ──► S4 ──► S3
S3 ── "Chẩn đoán lại" ──► /diagnose?plantId= ──► kết quả (tự gắn cây) ──► (H6, H5)
S3 ── H1 xoá ──► S1 · H2, H3, H4 ở lại S3
Kết quả chẩn đoán / chi tiết lịch sử ── "Lưu vào cây trồng của tôi" ──► S5 ── chọn cây ──► (H6, H5)
                                                                          └─ "Tạo cây mới" ──► S2 ?diagnosisId= ──► S3
Chuông ──► S6 ── bấm thông báo có cây ──► S3
```

## Ghi chú khi code đợt 1 (23/11, build-first)

- Code: `frontend/components/plants/` (`plants-list-view.tsx`, `plant-card.tsx`, `plant-form.tsx`, `plant-form-views.tsx`, `plant-detail-view.tsx`, `plant-timeline.tsx`, `plant-sheets.tsx` cho H2, H3, H6, `save-to-plant.tsx` cho S5); `components/ds/sheet.tsx` (`ConfirmDialog` nay dựng trên `Sheet`), `components/ds/image-picker.tsx`; `EmptyState` có thêm nút phụ.
- `ImagePicker` dùng lại chữ đã duyệt của chẩn đoán: nút "Tải ảnh lên", dòng "JPG, PNG, tối đa 10 MB".
- S3: "Xoá cây" là nút chữ màu đỏ cuối card thao tác; mục chẩn đoán trên dòng thời gian mở chi tiết lịch sử (`/history/detail?id=`).
- S4: chip loại cây chỉ có các loại cây đang hiện.
- S5: nút "Lưu vào cây trồng của tôi" đặt dưới hàng nút kết quả, ở cả `diagnosis` S5 và `history` S2.
- Nhãn chỉ cho trình đọc màn hình (chờ Dương xem, ghi ở OQ-51): "Bỏ ảnh", "Ảnh của {tên cây}".

## Ghi chú khi code đợt 2 (24/11, build-first)

- Code: `components/plants/reminder-sheets.tsx` (H4 `RecheckSheet`, H5 `SuggestionsSheet`, `PlantFollowUps` hỏi H6 rồi H5), `components/notifications/notifications-view.tsx`, `components/layout/notification-bell.tsx`, `hooks/use-unread-count.ts`.
- Chuông nằm cạnh các nút khác trên thanh đầu trang của `UserPageShell` và `AdminPageShell`; chỉ hiện khi có phiên (trang `/dev/*` không có).
- Card "Lịch nhắc": icon theo loại (`stethoscope` kiểm tra lại, `droplets` tưới, `sprout` bón), dòng "Lần tới: HH:mm, dd/MM/yyyy".
- Sau khi tạo cây (S2), gợi ý tưới, bón mở ở S3 ngay sau khi chuyển trang.
- Trang thông báo: bấm thông báo không gắn cây thì chỉ đánh dấu đã đọc, không chuyển trang.

## Chữ Claude soạn (OQ-51, duyệt 23/11)

- **S1:** "Chẩn đoán gần nhất: dd/MM/yyyy"
- **S2, S4:** "Thêm cây" (tiêu đề trang, chữ nút lấy từ C4) · "Sửa thông tin cây" · "Huỷ" · "Ngày trồng không được sau hôm nay" · "Tên gọi tối đa 100 ký tự" · "Vị trí hoặc ghi chú tối đa 255 ký tự"
- **S3:** "Loại cây" · "Ngày trồng" · "Vị trí hoặc ghi chú" · "Chẩn đoán gần nhất" · "Bệnh đang mắc" · "Hướng xử lý" · "Lịch nhắc" · "Lần tới: …" · "mỗi {n} ngày" · "Dòng thời gian" · "Ghi chú chăm sóc" · "Cập nhật tình trạng: …" · "Chưa có hoạt động nào." · "Về cây trồng của tôi"
- **H1 → H6:** như bảng trên (các câu có ✎)
- **S5:** "Cây này là {loại cây}, khác loại cây của lần chẩn đoán ({…})." · "Tạo cây mới" · "Bạn chưa có cây nào." · "Đã lưu vào hồ sơ cây {tên}" · "Lần tra cứu này đã được lưu vào hồ sơ cây" (409)
- **Chẩn đoán từ cây:** "Chẩn đoán cho cây {tên}"
- **S6:** "Thông báo" · "Thông báo, {n} chưa đọc" · "Đánh dấu tất cả đã đọc" · "Chưa có thông báo nào."
- **Lỗi API mới:** `PLANT_STATUS_NOT_ALLOWED` "Không thể chuyển sang tình trạng này" · "Vui lòng nhập nội dung ghi chú" · "Ngày thực hiện không được sau hôm nay" · "Nội dung tối đa 1000 ký tự"
- **Nội dung thông báo nhắc:** `code/docs/my_plants/template_my_plants.md`
- **Lấy từ C4, không phải soạn:** "Cây trồng của tôi", "Thêm cây", "Lưu", "Đã thêm cây", "Chẩn đoán lại", "Cập nhật tình trạng", "Đang điều trị", "Đã khỏi", "Thêm ghi chú", "Phun thuốc lần 1", "Chỉnh sửa", "Đã cập nhật", "Xoá cây", "Đã xoá cây", "Nhắc tôi kiểm tra lại", "Bạn chưa thêm cây nào", "Chẩn đoán ngay", "Vui lòng nhập tên gọi và chọn loại cây", "Lưu vào cây trồng của tôi", "Đã lưu vào hồ sơ cây", các nhãn tình trạng Bảng 4.8

## Checklist (design/README)

Chỉ dùng token; tối đa một vùng oliu lớn; một nút đen mỗi khu vực (S3: chỉ "Chẩn đoán lại"); tình trạng cây và mức độ nguy hại có cả màu lẫn chữ; không tràn ngang ở 360; nút chỉ có icon có `aria-label`; trường bắt buộc có `aria-invalid`; sheet và hộp thoại giữ tiêu điểm bên trong; nút dính đáy không bị dock che; chụp 1440 và 390 làm evidence.
