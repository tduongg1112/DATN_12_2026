# Specs — Song ngữ Việt – Anh (`i18n`)

> **Trạng thái:** VERIFIED (build-first 01/12/2026, review lại ở giai đoạn test). Dương chốt làm bản hai ngôn ngữ và chốt OQ-75 → OQ-81, TD-40, TD-41, DS2-30 ngày 01/12, đều theo đề xuất ở `docs/i18n_plan.md`. Chưa chạy `/cross-check specs`.
> **UC:** không có trong Chương 4. Đây là yêu cầu mới, áp cho mọi UC (UC01 → UC07) · **Mã chức năng:** chưa có trong Function List v0.2 · **Nguồn:** **D** = quyết định của Dương ngày 01/12 · `data/data_eng.xlsx` (nhóm AI, 01/12) · OQ-75 → OQ-81, TD-05 (sửa 01/12), TD-40, TD-41 (`docs/_shared/open_questions.md`) · DS2-30, DS 6.5, 7.20, 9.1, 9.2 (`design_system/web/DESIGN_SYSTEM_WEB.md`).
> Đây là change request cắt ngang 7 feature: chỉ thêm ngôn ngữ hiển thị, **không đổi nghiệp vụ**. Mọi US/BR của các feature giữ nguyên; câu tiếng Việt giữ nguyên như specs của từng feature.

## 1. Context

- Hệ thống: web app hỗ trợ quản lý sức khoẻ cây trồng, chạy trên máy tính và điện thoại; lõi là chẩn đoán bệnh trên lá cây từ ảnh (`project_overview.md`).
- Mục tiêu: người dùng chọn dùng app bằng tiếng Việt hoặc tiếng Anh. Chữ giao diện, câu thông báo và nội dung danh mục (loại cây, bệnh, ảnh minh hoạ) hiện theo ngôn ngữ đã chọn. *(D)*
- Vai trò: `USER`, `ADMIN`, và người chưa đăng nhập ở màn đăng nhập, đăng ký.
- Phụ thuộc: mọi feature đã DONE (`auth`, `catalog`, `diagnosis`, `history`, `my_plants`, `disease_library`, `dashboard`); bản tiếng Anh của dữ liệu thật ở `data/data_eng.xlsx` (TD-41).
- Thứ tự: làm xong trước đợt layout mobile, để đợt đó kiểm bề rộng màn với cả hai ngôn ngữ. *(D)*
- Ngoài phạm vi: tài liệu trong `docs/`, trang kiểm tra `/dev`, AI service (chỉ trao đổi bằng mã), báo cáo đồ án.

## 2. User stories

| Mã | User story | Nguồn | Ưu tiên |
|---|---|---|---|
| US-01 | Là người dùng (kể cả chưa đăng nhập), tôi muốn bấm một nút để đổi giao diện giữa tiếng Việt và tiếng Anh, để dùng app bằng ngôn ngữ tôi đọc tốt hơn | D; DS2-30 | Must |
| US-02 | Là người dùng, tôi muốn app nhớ ngôn ngữ đã chọn, kể cả khi tôi đăng nhập trên máy khác | OQ-76 | Must |
| US-03 | Là người dùng, tôi muốn thông tin loại cây và bệnh (tên, mô tả, triệu chứng, cách xử lý, chú thích ảnh…) hiện theo ngôn ngữ đã chọn | D; OQ-75; `data_eng.xlsx` | Must |
| US-04 | Là người dùng, tôi muốn câu báo lỗi và thông báo nhắc việc hiện theo ngôn ngữ đã chọn | OQ-77, OQ-78 | Must |
| US-05 | Là người dùng, tôi muốn gõ tên bệnh bằng tiếng Việt hay tiếng Anh đều tìm được | TD-40 | Should |
| US-06 | Là quản trị viên, tôi muốn nhập và sửa bản tiếng Anh của loại cây và bệnh ở màn quản trị danh mục | OQ-79 | Should (giai đoạn P5, cắt được) |

## 3. Business rules

