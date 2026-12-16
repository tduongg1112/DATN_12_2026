# Test case — Xem bệnh cây hay gặp (`disease_library`)

> **Trạng thái:** DRAFT (W1, 04/12; sửa theo OQ chốt 05/12, chờ `/cross-check disease_library docs`) · Sinh từ `specs_disease_library.md` (phiên bản 0.6, 01/12/2026) · Quy tắc: `.claude/rules/tester/testing-rules.md` mục 1; quy ước `docs/web_test_plan.md` mục 5. Mã feature `LIB`.
> Đối chiếu thêm `api_disease_library.md` (0.6), `database_design_disease_library.md` (0.4), `design_system/screens/disease_library.md` (S1 → S3). Câu đánh dấu ✎ ở file màn hình (Dương duyệt 22/11, OQ-38; trang chủ hướng A 1/12) được dùng làm kết quả mong đợi khi specs không có câu nguyên văn. Bản tiếng Anh do `test_case_i18n.md` phủ (TC-I18N-006, 009 → 014), không lặp lại ở đây.
> Chỗ lệch specs ↔ tài liệu kỹ thuật ↔ code tìm thấy ở W1: bảng cuối file kèm cách xử lý Dương chốt 05/12; cột "Truy vết" ghi mã OQ của chỗ lệch.

**Viết tắt trong bảng**

- Mọi ca, trừ ca phân quyền: đã đăng nhập USER, ngôn ngữ `vi`. Đường dẫn API tính từ `http://localhost:4000/api/v1`.
- **Dữ liệu E2E:** bộ dữ liệu của `library.e2e-spec.ts` (loại cây A, B `ACTIVE`, H `HIDDEN`; bệnh `featured`, `trendOld`, `trendDeleted`, `newest`, `lowProb`, `stale`, `draft`, `hidden`, `otherCrop`, `inHiddenCrop`; ngưỡng 0.6). Chi tiết ở `test_plan_disease_library.md` mục 4.
- **Dữ liệu thật:** CSDL dev 04/12 (7 loại cây, 26 bệnh công khai). Test tra bệnh theo tên, không theo id.
- **Giả lập:** Playwright `page.route` trả response đúng hợp đồng `api_disease_library.md`.
- Lỗi 500 giả lập: `{statusCode: 500, code: "INTERNAL_ERROR", message: "Đã có lỗi xảy ra, vui lòng thử lại sau"}` (OQ-29).
- Cột "Kiểm bằng": `library.e2e-spec.ts` = `backend/test/library.e2e-spec.ts`; `library.dto.spec.ts` = `backend/src/modules/catalog/library/dto/library.dto.spec.ts`; `disease-trends.query.spec.ts`, `library.service.spec.ts` nằm ở `backend/src/modules/catalog/library/`; `escape-like.spec.ts` = `backend/src/common/sql/escape-like.spec.ts`. Test Playwright mới đặt ở `frontend/e2e/disease_library/`.

## Ma trận truy vết

| BR / US / mã chức năng | Test case |
|---|---|
| US-01 (LIB-01) | TC-LIB-003, 006, 019, 034, 035, 036, 037, 038, 039 |
| US-02 (LIB-01) | TC-LIB-001, 002, 007 → 018, 041 → 049 |
| US-03 (LIB-02, DIAG-05) | TC-LIB-020 → 025, 050 → 059 |
| US-04 | TC-LIB-056 |
| US-05 | TC-LIB-031, 032, 033, 040 |
| BR-01 | TC-LIB-003, 008, 024, 025, 026, 028, 057 |
| BR-02 | TC-LIB-006, 034 |
| BR-03 | TC-LIB-003, 019, 034 |
| BR-04 (LIB-03) | TC-LIB-004, 005, 006, 030, 034, 054 |
| BR-05 | TC-LIB-001, 002, 007, 008, 012 → 016, 018, 029, 042, 043, 045 |
| BR-06 | TC-LIB-020, 050, 051, 052, 053 |
| BR-07 | TC-LIB-021, 022, 023, 054, 055 |
| BR-08 | TC-LIB-003, 006, 020, 053 |
| BR-09 | TC-LIB-056 |
| BR-10 | TC-LIB-036 |
| BR-11 | TC-LIB-017, 044 |
| BR-12 | TC-LIB-031, 032, 036, 038, 040 |
| BR-13 | TC-LIB-033 |
| BR-14 | Bỏ ngày 1/12, không có ca riêng; TC-LIB-040 kiểm trang chủ không còn khối cá nhân |
| BR-15 | TC-LIB-019, 034, 036 |
| Mục 1: bắt buộc đăng nhập; ADMIN dùng như USER (OQ-22) | TC-LIB-027, 028, 061, 062 |
| Mục 4, 6: API chỉ đọc; trang chủ chỉ đọc L1, L2 | TC-LIB-040 |
| Mục 5: mức độ nguy hại bằng màu và chữ; bố cục | TC-LIB-051, 060 |
| TD-05 (phân trang, dạng lỗi) | TC-LIB-009, 010, 011, 018, 025 |
| Luồng C4: 2.1 (chưa có bệnh công khai) · 4.1 (không tìm thấy) · 7b (chẩn đoán từ trang bệnh) · Bảng 4.10 luồng 4c (bệnh bị ẩn) | 2.1 → TC-LIB-036 · 4.1 → TC-LIB-017, 044 · 7b → TC-LIB-056 · 4c → TC-LIB-024, 026, 057 |
| C4 2a "Dành cho cây của bạn" (hoãn, OQ-10) · LIB-04 bài viết | Ngoài phạm vi |

## Danh sách

### API L1 `GET /crops`

