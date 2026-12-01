# Test case — Song ngữ (`i18n`)

> **Trạng thái:** REVIEWED (build-first 01/12, Dương duyệt cùng P0) · Sinh từ `specs_i18n.md` (0.1) · Quy tắc: `.claude/rules/tester/testing-rules.md`. Mã feature `I18N` (mới, theo cách đặt `TC-<MÃ>-<NNN>`).
> Câu tiếng Anh trong cột "Kết quả mong đợi" lấy theo bản đã duyệt ở `template_i18n.md` và cột "Câu tiếng Anh" của `api_<feature>.md` (soạn ở P2). Chưa duyệt thì kiểm "khác câu tiếng Việt và đúng bằng bản `en` trong code".

## Ma trận truy vết

| BR / US | Test case |
|---|---|
| US-01, BR-03 | TC-I18N-002, 006, 007, 008 |
| US-02, BR-04 | TC-I18N-003, 004, 005, 019, 036 |
| US-03, BR-05, BR-07 | TC-I18N-006, 009, 012, 013 |
| US-04, BR-09 | TC-I18N-016, 017, 018 |
| US-04, BR-10, BR-11 | TC-I18N-022, 023, 024, 025 |
| US-05, BR-12 | TC-I18N-014, 015 |
| US-06, BR-13, BR-14 | TC-I18N-026, 027, 028, 029 |
| BR-01 | TC-I18N-001, 020 |
| BR-02 | TC-I18N-001 |
| BR-06 | TC-I18N-010, 033 |
| BR-08 | TC-I18N-031, 032 |
| BR-15 | TC-I18N-034 |
| `api_i18n.md` mục 1 | TC-I18N-010, 011 |
| TD-41 (seed) | TC-I18N-030 |
| Specs mục 5 (bố cục, tiêu đề tab) | TC-I18N-035, 037 |

## Danh sách

