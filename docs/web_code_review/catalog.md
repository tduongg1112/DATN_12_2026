# W2 · `/review-code` · `catalog` (quản lý loại cây, bệnh, nhãn mô hình)

Ngày 05/12/2026 · nhánh `tduong-dev` · review toàn bộ code của feature, không chỉ diff. Không sửa file nào trong repo.

**Phạm vi đã đọc**
- Backend: `backend/src/modules/catalog/admin/**`, `catalog/model-label.service.ts`, `catalog/crop.service.ts`, `catalog/entities/**`, `catalog/catalog.module.ts`, `admin/catalog-upload.interceptor.ts`, `common/storage/image-upload.interceptor.ts`, `common/storage/image-validation.ts`, `diagnosis/labels/**` (M1/M2 theo TD-31), `diagnosis/ai/*` (phần `getLabels`), các migration của 4 bảng.
- Frontend: `frontend/app/admin/catalog/**`, `frontend/components/catalog/**`, `frontend/lib/catalog/**`, `frontend/lib/api/catalog.ts`, `frontend/lib/types/catalog.ts`, `frontend/lib/device/image.ts`, `components/ds/image-picker.tsx`.
- Test: `backend/test/catalog.e2e-spec.ts`, các unit spec trong `catalog/**` và `diagnosis/labels/**`.

**Đã chạy (chỉ đọc)**
- `npx vitest run` trên `src/modules/catalog`, `src/modules/diagnosis/labels` và `src/common/storage`: 9 file, 68 test, đều pass.
- `npx tsc --noEmit` ở frontend: exit 0.
- Không chạy e2e backend, build hay migration. Không gọi M2. Bỏ qua SQL vì tên CSDL thật nằm trong `.env`: giá trị mặc định `da_2026` trong docker-compose không tồn tại.

**Tổng hợp:** 0 Chặn · 4 Quan trọng · 15 Nhỏ · 3 nghi vấn W1 không phải lỗi.

---

## A. Nghi vấn W1

