# Design — Quản lý danh mục cây trồng & bệnh (`catalog`)

> **Trạng thái:** REVIEWED (build-first 25/11, review lại ở giai đoạn test) · Theo design system `../design/` (xem `code/design_overview.md`).
> **Nơi đặt (TD-11):** `design/screens/catalog.md`, ngoài git. Nguồn nghiệp vụ: `code/docs/catalog/specs_catalog.md` v0.2, C4 Bảng 4.10. API: `code/docs/catalog/api_catalog.md`.
> **Khuôn "Quản trị" (design/06):** nền xám, dock dọc, bảng; thiết kế cho desktop trước (cũng là ưu tiên của OQ-39), ở 390 không vỡ, bảng cuộn ngang trong khung của nó.
> Chữ đánh dấu ✎ là câu Claude soạn, Dương đã duyệt ngày 25/11 (OQ-60). Chữ không đánh dấu lấy từ C4 (Bảng 4.10), specs hoặc đã duyệt ở feature trước.

## Danh sách màn hình

| # | Màn hình | Route | Khuôn trang | Phục vụ |
|---|---|---|---|---|
| S1 | Danh mục bệnh | `/admin/catalog` | Quản trị | US-01, 05 · BR-01, 08 |
| S2 | Thêm bệnh · Sửa bệnh | `/admin/catalog/diseases/new` (`?classCode=` khi đi từ S6) · `/admin/catalog/diseases/edit?id=` | Quản trị, form 8 + 4 cột | US-02, 03, 07 · BR-02 → 06, 09, 10 |
| S3 | Xem trước | lớp phủ toàn màn trên S2 | Chi tiết (của khu người dùng) | US-04 · BR-07 |
| S4 | Danh mục loại cây | `/admin/catalog/crops` | Quản trị | US-06 · BR-11, 12 |
| S5 | Thêm loại cây · Sửa loại cây | `/admin/catalog/crops/new` · `/admin/catalog/crops/edit?id=` | Quản trị, form | US-06, 07 · BR-11 |
| S6 | Nhãn mô hình ✎ (OQ-59) | `/admin/catalog/labels` | Quản trị | US-07 · BR-15, 19 |

- Route theo id dùng query string để build được bản tĩnh (fe-coding-rules mục 3). Cả khu `/admin` đã bọc `RequireAuth roles={["ADMIN"]}`.
- Dock quản trị giữ mục "Danh mục" (đã có). Đầu S1, S4, S6 có hàng chip điều hướng (liên kết, `aria-current="page"`): "Danh mục bệnh" · "Danh mục loại cây" (C4 bước 1, 1d) · ✎ "Nhãn mô hình".

**Thành phần mới:**

| Thành phần | Đặt ở | Class (design/05) | Ghi chú |
|---|---|---|---|
| `AdminTable` | `components/ds/` | `.table-wrap`, `.table` "Bảng quản trị" | Không kẻ ô, hàng lẻ `#FAFAFA`, tiêu đề cột 12px; số căn phải; cuộn ngang trong khung |
| `Pagination` | `components/ds/` | `.icon-btn--sm --outline` + số trang dạng chip nhỏ | Theo design/05 "Bảng quản trị". Nút trước/sau có `aria-label` ✎ "Trang trước", "Trang sau"; số trang hiện tại `aria-current="page"` |
| `PublishStatus` | `components/ds/` | `.status` | Trạng thái bệnh và loại cây, cả màu lẫn chữ. Bảng tông ✎ ở dưới |
| `SelectField` | `components/ds/` | `.field__input` viên thuốc + `chevron-down` | Thẻ `select` gốc (design/05: "nhiều mục dùng ô chọn dạng viên thuốc"). Dùng cho "Mã lớp mô hình" |
| `Switch` | `components/ds/` | `.switch` | Bật tắt, oliu khi bật (design/05). Dùng cho "Đánh dấu nổi bật" |
| `ImageGallery` | `components/catalog/` | lưới `.photo-card` nhỏ + `.dropzone` thu nhỏ | Nhiều ảnh, chú thích, đổi thứ tự, gỡ. Nén ảnh trước khi gửi (TD-17) như `ImagePicker` |
| `DiseaseDetailContent` | `components/library/` | (tách từ `DiseaseDetailView`) | Phần hiển thị của trang chi tiết bệnh, nhận dữ liệu qua props. `DiseaseDetailView` (người dùng) và S3 (xem trước) cùng dùng, nên xem trước đúng như người dùng sẽ thấy (BR-07) |