| Mã | Tên | Loại | Ưu tiên | Truy vết | Tiền điều kiện | Dữ liệu | Các bước | Kết quả mong đợi | Kiểm bằng |
|---|---|---|---|---|---|---|---|---|---|
| TC-LIB-001 | Chỉ loại cây đang hiển thị, theo thứ tự | API | Cao | US-02, BR-05, LIB-01 | Dữ liệu E2E | Cây A, B `ACTIVE`; H `HIDDEN` | 1. `GET /crops` | 200; có A, B, không có H; sắp `id` tăng dần; mỗi phần tử chỉ có `id`, `code`, `name` | `e2e: library.e2e-spec.ts › "chỉ loại cây ACTIVE, sắp theo id, chỉ có id, code, name"` |
| TC-LIB-002 | 7 loại cây của dữ liệu thật | API | Trung bình | BR-05, OQ-66, OQ-67 | Dữ liệu thật | — | 1. `GET /crops` 2. Bỏ các loại cây mã `E2E…` | Đúng 7 phần tử, `name` theo thứ tự: Lúa, Ngô, Cà chua, Ớt chuông, Khoai tây, Táo, Nho | Mới: e2e |

### API L2 `GET /diseases`

| Mã | Tên | Loại | Ưu tiên | Truy vết | Tiền điều kiện | Dữ liệu | Các bước | Kết quả mong đợi | Kiểm bằng |
|---|---|---|---|---|---|---|---|---|---|
| TC-LIB-003 | Thứ tự thẻ: nổi bật → đang phổ biến → mới công khai; chỉ bệnh công khai | API | Cao | US-01, US-02, BR-01, BR-03, BR-08, LIB-01 | Dữ liệu E2E, cây A | `featured` nổi bật (10 ngày trước); `trendOld` (5 ngày), `trendDeleted` (4 ngày) có lượt; `newest` (1), `lowProb` (2), `stale` (3); `draft`, `hidden` | 1. `GET /diseases?cropId=<A>` | 200; `page: 1`, `pageSize: 20`, `total: 6`; thứ tự `featured`, `trendDeleted`, `trendOld`, `newest`, `lowProb`, `stale`; không có `draft`, `hidden` | `e2e: library.e2e-spec.ts › "thứ tự BR-03: nổi bật → đang phổ biến → published_at giảm dần; chỉ bệnh công khai"` |
| TC-LIB-004 | Gắn "Đang phổ biến" theo lượt hợp lệ (biên ngưỡng, 30 ngày) | API | Cao | BR-04, LIB-03, OQ-28; history BR-09 | Dữ liệu E2E; `AI_CONFIDENCE_THRESHOLD=0.6`, `LIBRARY_TRENDING_DAYS=30`, N lớn | Lượt hạng 1: `trendOld` 0.9 hôm nay + 0.85 cách 29 ngày; `trendDeleted` đúng 0.6, đã xoá mềm; `lowProb` 0.5999; `stale` 0.95 cách 31 ngày + 0.95 `UNCERTAIN`; `featured`, `newest` không có lượt | 1. `GET /diseases?cropId=<A>` | `trending: true` chỉ ở `trendOld`, `trendDeleted`; 4 bệnh còn lại `trending: false` | `e2e: library.e2e-spec.ts › "BR-04: gắn "Đang phổ biến" đúng lượt hợp lệ (ngưỡng, 30 ngày, DISEASE, gồm cả lượt đã xoá)"` |
| TC-LIB-005 | Chỉ top N bệnh được gắn "Đang phổ biến" | API | Trung bình | BR-01, BR-04, OQ-28, OQ-37 | App test riêng với `LIBRARY_TRENDING_LIMIT=3` | Cây test: P1 → P4 có 13, 12, 11, 10 lượt hợp lệ (nhiều hơn mọi bệnh dữ liệu dev, 04/12 tối đa 2); `hidden2` (`HIDDEN`) có 20 lượt | 1. `GET /diseases?cropId=<cây test>` | P1, P2, P3 `trending: true`; P4 `trending: false` và xếp sau P1 → P3; `hidden2` không có trong danh sách và không chiếm chỗ trong top 3 | Mới: e2e |
| TC-LIB-006 | Thẻ tin đủ trường, ảnh bìa, không lộ số liệu người dùng | API | Cao | BR-02, BR-04, BR-08, TD-14 | Dữ liệu E2E | `featured` có 2 ảnh (`sort_order` 1 và 0); `trendOld` có ảnh ngoài `https://example.test/la.jpg`; `newest` không có ảnh | 1. `GET /diseases?cropId=<A>` | Thẻ `featured` đúng bằng `{id, name, crop: {id, code, name}, severity, summary, coverImageUrl, trending}`, không có trường khác (không số lượt, không dữ liệu người dùng); `coverImageUrl` là URL ảnh `sort_order` 0; `trendOld` giữ nguyên URL ngoài; `newest` `coverImageUrl: null` | `e2e: library.e2e-spec.ts › "thẻ tin đủ trường BR-02; ảnh bìa là sort_order nhỏ nhất, ảnh ngoài giữ nguyên (BR-08, TD-14)"` |
| TC-LIB-007 | Lọc theo loại cây | API | Cao | US-02, BR-05 | Dữ liệu E2E | `cropId` = A; = B | 1. `GET /diseases?cropId=<A>` 2. `GET /diseases?cropId=<B>` | (1) `total: 6`, mọi `crop.id` = A; (2) `total: 1`, chỉ `otherCrop` | Mới: e2e (bước 1 đã có trong TC-LIB-003) |
| TC-LIB-008 | Loại cây bị ẩn hoặc không tồn tại | API | Trung bình | BR-01, BR-05; catalog BR-12 | Dữ liệu E2E | `cropId` = H (có bệnh công khai `inHiddenCrop`); `999999999` | 1. `GET /diseases?cropId=…` từng giá trị | 200, `items: []`, `total: 0`, không báo lỗi | `e2e: library.e2e-spec.ts › "loại cây bị ẩn hoặc không tồn tại: rỗng, không báo lỗi"` |
| TC-LIB-009 | Phân trang | API | Cao | US-02, TD-05 | Dữ liệu E2E | `page=2&pageSize=2` | 1. `GET /diseases?cropId=<A>&page=2&pageSize=2` | `page: 2`, `pageSize: 2`, `total: 6`; `items` = phần tử thứ 3, 4 của TC-LIB-003 (`trendOld`, `newest`) | `e2e: library.e2e-spec.ts › "phân trang: trang 2 cỡ 2, total không đổi"` |
| TC-LIB-010 | Trang vượt quá số trang | API | Trung bình | US-02, TD-05 | Dữ liệu E2E | `page=4&pageSize=2`; `page=9007199254740991` | 1. `GET /diseases?cropId=<A>&…` từng giá trị | 200; `items: []`; `total: 6`; `page` trả đúng giá trị gửi | Mới: e2e |
| TC-LIB-011 | Mặc định và biên cỡ trang | API | Trung bình | US-02, TD-05, OQ-37 | — | Không gửi `page`, `pageSize`; `pageSize` = 50, 51, 0 | 1. `GET /diseases` với từng giá trị | Mặc định `page: 1`, `pageSize: 20`; 50 → 200, `pageSize: 50`; 51 và 0 → 400 `VALIDATION_ERROR`, "Dữ liệu không hợp lệ", `errors[].field` = `pageSize` | `unit: library.dto.spec.ts › "mặc định trang 1, 20 thẻ, không lọc"` + `› "biên cỡ trang: 50 hợp lệ, 51 và 0 không hợp lệ"`; `e2e: library.e2e-spec.ts › "tham số sai %s: 400 VALIDATION_ERROR"` (`pageSize=51`) |
| TC-LIB-012 | Tìm theo tên: không phân biệt hoa thường; `%`, `_` là chữ thường | API | Cao | US-02, BR-05 | Dữ liệu E2E; `newest` tên "… Bệnh 100% mới" | `q` = "BỆNH 100% MỚI"; "%"; "_" | 1. `GET /diseases?cropId=<A>&q=…` từng giá trị | "BỆNH 100% MỚI" và "%": chỉ `newest`; "_": `total: 0` (không khớp mọi tên) | `e2e: library.e2e-spec.ts › "tìm theo tên không phân biệt hoa thường; % là ký tự thường, không phải ký tự đại diện"` |
| TC-LIB-013 | Tìm có dấu, chữ hoa Unicode, không dấu | API | Trung bình | BR-05; api N1; `specs_i18n` BR-12 | Dữ liệu thật | `q` = "mốc sương"; "MỐC SƯƠNG"; "moc suong" | 1. `GET /diseases?q=…` từng giá trị | "mốc sương", "MỐC SƯƠNG": đúng 2 bệnh "Mốc sương trên cà chua", "Mốc sương trên khoai tây"; "moc suong": `total: 0` (phải gõ đúng dấu, N1) | Mới: e2e |
| TC-LIB-014 | Tìm kết hợp lọc loại cây | API | Trung bình | US-02, BR-05 | Dữ liệu thật | `cropId` của Cà chua; `q` = "mốc sương" | 1. `GET /diseases?cropId=<Cà chua>&q=mốc sương` | `total: 1`, chỉ "Mốc sương trên cà chua" | Mới: e2e |
| TC-LIB-015 | Ô tìm rỗng hoặc chỉ khoảng trắng | API | Trung bình | BR-05 | Dữ liệu thật | `q=`; `q` 3 dấu cách; `q` 150 dấu cách | 1. `GET /diseases` không có `q` 2. Gọi lại với từng giá trị | Mọi lần 200, `total` và `items` bằng bước 1 (không lọc); 150 dấu cách không báo 400 | Mới: e2e (DTO đã có `unit: library.dto.spec.ts › "ô tìm chỉ có khoảng trắng thành chuỗi rỗng (bỏ qua khi lọc)"`) |
| TC-LIB-016 | Biên độ dài ô tìm | API | Trung bình | BR-05, OQ-37 | — | `q` = 100 chữ "a"; 100 chữ "ố"; 101 chữ "a" | 1. `GET /diseases?q=…` từng giá trị | 100 ký tự → 200; 101 → 400 `VALIDATION_ERROR`, "Dữ liệu không hợp lệ", `errors[].field` = `q` | `unit: library.dto.spec.ts › "biên ô tìm: 100 ký tự hợp lệ, 101 không hợp lệ"`; `e2e: library.e2e-spec.ts › "tham số sai %s: 400 VALIDATION_ERROR"`; giá trị "ố": Mới: e2e |
| TC-LIB-017 | Không có bệnh phù hợp | API | Trung bình | BR-11 | Dữ liệu E2E | `q` = "không có bệnh này" | 1. `GET /diseases?cropId=<A>&q=…` | 200, `items: []`, `total: 0` | `e2e: library.e2e-spec.ts › "BR-11: không có bệnh phù hợp thì danh sách rỗng, total 0"` |
| TC-LIB-018 | Tham số lọc sai định dạng | API | Trung bình | BR-05, TD-05 | — | `cropId` = abc, 0, 1.5; `page` = 0, -1; `q=a&q=b`; `page=1&page=2` | 1. `GET /diseases?…` từng giá trị | 400 `VALIDATION_ERROR`, "Dữ liệu không hợp lệ", `errors[].field` đúng tên tham số | `e2e: library.e2e-spec.ts › "tham số sai %s: 400 VALIDATION_ERROR"` (`cropId=abc`, `page=0`); `unit: library.dto.spec.ts › "%s = %s không hợp lệ"` + `› "tham số lặp lại (mảng) không hợp lệ"` |
| TC-LIB-019 | Lời gọi của trang chủ: 4 thẻ, cùng thứ tự "Xem tất cả" | API | Cao | BR-03, BR-12, BR-15 | Dữ liệu thật | — | 1. `GET /diseases?page=1&pageSize=4` 2. `GET /diseases?page=1&pageSize=20` | (1) đúng 4 `items`, trùng 4 phần tử đầu của (2); `total` bằng nhau và bằng số bệnh công khai | Mới: e2e |