| Mã | Quy tắc | Nguồn |
|---|---|---|
| BR-01 | Hệ thống có hai ngôn ngữ: tiếng Việt (`vi`) và tiếng Anh (`en`). Tiếng Việt là ngôn ngữ gốc | D |
| BR-02 | Trình duyệt chưa từng chọn ngôn ngữ và chưa đăng nhập thì hiện tiếng Việt, không theo ngôn ngữ của trình duyệt | OQ-81 |
| BR-03 | Đổi ngôn ngữ bằng một nút bật/tắt (DS 7.20). Bấm là đổi ngay, không tải lại trang | D; DS2-30 |
| BR-04 | **Nhớ lựa chọn** (OQ-76): (a) lựa chọn luôn lưu trên trình duyệt, kể cả khi chưa đăng nhập; (b) đã đăng nhập thì mỗi lần đổi cũng ghi vào tài khoản (`users.locale`); (c) khi có phiên (vừa đăng nhập, đăng ký, hoặc mở lại app): trình duyệt đã có lựa chọn mà khác tài khoản thì ghi lựa chọn của trình duyệt vào tài khoản; trình duyệt chưa có lựa chọn thì dùng ngôn ngữ của tài khoản; (d) tài khoản mới tạo (email hoặc Google) mặc định `vi`, rồi áp (c) | OQ-76; `docs/i18n_plan.md` 4.4 |
| BR-05 | **Phạm vi dịch:** mọi chữ giao diện (nhãn, nút, tiêu đề trang và tab trình duyệt, câu trạng thái rỗng, lỗi, mất mạng, toast, tooltip, `aria-label`); câu lỗi do backend trả về; thông báo và tiêu đề lịch nhắc do hệ thống sinh; nội dung danh mục: tên, mô tả, hướng dẫn chăm sóc của loại cây; tên, tác nhân gây bệnh, mô tả ngắn, triệu chứng, nguyên nhân, phòng ngừa, cách xử lý của bệnh; chú thích ảnh minh hoạ bệnh; dòng ghi công ảnh | D; OQ-75, OQ-77, OQ-78 |
| BR-06 | **Không dịch:** dữ liệu người dùng nhập (họ tên, tên cây, ghi chú, nhật ký), email, mã máy (mã loại cây, mã lớp mô hình, `code` của lỗi), phiên bản mô hình, giá trị enum lưu trong CSDL | D; TD-05 |
| BR-07 | Một trường nội dung danh mục chưa có bản tiếng Anh thì hiện bản tiếng Việt của trường đó; không để trống, không báo lỗi | OQ-75 |
| BR-08 | Câu tiếng Việt giữ nguyên như specs của từng feature. Câu tiếng Anh là bản dịch cùng nghĩa, cùng tham số, theo DS 9.1 (bản tiếng Anh). Claude soạn, đánh dấu ✎, Dương duyệt theo đợt; chữ ở màn kết quả chẩn đoán gửi thêm nhóm AI xem | OQ-80; DS 9.1 |
| BR-09 | Câu lỗi backend (`message` và `errors[].message`) theo ngôn ngữ của request: header `Accept-Language` bắt đầu bằng `en` thì tiếng Anh, còn lại (kể cả không gửi header) tiếng Việt. `statusCode`, `code`, `errors[].field` không đổi theo ngôn ngữ | OQ-78; TD-05 (sửa 01/12) |
| BR-10 | Thông báo và tiêu đề lịch nhắc do hệ thống sinh viết theo ngôn ngữ của người nhận (`users.locale`) **lúc tạo**. Đã tạo thì không đổi khi người dùng đổi ngôn ngữ. Áp cho thông báo nhắc việc (`my_plants`), tiêu đề lịch nhắc (`my_plants` R1, R2) và thông báo nhãn lạ gửi ADMIN (`diagnosis` BR-11). Mẫu câu: `template_i18n.md` | OQ-77 |
| BR-11 | Thông báo nhãn lạ vẫn không gửi trùng cho cùng một mã lớp (OQ-26), dù các ADMIN dùng ngôn ngữ khác nhau | OQ-26; OQ-77 |
| BR-12 | Tìm bệnh theo tên (thư viện bệnh, lịch sử tra cứu, danh sách bệnh ở trang quản trị) khớp cả tên tiếng Việt lẫn tên tiếng Anh, bất kể ngôn ngữ đang chọn | TD-40 |
| BR-13 | Tên tiếng Anh của loại cây không trùng nhau. Tên tiếng Anh của bệnh không trùng trong cùng loại cây (giống tên tiếng Việt, `catalog` BR-05) | OQ-75; `data_model.md` |
| BR-14 | Quản trị viên nhập bản tiếng Anh **không bắt buộc**. Điều kiện công khai bệnh (`catalog` BR-06) chỉ xét bản tiếng Việt. Danh sách bệnh ở trang quản trị đánh dấu bệnh còn thiếu bản tiếng Anh ✎ | OQ-79 |
| BR-15 | Số định dạng theo ngôn ngữ (`1.550`, `0,92` ↔ `1,550`, `0.92`). Ngày giữ `dd/MM/yyyy` (trục biểu đồ `dd/MM`) ở cả hai ngôn ngữ; giờ 24h | DS2-30; DS 9.2 |

## 4. Data requirements

- Bảng dùng (định nghĩa ở `docs/_shared/data_model.md`, không lặp lại cột): `users` (cột `locale`), `crops`, `diseases`, `disease_images` (các cột `*_en`), `reminders`, `notifications` (chữ sinh theo `users.locale`).
- Cột `*_en` cho phép NULL, độ dài tối đa bằng cột tiếng Việt tương ứng. Chuỗi rỗng lưu thành NULL.
- Nguồn bản tiếng Anh của dữ liệu thật (TD-41):