**Tông trạng thái ✎** (theo cột "Dùng khi" của design/01; luôn có chữ):

| Giá trị | Chữ | Tông |
|---|---|---|
| Bệnh `DRAFT` | "Nháp" (C4) | `info` |
| Bệnh `PUBLISHED`, loại cây `ACTIVE` | "Công khai" (C4) · ✎ "Hiển thị" | `healthy` |
| Bệnh `HIDDEN`, loại cây `HIDDEN` | "Ẩn" (C4) | `watch` |

**Nhãn dùng lại của `disease_library`:** nhóm tác nhân ("Nấm", "Vi khuẩn", "Virus", "Côn trùng, nhện hại", "Sinh lý"), `SeverityPill`. Chip mức độ nguy hại trong form: "Thấp", "Trung bình", "Cao" (C4).

---

## S1. Danh mục bệnh

- **Thanh đầu trang:** tiêu đề "Danh mục bệnh" (C4 bước 1), nút chính "Thêm bệnh" (C4 bước 3) → S2.
- **Dưới thanh đầu trang:** hàng chip điều hướng; rồi một card chứa:
  - Hàng lọc: `SearchField` ✎ "Tìm theo tên bệnh" (dùng lại của thư viện); chip loại cây "Tất cả" + mọi loại cây (cả đang ẩn); chip trạng thái "Tất cả", "Nháp", "Công khai", "Ẩn" (BR-01). Mobile: mỗi hàng chip cuộn ngang.
  - `AdminTable`, cột (BR-01, C4 bước 2): "Tên bệnh" (liên kết sang S2) · "Loại cây" · "Mã lớp" (chữ `caption`; chưa gán thì ✎ "Chưa gán" màu phụ) · "Trạng thái" (`PublishStatus`) · "Nổi bật" (icon `star` kèm chữ ✎ "Nổi bật", không có thì "—") · "Ngày cập nhật" (`dd/MM/yyyy`) · cột thao tác.
  - Cột thao tác: nút tròn `--outline --sm` "Chỉnh sửa" (`pencil`, `aria-label` ✎ "Chỉnh sửa {tên bệnh}") → S2; bệnh "Công khai" thêm nút `eye-off` ✎ "Ẩn {tên bệnh}", bệnh "Ẩn" thêm nút `eye` ✎ "Hiện {tên bệnh}" (C4 3c, B5). Bệnh "Nháp" công khai ở S2.
  - `Pagination` dưới bảng, 20 bệnh mỗi trang ✎.
- Ẩn, hiện xong: báo ✎ "Đã ẩn bệnh" / ✎ "Đã hiện bệnh", tải lại trang hiện tại. Hiện bệnh thiếu nội dung: báo "Vui lòng nhập đầy đủ thông tin bắt buộc" (C4 6.1).
- **Trạng thái:**

  | Trạng thái | Thể hiện | Câu |
  |---|---|---|
  | Đang tải | `Skeleton` hàng lọc + 6 hàng bảng | — |
  | Chưa có bệnh nào | `EmptyState` icon `book-open`, nút "Thêm bệnh" | ✎ "Chưa có bệnh nào trong danh mục." |
  | Lọc không ra | Thay bảng bằng một dòng | "Không tìm thấy bệnh phù hợp" (C4 UC05 4.1) |
  | Lỗi | `ErrorState` trong card, nút thử lại | `message` |
  | Mất mạng | `OfflineBanner` | "Đang ngoại tuyến." |

## S2. Thêm bệnh · Sửa bệnh