| # | Nghi vấn | Kết luận | Mức | file:dòng | Lý do |
|---|---|---|---|---|---|
| A1 | Ẩn/hiện khi đang lọc làm trang vượt số trang ("21–20 trên 20") | Đúng lỗi | Nhỏ | `frontend/components/catalog/disease-list-view.tsx:134-150`, `:181-182`, `:208` | `toggle` chỉ gọi `reload()` với cùng `page`. **Kịch bản:** lọc "Công khai", có 21 bệnh, đang ở trang 2 (chỉ 1 bệnh) rồi bấm "Ẩn". Kết quả trả về `total=20`, `items=[]`. Vì `total > pageSize` là false nên mất thanh phân trang (`:208`). Không vào nhánh rỗng vì total>0, nên thẻ danh sách trống và admin không quay lại được trang 1 (chỉ còn cách đổi bộ lọc). Nếu 41→40 thì hiện "Hiển thị 41–40 trên 40" (`:181-182`). **Sửa:** sau khi tải lại, nếu `items.length === 0 && total > 0 && page > 1` thì `setPage(Math.ceil(total / pageSize))`. |
| A2 | B4 đọc ảnh cũ ngoài khoá, mất ảnh khi có yêu cầu đồng thời | Không phải lỗi | — | `backend/src/modules/catalog/admin/admin-diseases.service.ts:244-248`, `:436-469` | `existingIds` đọc ngoài khoá chỉ dùng để kiểm cú pháp `imageLayout`. `syncImages` đọc lại `current` trong transaction, sau khi khoá dòng bệnh (`pessimistic_write`, `:253-259`). **Hai PUT song song:** bản sau ghi đè bản trước (last-writer-wins của PUT cả form, giống các trường chữ). Ảnh bị bỏ được xoá cả dòng lẫn tệp (`removedKeys`). Nếu id ảnh đã bị bản trước xoá thì `update` ảnh hưởng 0 dòng. Không có dòng treo hay tệp mồ côi, và response trả đúng trạng thái thật. Có thể cải thiện (không bắt buộc): kiểm id trong layout với `current` bên trong khoá và trả 409 nếu lệch. |
| A3 | B6: tệp mồ côi | Đúng lỗi | Nhỏ | `admin-diseases.service.ts:349-355` | `imageKeys` đọc **trước** transaction và không khoá. **Kịch bản:** B4 thêm ảnh mới và commit đúng lúc B6 đã đọc khoá ảnh nhưng chưa xoá. CASCADE xoá dòng `disease_images` mới, nhưng tệp của nó không có trong `imageKeys` nên nằm mãi trong `uploads/diseases`. **Sửa:** trong transaction, `SELECT … FOR UPDATE` dòng bệnh rồi mới đọc `image_url`, sau commit mới xoá tệp. |
| A4 | Tên trùng khác hoa thường đều qua khi gửi song song | Đúng lỗi | Nhỏ | `admin-diseases.service.ts:388-400` (cả `admin-crops.service.ts:240-256`) | `assertNameFree` là một `SELECT … LOWER(name)` không khoá. UNIQUE `uq_diseases_crop_name` của CSDL phân biệt hoa thường. **Kịch bản:** hai tab cùng gửi B3 "Đốm lá" và "đốm lá" cho một loại cây. Cả hai qua bước kiểm và cả hai được chèn, trái OQ-60 và BR-05. Loại cây cũng vậy với `name`/`code`. **Sửa:** `SELECT pg_advisory_xact_lock(hashtext('disease-name:' \|\| cropId))` trước khi kiểm, hoặc khoá dòng `crops` `FOR NO KEY UPDATE`, hoặc thêm unique index trên `(crop_id, LOWER(name))` (cần migration và cập nhật data_model). |
| A5 | Bệnh nháp đã có dữ liệu không xoá được mà cũng không ẩn được | Đúng lỗi (khoảng trống specs) | Nhỏ | `admin-diseases.service.ts:330-331`, `:348-379`; `catalog/model-label.service.ts` (`findActiveByCodes` không lọc theo trạng thái bệnh) | Nhãn đang bật của bệnh DRAFT vẫn được dùng để ghi `diagnosis_predictions`. B6 trả 409 kèm câu "…Bạn có thể ẩn bệnh", nhưng B5 tính `from = status==='HIDDEN' ? 'PUBLISHED' : 'HIDDEN'`, nên DRAFT→HIDDEN bị 400, và UI không có nút "Ẩn" cho bản nháp. Chính e2e B6 dùng bệnh DRAFT cho ca 409. Cách lách duy nhất là "Công khai" rồi "Ẩn", mà công khai thì phải điền đủ nội dung và sẽ lộ ra cho nông dân. Code khớp máy trạng thái OQ-54, nên chỗ hở nằm ở specs. **Cần OQ mới:** (a) cho DRAFT→HIDDEN, hoặc (b) B6 dùng câu khác cho bản nháp, hoặc (c) chẩn đoán bỏ qua nhãn của bệnh DRAFT. Nâng lên Quan trọng nếu Dương coi đây là luồng ngoại lệ hỏng. |
| A6 | Upload giữ tới ~200 MB trong bộ nhớ mỗi request, không có throttler | Đúng lỗi | Nhỏ | `backend/src/modules/catalog/admin/catalog-upload.interceptor.ts:21-32`; `common/storage/image-upload.interceptor.ts:26` | `memoryStorage`, giới hạn cứng `UPLOAD_HARD_LIMIT_BYTES` 20 MB × 10 tệp = 200 MB mỗi request. Mức Nhỏ vì guard JWT và Roles chạy trước interceptor, nên chỉ ADMIN mới làm multer đọc body. **Sửa:** giới hạn cứng bằng `STORAGE_MAX_BYTES` (10 MB). Throttler là việc chung (web_test_plan mục 4), không riêng `catalog`. |
| A7 | Gửi sai tên trường tệp thì câu lỗi gây hiểu nhầm | Đúng lỗi | Nhỏ | `catalog-upload.interceptor.ts:13-18`, `:28-31`, `:39-46` | `isTooManyFiles` khớp `/^(Too many files\|Unexpected file field)/`. B3/B4 gửi trường `image` (không có `s`) nhận "Tối đa 10 ảnh". C3 gửi `images` nhận câu JPG/PNG. Chỉ client ngoài UI mới gặp. **Sửa:** tách riêng `Unexpected file field - <tên>` và trả `VALIDATION_ERROR` có `errors[].field = <tên>`. |
| A8 | GIF đổi đuôi được nhận; nén không nhỏ hơn thì gửi ảnh gốc và nhận 400 | Đúng lỗi | **Quan trọng** (OQ-99) | `frontend/lib/device/image.ts:21-26`, `:77` | `validateImageFile` chỉ xem `file.type` (lấy theo đuôi tệp). **Kịch bản:** `gia.jpg` thật ra là GIF vẫn qua bước chọn ảnh. Canvas vẽ lại thành JPEG; nếu JPEG không nhỏ hơn thì `:77` trả tệp gốc (GIF), và tới lúc bấm Lưu backend mới trả 400. Ngược lại, tệp có `type` rỗng (một số trình duyệt Android, tệp không đuôi) bị từ chối oan. Trái OQ-99 (đã chốt: kiểm bằng chữ ký tệp, dùng chung cho cả 4 feature). Cách sửa ở mục C. |
| A9 | `model-label.service.ts:83` và `:128` sắp xếp không thống nhất | Đúng lỗi | Nhỏ | `backend/src/modules/catalog/model-label.service.ts:83`, `:128` | `:83` dùng `.sort()` (theo code unit), `:128` dùng `localeCompare`. Với mã có `_` và chữ hoa/thường lẫn nhau (`Ngo___Healthy` và `Ngo_dom_la`…), nhóm "trong mô hình" và nhóm "không còn trong mô hình" của M1 xếp theo hai thứ tự khác nhau. Chỉ ảnh hưởng hiển thị. **Sửa:** dùng chung một bộ so sánh. |
| A10 | Sửa mã loại cây tự do nên có thể làm sai `crop_code` gửi AI | Không phải lỗi | — | `backend/src/modules/catalog/admin/admin-crops.service.ts:177-185` | api_catalog C4 (✎) cho phép sửa mã (OQ-53/OQ-60), và form đã có câu nhắc. Sau khi làm OQ-92 nên thêm cảnh báo khi mã mới không có trong danh sách loại cây của mô hình (gợi ý, không phải lỗi). |
| A11 | Gán lại nhãn đã tắt nhưng đã có dự đoán thì đổi lịch sử, trái BR-09 | Không phải lỗi | — | `backend/src/modules/catalog/admin/label-assignment.ts:97-123` | Đây là thiết kế theo OQ-55: api_catalog.md:75 và :79 ghi rõ gán lại nhãn P sang bệnh khác thì các lượt cũ đổi theo, và TC-CAT-088 kỳ vọng đúng như vậy. BR-09 nói về **xoá** (khoá ngoại RESTRICT), không nói về gán lại. |
| A12 | e2e `:367-375` tên "C1 … đang ẩn" nhưng không có loại cây ẩn | Đúng lỗi | Nhỏ | `backend/test/catalog.e2e-spec.ts:367-375` | Test chỉ tìm loại cây vừa tạo (đang công khai), nên không chứng minh C1 trả loại cây `HIDDEN`. **Sửa:** tạo thêm một loại cây rồi C5 ẩn nó (hoặc chèn trực tiếp), sau đó kiểm cả hai có trong kết quả C1 với `status` đúng. |
| A13 | e2e `:288-291` chỉ kiểm 401 trên 1 route | Đúng lỗi | Nhỏ | `backend/test/catalog.e2e-spec.ts:288-291` | Ca 403 có `it.each` cho 14 route (`:260-286`), còn ca 401 chỉ có `GET /admin/crops` và không kiểm body. Một route lỡ gắn `@Public()` sẽ không bị phát hiện. **Sửa:** dùng lại bảng 14 route trong `it.each` cho 401, kiểm `code: 'UNAUTHORIZED'` và `message` theo TD-05. |

