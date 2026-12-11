# Kế hoạch song ngữ Việt – Anh (i18n)

> Trạng thái: **Đã chốt 01/12/2026**: Dương chốt làm bản hai ngôn ngữ và duyệt mục 3 theo đề xuất. Đã ghi vào `docs/_shared/open_questions.md` (OQ-75 → OQ-81, TD-40, TD-41) và design system (DS2-30). Tiến độ ở mục 5. Làm trước đợt layout mobile.
> Feature `i18n`: tài liệu ở `docs/i18n/`, mô tả màn ở `design_system/screens/i18n.md`.

## 1. Mục tiêu và phạm vi

- Cả web app dùng được bằng tiếng Việt hoặc tiếng Anh. Có một nút đổi ngôn ngữ: bấm là đổi ngay, không tải lại trang, lần sau mở app vẫn giữ lựa chọn.
- Tiếng Việt là ngôn ngữ gốc và mặc định. Câu tiếng Việt vẫn chép đúng specs, bản tiếng Anh là bản dịch. Chỗ nào chưa có bản tiếng Anh thì hiện bản tiếng Việt (fallback), không để trống.
- Làm xong trước đợt layout mobile, để đợt đó kiểm bề rộng màn hình với cả hai ngôn ngữ trong một lần.

Có ba lớp chữ cần dịch:

| Lớp | Ở đâu | Khối lượng | Bản tiếng Anh |
|---|---|---|---|
| Chữ giao diện | `frontend/lib/*/text.ts`, khoảng 40 component, 25 tiêu đề trang | ~470 dòng đã gom vào file text, ~100 dòng viết thẳng trong component | Chưa có. Claude soạn, Dương duyệt |
| Câu backend trả về | `backend/src/modules/*/*-messages.ts`, `common/exceptions/default-errors.ts`, câu thông báo nhắc việc | ~80 dòng, ~50 chỗ gắn câu vào DTO | Chưa có. Claude soạn, Dương duyệt |
| Nội dung danh mục trong CSDL | `crops`, `diseases`, `disease_images` | 7 cây, 26 bệnh, 26 ảnh | **Đã có** trong `data/data_eng.xlsx` |

**Không dịch:** dữ liệu người dùng nhập (tên cây, ghi chú, nhật ký, tiêu đề lịch nhắc tự đặt), mã máy và enum (`RICE`, `DISEASE`, `class_code`…), tài liệu trong `docs/`, trang kiểm tra `/dev`. AI service giữ nguyên vì chỉ trao đổi bằng mã.

## 2. Hiện trạng (khảo sát 01/12)

### 2.1 File `data/data_eng.xlsx`

Claude đã đối chiếu từng dòng với `data_vie.xlsx`:

- Hai file có cùng 11 sheet. Ba sheet ghi chú đổi tên: `Hướng dẫn` → `Guide`, `Kết quả model` → `ModelResults`, `Từ điển trường` → `FieldGuide`. Năm sheet mà `seed:real` đọc (Crop, Disease, DiseaseImage, ModelMapping, References) giữ nguyên tên sheet, dòng tiêu đề vẫn là dòng 4.
- Chỉ 4 tên cột khác nhau: `Tên hiển thị` → `Display name` (ModelMapping), `Tên` → `Name`, `Chu kỳ tưới tham khảo (ngày)` → `Reference watering interval (days)`, `Chu kỳ bón phân tham khảo (ngày)` → `Reference fertilizing interval (days)` (References). Parser hiện tại (`real-data.ts`) đọc theo tên cột tiếng Việt, nên phải nhận thêm các tên tiếng Anh này.
- Số dòng khớp nhau (7 / 26 / 26 / 32 / 44). Các cột mã cây, mã nhãn, `class_code`, `label_type`, `disease_data_row`, `image_url`, `severity`, `recheckDays`, `is_featured`, `status` giống hệt nhau.
- Các cột đã dịch: `name`, `description`, `care_guide`, `symptoms`, `causes`, `prevention`, `treatment`, `summary`, `caption`. Có hai điểm cần lưu ý:
  - Cột `pathogen` cũng được dịch ở 11/26 bệnh, ở phần chú thích (vd "đồng danh" → "synonym"). Vì vậy `pathogen` cũng cần bản tiếng Anh.
  - `author_credit` và `image_license` khác nhau ở 38 ô ("và cộng sự" → "et al."). Hai cột này dùng để ghép dòng ghi công ảnh bằng tiếng Anh.