- **Thanh đầu trang:** nút quay lại (về S1), tiêu đề "Thêm bệnh" / ✎ "Sửa bệnh".
- **Desktop (lưới 12):** trái 8 cột là các card nhóm trường (specs mục 5: "form bệnh dài, nên chia nhóm trường"); phải 4 cột là card ✎ "Xuất bản", dính khi cuộn. **Mobile:** một cột theo thứ tự các card, card "Xuất bản" cuối cùng, nút "Lưu" dính đáy trên dock.
- **Card ✎ "Thông tin chung":**
  - "Loại cây" (bắt buộc): `FilterChips` mọi loại cây, loại đang ẩn có thêm chữ ✎ "(đang ẩn)". Khi `cropLocked`: chip bị khoá, dòng phụ ✎ "Không đổi được loại cây của bệnh đã gán mã lớp."
  - "Tên bệnh" (bắt buộc, tối đa 150, `autocomplete="off"`).
  - "Tác nhân gây bệnh" (tối đa 150, gợi ý ✎ "Ví dụ: nấm Phytophthora infestans" theo ERD-doc 4.3).
  - "Nhóm tác nhân" (bắt buộc): chip 5 nhóm.
  - "Mức độ nguy hại" (bắt buộc): chip "Thấp", "Trung bình", "Cao".
  - "Mã lớp mô hình": `SelectField`, mục đầu ✎ "Chưa gán", các mục sau là mã của M1. Mã đã gán chỗ khác hiện kèm ✎ "· đã gán cho {tên bệnh}" hoặc ✎ "· khoẻ mạnh – {tên loại cây}"; vẫn chọn được, khi lưu backend trả câu C4 6.2 dưới trường. Dòng phụ ✎ "Chọn từ danh sách nhãn của mô hình đang dùng." (lấy ý C4 bước 4). Đi từ S6 (`?classCode=`) thì chọn sẵn mã đó. M1 lỗi: trường hiện mã đang gán (nếu có) làm lựa chọn duy nhất, dòng lỗi ✎ "Không lấy được danh sách nhãn của mô hình. Vui lòng thử lại sau." và nút chữ ✎ "Thử lại"; phần còn lại của form vẫn lưu được.
- **Card ✎ "Nội dung hiển thị":** các ô nhiều dòng (bo 24):
  - "Mô tả ngắn" (tối đa 500, đếm ✎ "{n}/500").
  - "Triệu chứng", "Nguyên nhân và điều kiện phát sinh", "Biện pháp phòng ngừa", "Biện pháp xử lý" (C4 bước 4).
  - Dòng phụ chung ✎ "Mỗi ý một dòng. Ba mục Mô tả ngắn, Triệu chứng, Biện pháp xử lý bắt buộc khi công khai." (BR-06).
- **Card "Ảnh minh hoạ"** (`ImageGallery`):
  - Lưới ô 4:3 (desktop 3 cột, mobile 2). Mỗi ô: ảnh; ô đầu có `.tag` ✎ "Ảnh bìa" (ERD-doc 4.4); ô nhập ✎ "Chú thích" (tối đa 255); nút tròn nhỏ `arrow-left`, `arrow-right` ✎ "Đưa lên trước", "Đưa ra sau" (đổi thứ tự bằng nút, dùng được bằng bàn phím); nút `x` "Bỏ ảnh" (đã duyệt ở OQ-51).
  - Ô cuối là vùng tải: "Tải ảnh lên" và "JPG, PNG, tối đa 10 MB" (đã duyệt ở `my_plants`), chọn được nhiều ảnh. Đủ 10 ảnh thì ẩn ô tải, hiện ✎ "Tối đa 10 ảnh".
  - Ảnh sai định dạng: "Chỉ hỗ trợ ảnh JPG, PNG, dung lượng tối đa 10 MB".
- **Card ✎ "Xuất bản"** (phải):
  - "Trạng thái": khi thêm và khi bệnh còn "Nháp": chip "Nháp", "Công khai" (C4 bước 4, mặc định "Nháp" BR-06). Bệnh đã công khai: `PublishStatus` hiện tại và nút phụ "Ẩn" / "Hiện" (gọi B5 ngay, không chờ "Lưu"; OQ-54 ✎).
  - "Đánh dấu nổi bật" (C4): `Switch`, dòng phụ ✎ "Bệnh nổi bật được xếp trước trên trang chủ khi công khai."
  - "Số ngày gợi ý kiểm tra lại" (BR-02): `input type="number"` `inputmode="numeric"`, dòng phụ ✎ "Dùng để gợi ý nhắc kiểm tra lại khi người dùng lưu kết quả bệnh này vào cây."
  - Nút chính "Lưu" (C4 bước 5); nút phụ "Xem trước" (C4 5b) → S3; nút chữ ✎ "Huỷ" về S1.
  - Chỉ khi sửa: nút chữ màu đỏ ✎ "Xoá bệnh" ở cuối card (OQ-57).