### API L3 `GET /diseases/:id`

| Mã | Tên | Loại | Ưu tiên | Truy vết | Tiền điều kiện | Dữ liệu | Các bước | Kết quả mong đợi | Kiểm bằng |
|---|---|---|---|---|---|---|---|---|---|
| TC-LIB-020 | Chi tiết đủ trường BR-06, không lộ trường nội bộ | API | Cao | US-03, BR-06, BR-08, DC-04, LIB-02, DIAG-05 | Dữ liệu E2E | `featured`: 2 ảnh, `causes` NULL | 1. `GET /diseases/<featured>` | 200; có `name`, `pathogen`, `pathogenGroup: "FUNGUS"`, `crop`, `severity`, `summary`, `symptoms`, `causes: null`, `prevention`, `treatment`; `images` = [ảnh `sort_order` 0 "Ảnh bìa", ảnh `sort_order` 1 "Ảnh sau"]; không có `status`, `isFeatured`, `recheckDays`, `publishedAt`, `sourceRefs` | `e2e: library.e2e-spec.ts › "đủ trường BR-06, ảnh theo sort_order, không lộ trường nội bộ"` |
| TC-LIB-021 | Bệnh liên quan: cùng loại cây trước, mới công khai trước, tối đa 4 | API | Cao | BR-07, OQ-37 | Dữ liệu E2E | Cây A có 5 bệnh công khai khác `featured`; `draft`, `hidden` cùng cây | 1. `GET /diseases/<featured>` | `related` = `newest`, `lowProb`, `stale`, `trendDeleted` (4 mục); không có chính nó, `draft`, `hidden`; `trendDeleted` có `trending: true` | `e2e: library.e2e-spec.ts › "BR-07: bệnh liên quan cùng loại cây xếp trước, mới công khai trước, tối đa 4"` |
| TC-LIB-022 | Bệnh liên quan khác loại cây khi cùng nhóm tác nhân | API | Cao | BR-07 | Dữ liệu E2E | `otherCrop` (cây B, `PHYSIOLOGICAL`), `stale` (cây A, `PHYSIOLOGICAL`), `featured` (cây A, `FUNGUS`) | 1. `GET /diseases/<otherCrop>` | `related` có `stale`; không có `featured`, không có `otherCrop` | `e2e: library.e2e-spec.ts › "BR-07: bệnh liên quan khác loại cây khi cùng nhóm tác nhân; không gồm bệnh khác nhóm"` |
| TC-LIB-023 | Không có bệnh liên quan | API | Thấp | BR-07 | Loại cây test C chỉ có 1 bệnh công khai, nhóm tác nhân không bệnh hiển thị nào khác dùng | — | 1. `GET /diseases/<bệnh của C>` | 200, `related: []` | Mới: e2e |
| TC-LIB-024 | Bệnh nháp, bị ẩn, thuộc loại cây ẩn không xem được | API | Cao | BR-01; catalog BR-12 | Dữ liệu E2E | `draft`, `hidden`, `inHiddenCrop` | 1. `GET /diseases/<id>` từng bệnh | 404, body đúng `{statusCode: 404, code: "DISEASE_NOT_FOUND", message: "Không tìm thấy dữ liệu"}` | `e2e: library.e2e-spec.ts › "BR-01: bệnh %s không xem được, 404"` |
| TC-LIB-025 | `id` không tồn tại hoặc sai định dạng | API | Trung bình | BR-01, TD-05 | — | `999999999999`; `abc`, `0`, `-3`, `2.5`, `99999999999999999999` | 1. `GET /diseases/<id>` từng giá trị | `999999999999` → 404 `DISEASE_NOT_FOUND`, "Không tìm thấy dữ liệu"; còn lại → 400 `VALIDATION_ERROR`, `errors: [{field: "id", message: "Dữ liệu không hợp lệ"}]` | `e2e: library.e2e-spec.ts › "id không tồn tại: 404; id sai định dạng: 400"` + `unit: library.dto.spec.ts › "id = %s không hợp lệ"` (e2e chưa kiểm `code`, `message` của 404) |
| TC-LIB-026 | Bệnh bị ẩn vẫn còn trong lịch sử tra cứu | API | Trung bình | BR-01 (vế sau) | USER có 1 lượt `COMPLETED` `DISEASE` kết luận bệnh X (đang công khai); sau đó X chuyển sang `HIDDEN` (B5 của `catalog`) | — | 1. `GET /diseases` 2. `GET /diseases/<X>` 3. `GET /diagnoses` (H1) 4. `GET /diagnoses/<lượt>` (D2) | (1) không có X; (2) 404 `DISEASE_NOT_FOUND`; (3) vẫn có lượt, `disease.name` = tên X; (4) 200 | Mới: e2e |

