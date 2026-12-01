# API — Song ngữ (`i18n`)

> **Trạng thái:** REVIEWED (build-first 01/12, Dương duyệt cùng P0) · Sinh từ `specs_i18n.md` (0.1) · Định dạng response và lỗi theo TD-05 (sửa 01/12, OQ-78).
> File này chỉ ghi **phần thay đổi** để API có hai ngôn ngữ. Endpoint, quyền, validation, mã lỗi giữ nguyên như `docs/<feature>/api_<feature>.md`. Khi code P2 và P5, sửa luôn các file `api_<feature>.md` liên quan (CLAUDE.md luật 5) và trỏ về đây.

## 1. Ngôn ngữ của request

- Frontend gửi header `Accept-Language: vi` hoặc `Accept-Language: en` ở **mọi** request qua `lib/api` (BR-09).
- Backend đổi header ra ngôn ngữ (`resolveLocale`, TD-40):

  | Header | Ngôn ngữ |
  |---|---|
  | Không có, rỗng, `*` | `vi` |
  | Bắt đầu bằng `en`, không phân biệt hoa thường (`en`, `EN`, `en-US`, `en-GB,en;q=0.9`) | `en` |
  | Giá trị khác (`vi`, `vi-VN`, `fr`, `fr,en;q=0.8`…) | `vi` |

  Chỉ xét thẻ ngôn ngữ đầu tiên, không xét trọng số `q`. Frontend luôn gửi đúng `vi` hoặc `en` nên quy tắc này chỉ để request gửi tay không lỗi.
- Response có thêm header `Content-Language: vi|en` ✎, để test và log biết câu trả về đang ở ngôn ngữ nào.
- Ngôn ngữ của request **không** đổi quyền, dữ liệu được chọn, phân trang hay mã lỗi. Chỉ đổi chữ.

## 2. Câu lỗi (TD-05 sửa 01/12)

- Dạng lỗi giữ nguyên `{ statusCode, code, message, errors? }`. `message` và `errors[].message` theo ngôn ngữ của request; `statusCode`, `code`, `errors[].field` không đổi (BR-09).
- Bản `vi` là câu hiện có, chép đúng specs. Bản `en` Claude dịch ở P2 (01/12, Dương cho tự dịch). *Sửa khi code P2:* bản `en` nằm **trong code**, ngay dưới hằng tiếng Việt của từng file messages (`registerMessages(…)`), và đó là nguồn sự thật, giống chữ giao diện ở frontend (specs mục 5). `api_<feature>.md` không chép lại; mỗi file có một dòng "Song ngữ" trỏ về đây. Test `common/i18n/messages.spec.ts` bắt câu tĩnh nào thiếu bản tiếng Anh. Exception filter ghi cảnh báo (WARN) khi gặp câu chưa có bản tiếng Anh lúc request là `en`.
- Áp cho mọi nguồn lỗi: `AppException`, lỗi validation của `class-validator` (DTO), câu dự phòng theo HTTP status (`default-errors.ts`), lỗi ảnh của `StorageService`.
- Câu có tham số (`catalog`: `LABEL_ASSIGNED_TO_DISEASE`, `LABEL_ASSIGNED_TO_CROP`, `LABEL_OTHER_CROP`; `auth`: câu khoá đăng nhập theo số phút) có hai bản cùng tham số. Tham số là tên cây hoặc tên bệnh thì lấy theo ngôn ngữ của request (fallback BR-07).
- Ví dụ, `POST /auth/login` sai mật khẩu:

  ```http
  POST /api/v1/auth/login
  Accept-Language: en
  ```

  ```json
  { "statusCode": 401, "code": "AUTH_INVALID_CREDENTIALS", "message": "<bản tiếng Anh của 'Email hoặc mật khẩu không đúng' ✎>" }
  ```

  Cùng request không có `Accept-Language` thì `message` là "Email hoặc mật khẩu không đúng" như `api_auth.md` A2.

## 3. Nội dung danh mục ở API đọc