- **Kiểm tra (C4 6.1):** thiếu trường bắt buộc (gồm ba trường nội dung khi chọn "Công khai") thì đánh dấu từng trường (`aria-invalid`, viền đỏ), cuộn tới trường đầu tiên và hiện một dòng lỗi trên nút "Lưu": "Vui lòng nhập đầy đủ thông tin bắt buộc". Lỗi khác từ API hiện dưới đúng trường; mã lớp đã gán: "Mã lớp này đã được gán cho bệnh [tên bệnh]" (C4 6.2).
- **Sau khi lưu:** thêm → báo "Thêm bệnh thành công" (C4 bước 7), sang S2 sửa của bệnh vừa tạo ✎; sửa → báo "Cập nhật thành công" (C4 5a), ở lại form với dữ liệu mới. Đang gửi: khoá nút "Lưu".
- **Xoá bệnh (OQ-57 ✎):** `ConfirmDialog` tiêu đề ✎ "Xoá bệnh {tên}?"; nội dung ✎ "Bệnh, ảnh minh hoạ và mã lớp đã gán sẽ bị xoá. Không thể hoàn tác."; nút "Huỷ", nút nguy hiểm ✎ "Xoá bệnh". Xong báo ✎ "Đã xoá bệnh", về S1. Bị chặn (409): giữ hộp thoại đóng, báo ✎ "Bệnh đã có dữ liệu chẩn đoán nên không thể xoá. Bạn có thể ẩn bệnh."
- **Trạng thái của màn sửa:** đang tải `Skeleton` các card; 404 `EmptyState` icon `book-open`, nút ✎ "Về danh mục bệnh", câu "Không tìm thấy dữ liệu"; lỗi `ErrorState`; mất mạng `OfflineBanner`.

## S3. Xem trước (OQ-58 ✎)

- Mở từ nút "Xem trước" ở S2, **không** cần lưu trước. Lớp phủ toàn màn (nền `--bg-page` như trang chi tiết của người dùng), giữ tiêu điểm bên trong, `Esc` để đóng.
- Thanh trên: nút đóng (`x`, `aria-label` ✎ "Đóng xem trước") và tiêu đề ✎ "Xem trước". Dưới thanh: dải `info` ✎ "Bản xem trước. Người dùng chỉ thấy trang này khi bệnh ở trạng thái Công khai." (bệnh đang công khai thì không hiện dải).
- Nội dung: `DiseaseDetailContent` dựng từ **nội dung đang nhập**: tên, tác nhân, loại cây, mức độ, các mục nội dung (mục rỗng ẩn như trang thật), ảnh theo thứ tự trong form (ảnh mới chọn dùng URL tạm của trình duyệt), "Các bệnh liên quan" lấy từ B7 theo loại cây và nhóm tác nhân đang chọn. Liên kết và nút của trang thật ("Chẩn đoán cây của bạn", thẻ bệnh liên quan) **không bấm được** trong xem trước ✎.
- B7 lỗi: phần "Các bệnh liên quan" ẩn, phần còn lại vẫn hiện.

## S4. Danh mục loại cây

- **Thanh đầu trang:** tiêu đề "Danh mục loại cây" (C4 1d), nút chính ✎ "Thêm loại cây" → S5.
- **Card bảng** (C4 2d: tên, ảnh, số bệnh, trạng thái): "Ảnh" (ô 48 bo 12, không có ảnh thì icon `leaf`) · "Tên" · ✎ "Mã" · "Số bệnh" (số căn phải) · "Mã lớp khoẻ mạnh" (chưa gán ✎ "Chưa gán") · "Trạng thái" · thao tác "Chỉnh sửa" → S5, "Ẩn" / "Hiện" (C5). Không phân trang.
- **Ẩn loại cây (BR-12, C4 3d1):**
  - Còn bệnh đang công khai: `ConfirmDialog` tiêu đề ✎ "Ẩn loại cây {tên}?"; nội dung ✎ "{n} bệnh đang công khai của loại cây này cũng sẽ bị ẩn. Người dùng sẽ không chọn được loại cây này khi chẩn đoán hoặc thêm cây."; nút "Huỷ", nút chính ✎ "Ẩn loại cây".
  - Không còn bệnh công khai: ẩn ngay.
  - Xong: báo ✎ "Đã ẩn loại cây". Hiện lại: báo ✎ "Đã hiện loại cây" (bệnh đã bị ẩn kèm vẫn ẩn, OQ-56 ✎).