---

## B. Lỗi mới

Chỉ ghi lỗi đã kiểm trong code. Những gì cần chạy mới chắc nằm ở mục E. Không lặp các mục đồng bộ tài liệu đã có ở findings 2.2.

| Mức | file:dòng | Vấn đề | Quy tắc/tài liệu vi phạm | Cách sửa |
|---|---|---|---|---|
| Quan trọng | `frontend/components/catalog/disease-form.tsx:344-369` (cả `:296-317`, `:122-124`) | Khi `GET /admin/crops` lỗi (mạng, 500), chip loại cây ở form B3/B4 hiện Skeleton mãi: `crops.data ? … : <Skeleton>` không có nhánh `crops.error` và không có nút thử lại. **Kịch bản:** mở `/admin/catalog/diseases/new` lúc backend chập chờn. Không chọn được loại cây; bấm "Lưu" chỉ nhận câu bắt buộc ở trường loại cây; "Xem trước" không làm gì vì phụ thuộc `crop`. Admin không biết là lỗi tải, phải tải lại cả trang. | fe-coding-rules mục 7 ("Mỗi màn có đủ các trạng thái loading, rỗng, lỗi, mất mạng"); DS 7.14 | Thêm nhánh `crops.error` hiện câu lỗi tải (lấy từ C4) kèm nút "Thử lại" gọi `crops.reload()`, giống `ClassCodeField` khi M1 lỗi. |
| Quan trọng | `backend/src/modules/catalog/admin/dto/admin-catalog.dto.ts:229-232` | `CreateDiseaseDto.status` vẫn bắt buộc (`@IsIn([...], REQUIRED)`, không có giá trị mặc định). Gọi B3 không có `status` thì nhận 400 "bắt buộc", trái OQ-91 (đã chốt: không bắt buộc, mặc định DRAFT). Unit test `admin-catalog.dto.spec.ts:91-100` đang khoá hành vi cũ. | OQ-91; TC-CAT-032/033/037 | Xem mục C, OQ-91. |
| Quan trọng | `backend/src/modules/catalog/admin/label-assignment.ts:55-124`; `frontend/components/catalog/class-code-field.tsx:49-63` | Backend không chặn mã lớp không thuộc mô hình của loại cây (api_catalog.md:81 vẫn ghi "chờ quyết"). UI liệt kê mọi mã của M1 cho mọi loại cây. **Kịch bản:** thêm bệnh cho "Lúa" với mã `Ca_chua_…`. Lưu thành công, nhưng mô hình lúa không bao giờ trả mã này, nên bệnh không bao giờ được chẩn đoán; còn bệnh cà chua thật thì không gán được mã đó nữa (409 LABEL_ASSIGNED). | OQ-92 | Xem mục C, OQ-92. |
| Nhỏ | `frontend/components/catalog/disease-list-view.tsx:271-288` | Bộ lọc loại cây ở S2 cũng hiện Skeleton mãi khi `GET /admin/crops` lỗi, không báo lỗi. Danh sách bệnh vẫn dùng được nên chỉ là Nhỏ. | fe-coding-rules mục 7 | Như dòng đầu bảng: nhánh lỗi kèm "Thử lại", hoặc ẩn nhóm lọc và hiện câu lỗi ngắn. |
| Nhỏ | `frontend/lib/device/image.ts:63-77` | `compress` vẽ ảnh lên canvas rồi xuất JPEG. Với PNG có nền trong suốt (biểu tượng loại cây ở C2/C3 qua `ImagePicker`), vùng trong suốt thành **nền đen**. Nếu bản JPEG nhỏ hơn thì bản lỗi này được gửi lên. | fe-coding-rules mục 6 (nén nhưng không làm hỏng ảnh); DS (ảnh loại cây trên nền sáng) | Tô nền trắng (`ctx.fillStyle='#fff'; fillRect`) trước `drawImage`, hoặc giữ PNG khi ảnh gốc là PNG có alpha. Cần xác nhận bằng mắt ở W3 (mục E). |
| Nhỏ | `backend/src/modules/catalog/admin/admin-diseases.service.ts:485-494` | `mapUniqueViolation` chỉ đổi `uq_diseases_crop_name` thành 409. `uq_diseases_crop_name_en` không được bắt. **Kịch bản:** B4 đổi `cropId` của một bệnh chưa gán mã (không bị khoá loại cây) có `name_en` (từ seed) sang loại cây đã có bệnh trùng `name_en`. Kết quả là 500 thay vì 409. Hiện ít gặp vì form chưa có trường EN (P5), nhưng sẽ gặp ngay khi làm P5. | database-rules mục 5 (bắt `23505`, ánh xạ ra lỗi nghiệp vụ) | Ánh xạ thêm `uq_diseases_crop_name_en` sang 409 với `field: 'nameEn'` (câu ✎, cần Dương duyệt khi làm P5). |
| Nhỏ | `frontend/components/catalog/class-code-field.tsx:37` | Chú thích cũ "M1 lỗi: chỉ còn mã đang gán…" lệch với OQ-93 (giữ "Chưa gán" cùng mã đang gán). Code `:49-63` đã đúng OQ-93, chỉ chú thích sai. | OQ-93 | Sửa chú thích: "M1 lỗi: còn "Chưa gán" và mã đang gán (OQ-93)…". |
| Nhỏ | `backend/src/modules/diagnosis/ai/http-ai-client.ts:41` | Chú thích "Dạng JSON của GET /labels chưa chốt với nhóm AI" đã cũ, vì TD-19 chốt mảng chuỗi từ 26/11. (Nằm ở `diagnosis` nhưng M1/M2 của `catalog` dùng hàm này.) | TD-19 | Sửa thành "Mảng chuỗi phẳng theo TD-19". |
| Nhỏ (khoảng trống thiết kế, Dương quyết) | `frontend/components/catalog/labels-view.tsx:340-364` | S6 hiện "Thêm bệnh với mã này" cho **mọi** mã chưa gán, kể cả mã khoẻ mạnh như `Ngo___Healthy`. Bấm vào thì mở B3 và tạo nhãn loại DISEASE cho lớp khoẻ mạnh, trái BR-16. Code đang làm đúng screens S6 (`design_system/screens/catalog.md:205`), nên lỗi nằm ở thiết kế. | BR-16; screens S6:205 | Đề xuất: với mã khoẻ mạnh (mã có `Healthy`, hoặc theo `crop.healthyClassCode` sau OQ-92), hiện "Gán làm mã khoẻ mạnh cho [loại cây]" (mở C3) thay cho "Thêm bệnh". Cần OQ nhỏ hoặc ghi chú vào screens. |