- Không có ô tiếng Anh nào trống ở chỗ ô tiếng Việt có dữ liệu. Độ dài lớn nhất đều nằm trong giới hạn cột (care_guide 371 ký tự, pathogen 94/150, caption 64/255).
- Tên cây tiếng Anh: Rice, Maize, Bell pepper, Tomato, Apple, Grape, Potato.

### 2.2 Frontend

- Next.js 16 với 27 route, route nào cũng tĩnh (○). `app/layout.tsx` ghi cứng `<html lang="vi">`.
- Phần lớn chữ đã được gom theo feature thành object hằng: `lib/{catalog,plants,diagnosis,dashboard,library,history}/text.ts`, `lib/auth/messages.ts`, `lib/api/errors.ts`, `lib/navigation.ts`. Một số câu viết dạng hàm, ví dụ `LAST_DIAGNOSED: (date) => …`.
- Một phần chữ còn viết thẳng trong component, nhiều nhất ở `profile-view`, `register-view`, `login-view`, `sidebar`, `health-status`, `user-menu`, `date-field`, `ds/field` ("Ẩn mật khẩu"), `toast`, `page-header`.
- `Intl.NumberFormat("vi-VN")` xuất hiện ở 3 chỗ, `toLocaleUpperCase("vi")` ở `ds/avatar.tsx`.
- 25 trang khai báo `export const metadata = { title }` dạng tĩnh.
- Khu người dùng và màn đăng nhập chỉ hiện nội dung sau khi biết trạng thái phiên (`RequireAuth`, `useAuthRedirect`); trước đó chỉ hiện skeleton. Nhờ vậy app đọc được ngôn ngữ đã chọn ở client trước khi hiện chữ, không bị nháy chữ Việt.
- Frontend chưa có test.

### 2.3 Backend

- Câu lỗi nằm ở các file `*-messages.ts` (catalog 21 dòng, accounts 13, plants 9, diagnosis…) và `default-errors.ts`. DTO gắn thẳng câu vào decorator `class-validator` (khoảng 50 chỗ). TD-05 quy định `message` là câu tiếng Việt chép đúng specs.
- Có 3 chỗ **lưu chữ tiếng Việt vào CSDL**:
  - `notifications.title` và `content`: job nhắc việc ghép câu bằng `reminderNotice()` (`plants/reminder-rules.ts`).
  - `reminders.title` của lịch nhắc do hệ thống gợi ý, lấy từ `REMINDER_TITLES` ("Kiểm tra lại cây", "Tưới nước"…).
  - `crops.description`: `seed:real` nối thêm dòng "Ảnh: <tác giả>, <giấy phép>" vào cuối mô tả.
- Tìm theo tên bệnh bằng `ILIKE` trên `d.name` ở 3 chỗ: thư viện bệnh, danh sách bệnh ở trang quản trị, lịch sử tra cứu.

### 2.4 Quy định sẽ phải sửa

Các quy định đang giả định chỉ có tiếng Việt: CLAUDE.md luật 10 (chữ giao diện viết bằng tiếng Việt), TD-05 (`message` là tiếng Việt), DS 9.1 (nội dung tiếng Việt) và DS 9.2 (định dạng số kiểu Việt), `data_model.md`, TD-37 (`seed:real` chỉ đọc `data_vie.xlsx`). Theo luật 9, Claude chỉ đề xuất sửa; Dương duyệt rồi mới sửa.

## 3. Quyết định (Dương chốt 01/12: theo đề xuất ở mọi mục)