### API phân quyền

| Mã | Tên | Loại | Ưu tiên | Truy vết | Tiền điều kiện | Dữ liệu | Các bước | Kết quả mong đợi | Kiểm bằng |
|---|---|---|---|---|---|---|---|---|---|
| TC-LIB-027 | Chưa đăng nhập gọi API thư viện | API | Cao | Specs mục 1 | Không gửi access token | `/crops`, `/diseases`, `/diseases/1` | 1. GET từng route | 401 `{statusCode: 401, code: "UNAUTHORIZED", message: "Vui lòng đăng nhập"}` | `e2e: library.e2e-spec.ts › "chưa đăng nhập gọi %s: 401"` |
| TC-LIB-028 | ADMIN dùng thư viện như USER, cũng không xem được bệnh nháp | API | Cao | Specs mục 1, OQ-22, BR-01 | Token ADMIN; Dữ liệu E2E | — | 1. `GET /diseases?cropId=<A>` 2. `GET /diseases/<featured>` 3. `GET /crops` 4. `GET /diseases/<draft>` | (1)–(3) 200, dữ liệu như USER; (4) 404 `DISEASE_NOT_FOUND` | `e2e: library.e2e-spec.ts › "ADMIN dùng được thư viện như USER"` (bước 3, 4: Mới: e2e) |

### Unit