### Checklist skill và web_test_plan 6.4: các mục đã kiểm và không có lỗi
- **Phân quyền:** `@Roles('ADMIN')` ở mức class cho mọi controller admin của `catalog` và cho `diagnosis/labels` (M1/M2). e2e 403 phủ 14 route. Frontend `app/admin/layout.tsx` có `RequireAuth roles={["ADMIN"]}`.
- **Đầu vào:**
  - `q` đi qua `escapeLike` với `ESCAPE '\\'`.
  - `q` chỉ có khoảng trắng thì bị bỏ.
  - `page` rất lớn vẫn an toàn (OFFSET int8, trả rỗng).
  - Mọi body và query có DTO; chữ được `trim` và `textOrNull`.
  - Giới hạn độ dài theo OQ-60.
  - NUL (`%00`) xem mục E.
- **Ảnh (backend):**
  - Magic bytes được kiểm trong `StorageService.saveImage` (`common/storage/image-validation.ts:20-55`).
  - Biên 10 MB do `STORAGE_MAX_BYTES` chặn.
  - Ảnh mới được lưu trước transaction; nếu transaction lỗi thì xoá tệp; ảnh bỏ đi chỉ xoá sau commit.
- **Đồng thời:**
  - Gán trùng mã lớp: khoá dòng nhãn, cộng partial unique index, cộng `labelRaceConflict` (`label-assignment.ts:133-157`).
  - Bấm Lưu hai lần: `Button loading` đặt `aria-disabled` và `preventDefault`.
- **Xoá dữ liệu đang dùng:** khoá ngoại RESTRICT, bắt cả `23001` lẫn `23503` thành 409 `DISEASE_HAS_DIAGNOSES` (đúng database-rules mục 5).
- **Transaction:** B3, B4, C2 và C3 ghi bệnh/loại cây và nhãn trong một transaction (be-coding-rules mục 6).
- **TD-31:** `catalog` không import `diagnosis`. M1/M2 nằm ở `diagnosis/labels` và ghi qua `ModelLabelService` do `catalog` export.
- **Entity khớp `data_model.md`:** 4 bảng, CHECK, khoá ngoại ghép, partial unique index. Mọi migration đều có `down`.
- **Frontend:**
  - `?id=` được kiểm bằng `parsePositiveId`.
  - Id không tồn tại thì hiện NotFound; lỗi tải thì hiện ErrorState kèm "Thử lại" (`form-views.tsx`).
  - `?classCode` bị cắt 100 ký tự; `diseaseNewHref` dùng `encodeURIComponent`.
  - Nút quay lại có trên mọi màn.
  - `OfflineBanner` toàn cục ở `providers.tsx`.
  - `npm run check:i18n` ra 0, không có chữ viết thẳng.
- **Không tìm thấy lỗi mức Chặn.**