| Mã | Câu hỏi | Phương án | Đề xuất (đã chốt) |
|---|---|---|---|
| OQ-75 | Lưu nội dung danh mục bằng tiếng Anh ở đâu? | **A.** Thêm cột `_en` bên cạnh cột gốc: `crops` thêm 3 cột (`name_en`, `description_en`, `care_guide_en`), `diseases` thêm 7 cột (`name_en`, `pathogen_en`, `summary_en`, `symptoms_en`, `causes_en`, `prevention_en`, `treatment_en`), `disease_images` thêm 1 cột (`caption_en`). **B.** Tạo 3 bảng dịch `crop_translations`, `disease_translations`, `disease_image_translations`, khoá `(id, locale)` | **A.** App chỉ có hai ngôn ngữ cố định, nên truy vấn không cần join; migration, seed và form quản trị cũng đơn giản hơn. Phương án B chỉ đáng làm khi sau này thêm ngôn ngữ thứ ba. Chọn phương án nào thì cũng phải sửa `data_model.md` và ERD trong báo cáo |
| OQ-76 | Lưu ngôn ngữ người dùng đã chọn ở đâu? | **A.** Chỉ trên trình duyệt (`localStorage`). **B.** Thêm cột `users.locale` (`VARCHAR(2) NOT NULL DEFAULT 'vi'`, CHECK `vi`/`en`), `localStorage` chỉ làm bản đệm | **B.** Đổi máy vẫn giữ được lựa chọn. Job nhắc việc chạy ở server, không có trình duyệt, nên cần cột này để biết viết thông báo bằng ngôn ngữ nào |
| OQ-77 | Xử lý thế nào với thông báo và tiêu đề lịch nhắc do hệ thống sinh (đang lưu thành chữ trong CSDL)? | **A.** Sinh theo `users.locale` lúc tạo; bản đã tạo giữ ngôn ngữ của lúc tạo. **B.** Chỉ lưu mã và tham số, đến lúc đọc mới dịch (phải thêm cột và sửa API thông báo) | **A.** Ít thay đổi nhất. Hạn chế: người dùng đổi ngôn ngữ thì thông báo cũ vẫn ở ngôn ngữ cũ, giống email đã gửi đi |
| OQ-78 | Câu lỗi do backend trả về dịch ở đâu? | **A.** Backend trả `message` theo header `Accept-Language`; bản `vi` giữ nguyên câu trong specs. **B.** Frontend tự dịch theo `code` | **A.** Mỗi câu chỉ có một nguồn. Dịch được cả lỗi theo từng trường (`errors[]`) mà frontend không cần biết hết các mã lỗi. Phải sửa TD-05 |
| OQ-79 | Quản trị viên có sửa được bản tiếng Anh ở màn quản trị danh mục không? | **A.** Có: form cây và form bệnh thêm phần "Tiếng Anh", không bắt buộc nhập. **B.** Không: bản tiếng Anh chỉ cập nhật qua file `data_eng.xlsx` và lệnh `seed:real` | **A**, nhưng làm sau cùng (P5) và có thể bỏ nếu thiếu thời gian. Quy tắc công khai bệnh vẫn chỉ bắt buộc bản tiếng Việt |
| OQ-80 | Ai viết bản tiếng Anh cho khoảng 650 dòng chữ giao diện và câu lỗi (không có trong file của nhóm AI)? | — | Claude soạn theo từng feature, đánh dấu ✎ theo quy ước hiện có, Dương duyệt theo từng đợt. Riêng chữ ở màn kết quả chẩn đoán (độ tin cậy, "có khả năng") gửi nhóm AI xem thêm |
| OQ-81 | Lần đầu mở app thì hiện ngôn ngữ nào? | **A.** Luôn tiếng Việt. **B.** Theo ngôn ngữ của trình duyệt | **A.** Người dùng chính là người Việt. Cách này cũng tránh việc app tự chuyển sang tiếng Anh chỉ vì trình duyệt cài tiếng Anh |
| DS2-30 | Định dạng số, ngày và vị trí nút đổi ngôn ngữ | — | Số theo ngôn ngữ đang chọn (`1.550`, `0,92` ↔ `1,550`, `0.92`). Ngày giữ `dd/MM/yyyy` ở cả hai ngôn ngữ, vì `DateField` đã khoá mặt nạ này (DS2-28) và để tránh nhầm với kiểu `mm/dd`. Vị trí nút: xem mục 4.4 |

## 4. Thiết kế đề xuất (giả định Dương chọn các phương án đề xuất ở mục 3)

### 4.1 Frontend: tự làm, không thêm thư viện

Không dùng `next-intl` hay thư viện tương tự, vì các thư viện này xoay quanh một trong hai cách: đặt ngôn ngữ trên URL (`/en/...`, phải đổi toàn bộ route) hoặc đọc cookie ở server (route không còn tĩnh). App này hiện chữ ở client sau khi biết trạng thái phiên, và chữ đã được gom sẵn thành object TypeScript, nên chỉ cần thêm bản `en` cùng kiểu. Bản `en` thiếu câu hoặc sai tham số hàm thì TypeScript báo lỗi.

- `lib/i18n/locale.ts`: kiểu `Locale = "vi" | "en"` và một store nhỏ trong module: đọc/ghi `localStorage`, đặt `document.documentElement.lang`, báo cho các component đang theo dõi.
- `lib/i18n/use-locale.ts`:
  - `useLocale()` dùng `useSyncExternalStore`, server snapshot là `vi`.
  - `useText(dict)` trả bản chữ theo ngôn ngữ đang chọn.
  - `pickText(dict)` cho code nằm ngoài React (kiểm tra dữ liệu nhập, `ApiError.network()`).