| `data_eng.xlsx` (sheet · cột) | Cột CSDL |
|---|---|
| Crop · `name` | `crops.name_en` |
| Crop · `description`, nối dòng "Photo: <author>, <license>" lấy từ References · `author_credit`, `image_license` (entity = Crop) | `crops.description_en` |
| Crop · `care_guide` | `crops.care_guide_en` |
| Disease · `name`, `pathogen`, `symptoms`, `causes`, `prevention`, `treatment` | `diseases.name_en`, `pathogen_en`, `symptoms_en`, `causes_en`, `prevention_en`, `treatment_en` |
| References · `summary` (entity = Disease) | `diseases.summary_en` |
| DiseaseImage · `caption`, nối " · Photo: <author>, <license>" (References, entity = Disease) | `disease_images.caption_en` |

  Ghép dòng theo mã (mã cây, mã nhãn), không theo số dòng. Cột không dịch (mã, `class_code`, `label_type`, `disease_data_row`, `image_url`, `severity`, `recheckDays`, `is_featured`, `status`) phải trùng với `data_vie.xlsx`; lệch thì báo lỗi và không ghi.
- Không có cột ⚠ (DC-xx) nào liên quan.

## 5. UI/UX requirements

- Nút đổi ngôn ngữ theo DS 7.20; vị trí: thanh trên vùng nội dung (≥ 768), menu tài khoản (< 768), góc trên phải màn đăng nhập và đăng ký. Mô tả màn: `design_system/screens/i18n.md`.
- Mọi màn của 7 feature hiện đủ bằng ngôn ngữ đang chọn, trừ dữ liệu ở BR-06 và chỗ fallback ở BR-07.
- Bố cục không vỡ ở cả hai ngôn ngữ, ở mọi bề rộng của DS 6.1.
- `<html lang>` theo ngôn ngữ đang chọn.
- Đổi ngôn ngữ thì dữ liệu từ API tải lại theo ngôn ngữ mới; trong lúc tải giữ nội dung cũ, không hiện skeleton toàn trang (DS 7.20).
- Bản tiếng Anh của chữ giao diện nằm trong code (`frontend/lib/<feature>/text.ts`, bản `en`) và là nguồn sự thật; `design_system/screens/<feature>.md` không chép lại. Mỗi đợt P4, Claude đưa bảng đối chiếu vi ↔ en để Dương duyệt (BR-08).

## 6. Technical requirements

Theo TD-40, TD-41. Chi tiết: `api_i18n.md`, `database_design_i18n.md`.

- **Frontend:** không thêm thư viện. `lib/i18n/` giữ ngôn ngữ ở client (`localStorage` + `users.locale`), `useText` / `pickText` chọn bản chữ, `format.ts` định dạng số theo ngôn ngữ. Mỗi file chữ có hai bản `vi`, `en` cùng kiểu TypeScript. Mọi request gửi `Accept-Language`. Mọi route vẫn tĩnh, tương thích TD-02.
- **Backend:** đọc `Accept-Language`, không thêm thư viện. Exception filter chung chọn bản câu lỗi. API đọc trả nội dung danh mục theo ngôn ngữ với fallback (BR-07). `PATCH /users/me` nhận `locale`. Job nhắc việc và thông báo nhãn lạ viết theo `users.locale`.
- **CSDL:** một migration mới thêm `users.locale` và 11 cột `*_en` (`database_design_i18n.md` mục 4). Không sửa migration cũ.
- **Seed:** `seed:real` đọc thêm `data/data_eng.xlsx` (thiếu file thì bỏ qua phần tiếng Anh).
- **AI service:** không đổi.
- **Kiểm tra:** script `npm run check:i18n` (frontend) báo chữ tiếng Việt viết cứng trong `components/`, `app/` (bỏ chú thích và `/dev`); test backend kiểm mỗi câu lỗi có đủ bản tiếng Anh.

## 7. Điểm chưa chốt

| Mã | Nội dung | Ảnh hưởng tới US/BR |
|---|---|---|
| OQ-80 (đợt duyệt) | Câu tiếng Anh của chữ giao diện và câu lỗi chưa soạn; soạn và duyệt theo đợt ở P2, P4 | BR-08 |
| DC-12 (hoãn) | ERD, Chương 4 và Function List ngoài repo chưa có yêu cầu song ngữ và các cột mới | — (cập nhật khi viết báo cáo) |

## 8. Checklist verify (bước 5)

- [x] BA: US và BR lấy từ quyết định 01/12 (OQ-75 → OQ-81, TD-40, TD-41, DS2-30)
- [ ] Tester: mỗi BR kiểm thử được (`test_case_i18n.md`)
- [ ] Dev: đủ rõ để code, dữ liệu khớp `data_model.md`
- [ ] Nhóm AI: xem câu tiếng Anh ở màn kết quả chẩn đoán (BR-08), khi soạn ở P4
- [ ] `/cross-check i18n specs` (build-first: làm ở giai đoạn test)

## Lịch sử thay đổi

| Ngày | Phiên bản | Nội dung | Người |
|---|---|---|---|
| 01/12/2026 | 0.1 | Soạn mới từ `docs/i18n_plan.md` và quyết định OQ-75 → OQ-81, TD-40, TD-41, DS2-30. Chuyển VERIFIED (build-first) | Claude theo quyết định của Dương |