- **Trạng thái:** đang tải `Skeleton` 5 hàng; lỗi `ErrorState`; mất mạng `OfflineBanner`. Luôn có 5 loại cây seed nên không có trạng thái rỗng riêng.

## S5. Thêm loại cây · Sửa loại cây

- **Khung:** như S2 nhưng một card form rộng 8 cột (mobile rộng hết), không có card "Xuất bản"; nút "Lưu", nút chữ ✎ "Huỷ".
- **Trường** (C4 3d; specs BR-11; ERD-doc 4.2; OQ-53 ✎):
  - ✎ "Mã loại cây" (bắt buộc, `autocapitalize="characters"`, tối đa 30). Dòng phụ ✎ "Mã gửi cho mô hình AI, ví dụ TOMATO. Chỉ gồm chữ in hoa, số và dấu gạch dưới."
  - ✎ "Tên loại cây" (bắt buộc, tối đa 100).
  - ✎ "Ảnh loại cây" (`ImagePicker`, đã có).
  - "Mô tả" (ô nhiều dòng, tối đa 2000).
  - "Hướng dẫn chăm sóc" (ERD-doc 4.2; ô nhiều dòng, tối đa 5000). Dòng phụ ✎ "Hiện ở kết quả chẩn đoán "Cây khoẻ mạnh"."
  - ✎ "Chu kỳ tưới (ngày)", ✎ "Chu kỳ bón phân (ngày)" (BR-11), `inputmode="numeric"`. Dòng phụ chung ✎ "Dùng để gợi ý nhắc tưới, bón khi người dùng thêm cây."
  - "Mã lớp khoẻ mạnh" (OQ-17): `SelectField` từ M1, cùng cách hiển thị và xử lý lỗi như "Mã lớp mô hình" ở S2.
- **Kiểm tra, sau khi lưu:** như S2; thêm → báo ✎ "Thêm loại cây thành công", về S4; sửa → báo "Cập nhật thành công", về S4.

## S6. Nhãn mô hình ✎ (OQ-59)

- **Thanh đầu trang:** tiêu đề ✎ "Nhãn mô hình".
- **Card tóm tắt:** hai `stat-row`: ✎ "Mã lớp của mô hình" (số), ✎ "Chưa gán" (số). Còn mã chưa gán: dải `watch` ✎ "Mọi mã lớp của mô hình, kể cả mã khoẻ mạnh của từng loại cây, phải được gán trước khi đưa mô hình vào dùng." (theo ý C4 sau Bảng 4.10).
- **Card bảng:** chip lọc ✎ "Tất cả", ✎ "Chưa gán". Cột: "Mã lớp" · ✎ "Gán cho" ({tên bệnh} – {loại cây}, hoặc ✎ "Khoẻ mạnh – {loại cây}", hoặc "—") · "Trạng thái" (✎ "Đã gán" tông `healthy` / ✎ "Chưa gán" tông `watch`) · thao tác:
  - Chưa gán: nút phụ nhỏ ✎ "Thêm bệnh với mã này" → S2 `?classCode=`. Mã khoẻ mạnh thì gán ở S5 (dòng phụ dưới bảng ✎ "Mã khoẻ mạnh gán trong form loại cây.").
  - Đã gán cho bệnh: "Chỉnh sửa" → S2 của bệnh đó. Khoẻ mạnh: "Chỉnh sửa" → S5 của loại cây.
- **Card ✎ "Không còn trong mô hình"** (chỉ khi `stale` có mục): danh sách mã, kèm bệnh hoặc loại cây đang gán; nút chính ✎ "Cập nhật theo mô hình" (M2) → `ConfirmDialog` ✎ "Ngừng dùng {n} nhãn không còn trong mô hình?", nội dung ✎ "Lịch sử chẩn đoán cũ vẫn giữ nguyên."; xong báo ✎ "Đã ngừng dùng {n} nhãn không còn trong mô hình".
- **Trạng thái:** đang tải `Skeleton`; M1 lỗi: `ErrorState` ✎ "Không lấy được danh sách nhãn của mô hình. Vui lòng thử lại sau." kèm nút thử lại; mất mạng `OfflineBanner`.