- `lib/i18n/format.ts`: định dạng số, phần trăm và ngày theo ngôn ngữ; thay cho 4 chỗ đang ghi cứng `vi-VN`.
- Mỗi file `lib/<feature>/text.ts` đổi thành:

  ```ts
  const vi = {
    PAGE_TITLE: "Cây trồng của tôi",
    LAST_DIAGNOSED: (date: string) => `Chẩn đoán gần nhất: ${date}`,
    // …
  }
  const en: typeof vi = {
    PAGE_TITLE: "My plants",
    LAST_DIAGNOSED: (date) => `Last diagnosed: ${date}`,
    // …
  }
  export const PLANTS_TEXT = { vi, en }
  ```

  Trong component, thay `PLANTS_TEXT.X` bằng `const T = useText(PLANTS_TEXT)` rồi dùng `T.X`. Chữ đang viết thẳng trong component chuyển vào file text của feature đó; chữ dùng chung ("Đóng", "Thử lại", "Quay lại"…) đưa vào `lib/i18n/common-text.ts`.
- `lib/api/client.ts` gửi thêm header `Accept-Language: vi|en`. `useApiRequest` đưa ngôn ngữ vào khoá, nên khi đổi ngôn ngữ, dữ liệu trên màn tự tải lại. `lib/diagnosis/result-cache.ts` cũng phải khoá theo ngôn ngữ (hoặc xoá cache khi đổi ngôn ngữ).
- Tiêu đề trang: `metadata` tĩnh vẫn để bản tiếng Việt; thêm một cách đặt `document.title` theo ngôn ngữ ở client. Trước khi chọn cách, đọc tài liệu Next 16 trong `node_modules/next/dist/docs/` (luật 3).

### 4.2 Backend

- **Xác định ngôn ngữ:** thêm `common/i18n/` gồm hàm `resolveLocale(req)` đọc `Accept-Language` (giá trị bắt đầu bằng `en` thì là `en`, còn lại là `vi`) và decorator `@ReqLocale()`. Không thêm thư viện.
- **Câu lỗi:** các file `*-messages.ts` đổi thành cặp `{ vi, en }` theo khoá. DTO và `AppException` chỉ truyền **khoá**; exception filter chung đổi khoá thành câu theo ngôn ngữ của request. Bản `vi` giữ nguyên chữ hiện tại, nên các test cũ vẫn qua.
- **Đọc danh mục:** thêm helper `localizedColumn(alias, column, locale)`; khi ngôn ngữ là `en`, helper sinh `COALESCE(d.name_en, d.name)`. Áp cho mọi API có đọc tên cây, tên bệnh hoặc nội dung bệnh: thư viện bệnh, kết quả chẩn đoán, lịch sử, cây của tôi (bệnh đang mắc, dòng thời gian), dashboard, danh sách loại cây ở màn chẩn đoán. Tìm kiếm `ILIKE` chạy trên cả `name` và `name_en`.
- **API quản trị danh mục:** trả cả hai bản để quản trị viên sửa; nhận thêm các trường không bắt buộc `nameEn`, `summaryEn`… Thêm ràng buộc không trùng tên cho bản tiếng Anh: `uq_crops_name_en`, và `(crop_id, name_en)` cho bệnh.
- **Tài khoản:** `GET /me` và kết quả đăng nhập trả thêm `locale`; `PATCH /me` nhận `locale`.
- **Nhắc việc:** `reminderNotice()` và `REMINDER_TITLES` có hai bản. Job đọc `users.locale` của chủ cây để chọn bản. Thông báo gửi ADMIN khi gặp `class_code` lạ viết theo ngôn ngữ của từng ADMIN.
- **Migration mới** (không sửa migration đã chạy): thêm 11 cột `_en` và cột `users.locale`, có đủ `up`/`down`. Cập nhật entity; `npm run schema:log` phải báo "Your schema is up to date".

### 4.3 Nạp dữ liệu tiếng Anh (`seed:real`)

- Đọc `data_vie.xlsx` (bắt buộc) và `data_eng.xlsx` (tuỳ chọn; thiếu file thì bỏ qua phần tiếng Anh).
- Dùng chung parser hiện có, thêm bảng tên cột thay thế cho 4 cột khác tên.
- Đối chiếu hai file trước khi ghi: cùng mã cây, cùng mã nhãn, cùng thứ tự dòng Disease, các cột không dịch phải giống nhau. Sai ở đâu thì báo theo sheet / dòng / cột và không ghi gì, giống cách làm hiện tại.
- Ghi vào các cột `_en`. Mô tả cây bằng tiếng Anh nối thêm dòng "Photo: <author>, <license>", lấy từ `author_credit` và `image_license` của file tiếng Anh.
- Thêm test vào `real-data.spec.ts`; cập nhật `data/README.md`.