---

## C. Việc code theo OQ đã chốt

| OQ | file:dòng | Thay đổi cụ thể | Test |
|---|---|---|---|
| **OQ-91** `status` không bắt buộc, mặc định DRAFT | `backend/src/modules/catalog/admin/dto/admin-catalog.dto.ts:228-232` | Đổi thành:<br>`@IsIn(['DRAFT', 'PUBLISHED'], REQUIRED)`<br>`@Transform(({ value }) => (value === '' \|\| value === null ? 'DRAFT' : value))`<br>`status: 'DRAFT' \| 'PUBLISHED' = 'DRAFT';`<br>`Transform` đã được import ở `:1`; cách đặt giá trị mặc định giống `isFeatured: boolean = false` ở `:219`. Vẫn giữ câu REQUIRED cho giá trị sai như `HIDDEN` (TC-CAT-039 và spec `:139-145` kỳ vọng như vậy). Sửa chú thích `:228` thành "không gửi thì Nháp (OQ-91)". Service (`admin-diseases.service.ts:198-233`) và validator `PublishText` (đọc `args.object.status`) không cần đổi. Frontend không cần đổi, vì `lib/api/catalog.ts` luôn gửi `status`. | **Unit** `admin-catalog.dto.spec.ts:91-100`: bỏ `status: REQUIRED` khỏi kỳ vọng ca "thiếu trường bắt buộc". Thêm hai ca: "không gửi status thì DRAFT, không lỗi" và "status rỗng thì DRAFT". Giữ ca `HIDDEN` (`:139-145`). **e2e:** thêm ca TC-CAT-032: B3 không gửi `status` và `isFeatured` thì nhận 201 với `status: 'DRAFT'`, `isFeatured: false`, `publishedAt: null`. |
| **OQ-92** chỉ nhận mã thuộc mô hình của loại cây | Nhiều chỗ, xem thiết kế bên dưới | Phương án đề xuất: thêm endpoint theo loại cây ở `ai_service`, lưu một bản chụp trong bộ nhớ ở `catalog`, và lọc trên UI. | Xem bên dưới. |
| **OQ-93** M1 lỗi vẫn giữ "Chưa gán" | `frontend/components/catalog/class-code-field.tsx:37` | Code `:49-63` đã đúng (luôn có "Chưa gán", và thêm mã đang gán nếu thiếu). Chỉ sửa chú thích `:37`. | Không cần test mới. TC-CAT-054 bước 2 đã ghi OQ-93; chạy ở W3 với `page.route` cho M1 trả 503. |
| **OQ-99** kiểm ảnh phía client bằng chữ ký tệp | `frontend/lib/device/image.ts:21-26` | Đổi thành `export async function validateImageFile(file: Blob): Promise<string \| null>`. Kiểm `file.size <= IMAGE_RULES.maxBytes` trước, rồi đọc `new Uint8Array(await file.slice(0, 8).arrayBuffer())`: hợp lệ khi là JPEG (`FF D8 FF`) hoặc PNG (`89 50 4E 47 0D 0A 1A 0A`). **Bỏ hẳn** kiểm `file.type`. Thêm `await` ở mọi nơi gọi: `components/catalog/image-gallery.tsx:55`, `components/ds/image-picker.tsx:60` (dùng cho crop-form và các nơi khác), `components/profile/profile-view.tsx:81` (hàm đã async), `components/diagnosis/diagnose-flow.tsx:199` (`handleFile` ở `:198` đang đồng bộ, phải đổi sang async và giữ thứ tự setState). Nên sửa thêm `fileName` ở `frontend/lib/api/catalog.ts:18-20` để lấy đuôi theo loại đã nhận diện, không theo `blob.type`. Backend đã xong (`common/storage/image-validation.ts`). | Frontend chưa có unit runner, nên dùng Playwright **TC-CAT-053**: thêm `gia.jpg` (nội dung GIF) phải bị từ chối ngay lúc chọn với câu C4; thêm PNG thật có `type` rỗng hoặc đuôi lạ phải được nhận. e2e backend đã có ca GIF đổi đuôi. Chạy lại ca ảnh của `diagnosis`, `auth` (ảnh đại diện) và `my_plants`, vì dùng chung hàm. |

### OQ-92: thiết kế chi tiết (cần Dương và nhóm AI xác nhận phần `ai_service`)

Ràng buộc hiện tại:
- TD-19 chốt `GET /labels` trả mảng chuỗi phẳng, nên backend không biết mã nào thuộc loại cây nào.
- `ai_service` có sẵn `ModelRegistry._models` theo `crop_code` với `class_names` cho từng loại cây (`ai_service/app/registry.py:98-102`). Khoá là mã loại cây của mình (RICE, CORN, TOMATO, CHILI, POTATO, APPLE, GRAPE), lấy qua `DEFAULT_CROP_MODEL_MAP`.
- TD-31 không cho `catalog` gọi AiClient.

1. **`ai_service`** (do Dương viết, TD-36):
   - Thêm `GET /labels/by-crop` cạnh `/labels` (`ai_service/app/main.py:87-89`), trả `{ "<crop_code>": [class_name…] }` từ registry.
   - Giữ `/labels` phẳng để không phá TD-19.
   - Test: thêm pytest cạnh `ai_service/tests/test_api.py:157`.