## Luồng màn hình

```
Dock "Danh mục" ──► S1 ── "Thêm bệnh" ──► S2 (thêm) ── "Lưu" ──► S2 (sửa)
S1 ── tên bệnh / "Chỉnh sửa" ──► S2 (sửa) ── "Xem trước" ──► S3 ── đóng ──► S2
S1 ── "Ẩn" / "Hiện" ──► ở lại S1
S2 (sửa) ── "Xoá bệnh" ──► S1
Chip "Danh mục loại cây" ──► S4 ── "Thêm loại cây" / "Chỉnh sửa" ──► S5 ──► S4
S4 ── "Ẩn" (còn bệnh công khai) ──► hộp thoại xác nhận ──► S4
Chip "Nhãn mô hình" ──► S6 ── "Thêm bệnh với mã này" ──► S2 ?classCode=
                         └─ "Cập nhật theo mô hình" ──► hộp thoại ──► S6
```

## Ghi chú khi code (25/11, build-first)

- Code: `frontend/components/catalog/` (`disease-list-view`, `disease-form`, `image-gallery`, `disease-preview`, `class-code-field`, `crop-list-view`, `crop-form`, `labels-view`, `catalog-nav`, `form-views`, `form-fields`); DS mới `admin-table`, `pagination`, `publish-status`, `select-field`, `switch`. `library/disease-detail-view.tsx` tách `DiseaseDetailContent` (có chế độ `preview`) để S3 dùng chung.
- Chip điều hướng là liên kết nên dùng `aria-current="page"`; chip đang chọn tô bằng cùng token của `.chip[aria-pressed]`.
- S2: "Xem trước" cần đủ loại cây, tên, nhóm tác nhân, mức độ (để dựng được trang); thiếu thì đánh dấu như khi lưu. Lưu thêm xong chuyển sang S2 sửa của bệnh vừa tạo. Ảnh đổi thứ tự bằng nút mũi tên.
- S2 mobile: nút "Lưu" dính đáy trên dock; card "Xuất bản" vẫn có "Xem trước", "Huỷ", "Xoá bệnh".
- S5: ảnh đang có bỏ được bằng nút chữ "Bỏ ảnh" (gửi `removeImage`); ô mã loại cây tự viết hoa.
- Nhãn chỉ cho trình đọc màn hình (chờ Dương xem, ghi ở OQ-60): "Phần của danh mục" (hàng chip điều hướng), "Lọc theo trạng thái", "Lọc mã lớp" (tên nhóm chip), "Thao tác" (tiêu đề cột nút), "Phân trang" (vùng số trang), "Bỏ ảnh {n}", "Chú thích {n}", "Đưa lên trước {n}", "Đưa ra sau {n}" (nút của ảnh thứ n), "Chỉnh sửa {mã lớp}" (S6).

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
- **Lấy từ C4 hoặc đã duyệt, không phải soạn:** "Danh mục bệnh", "Danh mục loại cây", "Thêm bệnh", "Lưu", "Thêm bệnh thành công", "Chỉnh sửa", "Cập nhật thành công", "Xem trước", "Công khai", "Ẩn", "Nháp", "Vui lòng nhập đầy đủ thông tin bắt buộc", "Mã lớp này đã được gán cho bệnh [tên bệnh]", tên các trường của form bệnh (C4 bước 4), "Thấp / Trung bình / Cao", "Không tìm thấy bệnh phù hợp", "Tải ảnh lên", "JPG, PNG, tối đa 10 MB", "Bỏ ảnh", "Chỉ hỗ trợ ảnh JPG, PNG, dung lượng tối đa 10 MB", "Không tìm thấy dữ liệu", "Đang ngoại tuyến."

## Checklist (design/README)

Chỉ dùng token; tối đa một vùng oliu lớn; một nút đen mỗi khu vực (S2: chỉ "Lưu"; S6: chỉ "Cập nhật theo mô hình"); trạng thái có cả màu lẫn chữ; bảng cuộn ngang trong khung, trang không tràn ngang ở 360; nút chỉ có icon có `aria-label`; trường bắt buộc có `aria-invalid`; hộp thoại và lớp phủ xem trước giữ tiêu điểm bên trong; nút dính đáy không bị dock che; chụp 1440 và 390 làm evidence.