### 4.4 Nút đổi ngôn ngữ (cần thêm vào design system)

- Một nút bật/tắt gồm icon `Languages` (lucide) và tên ngôn ngữ sẽ chuyển sang: "English" khi đang dùng tiếng Việt, "Tiếng Việt" khi đang dùng tiếng Anh. Bấm là đổi ngay, không cần toast.
- Vị trí:
  - Từ 768 px trở lên: trên thanh trên của vùng nội dung, bên trái chuông thông báo (DS 6.5: "Phải: chuông, rồi menu tài khoản").
  - Dưới 768 px: là một mục trong menu tài khoản, vì thanh trên mobile (cao 56) không đủ chỗ. Đợt layout mobile sẽ xem lại vị trí này.
  - Màn đăng nhập và đăng ký: góc trên phải của khung biểu mẫu, để người chưa đăng nhập cũng đổi được.
- Nhớ lựa chọn (chốt ở `specs_i18n.md` BR-04): lựa chọn luôn lưu trên trình duyệt; đã đăng nhập thì mỗi lần đổi cũng ghi vào tài khoản. Khi có phiên, trình duyệt đã có lựa chọn mà khác tài khoản thì ghi lựa chọn của trình duyệt vào tài khoản; trình duyệt chưa có lựa chọn (máy mới) thì theo tài khoản. *(Sửa 01/12 khi soạn specs: thay cách "chỉ ghi khi vừa đổi ở màn đăng nhập", vì cách đó phải theo dõi thêm trạng thái mà kết quả gần như giống nhau.)*

### 4.5 Kiểm tra tự động

- Grep chữ tiếng Việt có dấu trong `frontend/components` và `frontend/app` (bỏ chú thích và `/dev`) phải ra 0 dòng. Đưa lệnh grep này thành script `npm run check:i18n` (chỉ thêm script, không thêm thư viện).
- Backend: thêm test kiểm mỗi file messages có đủ khoá ở cả hai bản; thêm test e2e gửi `Accept-Language: en` cho vài API chính (thư viện bệnh, chi tiết bệnh, lỗi đăng nhập, lỗi validation).
- Chạy kiểm trên trình duyệt như đợt R3 của bản v2.1 (hồ sơ đợt đó đã xoá khỏi repo 11/12, còn trong lịch sử git; mã quyết định tra ở `docs/ui_v4_migration.md` mục 6) với mọi route × 2 ngôn ngữ ở 3 bề rộng 1440, 768, 390 để bắt chữ tràn.

## 5. Lộ trình

| Giai đoạn | Việc | Kiểm được bằng | Ước lượng |
|---|---|---|---|
| **P0** · Chốt và tài liệu | Dương trả lời mục 3. Ghi OQ/TD vào `open_questions.md`. Tạo `docs/i18n/specs_i18n.md` (VERIFIED build-first). Đề xuất sửa `data_model.md`, `technical_overview.md` (TD-40), DS (9.1, 9.2, nút đổi ngôn ngữ), luật 10, TD-05, rules FE/BE | Dương duyệt, tài liệu sang REVIEWED | 0,5 ngày |
| **P1** · Nền móng frontend | `lib/i18n/*`, nút đổi ngôn ngữ, header `Accept-Language`, `html lang`, định dạng số | Bấm nút thì `lang` và định dạng số đổi theo (chữ chưa đổi) | 0,5 ngày |
| **P2** · Backend và CSDL | Migration, entity, `resolveLocale`, đọc danh mục theo ngôn ngữ, tìm kiếm trên 2 cột, câu lỗi theo khoá, nhắc việc theo `users.locale`, `PATCH /me` | `lint`, `build`, `test`, `test:e2e`, `schema:log` đều qua; gọi API với `Accept-Language: en` thì ra chữ tiếng Anh, chưa có dữ liệu thì ra tiếng Việt | 1,5 ngày |
| **P3** · Nạp dữ liệu tiếng Anh | `seed:real` đọc thêm `data_eng.xlsx`, chạy `npm run seed:real -- --publish` | 7 cây, 26 bệnh, 26 ảnh có bản tiếng Anh | 0,5 ngày |
| **P4** · Chữ giao diện | Làm theo từng feature, mỗi đợt một commit, Dương duyệt bản dịch ✎ sau mỗi đợt: (1) khung app, `components/ds`, auth, profile; (2) diagnosis; (3) history; (4) my_plants và thông báo; (5) disease_library; (6) catalog; (7) dashboard | Mọi màn của đợt hiện đủ tiếng Anh; `typecheck`, `lint`, `build` qua, vẫn đủ 27 route tĩnh | 2–3 ngày |
| **P5** · Sửa bản tiếng Anh ở trang quản trị | Form cây và form bệnh thêm phần "Tiếng Anh"; danh sách bệnh đánh dấu bệnh chưa có bản tiếng Anh | Tạo và sửa bệnh có bản tiếng Anh | 1 ngày (có thể bỏ) |
| **P6** · Nghiệm thu | Grep ra 0 chữ Việt viết cứng; kiểm trên trình duyệt (route × 2 ngôn ngữ × 3 bề rộng); `/review-code`, `/run-tests`, `/cross-check i18n impl` | Báo cáo và evidence | 1 ngày |