2. **AiClient** (`diagnosis/ai`):
   - Thêm `abstract getLabelsByCrop(): Promise<Record<string, string[]>>` cạnh `getLabels` (`ai-client.ts:56`).
   - `http-ai-client.ts:39-48`: cài theo cùng mẫu `request` cộng kiểm dạng; sai dạng thì ném `AiServiceError`.
   - `mock-ai-client.ts:20-53`, `:138`: nhóm `MOCK_MODEL_LABELS` theo tiền tố: `Lua`→RICE, `Ngo`→CORN, `Ot_chuong`→CHILI, `Ca_chua`→TOMATO, `Apple`→APPLE, `Grape`→GRAPE, `Potato`→POTATO.
   - Test: `mock-ai-client.spec.ts` (gần `:112`) và `http-ai-client.spec.ts`, cho cả ca đúng dạng và sai dạng.
3. **`catalog/model-label.service.ts`** (được export, đúng TD-31):
   - Thêm bản chụp trong bộ nhớ: `rememberModelCodes(byCrop: Record<string, string[]> | null)` và `modelCodesFor(cropCode: string): ReadonlySet<string> | null` (trả null khi chưa có bản chụp).
   - M1 (`modelMapping`, `:79-136`) trả thêm `modelCrop: { id, code, name } | null` cho từng mã. Cập nhật `ModelLabelItem` ở backend (`admin-catalog.dto.ts:410-416`) và frontend (`frontend/lib/types/catalog.ts:89-95`).
4. **`diagnosis/labels/model-labels.service.ts:45-59`** (`modelCodes`):
   - Gọi `getLabelsByCrop`. Thành công thì `rememberModelCodes(byCrop)`; lỗi thì `rememberModelCodes(null)` và vẫn trả 503 như hiện tại.
   - Có thể thêm `OnApplicationBootstrap` gọi thử một lần (lỗi thì bỏ qua).
   - Bản chụp được làm mới đều vì form B3/B4/C2/C3 tải M1 ngay khi mở.
5. **`label-assignment.ts` `assignLabel`** (`:55-124`):
   - Thêm tham số `allowed: ReadonlySet<string> | null`.
   - Kiểm **sau** nhánh trả sớm ở `:76` (mã không đổi thì không chặn, để bệnh cũ không bị kẹt).
   - `null` thì bỏ qua (đúng "khi M1 sẵn sàng" của OQ-92).
   - Mã không có trong tập thì ném lỗi mới `LABEL_NOT_IN_MODEL`, `field: 'classCode'` (hoặc `healthyClassCode`). Câu đề xuất ✎ "Mã lớp này không có trong mô hình của loại cây [tên loại cây]". Dương chọn 400 hay 409 và duyệt câu; cần đủ bản EN (TD-40).
   - Nơi gọi:
     - `admin-diseases.service.ts:213` (B3) và `:291` (B4): đổi `requireCrop` (`:382-385`) để trả cả `code` và `name`.
     - `admin-crops.service.ts:128` (C2) và `:186` (C3): dùng `dto.code`.
6. **Frontend:**
   - `ClassCodeField` (`class-code-field.tsx:11-20`): thêm prop `cropCode` và lọc `items` theo `modelCrop?.code === cropCode`. Mã đang gán vẫn giữ (OQ-93).
   - `disease-form.tsx:432-440`: truyền `crop?.code`.
   - `disease-form.tsx:357`: khi đổi loại cây mà `classCode` không thuộc loại cây mới thì xoá `classCode`.
   - `crop-form.tsx:256-264`: truyền `values.code.trim()`.
   - S6 `labels-view.tsx:340-364`: truyền `cropId` qua `diseaseNewHref` (`lib/navigation.ts:164-167`), và `NewDiseaseView` (`form-views.tsx`) đọc `?cropId` để chọn sẵn loại cây.
7. **Test:**
   - Unit `label-assignment.spec`: 4 ca (không thuộc tập thì lỗi, thuộc tập thì qua, `null` thì bỏ qua, mã không đổi thì qua).
   - Unit `model-labels.service.spec`: nhớ bản chụp khi M1 thành công, xoá khi lỗi.
   - e2e: `FakeAiClient` (`catalog.e2e-spec.ts:66-74`) có thêm `labelsByCrop`; các mã `${LP}_*` mà các ca cũ dùng phải nằm trong map của đúng loại cây, nếu không ca cũ sẽ fail sau khi có bản chụp. Thêm ca: sau M1, B3 cho loại cây A với mã của loại cây B thì nhận lỗi mới.
   - Playwright: TC-CAT-044 trên UI.
8. **Tài liệu cần sửa:**
   - `docs/catalog/api_catalog.md:81` (bỏ "chờ quyết"), phần response M1 (`modelCrop`), và thêm dòng lỗi mới.
   - Mục "Chữ Claude soạn" của `design_system/screens/catalog.md`.
   - Mục 5 (hợp đồng AI) của `technical_overview.md` ở gốc repo.
   - README của `ai_service`.
   - `docs/catalog/test_case_catalog.md` TC-CAT-044.
   - Có thể cần bổ sung TD-19 trong `open_questions.md`.

**Phương án dự phòng**, nếu nhóm AI không thêm endpoint: suy ra loại cây từ tiền tố tên lớp. Dễ vỡ khi đổi mô hình nên không khuyến nghị; chỉ dùng cho mock.