| Mã | Tên | Loại | Ưu tiên | Truy vết | Tiền điều kiện | Dữ liệu | Các bước | Kết quả mong đợi | Kiểm bằng |
|---|---|---|---|---|---|---|---|---|---|
| TC-LIB-029 | Thoát `%`, `_`, `\` của ô tìm | Unit | Trung bình | BR-05 | — | "mốc sương"; `50%_a\b` | 1. `escapeLike(…)` từng giá trị | "mốc sương" giữ nguyên; `50%_a\b` → `50\%\_a\\b` | `unit: escape-like.spec.ts › "thoát %, _ và \\ để chỉ tìm đúng chữ người dùng gõ"` |
| TC-LIB-030 | "Đang phổ biến" lấy N, số ngày, ngưỡng từ cấu hình | Unit | Trung bình | BR-04, OQ-28, TD-24 | `DataSource` giả | `LIBRARY_TRENDING_DAYS=30`, `LIBRARY_TRENDING_LIMIT=3`, `AI_CONFIDENCE_THRESHOLD=0.6` | 1. `trendingDiseaseIds(now)` | Tham số `[now, 30, 3, 0.6]`; SQL có `p.rank_no = 1`, `result_type = 'DISEASE'`, `p.probability >= $4`, `LIMIT $3`, không có `deleted_at`; trả id dạng số đúng thứ tự | `unit: disease-trends.query.spec.ts › "truyền số ngày, N và ngưỡng từ cấu hình; trả id dạng số theo thứ tự truy vấn"` |

### UI S1 Trang chủ `/`

| Mã | Tên | Loại | Ưu tiên | Truy vết | Tiền điều kiện | Dữ liệu | Các bước | Kết quả mong đợi | Kiểm bằng |
|---|---|---|---|---|---|---|---|---|---|
| TC-LIB-031 | Khối giới thiệu và dòng số liệu | UI | Cao | US-05, BR-12, OQ-94 | Dữ liệu thật | — | 1. Mở `/` | Tag "Nhận diện bệnh qua ảnh lá"; `h1` "Chẩn đoán bệnh cây từ một tấm ảnh lá"; mô tả "Chọn loại cây, chụp hoặc tải ảnh lá có dấu hiệu bệnh. Hệ thống nhận diện bệnh, cho biết độ tin cậy và gợi ý hướng xử lý."; nút "Chẩn đoán ngay", "Xem bệnh cây hay gặp"; số liệu "7 loại cây", "26 bệnh trong thư viện", "Kết quả kèm độ tin cậy"; không có "Bạn đang trồng cây gì?", hàng chip loại cây, "Ví dụ kết quả", con số độ chính xác (%) | Mới: Playwright |
| TC-LIB-032 | Hai nút của khối giới thiệu | UI | Cao | US-05, BR-12 | — | — | 1. Bấm "Chẩn đoán ngay" 2. Quay lại `/`, bấm "Xem bệnh cây hay gặp" | (1) URL `/diagnose` (không có `cropId`); (2) URL `/library` | Mới: Playwright |
| TC-LIB-033 | "Cách hoạt động" luôn hiện | UI | Trung bình | BR-13 | (a) Dữ liệu thật; (b) Giả lập L2 `total: 0`; (c) Giả lập L2 lỗi 500 | — | 1. Mở `/` ở từng điều kiện | Cả ba: tiêu đề "Cách hoạt động" và 3 bước theo thứ tự "Chọn loại cây" / "Chọn đúng loại cây giúp kết quả chính xác hơn.", "Chụp hoặc tải ảnh lá" / "Một lá rõ nét, đủ sáng, trên nền đơn giản.", "Nhận kết quả và hướng xử lý" / "Lưu vào cây trồng của tôi để theo dõi tiếp." | Mới: Playwright |
| TC-LIB-034 | Chuyên mục "Bệnh cây hay gặp" 4 thẻ | UI + API | Cao | US-01, BR-02, BR-03, BR-04, BR-08, BR-15, LIB-01 | Dữ liệu thật | — | 1. Mở `/`, ghi lại response `GET /diseases?page=1&pageSize=4` | Tiêu đề "Bệnh cây hay gặp" + link "Xem tất cả"; đúng 4 thẻ, cùng thứ tự `items`; mỗi thẻ có ảnh (hoặc ảnh thay thế), tên bệnh, tên loại cây, mô tả ngắn, mức độ nguy hại; thẻ `trending: true` có tag "Đang phổ biến" trên ảnh, thẻ khác không có | Mới: Playwright |
| TC-LIB-035 | Bấm thẻ và "Xem tất cả" | UI | Trung bình | US-01, US-03 | Dữ liệu thật | — | 1. Bấm thẻ đầu 2. Quay lại, bấm "Xem tất cả" | (1) URL `/library/detail?id=<id thẻ>`, tiêu đề "Thông tin bệnh", đúng tên bệnh; (2) URL `/library` | Mới: Playwright |
| TC-LIB-036 | Chưa có bệnh công khai: ẩn chuyên mục | UI | Trung bình | BR-10, BR-12, BR-15 | Giả lập L2 `{items: [], page: 1, pageSize: 4, total: 0}` | — | 1. Mở `/` | Không có tiêu đề "Bệnh cây hay gặp", thẻ hay khung chờ của chuyên mục; khối giới thiệu và "Cách hoạt động" vẫn hiện; số liệu không có mục "… bệnh trong thư viện", vẫn có "7 loại cây" và "Kết quả kèm độ tin cậy" | Mới: Playwright |
| TC-LIB-037 | Trang chủ đang tải | UI | Thấp | US-01 | Giả lập L1, L2 trả chậm 3 giây | — | 1. Mở `/` | Trong lúc chờ: 4 thẻ khung chờ ở chuyên mục, khung chờ một dòng ở chỗ số liệu, "Kết quả kèm độ tin cậy" đã hiện; trả xong: thẻ thật thay khung chờ | Mới: Playwright |
| TC-LIB-038 | Trang chủ lỗi tải và "Thử lại" | UI | Trung bình | US-01, BR-12 | (a) Giả lập L2 lỗi 500 lần đầu, lần sau trả thật; (b) giả lập L1 lỗi 500 | — | 1. Mở `/` ở (a) 2. Bấm "Thử lại" 3. Mở `/` ở (b) | (1) Chỗ chuyên mục hiện "Đã có lỗi xảy ra, vui lòng thử lại sau" + nút "Thử lại"; số liệu bỏ mục số bệnh, còn "7 loại cây", "Kết quả kèm độ tin cậy"; (2) 4 thẻ hiện; (3) số liệu bỏ mục "… loại cây", chuyên mục 4 thẻ bình thường | Mới: Playwright |
| TC-LIB-039 | Trang chủ mất mạng | UI | Trung bình | US-01 | Đã tải xong `/` | — | 1. `context.setOffline(true)` | Thanh "Đang ngoại tuyến." ở đầu màn; khối giới thiệu, "Cách hoạt động", 4 thẻ đã tải vẫn hiện | Mới: Playwright |
| TC-LIB-040 | Trang chủ chỉ đọc dữ liệu danh mục, không có khối cá nhân | UI + API | Trung bình | US-05, BR-12, BR-14 (bỏ), specs mục 1, 4 | Ghi lại mọi request tới `/api/v1` | — | 1. Mở `/`, chờ tải xong | Request dữ liệu của trang chỉ có `GET /crops` và `GET /diseases?page=1&pageSize=4`; không có request `/diagnoses`, `/plants`; không có khối "Tra cứu gần đây", "Cây cần theo dõi" | Mới: Playwright |

### UI S2 Bệnh cây hay gặp `/library`

| Mã | Tên | Loại | Ưu tiên | Truy vết | Tiền điều kiện | Dữ liệu | Các bước | Kết quả mong đợi | Kiểm bằng |
|---|---|---|---|---|---|---|---|---|---|
| TC-LIB-041 | Danh sách và "Xem thêm" | UI + API | Cao | US-02, BR-01, BR-03, LIB-01 | Dữ liệu thật (26 bệnh) | — | 1. Mở `/library` 2. Bấm "Xem thêm" | (1) Tiêu đề "Bệnh cây hay gặp"; ô tìm (nhãn ẩn "Tìm theo tên bệnh"); chip "Tất cả" đang chọn + chip "Chọn loại cây"; 20 thẻ đúng thứ tự `GET /diseases?page=1&pageSize=20`; có nút "Xem thêm"; (2) đủ 26 thẻ, không trùng; nút "Xem thêm" biến mất | Mới: Playwright |
| TC-LIB-042 | Lọc theo loại cây | UI | Cao | US-02, BR-05 | Dữ liệu thật | — | 1. Bấm chip "Chọn loại cây" 2. Chọn "Cà chua" 3. Bấm "Tất cả" | (1) Danh sách đúng 7 loại theo thứ tự Lúa, Ngô, Cà chua, Ớt chuông, Khoai tây, Táo, Nho; (2) URL `/library?crop=<id Cà chua>`; chip sổ hiện "Cà chua" ở trạng thái chọn; 9 thẻ, thẻ nào cũng ghi "Cà chua"; không có "Xem thêm"; (3) URL `/library`, lại 20 thẻ + "Xem thêm" | Mới: Playwright |
| TC-LIB-043 | Tìm theo tên | UI | Cao | US-02, BR-05; `specs_i18n` BR-12 | Dữ liệu thật | "mốc sương" | 1. Gõ "mốc sương" 2. Chọn loại cây "Cà chua" 3. Bấm nút xoá ô tìm (tooltip "Xoá nội dung tìm kiếm") | (1) Chỉ 1 request L2 gửi sau khi ngừng gõ khoảng 300 ms; URL có `q=mốc sương`; 2 thẻ "Mốc sương trên cà chua", "Mốc sương trên khoai tây"; (2) 1 thẻ "Mốc sương trên cà chua", URL có cả `crop` và `q`; (3) ô tìm trống, URL còn `crop`, 9 thẻ Cà chua | Mới: Playwright |
| TC-LIB-044 | Không tìm thấy bệnh phù hợp | UI | Trung bình | BR-11 | Dữ liệu thật | "xyz không có"; "%"; "_" | 1. Gõ từng giá trị 2. Bấm nút trên thẻ rỗng | (1) Thẻ rỗng "Không tìm thấy bệnh phù hợp" + nút "Chẩn đoán bằng hình ảnh"; không có nút "Xem thêm"; (2) URL `/diagnose` | Mới: Playwright |
| TC-LIB-045 | Ô tìm: chữ hoa, không dấu, khoảng trắng, quá dài | UI | Trung bình | BR-05, OQ-37; api N1 | Dữ liệu thật | "MỐC SƯƠNG"; "moc suong"; 3 dấu cách; dán 150 ký tự; mở thẳng `/library?q=<120 chữ "a">` | 1. Nhập hoặc mở từng giá trị | "MỐC SƯƠNG": 2 thẻ như TC-LIB-043; "moc suong": "Không tìm thấy bệnh phù hợp"; 3 dấu cách: URL không có `q`, đủ danh sách như TC-LIB-041; 150 ký tự: ô chỉ nhận 100 ký tự; URL 120 ký tự: không hiện lỗi, tìm theo 100 ký tự đầu ("Không tìm thấy bệnh phù hợp") | Mới: Playwright |
| TC-LIB-046 | Giữ bộ lọc khi quay lại từ chi tiết | UI | Trung bình | US-02, US-03 | Dữ liệu thật | Cà chua + "đốm" | 1. Ở `/library` chọn "Cà chua", gõ "đốm" 2. Bấm thẻ đầu 3. Bấm nút quay lại trên thanh trên 4. Lặp 1–2, rồi Back của trình duyệt | (2) URL `/library/detail?id=…`; (3), (4) về `/library?crop=…&q=đốm`, ô tìm "đốm", chip "Cà chua", cùng danh sách như bước 1 | Mới: Playwright |
| TC-LIB-047 | S2 đang tải | UI | Thấp | US-02 | Giả lập L1, L2 trả chậm 3 giây | — | 1. Mở `/library` 2. Bấm "Xem thêm" 3. Chọn loại cây "Lúa" | (1) 4 thẻ khung chờ trong lưới; khung chờ ở chỗ chip khi L1 chưa trả; (2) nút "Xem thêm" ở trạng thái đang xử lý; (3) lưới cũ mờ đi (`aria-busy="true"`), ô tìm và chip vẫn bấm được | Mới: Playwright |
| TC-LIB-048 | S2 lỗi tải trang đầu và lỗi "Xem thêm" | UI | Trung bình | US-02 | (a) Giả lập L2 trang 1 lỗi 500 lần đầu; (b) giả lập L2 trang 2 lỗi 500 | — | 1. Mở `/library` ở (a) 2. Bấm "Thử lại" 3. Ở (b) bấm "Xem thêm" | (1) "Đã có lỗi xảy ra, vui lòng thử lại sau" + "Thử lại" thay chỗ lưới; ô tìm và chip vẫn hiện; (2) 20 thẻ; (3) toast lỗi "Đã có lỗi xảy ra, vui lòng thử lại sau", không tự ẩn; 20 thẻ cũ giữ nguyên | Mới: Playwright |
| TC-LIB-049 | S2 mất mạng | UI | Trung bình | US-02 | Đã tải `/library` | — | 1. `context.setOffline(true)` 2. Gõ "lúa" | (1) Thanh "Đang ngoại tuyến."; thẻ đã tải vẫn hiện; (2) chỗ lưới hiện câu lỗi kết nối "Không kết nối được máy chủ. Kiểm tra mạng và thử lại." (`CLIENT_ERRORS`, không có trong specs) + "Thử lại"; ô tìm, chip vẫn hiện | Mới: Playwright |

### UI S3 Chi tiết bệnh `/library/detail?id=`

| Mã | Tên | Loại | Ưu tiên | Truy vết | Tiền điều kiện | Dữ liệu | Các bước | Kết quả mong đợi | Kiểm bằng |
|---|---|---|---|---|---|---|---|---|---|
| TC-LIB-050 | Chi tiết đủ nội dung BR-06 | UI + API | Cao | US-03, BR-06, DC-04, LIB-02, DIAG-05; OQ-95, OQ-121 | Dữ liệu thật | "Mốc sương trên cà chua" | 1. Mở chi tiết, ghi lại response L3 | Breadcrumb "Bệnh cây hay gặp › Thông tin bệnh"; tiêu đề "Thông tin bệnh"; ảnh minh hoạ, dưới ảnh có dòng chú thích nhỏ đúng `caption` của ảnh, không có tác giả hay giấy phép (OQ-95, OQ-121); tên "Mốc sương trên cà chua"; "Tác nhân gây bệnh: Phytophthora infestans (oomycete)"; mô tả ngắn; 4 mục "Triệu chứng nhận biết", "Nguyên nhân và điều kiện phát sinh", "Biện pháp phòng ngừa", "Biện pháp xử lý" khớp L3, giữ xuống dòng; "Loại cây: Cà chua", "Nhóm tác nhân: Nấm noãn", "Mức độ nguy hại: Nguy hại cao"; câu "Nội dung chỉ mang tính tham khảo."; không có chữ "Nguồn tham khảo" | Mới: Playwright |
| TC-LIB-051 | Mức độ nguy hại bằng màu và chữ | UI | Trung bình | BR-06, specs mục 5 | Dữ liệu thật | LOW "Cháy lá dạng vằn trên lúa (leaf scald)"; MEDIUM "Sọc lá vi khuẩn trên lúa"; HIGH "Mốc sương trên cà chua" | 1. Mở chi tiết từng bệnh 2. Xem thẻ 3 bệnh ở `/library` | Chữ "Nguy hại thấp", "Nguy hại trung bình", "Nguy hại cao" với tông `info`, `warning`, `danger` (3 màu nền khác nhau), ở trên ảnh, hàng "Mức độ nguy hại" và trên thẻ | Mới: Playwright |
| TC-LIB-052 | Mục nội dung trống thì ẩn | UI | Trung bình | BR-06 | Giả lập L3 có `causes: null`, `prevention: null`, `pathogen: null` | — | 1. Mở chi tiết | Chỉ còn "Triệu chứng nhận biết", "Biện pháp xử lý"; không có tiêu đề "Nguyên nhân và điều kiện phát sinh", "Biện pháp phòng ngừa"; không có dòng "Tác nhân gây bệnh" | Mới: Playwright |
| TC-LIB-053 | Ảnh minh hoạ: ảnh bìa, nhiều ảnh, không có ảnh | UI | Trung bình | BR-06, BR-08; OQ-95 | (a) Giả lập L3 có 3 ảnh; (b) dữ liệu thật "Cháy lá dạng vằn trên lúa (leaf scald)" (không có ảnh) | — | 1. Mở chi tiết (a), bấm ảnh nhỏ thứ 2 2. Mở chi tiết (b) 3. Tìm bệnh (b) ở `/library` | (1) Ảnh lớn ban đầu là `images[0]`; dải 3 ảnh nhỏ, ảnh đang chọn có viền (`aria-pressed="true"`); bấm thì ảnh lớn đổi sang `images[1]`, dòng chú thích dưới ảnh đổi theo (OQ-95); (2) ảnh thay thế, không có dải ảnh nhỏ; (3) thẻ dùng ảnh thay thế | Mới: Playwright |
| TC-LIB-054 | Các bệnh liên quan | UI + API | Cao | BR-07, BR-04 | Dữ liệu thật | "Đốm vi khuẩn trên ớt chuông" (bệnh duy nhất của Ớt chuông, nhóm Vi khuẩn) | 1. Mở chi tiết 2. Bấm mục đầu của "Các bệnh liên quan" | (1) Card "Các bệnh liên quan" đúng 2 mục theo `related` của L3: "Sọc lá vi khuẩn trên lúa", "Đốm vi khuẩn trên cà chua"; mỗi mục có ảnh, tên, loại cây, mô tả, tag "Đang phổ biến" nếu `trending: true`; (2) URL đổi sang `?id=` của "Sọc lá vi khuẩn trên lúa", nội dung đổi theo | Mới: Playwright |
| TC-LIB-055 | Không có bệnh liên quan thì ẩn card | UI | Thấp | BR-07 | Giả lập L3 `related: []` | — | 1. Mở chi tiết ở 1440 và 390 | Không có card "Các bệnh liên quan" ở cả hai khổ | Mới: Playwright |
| TC-LIB-056 | "Chẩn đoán cây của bạn" | UI | Cao | US-04, BR-09 | Dữ liệu thật | "Mốc sương trên cà chua" | 1. Ở 1440 bấm "Chẩn đoán cây của bạn" 2. Ở 390 cuộn hết trang, bấm nút | (1) URL `/diagnose?cropId=<id Cà chua>`; (2) nút dính đáy, nằm trên dock; cuộn hết vẫn đọc được "Nội dung chỉ mang tính tham khảo." (nút không che); bấm ra cùng URL | Mới: Playwright |
| TC-LIB-057 | `?id=` không tồn tại, sai, hoặc bệnh đã bị ẩn | UI | Cao | BR-01 | (d) Giả lập L3 trả 404 `DISEASE_NOT_FOUND` (bệnh vừa bị ẩn) | (a) `?id=999999999`; (b) `?id=abc`, `?id=0`, không có `id`; (d) id bất kỳ | 1. Mở `/library/detail` với từng giá trị 2. Bấm "Xem tất cả" | (1) Thẻ rỗng "Không tìm thấy dữ liệu" + nút "Xem tất cả"; với (b) không gửi request `/diseases/…`; (2) URL `/library` | Mới: Playwright |
| TC-LIB-058 | Nút quay lại của chi tiết | UI | Thấp | US-03 | Dữ liệu thật | — | 1. Mở thẳng `/library/detail?id=<id>` ở tab mới, bấm nút quay lại (tooltip "Quay lại") 2. Từ `/` bấm thẻ, rồi bấm nút quay lại | (1) Về `/library`; (2) về `/` | Mới: Playwright |
| TC-LIB-059 | Chi tiết đang tải, lỗi, mất mạng | UI | Trung bình | US-03 | (a) Giả lập L3 chậm 3 giây; (b) giả lập L3 lỗi 500 lần đầu | — | 1. Mở chi tiết ở (a) 2. Mở chi tiết ở (b), bấm "Thử lại" 3. Đang xem chi tiết, `context.setOffline(true)` | (1) Khung chờ đúng hình: ảnh 16:9, card tên, card nội dung; ở 1440 có card thông tin bên phải; (2) "Đã có lỗi xảy ra, vui lòng thử lại sau" + "Thử lại", bấm thì hiện nội dung; (3) "Đang ngoại tuyến.", nội dung đã tải vẫn hiện | Mới: Playwright |

### UI chung và phân quyền

| Mã | Tên | Loại | Ưu tiên | Truy vết | Tiền điều kiện | Dữ liệu | Các bước | Kết quả mong đợi | Kiểm bằng |
|---|---|---|---|---|---|---|---|---|---|
| TC-LIB-060 | Ba màn không tràn ngang, đúng số cột | UI | Thấp | Specs mục 5, OQ-39 | Dữ liệu thật. Lỗi đã biết: trang chủ tràn ở 360, mới sửa trên `mobile-pwa` (`web_test_plan.md` 6.1) | Khổ 1440, 390, 360 | 1. Mở `/`, `/library`, chi tiết "Mốc sương trên cà chua" ở từng khổ | `scrollWidth` của trang ≤ bề rộng khung nhìn ở mọi khổ; `/library`: 4 cột ở 1440, 1 cột ở 390; chi tiết: 2 cột (nội dung + card thông tin) ở 1440, 1 cột ở 390; dưới 768 hai nút ở trang chủ rộng hết; dock không che nút cuối trang | Mới: Playwright |
| TC-LIB-061 | Chưa đăng nhập mở các màn thư viện | UI | Cao | Specs mục 1 | Trình duyệt chưa đăng nhập | `/`; `/library?crop=3`; `/library/detail?id=12` | 1. Mở từng URL | Chuyển tới màn đăng nhập (`/login…`), không thấy dữ liệu thư viện | Mới: Playwright (`/` đã có ở `frontend/e2e/smoke.spec.ts › "chưa đăng nhập mở trang chủ thì về màn đăng nhập"`) |
| TC-LIB-062 | ADMIN xem trang chủ, thư viện, chi tiết như USER | UI | Cao | Specs mục 1, OQ-22 | Đăng nhập ADMIN | — | 1. Mở `/` 2. `/library` 3. Chi tiết "Mốc sương trên cà chua" | Cả ba màn hiện như TC-LIB-031, 041, 050; không có màn "không có quyền" | Mới: Playwright |

## Chỗ lệch tìm thấy ở W1 và cách xử lý

| Mã | Tóm tắt | Ca liên quan | Xử lý (Dương chốt 05/12) |
|---|---|---|---|
| LỆCH-1 | `api_disease_library.md` L2 và `database_design` Q3 ghi tìm trong `name`; code tìm cả `name_en` (theo `specs_i18n` BR-12) | 013, 043 | Sửa `api_`, `database_design_` theo `specs_i18n` BR-12 |
| LỆCH-2 | `api_disease_library.md` còn số cũ: bảng "Quyết định đã áp" ghi trang chủ 6 thẻ (specs BR-15, code: 4); N3 "6 bệnh mẫu" (nay 26 bệnh thật); `database_design` Q1 "bảng 5 dòng" | 019, 034 | Sửa số liệu cũ trong `api_`, `database_design_` |
| LỆCH-3 | Specs mục 5 ghi trang chủ "hướng C", mục 1 và US-05 ghi hướng A (code làm hướng A, chú thích code còn ghi C) | 031 | Sửa specs mục 5 và chú thích code: hướng A |
| LỆCH-4 | `design_system/screens/disease_library.md` chưa cập nhật hết theo v2.1: checklist "S1 chỉ có Primary ở trạng thái rỗng", "tối đa 1 loại tag nổi bật" (hero có thêm tag nổi bật), luồng "S1 rỗng", bảng thành phần ghi "BR-14 nay 7 loại cây" | 031, 034 | **OQ-94**: chấp nhận hai loại tag nổi bật; phần còn lại sửa screens |
| LỆCH-5 | OQ-73: ghi công ảnh CC nằm trong `caption`, nhưng giao diện không hiện `caption` (chỉ dùng làm `alt`) | 050, 053 | **OQ-95**: hiện dòng chú thích dưới ảnh chính, sửa code ở W2. Ca 050, 053 đã sửa theo. 16/12: chú thích không còn nguồn ảnh (OQ-121) |