Tổng cộng khoảng 6–7 ngày làm việc. P1 và P2 làm song song được. P4 cần P1 xong trước; phần dữ liệu danh mục của P4 cần P2 và P3. Xong P6 mới chuyển sang đợt layout mobile.

### Tiến độ

| Giai đoạn | Trạng thái | Ghi chú |
|---|---|---|
| P0 | **Xong (01/12)**: Dương duyệt tài liệu (REVIEWED, cổng 2), câu ✎ và mục 8; đã áp mục 8 | Đã ghi: `open_questions.md` (OQ-75 → OQ-81, TD-40, TD-41, sửa TD-05, TD-37), `data_model.md` (cột mới, quy tắc mục 5, seed mục 6), DS (DS2-30; 6.5, 7.20, 9.1, 9.2), `docs/README.md` (dòng 8). Tài liệu mới: `docs/i18n/specs_i18n.md` (VERIFIED build-first), `api_i18n.md`, `database_design_i18n.md`, `template_i18n.md`, `test_case_i18n.md`, `test_plan_i18n.md` (DRAFT), `design_system/screens/i18n.md` (DRAFT). Chưa sửa code |
| P1 | **Xong (01/12)** | `lib/i18n/` (store, `useLocale`, `useText`, `pickText`, `format.ts`, `common-text.ts`, `HtmlLang`), `LanguageToggle` ở T1, T2, T3, `Accept-Language` ở `lib/api/client.ts`, khoá ngôn ngữ trong `useApiRequest` và `result-cache`, đồng bộ `users.locale` trong `AuthProvider` (BR-04), thay 4 chỗ ghi cứng `vi-VN`, script `npm run check:i18n` (lúc xong P1: 89 dòng, P4 đưa về 0). Lint, typecheck, build qua; 25 route vẫn tĩnh |
| P2 | **Xong (01/12)** | Migration `BilingualContent1796169600000` (đã chạy, thử revert), entity; `common/i18n/` (`resolveLocale`, `@ReqLocale`, `localizedColumn`, `pickLocalized`, `registerMessages`/`translate`); filter trả lỗi theo ngôn ngữ, header `Content-Language`; ~70 câu lỗi có bản tiếng Anh (Claude dịch); API đọc theo ngôn ngữ (L1–L3, B7, D1, D2, H1, P1–P4, P6, S1, S2, M1, B1, C1), tìm trên 2 cột; U1/U2 `locale`; lịch nhắc, thông báo, thông báo nhãn lạ theo `users.locale`. Lint, build, 371 unit, 242 e2e (có `test/i18n.e2e-spec.ts`) qua; app khởi động được |
| P3 | **Xong (01/12)** | `seed:real` đọc thêm `data_eng.xlsx` (`parseRealData(wb, 'en')` + `mergeEnglish` đối chiếu theo mã), ghi cột `*_en`, ghi `caption_en` cho ảnh đã có. Đã nạp vào CSDL dev: 7/7 loại cây, 26/26 bệnh, 25/25 ảnh (ảnh `Rice_1` vẫn thiếu, OQ-74). Chạy bằng bản biên dịch ra thư mục tạm để không làm dừng `npm run dev`; lệnh chuẩn vẫn là `npm run seed:real -- --publish`. Lint, typecheck, 376 unit qua |
| P4 | **Xong (01/12)** | Chữ giao diện của cả 7 feature và phần dùng chung có hai bản `vi`/`en` (6 nhánh song song theo file sở hữu + nhánh chính cho `components/ds`, `ui`, `layout`, auth, hồ sơ, điều hướng). Hợp đồng: mọi bộ chữ là `{ vi, en }` cùng kiểu, component dùng `useText`, code ngoài React dùng `pickText`; tiêu đề tab qua `useDocumentTitle`; trang có tiêu đề động chuyển phần khung sang component client (`*PageShell`/`*Page`), `page.tsx` giữ `metadata` bản `vi`. Kiểm chứng: `check:i18n` = 0, typecheck, lint, build qua (25 route tĩnh), 551/552 chuỗi tiếng Việt của commit trước còn nguyên (chuỗi còn lại là mẫu tiêu đề `%s · …`, nay sinh từ hàm, ra cùng chuỗi), 22 route trả 200 trên `next dev`. Thuật ngữ: `docs/i18n/translation_glossary.md` |
| P5, P6 | Chưa bắt đầu | P5 (form quản trị nhập bản tiếng Anh): **Dương chốt làm (04/12)**, đặt sau W1 của `docs/web_test_plan.md`, đi theo `/feature-dev`. P6 nghiệm thu theo `test_plan_i18n.md`, là W4 của `docs/web_test_plan.md` |