| Mã | Tên | Loại | Ưu tiên | Truy vết | Tiền điều kiện | Dữ liệu | Các bước | Kết quả mong đợi |
|---|---|---|---|---|---|---|---|---|
| TC-I18N-001 | Lần đầu mở app hiện tiếng Việt | UI | Cao | BR-01, BR-02 | Trình duyệt sạch (không `localStorage`), trình duyệt đặt ngôn ngữ tiếng Anh | — | 1. Mở `/login` | Chữ trên màn là tiếng Việt; `<html lang="vi">`; nút đổi ngôn ngữ hiện cờ Việt Nam + "VIE", tooltip "Chuyển sang tiếng Anh" |
| TC-I18N-002 | Đổi sang tiếng Anh ở màn đăng nhập | UI | Cao | US-01, BR-03 | Như 001 | — | 1. Mở `/login` 2. Bấm nút "VIE" | Mọi chữ trên màn đổi sang tiếng Anh; URL không đổi; trang không tải lại (không có request tải tài liệu mới trong DevTools); `<html lang="en">`; nút hiện cờ Anh + "ENG" |
| TC-I18N-003 | Nhớ lựa chọn khi tải lại | UI | Cao | BR-04 a | Sau 002 | — | 1. Tải lại trang | Vẫn tiếng Anh |
| TC-I18N-004 | Lựa chọn ở màn đăng nhập ghi vào tài khoản | UI + API | Cao | BR-04 c | Tài khoản USER `locale = vi`; trình duyệt đang chọn `en` (002) | Tài khoản USER thử | 1. Đăng nhập | Vào `/` bằng tiếng Anh; `GET /users/me` trả `locale: "en"` |
| TC-I18N-005 | Máy mới theo ngôn ngữ của tài khoản | UI + API | Cao | US-02, BR-04 c | Tài khoản `locale = en`; trình duyệt sạch | — | 1. Mở `/login` (tiếng Việt) 2. Đăng nhập | Sau khi đăng nhập giao diện tiếng Anh; `localStorage` lưu `en`; `users.locale` vẫn `en` |
| TC-I18N-006 | Đổi ngôn ngữ trên thanh trên, dữ liệu tải lại | UI | Cao | US-01, US-03, BR-05 | Đăng nhập, `vi`, bề rộng 1440; đã chạy `seed:real` có bản tiếng Anh | — | 1. Mở `/library` 2. Bấm nút "VIE" trên thanh trên | Nhãn giao diện tiếng Anh; thẻ bệnh hiện tên và mô tả ngắn tiếng Anh; request `GET /diseases` gửi lại với `Accept-Language: en`; trong lúc tải vẫn thấy thẻ cũ, không có skeleton toàn trang |
| TC-I18N-007 | Mục đổi ngôn ngữ trên mobile | UI | Trung bình | US-01, DS 7.20 | Đăng nhập, bề rộng 390 | — | 1. Mở menu tài khoản | Mục đổi ngôn ngữ nằm giữa "Hồ sơ" và "Đăng xuất"; bấm thì đổi ngôn ngữ và đóng menu; thanh trên tối không có nút riêng |
| TC-I18N-008 | Đổi ngôn ngữ khi đang nhập form | UI | Trung bình | BR-03 | Đăng nhập, `vi` | Tên cây "Cà chua ban công" | 1. Mở `/plants/new`, nhập tên, chọn loại cây 2. Bấm nút "VIE" | Nhãn form đổi tiếng Anh; tên đã nhập và loại cây đã chọn còn nguyên (không tải lại trang) |
| TC-I18N-009 | Chi tiết bệnh bằng tiếng Anh | API | Cao | US-03, BR-05 | `seed:real` có `data_eng.xlsx`; bệnh `Rice_0` công khai | Header `Accept-Language: en` | 1. `GET /diseases/:id` của `Rice_0` | `name` = "Bacterial leaf streak of rice"; `pathogen`, `summary`, `symptoms`, `causes`, `prevention`, `treatment`, chú thích ảnh khớp `data_eng.xlsx`; mã, mức độ, nhóm tác nhân không đổi; header `Content-Language: en` |
| TC-I18N-010 | Không gửi header thì tiếng Việt | API | Cao | BR-01, BR-06, `api_i18n.md` 1 | Như 009 | Không có `Accept-Language` | 1. `GET /diseases/:id` của `Rice_0` | Mọi trường là bản tiếng Việt như trước khi có song ngữ; `Content-Language: vi` |
| TC-I18N-011 | Đọc header `Accept-Language` | API | Trung bình | `api_i18n.md` 1 | Như 009 | `en-US,en;q=0.9`; `EN`; `fr`; `fr,en;q=0.8`; `*` | 1. `GET /crops` với từng giá trị | Hai giá trị đầu trả tên tiếng Anh; ba giá trị sau trả tên tiếng Việt |
| TC-I18N-012 | Fallback khi thiếu bản tiếng Anh | API | Cao | BR-07 | Một bệnh công khai có `symptoms_en` = NULL, các cột `_en` khác có giá trị | `Accept-Language: en` | 1. `GET /diseases/:id` | `symptoms` là bản tiếng Việt; các trường khác bản tiếng Anh; không lỗi |
| TC-I18N-013 | Tên loại cây tiếng Anh | API | Trung bình | BR-05 | Như 009 | `Accept-Language: en` | 1. `GET /crops` | 7 tên: Rice, Maize, Bell pepper, Tomato, Potato, Apple, Grape (thứ tự như bản tiếng Việt) |
| TC-I18N-014 | Tìm bệnh bằng tên của ngôn ngữ còn lại | API | Trung bình | US-05, BR-12 | Như 009 | `q=leaf streak` với `Accept-Language: vi`; `q=sọc lá` với `Accept-Language: en` | 1. `GET /diseases?q=…` hai lần | Cả hai lần đều trả bệnh `Rice_0`, tên theo ngôn ngữ của request |
| TC-I18N-015 | Tìm trong lịch sử bằng tên tiếng Anh | API | Trung bình | BR-12 | USER có lượt `DISEASE` của `Rice_0` | `q=leaf streak`, `Accept-Language: vi` | 1. `GET /diagnoses?q=…` | Trả lượt đó |
| TC-I18N-016 | Lỗi nghiệp vụ bằng tiếng Anh | API | Cao | US-04, BR-09 | Tài khoản USER | Sai mật khẩu, `Accept-Language: en` | 1. `POST /auth/login` | 401, `code = AUTH_INVALID_CREDENTIALS`; `message` là bản tiếng Anh đã duyệt |
| TC-I18N-017 | Lỗi validation theo trường bằng tiếng Anh | API | Cao | BR-09 | — | Body thiếu `email`, `Accept-Language: en` | 1. `POST /auth/register` | 400 `VALIDATION_ERROR`; `errors[].field = "email"`; `errors[].message` là bản tiếng Anh |
| TC-I18N-018 | Câu tiếng Việt không đổi (hồi quy) | API | Cao | BR-08, BR-09 | Như 016 | Không có header | 1. `POST /auth/login` sai mật khẩu | `message` = "Email hoặc mật khẩu không đúng" (đúng `api_auth.md` A2); bộ test e2e hiện có chạy lại đều qua |
| TC-I18N-019 | Đổi ngôn ngữ của tài khoản | API | Cao | BR-04 b | Đăng nhập | `{ "locale": "en" }` | 1. `PATCH /users/me` 2. `GET /users/me` | 200; `locale = "en"`; họ tên, ảnh không đổi |
| TC-I18N-020 | Giá trị ngôn ngữ không hợp lệ | API | Trung bình | BR-01 | Đăng nhập | `{ "locale": "fr" }` | 1. `PATCH /users/me` | 400 `VALIDATION_ERROR`, `errors[].field = "locale"`; CSDL không đổi |
| TC-I18N-021 | Chưa đăng nhập không đổi được ngôn ngữ tài khoản | API | Trung bình | Phân quyền | Không có token | `{ "locale": "en" }` | 1. `PATCH /users/me` | 401 |
| TC-I18N-022 | Thông báo nhắc việc bằng tiếng Anh | Unit / API | Cao | BR-10 | Chủ cây `locale = en`; nhắc `WATERING` đến hạn | Tên cây "Balcony tomato" | 1. Chạy job một lần | Thông báo có `title` = "Time to water Balcony tomato", `content` = "Balcony tomato is due for watering." (theo bản duyệt ở `template_i18n.md`) |
| TC-I18N-023 | Thông báo nhắc việc bằng tiếng Việt (hồi quy) | Unit | Cao | BR-10 | Chủ cây `locale = vi` | Như 022 | 1. Chạy job | Câu đúng `template_my_plants.md` mục 2 |
| TC-I18N-024 | Thông báo cũ không đổi ngôn ngữ | API | Trung bình | BR-10 | Có thông báo tạo khi `locale = vi` | — | 1. `PATCH /users/me` `{ locale: "en" }` 2. `GET /notifications` với `Accept-Language: en` | Thông báo cũ vẫn tiếng Việt; tiêu đề lịch nhắc đã tạo trong `GET /plants/:id` vẫn tiếng Việt |
| TC-I18N-025 | Thông báo nhãn lạ theo ngôn ngữ từng ADMIN, không trùng | Unit / API | Cao | BR-10, BR-11 | 2 ADMIN: một `vi`, một `en`; AI giả trả mã lớp lạ | Mã `X___Unknown` | 1. `POST /diagnoses` hai lần với cùng mã lạ | Lượt `FAILED`; mỗi ADMIN đúng **một** thông báo, theo ngôn ngữ của mình; lần thứ hai không tạo thêm |
| TC-I18N-026 | Trùng tên tiếng Anh của bệnh (P5) | API | Trung bình | BR-13 | ADMIN; bệnh A của lúa có `name_en` = "Leaf scald of rice" | Bệnh mới cùng loại cây, `nameEn` = "Leaf scald of rice" | 1. `POST /admin/diseases` | 409 `DISEASE_NAME_TAKEN`, `errors[].field = "nameEn"`; không tạo bệnh |
| TC-I18N-027 | Công khai bệnh không cần bản tiếng Anh (P5) | API | Trung bình | BR-14 | ADMIN; bệnh nháp đủ `summary`, `symptoms`, `treatment` tiếng Việt, không có trường `*En` | — | 1. `POST /admin/diseases/:id/status` `PUBLISHED` | Công khai được; B1 trả `missingEnglish = true` cho bệnh này |
| TC-I18N-028 | Form quản trị trả cả hai bản (P5) | API | Trung bình | US-06 | ADMIN; bệnh `Rice_0` | `Accept-Language: en` | 1. `GET /admin/diseases/:id` | `name` là bản tiếng Việt, `nameEn` là bản tiếng Anh, đủ các trường `*En` và `captionEn` của ảnh |
| TC-I18N-029 | USER không sửa được bản tiếng Anh (P5) | API | Trung bình | Phân quyền | Đăng nhập USER | `nameEn` bất kỳ | 1. `PUT /admin/crops/:id` | 403 |
| TC-I18N-030 | Seed bản tiếng Anh | Unit | Cao | TD-41 | `data_vie.xlsx`, `data_eng.xlsx` hiện có | (a) file đúng (b) bản sao `data_eng.xlsx` sửa mã một dòng Disease (c) không có `data_eng.xlsx` | 1. Chạy parser với từng trường hợp | (a) 7 cây, 26 bệnh, 26 ảnh có bản tiếng Anh, khớp mục 4 của specs (b) báo lỗi đúng sheet / dòng / cột, không ghi gì (c) chỉ nạp bản tiếng Việt, không lỗi |
| TC-I18N-031 | Câu lỗi backend đủ hai bản | Unit | Cao | BR-08 | — | Mọi file `*-messages.ts`, `default-errors.ts` | 1. Chạy test kiểm khoá | Mỗi câu tiếng Việt có đúng một bản tiếng Anh khác rỗng; câu có tham số có hai bản cùng tham số |
| TC-I18N-032 | Không còn chữ tiếng Việt viết cứng trong giao diện | Unit (script) | Cao | BR-05, BR-08 | — | — | 1. `cd frontend && npm run check:i18n` 2. `npm run typecheck` | Script báo 0 dòng; typecheck qua (bản `en` đủ khoá, đúng tham số) |
| TC-I18N-033 | Không dịch dữ liệu người dùng | UI | Trung bình | BR-06 | Đăng nhập; cây tên "Cà chua ban công", ghi chú tiếng Việt | — | 1. Đổi sang tiếng Anh 2. Mở chi tiết cây | Tên cây, ghi chú, họ tên, email giữ nguyên như đã nhập |
| TC-I18N-034 | Định dạng số và ngày theo ngôn ngữ | UI | Trung bình | BR-15 | ADMIN; dashboard có số ≥ 1000 | — | 1. Mở `/admin` ở `vi` 2. Đổi `en` | `vi`: "1.550", "0,92"; `en`: "1,550", "0.92"; ngày "dd/MM/yyyy" ở cả hai; ô `DateField` vẫn mặt nạ `dd/mm/yyyy` |
| TC-I18N-035 | Không tràn chữ ở các bề rộng | UI | Cao | Specs mục 5 | Dữ liệu giả lập như R3 v2.1 | — | 1. Chụp mọi route × 2 ngôn ngữ × 1440, 1024, 768, 390, 360 | Không có chữ tràn khung, nút xuống dòng sai, cột bảng đè nhau |
| TC-I18N-036 | Đổi ngôn ngữ khi mất mạng | UI | Thấp | BR-04, `screens/i18n.md` | Đăng nhập `vi` | — | 1. Tắt mạng 2. Bấm nút "VIE" 3. Bật mạng, tải lại trang | Bước 2: giao diện đổi tiếng Anh, không báo lỗi. Bước 3: vẫn tiếng Anh; `users.locale` thành `en` |
| TC-I18N-037 | Tiêu đề tab trình duyệt theo ngôn ngữ | UI | Thấp | Specs mục 5 | Đăng nhập | — | 1. Mở `/plants` 2. Đổi `en` | Tiêu đề tab đổi từ bản tiếng Việt sang bản tiếng Anh |