**Quy tắc (BR-05, BR-07):** trường nào lấy từ một cột có bản `*_en` (`data_model.md`) thì trả theo ngôn ngữ của request: `en` lấy cột `*_en`, cột đó NULL thì lấy cột gốc tiếng Việt; `vi` luôn lấy cột gốc. **Tên trường JSON giữ nguyên** (`name`, `summary`, `caption`…), không thêm trường mới, nên kiểu dữ liệu ở frontend không đổi.

| Cột | Đi vào các endpoint (mã theo `api_<feature>.md`) |
|---|---|
| `crops.name` | L1 `GET /crops`; L2, L3 (loại cây của bệnh); D1, D2 (loại cây của lượt); H1; P1, P3; S1, S2 (dashboard); M1 (nhãn mô hình); B1, C1 (danh sách quản trị) |
| `crops.description`, `crops.care_guide` | D1, D2 khi kết quả `HEALTHY` (hướng dẫn chăm sóc); chỗ nào khác đang trả hai trường này |
| `diseases.name` | L2, L3 (cả "Các bệnh liên quan"), trang chủ (L2 cỡ 4), D1, D2 (cả "Các khả năng khác"), H1, P3 (bệnh đang mắc, dòng thời gian), S1 (bệnh phát hiện nhiều nhất), S2, M1, B1, B7 |
| `diseases.pathogen`, `summary`, `symptoms`, `causes`, `prevention`, `treatment` | L2 (`summary`), L3, D1, D2, P3 (cách xử lý của bệnh đang mắc), B7 |
| `disease_images.caption` | L3, B7 |

- **Tìm theo tên** (BR-12): tham số `q` của L2 `GET /diseases`, H1 `GET /diagnoses`, B1 `GET /admin/diseases` khớp `name` **hoặc** `name_en` (`ILIKE`, thoát ký tự bằng `escapeLike`), bất kể ngôn ngữ của request.
- **Sắp xếp:** chỗ đang sắp theo tên làm tiêu chí phụ (vd S1 "Bệnh phát hiện nhiều nhất": `ORDER BY count DESC, ds.name`) dùng tên theo ngôn ngữ của request.
- **Thông báo** (N1 `GET /notifications`): trả nguyên `title`, `content` đã lưu, **không** dịch lúc đọc (BR-10).
- **Lịch nhắc** (P3 `GET /plants/:id`): trả nguyên `reminders.title` đã lưu (BR-10).

## 4. Tài khoản

### U1 `GET /users/me` (sửa)

- Response thêm trường `locale`: `"vi"` hoặc `"en"`.

### U2 `PATCH /users/me` (sửa)

- Body (JSON hoặc multipart như hiện có) nhận thêm trường không bắt buộc:

  | Trường | Kiểu | Bắt buộc | Validation | Nguồn |
  |---|---|---|---|---|
  | `locale` | string | Không | `vi` hoặc `en` | BR-01, BR-04 |

- Chỉ gửi `locale` (không có `fullName`, ảnh) là hợp lệ: đổi ngôn ngữ không đụng các trường khác.
- Response như hiện có, thêm `locale`.
- **Lỗi mới:**

  | HTTP | Khi nào | Câu tiếng Việt ✎ | Câu tiếng Anh ✎ | BR |
  |---|---|---|---|---|
  | 400 `VALIDATION_ERROR`, `errors[].field = "locale"` | `locale` khác `vi`, `en` | Ngôn ngữ không hợp lệ | Invalid language | BR-01 |

- **Ghi dữ liệu:** `users.locale`.

### A1 → A6 (không đổi)

- Đăng ký, đăng nhập, Google không nhận thêm trường. Tài khoản mới có `locale = 'vi'` (mặc định của cột); frontend áp BR-04 (c) ngay sau khi có phiên bằng U1, U2.

## 5. API quản trị danh mục (OQ-79, giai đoạn P5)