## 6. Rủi ro và cách xử lý

- **Một màn trộn hai ngôn ngữ:** bệnh mới tạo chưa có bản tiếng Anh sẽ hiện tiếng Việt (fallback). Chấp nhận được; P5 đánh dấu những bệnh này để quản trị viên bổ sung.
- **Chữ tiếng Anh dài hơn ở vài chỗ** (nút, chip, dock, bảng catalog ở 1024): kiểm ở P6. Nhìn chung tiếng Anh ngắn hơn tiếng Việt, mà bố cục đã chừa chỗ cho tiếng Việt.
- **Thông báo cũ không đổi ngôn ngữ** (theo OQ-77 phương án A): ghi rõ trong specs để không bị coi là lỗi khi test.
- **Test backend đang so khớp câu tiếng Việt** (45 file spec): mặc định là `vi` nên không vỡ; chỉ cần thêm các ca `en`.
- **Báo cáo đồ án:** ERD và Chương 4 nằm ngoài repo, cần cập nhật các cột mới và yêu cầu song ngữ.

## 7. Bước tiếp theo

1. ~~Dương trả lời mục 3~~ (xong 01/12, theo đề xuất).
2. ~~Claude ghi quyết định, soạn specs và tài liệu kỹ thuật~~ (xong 01/12, xem mục 5 "Tiến độ").
3. Dương duyệt tài liệu `docs/i18n/` và `design_system/screens/i18n.md` (có thể chạy `/cross-check i18n docs` trước), chuyển sang REVIEWED.
4. Dương duyệt mục 8; Claude sửa các file được bảo vệ đúng như đã duyệt.
5. `/feature-dev i18n`: kế hoạch code P1 + P2, Dương OK rồi mới code.

## 8. Sửa file được bảo vệ (CLAUDE.md luật 9; Dương duyệt cùng P0, đã áp 01/12)

Các file dưới đây trước đây giả định giao diện chỉ có tiếng Việt. Dương duyệt cả 15 mục cùng P0; Claude đã sửa đúng như cột "Đề xuất" ngày 01/12 (R9 thêm một câu: `check:i18n` chỉ ghi con số, chưa chặn, cho tới khi P4 xong; R13 thêm hai dòng TD-40, TD-41 ngay sau TD-14).