### Tài liệu cần cập nhật theo các OQ trên
- OQ-91:
  - `docs/catalog/api_catalog.md:247`: cột bắt buộc của `status` đổi "Có" thành "Không, mặc định DRAFT".
  - Chú thích đầu DTO.
  - TC-CAT-032/033/037 đã được Dương cập nhật nên chỉ cần soát lại.
- OQ-92: xem danh sách ở mục 8 bên trên.
- OQ-93: `design_system/screens/catalog.md:115` và TC-CAT-054 đã cập nhật. Chỉ còn chú thích code.
- OQ-99:
  - `.claude/rules/frontend/fe-coding-rules.md` mục 6 (đề xuất ở mục D).
  - `docs/diagnosis/specs_diagnosis.md` BR-04 (kiểm phía client bằng chữ ký tệp).
  - `docs/catalog/test_case_catalog.md` TC-CAT-053 (thêm hai ca ở trên).

---

## D. Đề xuất sửa rules

Chỉ đề xuất, chưa sửa. Mỗi quy tắc gắn nhãn *(đề xuất)* theo quy ước ở đầu file rules.

### D1. `be-coding-rules.md` mục 6: đọc dữ liệu cần xoá trong khoá (từ A3)
```diff
 Toàn bộ quy tắc ở tầng ứng dụng (Bảng 6.5) được liệt kê ở `docs/_shared/data_model.md` mục 5.
+
+- **Đọc dữ liệu để xoá hoặc đồng bộ con trong khoá** *(đề xuất, thêm 05/12 sau review `catalog` W2)*: danh sách khoá tệp hay id con dùng để xoá hoặc đồng bộ phải đọc **bên trong** transaction, sau khi `SELECT … FOR UPDATE` dòng cha; tệp chỉ xoá sau commit. Sai: đọc `disease_images.image_url` rồi mới mở transaction xoá bệnh (CASCADE xoá cả ảnh vừa thêm, tệp thành mồ côi). Đúng: khoá dòng bệnh, đọc ảnh, xoá, commit, rồi xoá tệp.
```

### D2. `database-rules.md` mục 5: trùng không phân biệt hoa thường, và bắt đủ UNIQUE (từ A4, B)
```diff
 - Bắt lỗi khoá ngoại khi xoá: ràng buộc `RESTRICT` báo mã `23001`, `NO ACTION` báo `23503`, nên **kiểm tra cả hai** (xem `PG_DELETE_BLOCKED_CODES` trong `catalog-messages.ts`). Trùng khoá duy nhất là `23505`. Sai: chỉ bắt `23503` thì xoá bệnh đã có dự đoán trả 500 thay vì 409.
+- **Trùng không phân biệt hoa thường** *(đề xuất, 05/12, review `catalog` W2)*: UNIQUE của bảng phân biệt hoa thường, nên kiểm `LOWER(...)` bằng `SELECT` ở service phải kèm khoá: `pg_advisory_xact_lock` theo phạm vi (vd `cropId`), hoặc khoá dòng cha `FOR NO KEY UPDATE`, hoặc unique index trên `LOWER(cột)`. Chỉ `SELECT` rồi `INSERT` thì hai request song song "Đốm lá" / "đốm lá" đều qua.
+- **Ánh xạ đủ mọi UNIQUE của bảng** sang 409 kèm `field`, kể cả ràng buộc của cột `*_en` (TD-40). Ràng buộc nào chưa ánh xạ sẽ ra 500.
```

### D3. `fe-coding-rules.md` mục 7: dữ liệu phụ cũng cần trạng thái lỗi; giữ trang hợp lệ (từ B, A1)
```diff
 - Mỗi màn có đủ các trạng thái loading, rỗng, lỗi, mất mạng [DS 7.12–7.15]. Câu cho trạng thái rỗng và lỗi lấy từ phần ngoại lệ của UC.
+  - Áp dụng cả cho **dữ liệu phụ** (danh sách chọn, chip lọc) *(đề xuất, 05/12, review `catalog` W2)*: mỗi `useApiRequest` phải có nhánh `error` kèm "Thử lại" (`reload`). Sai: `crops.data ? <Chips/> : <Skeleton/>` (lỗi thì Skeleton mãi). Đúng: `crops.error ? <InlineError onRetry={crops.reload}/> : crops.data ? <Chips/> : <Skeleton/>`.
+  - Danh sách phân trang có bộ lọc: sau thao tác làm giảm `total` (ẩn, xoá, đổi trạng thái), nếu trang hiện tại rỗng mà `total > 0` thì lùi về trang cuối hợp lệ. Không bao giờ hiện "21–20 trên 20".
```

### D4. `fe-coding-rules.md` mục 6: kiểm ảnh bằng chữ ký tệp (OQ-99)
```diff
 - Chỉ nhận JPG, PNG, tối đa 10 MB. Báo lỗi bằng đúng câu "Chỉ hỗ trợ ảnh JPG, PNG, dung lượng tối đa 10 MB" [C4 UC02].
+- Kiểm định dạng ở client bằng **chữ ký tệp** (JPEG `FF D8 FF`, PNG `89 50 4E 47 0D 0A 1A 0A`) qua `validateImageFile` (async) của `lib/device/image.ts`, không dựa vào `file.type` hay đuôi tệp [OQ-99]. Nén xong mà bản nén không nhỏ hơn thì chỉ gửi bản gốc khi bản gốc đã qua kiểm chữ ký. Ảnh PNG có nền trong suốt: tô nền trắng trước khi xuất JPEG.
```