- **C2** `GET /admin/crops/:id`, **B2** `GET /admin/diseases/:id`: trả **cả hai bản**, bất kể `Accept-Language`. Trường gốc (`name`, `description`…) luôn là bản tiếng Việt; thêm trường bản tiếng Anh:
  - Loại cây: `nameEn`, `descriptionEn`, `careGuideEn`.
  - Bệnh: `nameEn`, `pathogenEn`, `summaryEn`, `symptomsEn`, `causesEn`, `preventionEn`, `treatmentEn`; mỗi ảnh thêm `captionEn`.
- **C3, C4** (`POST`, `PUT /admin/crops`) và **B3, B4** (`POST`, `PUT /admin/diseases`) nhận thêm các trường trên, đều **không bắt buộc**. Độ dài tối đa bằng trường tiếng Việt tương ứng (`CROP_NAME_MAX`, `DISEASE_NAME_MAX`, `PATHOGEN_MAX`, `SUMMARY_MAX`, `DESCRIPTION_MAX`, `CONTENT_MAX`, `CAPTION_MAX`). Chuỗi rỗng hoặc chỉ có khoảng trắng lưu NULL. Mỗi phần tử của `imageLayout` nhận thêm `captionEn`.
- Điều kiện công khai bệnh (B3, B4, B5) không xét các trường `*En` (BR-14).
- **B1** `GET /admin/diseases`: mỗi dòng thêm `missingEnglish: boolean` ✎, bằng `true` khi có ít nhất một trường nội dung mà bản tiếng Việt có giá trị còn bản tiếng Anh NULL (BR-14). `name` của dòng theo ngôn ngữ của request (mục 3).
- **C1** `GET /admin/crops`: mỗi dòng thêm `missingEnglish` ✎, cùng cách tính.
- **Lỗi mới:**

  | HTTP | Code | Khi nào | Câu tiếng Việt ✎ | Câu tiếng Anh ✎ | BR |
  |---|---|---|---|---|---|
  | 409 | `CROP_NAME_TAKEN`, `errors[].field = "nameEn"` | Tên tiếng Anh trùng loại cây khác | Tên tiếng Anh của loại cây đã tồn tại | This English crop name already exists | BR-13 |
  | 409 | `DISEASE_NAME_TAKEN`, `errors[].field = "nameEn"` | Tên tiếng Anh trùng bệnh khác cùng loại cây | Tên tiếng Anh của bệnh đã có trong loại cây này | This English disease name already exists for this crop | BR-13 |
  | 400 | `VALIDATION_ERROR` | Trường `*En` quá dài | Theo câu "… tối đa N ký tự" của trường tiếng Việt tương ứng, thêm "(tiếng Anh)" | Theo câu tương ứng | — |

  Giữ `code` cũ, phân biệt bằng `errors[].field`, để frontend không phải thêm nhánh mới. Lỗi trùng do ràng buộc `uq_crops_name_en`, `uq_diseases_crop_name_en` (mã PostgreSQL `23505`) đổi ra 409 như hiện làm với tên tiếng Việt.
- **Ghi dữ liệu:** các cột `*_en`, trong cùng giao dịch đang có của C3, C4, B3, B4.

## 6. Nhắc việc và thông báo (không có endpoint mới)

- Job nhắc việc (J1, `api_my_plants.md`) viết `notifications.title`, `content` theo `users.locale` của chủ cây (BR-10). Mẫu câu: `template_i18n.md` mục 2.
- R1, R2 (`POST /plants/:id/reminders/…`) viết `reminders.title` theo `users.locale` của người gọi (BR-10). Mẫu: `template_i18n.md` mục 1.
- D1 gặp nhãn lạ (`diagnosis` BR-11): mỗi ADMIN nhận thông báo theo `users.locale` của mình; kiểm tra trùng theo cả hai bản nội dung của cùng mã lớp (BR-11). Mẫu: `template_i18n.md` mục 3.

## Tích hợp ngoài

- AI service, Google OAuth: không đổi.

## Điểm chưa chốt

- Câu tiếng Anh của từng câu lỗi hiện có: soạn ở P2, ghi vào `api_<feature>.md`, Dương duyệt (OQ-80).