| # | File · chỗ | Hiện tại | Đề xuất |
|---|---|---|---|
| R1 | `CLAUDE.md` mục 4, luật 10 | "Tài liệu, chú thích nghiệp vụ và chữ trên giao diện viết bằng tiếng Việt có dấu. Tên biến, hàm, bảng, cột, endpoint viết bằng tiếng Anh." | "Tài liệu và chú thích nghiệp vụ viết bằng tiếng Việt có dấu. Giao diện có hai ngôn ngữ (feature `i18n`, TD-40): bản tiếng Việt là bản gốc, chép đúng specs; bản tiếng Anh là bản dịch cùng nghĩa, đặt cạnh bản tiếng Việt trong cùng file chữ. Không viết chữ hiển thị thẳng trong component. Tên biến, hàm, bảng, cột, endpoint viết bằng tiếng Anh." |
| R2 | `CLAUDE.md` mục 6, dòng "Feature" | "gồm `auth`, `diagnosis`, `history`, `my_plants`, `disease_library`, `catalog`, `dashboard`" | Thêm `i18n` (song ngữ, cắt ngang mọi feature) |
| R3 | `.claude/rules/backend/be-coding-rules.md` mục 5, dòng định dạng lỗi | "`message` là câu tiếng Việt **chép đúng từ specs**." | "`message` và `errors[].message` theo ngôn ngữ của request (`Accept-Language`, mặc định tiếng Việt): bản tiếng Việt **chép đúng từ specs**, bản tiếng Anh đặt cạnh trong cùng file messages [TD-05 sửa 01/12, TD-40]. Câu mới phải có đủ hai bản." |
| R4 | `be-coding-rules.md` mục 5 (thêm dòng) | — | "Trường lấy từ cột có bản `*_en` trả theo ngôn ngữ của request qua helper `localizedColumn` (fallback cột gốc), không tự viết `COALESCE` ở từng service. Tìm theo tên khớp cả hai cột [TD-40, `docs/i18n/database_design_i18n.md`]." |
| R5 | `be-coding-rules.md` mục 8 (thêm dòng) | — | "Tiêu đề lịch nhắc và nội dung thông báo viết theo `users.locale` của người nhận lúc tạo; mẫu câu ở `docs/i18n/template_i18n.md` [OQ-77]." |
| R6 | `.claude/rules/backend/database-rules.md` mục 6, dòng seed | "…nạp bằng `npm run seed:real` [TD-37, TD-38]…" | Thêm: "Bản tiếng Anh (cột `*_en`) nạp cùng lệnh từ `data/data_eng.xlsx` [TD-41]." |
| R7 | `.claude/rules/frontend/fe-coding-rules.md` mục 5 | "Hiển thị `message` (đã là câu tiếng Việt đúng specs)." | "Hiển thị `message` (backend đã trả theo ngôn ngữ đang chọn)." |
| R8 | `fe-coding-rules.md` mục 7, dòng đầu | "`<html lang="vi">`. Toàn bộ chữ trên giao diện bằng tiếng Việt có dấu. Câu thông báo **chép đúng từ specs**, không tự viết lại [C4]." | "`<html lang>` theo ngôn ngữ đang chọn (`lib/i18n`). Mọi chữ hiển thị (kể cả `aria-label`, `placeholder`, `title`, tiêu đề trang) nằm trong file chữ của feature (`lib/<feature>/text.ts`) với hai bản `vi`, `en` cùng kiểu; component lấy qua `useText`, code ngoài React qua `pickText`. Không viết chữ thẳng trong component; `npm run check:i18n` phải ra 0. Số và ngày định dạng qua `lib/i18n/format.ts`, không ghi cứng `vi-VN`. Câu tiếng Việt **chép đúng từ specs**, không tự viết lại [C4, TD-40]." |
| R9 | `fe-coding-rules.md` mục 8 (lệnh kiểm tra) | `npm run lint && npm run typecheck && npm run build` | Thêm `npm run check:i18n` |
| R10 | `.claude/rules/frontend/ui-design-rules.md` mục 2, dòng "Câu chữ" và checklist mục 3 | "Câu chữ chép đúng specs và file screens. Câu mới do Claude soạn đánh dấu ✎…" | Thêm: "Câu mới có đủ bản tiếng Anh theo DS 9.1." Checklist thêm: "- [ ] Màn hiển thị đủ ở cả hai ngôn ngữ, không tràn chữ ở 390 và 1440" |
| R11 | `.claude/rules/tester/testing-rules.md` mục 1, danh sách mã feature | `AUTH`, `DIAG`, `HIST`, `PLANT`, `LIB`, `CAT`, `DASH` | Thêm `I18N` |
| R12 | `technical_overview.md` mục 3, dòng "Frontend ↔ Backend" | "…lỗi `{statusCode, code, message, errors?}`…" | Thêm: "Mọi request gửi `Accept-Language` (`vi` hoặc `en`); `message` lỗi và nội dung danh mục trả theo ngôn ngữ đó (TD-40)." |
| R13 | `technical_overview.md` mục 10, bảng quyết định | Dòng TD-05 không nhắc ngôn ngữ; chưa có TD-40, TD-41 | Dòng TD-05 thêm "`message` theo ngôn ngữ của request (sửa 01/12)". Thêm hai dòng TD-40 (kiến trúc song ngữ, không thêm thư viện) và TD-41 (`seed:real` đọc `data_eng.xlsx`), trạng thái "Đã chốt" |
| R14 | `project_overview.md` mục 8, BR-G09 | "Giao diện tiếng Việt, xưng "bạn", câu ngắn. Kết quả AI dùng từ "có khả năng"…" | "Giao diện tiếng Việt (mặc định) và tiếng Anh, đổi bằng một nút (feature `i18n`, 01/12). Bản tiếng Việt xưng "bạn", câu ngắn. Kết quả AI dùng "có khả năng" (bản tiếng Anh: "likely"), không khẳng định tuyệt đối" |
| R15 | `design_overview.md` mục 1, dòng "UX rules" | "Câu chữ chép đúng specs; câu Claude soạn đánh dấu ✎. Định dạng ngày, số ở 9.2…" | Thêm: "Bản tiếng Anh theo 9.1; định dạng số theo ngôn ngữ (9.2, DS2-30); nút đổi ngôn ngữ ở 7.20." |