### D5. `be-coding-rules.md` mục 5: giá trị mặc định ở DTO; giới hạn multer (từ OQ-91, A6, A7)
```diff
 - Mọi body và query đều có DTO dùng `class-validator`. Bật `ValidationPipe` với `whitelist` và `transform`.
+  - Trường mà BR/OQ ghi "mặc định X" thì DTO cho phép không gửi và đặt mặc định ngay trong DTO (`status: … = 'DRAFT'`, như `isFeatured = false`). Giá trị sai vẫn báo lỗi theo specs *(đề xuất, 05/12, OQ-91)*.
 - Upload ảnh: client gửi multipart lên backend, backend kiểm tra rồi lưu qua `StorageService` [TD-01]. …
+  - Giới hạn cứng của multer (`limits.fileSize`) bằng `STORAGE_MAX_BYTES`; số tệp × giới hạn là bộ nhớ tối đa mỗi request với `memoryStorage`. Lỗi "Unexpected file field" phải báo theo trường (`errors[].field`), không gộp chung với "quá số tệp" hay "sai định dạng" *(đề xuất, 05/12)*.
```

### D6. `testing-rules.md` mục 3: 401 phủ như 403; tên test khớp dữ liệu (từ A12, A13)
```diff
 - Kết quả mong đợi của lỗi API kiểm tra theo dạng TD-05: `statusCode`, `code`, `message` (đúng câu specs), và `errors[].field` nếu là lỗi theo trường.
+- **Phân quyền** *(đề xuất, 05/12, review `catalog` W2)*: ca 401 (chưa đăng nhập) phủ **cùng bảng route** với ca 403 (`it.each`) và kiểm `code` cùng `message`, không chỉ status.
+- Tên test phải đúng với dữ liệu được dựng. Tên nói "kể cả X" thì phần chuẩn bị phải tạo X và phần kiểm phải assert X.
```

---

## E. Ghi chú cho W3

**Cần chạy để chốt**
1. **NUL trong đầu vào:** `GET /admin/diseases?q=%00` và tên bệnh/loại cây chứa `\u0000` dự kiến ra 500 (PG `22021`). Nếu đúng thì đề xuất DTO chặn ký tự điều khiển (dùng chung với `disease_library`).
2. **Unicode NFD:** tìm "đốm" gõ dạng NFD trên S2 có khớp tên lưu dạng NFC không.
3. **A1, ẩn ở trang cuối:** tạo 21 bệnh công khai cùng tiền tố, lọc "Công khai", sang trang 2, ẩn bệnh duy nhất trên trang. Chụp ở 390 và 1440.
4. **A4, trùng hoa thường song song:** gửi hai B3 cùng lúc "X lá" và "x lá" (Promise.all). Dự kiến cả hai 201. Dọn dữ liệu sau khi chạy.
5. **B, crops lỗi:** Playwright `page.route('**/admin/crops', r => r.fulfill({status: 500}))` trên B3/B4 và S2. Dự kiến Skeleton mãi.
6. **PNG trong suốt:** tải biểu tượng loại cây là PNG có alpha ở C2, xem ảnh lưu có nền đen không.
7. **A8 / OQ-99:** `gia.jpg` (GIF), PNG không đuôi, và một ảnh JPEG đã nén sẵn rất nhỏ (để bản nén không nhỏ hơn).
8. **A5:** bệnh DRAFT đã có dự đoán: thử B6 (409) và B5 `HIDDEN` (400), chụp lại để làm hồ sơ cho OQ mới.
9. **S6, mã khoẻ mạnh chưa gán:** bấm "Thêm bệnh với mã này" ở một mã `*_Healthy` và ghi lại hành vi.
10. **Enter ở màn hẹp:** ở <768px, nhấn Enter trong ô chữ của form B3 khi nút Lưu mặc định bị ẩn, xem form có gửi ngầm không.
11. **Ô "Số ngày" (`type=number`):** gõ "1e" thì ô thành rỗng và lưu `null` mà không báo gì. Kiểm xem có đúng specs không.
12. **Back/Forward:** bộ lọc S2 không nằm trên URL, nên từ B4 quay lại thì mất bộ lọc và trang. Đối chiếu với web_test_plan 6.4 "Back/Forward".

**Lưu ý an toàn**
- **M1/M2 chỉ chạy qua `page.route`.** Không bao giờ gọi M2 thật (`POST /admin/labels/sync`), vì nó tắt nhãn trên cả CSDL dev.
- **e2e M2** (`catalog.e2e-spec.ts:891-905`): `FakeAiClient` coi mô hình là "mọi nhãn đang bật trừ `stale`", đọc lúc gọi. Nếu chạy song song với file e2e khác tạo nhãn trong cùng khoảng thời gian, M2 có thể tắt nhãn của file kia. Nên chạy file này riêng (`--no-file-parallelism`) hoặc giới hạn M2 fake theo tiền tố `LP`.
- **SQL chỉ đọc:** cần Dương cho tên CSDL và tên user (`da_2026` trong docker-compose không đúng với `.env`).

**Ngoài phạm vi, chuyển cho reviewer khác**
- Throttler, CORS và `npm audit` là việc chung (web_test_plan mục 4).
- `diagnosis` có thể hiện nội dung của bệnh DRAFT khi nhãn của nó trúng (`findActiveByCodes` không lọc trạng thái bệnh). Chuyển cho reviewer `diagnosis`.
