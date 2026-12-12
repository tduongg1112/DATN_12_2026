# Database design — Quản lý cây trồng của tôi (`my_plants`)

> **Trạng thái:** REVIEWED (build-first 23/11, review lại ở giai đoạn test) · Bảng và cột định nghĩa ở `docs/_shared/data_model.md`. File này **chỉ mô tả cách feature dùng chúng**, không định nghĩa lại.
> **Code:** DONE. Đợt 1 (23/11); đợt 2 (24/11): Q10 ở `plants/reminder.job.ts`, Q11 và R1, R2 ở `plants.service.ts`, Q12 ở `notifications.service.ts`; seed mẫu OQ-52 đã chạy.
> Đợt 1: Q1 → Q3, Q7 ở `plants/plant-reads.query.ts`; Q4 → Q6, Q9 ở `plants/plants.service.ts`; Q8 ở `diagnosis/plant-link/plant-link.service.ts`.
> **CR 01/12 (OQ-83 → OQ-85):** một migration `1796176800000-reminder-schedule.ts` sửa 2 ràng buộc CHECK (`TREATMENT`, `status_after = DISEASED`) và điền `diseases.recheck_days`. Không thêm bảng, cột. Dùng thêm `reminders.note` (đã có). Code: `plants.service.ts` (`createReminder`, `applyDefaultRecheck`, `upsertDefaultRecheck`), `reminder.job.ts` (ghi chú trong thông báo).
> **CR 10/12 (OQ-116 → OQ-118):** không migration, không thêm bảng, cột. Thêm Q14 (R3, R4, P8, P9); Q12 nối thêm `plants`; Q13 lấy số ngày mặc định theo `diseases.severity`. Dãy `recheck_days` mới của 26 bệnh nạp bằng `seed:real` (mục 4).
> Đợt 1, 2 không thêm bảng, cột hay migration. Entity đã có: `plants/entities/plant.entity.ts`, `plant-log.entity.ts`, `reminder.entity.ts`, `notification.entity.ts`. Đã có các khoá ngoại cần cho BR-11 (CASCADE, SET NULL) từ migration đầu tiên.

## 1. Bảng sử dụng

| Bảng | Thao tác | Cột dùng | Đợt | Ghi chú |
|---|---|---|---|---|
| `plants` | C, R, U, D | mọi cột | 1 | Chỉ của chính mình (BR-13). `health_status` đổi ở P6, A1, A2, D1 |
| `plant_logs` | C, R | mọi cột | 1 | `CARE_NOTE` (P7), `STATUS_CHANGE` (P6). Xoá theo cây (CASCADE, DC-07) |
| `reminders` | C, R, U | mọi cột | 2 | R1 (có `note`), R2, J1; P6 tắt `RECHECK` (BR-16); lịch nhắc mặc định Q13 (BR-20). Xoá theo cây (CASCADE) |
| `notifications` | C, R, U | mọi cột | 2 | J1 tạo; N1 → N4. `reminder_id` thành NULL khi nhắc bị xoá |
| `crops` | R | `id`, `code`, `name`, `status`, `watering_interval_days`, `fertilizing_interval_days` | 1, 2 | Qua `CropService` của `catalog` (thêm hàm đọc chu kỳ ở đợt 2) |
| `diseases` | R | `id`, `name`, `severity`, `treatment`, `recheck_days`, `status`, `crop_id` | 1, 2 | Bệnh đang mắc (BR-06), số ngày của lịch nhắc mặc định (BR-20, diagnosis BR-26) |
| `diagnoses` | U | `plant_id` | 1 | Chỉ mô-đun `diagnosis` ghi (A1, A2, D1) |
| `diagnoses`, `diagnosis_predictions`, `model_labels` | R | | 1 | P1, P3 đọc trong mô-đun `plants`: TD-29 |
| `users` | R | `id`, `locale` | 2 | Người nhận thông báo là chủ cây (`plants.user_id`); `locale` để viết thông báo theo ngôn ngữ |

## 2. Truy vấn chính

| # | Mục đích | Truy vấn | Chỉ mục |
|---|---|---|---|
| Q1 | P1 danh sách | `plants p JOIN crops c` + `LEFT JOIN (SELECT plant_id, MAX(created_at) AS last_at FROM diagnoses WHERE user_id = :me AND status = 'COMPLETED' AND deleted_at IS NULL AND plant_id IS NOT NULL GROUP BY plant_id) d ON d.plant_id = p.id` `WHERE p.user_id = :me` `ORDER BY CASE health_status WHEN 'DISEASED' THEN 0 WHEN 'TREATING' THEN 1 ELSE 2 END, d.last_at DESC NULLS LAST, p.created_at DESC, p.id DESC` `OFFSET/LIMIT` 10 mỗi trang, kèm `COUNT(*)` (OQ-45) | `ix_plants_user`, `ix_diagnoses_plant` |
| Q2 | P3 dòng thời gian, chẩn đoán | Như `history` Q1 nhưng `d.plant_id = :plantId` thay cho bộ lọc, không phân trang | `ix_diagnoses_plant` |
| Q3 | P3 bệnh đang mắc (BR-06) | Lượt `DISEASE` mới nhất trong Q2 → nhãn hạng 1 → bệnh. Chỉ khi `health_status IN ('DISEASED','TREATING')` (OQ-46) | như Q2 |
| Q4 | P3 nhật ký | `plant_logs WHERE plant_id = :id ORDER BY action_date DESC, created_at DESC` | `ix_plant_logs_plant` |
| Q5 | P3 lịch nhắc | `reminders WHERE plant_id = :id AND is_active ORDER BY next_remind_at` | `ix_reminders_plant` |
| Q6 | P6 (BR-08, BR-16, BR-20) | Một giao dịch: `UPDATE plants SET health_status`; `INSERT plant_logs (STATUS_CHANGE, status_after, action_date = ngày hôm nay giờ Việt Nam UTC+7, OQ-103)`; nếu `RECOVERED`: `UPDATE reminders SET is_active = false WHERE plant_id = :id AND reminder_type = 'RECHECK' AND is_active`; nếu `DISEASED`: Q13 với `recheck_days` của lượt `DISEASE` gần nhất (Q2) | `pk_plants`, `ix_reminders_plant` |
| Q7 | A1, A2, D1 áp kết quả (OQ-48) | Trong giao dịch của endpoint: khoá cây `SELECT … FOR UPDATE`; kiểm tra lượt mới hơn `MAX(created_at)` các lượt khác của cây và mới hơn `MAX(created_at)` của `STATUS_CHANGE`; đúng thì `UPDATE plants SET health_status` | `ix_diagnoses_plant`, `ix_plant_logs_plant` |
| Q8 | A1 gắn | `UPDATE diagnoses SET plant_id = :plantId WHERE id = :id AND user_id = :me AND status = 'COMPLETED' AND deleted_at IS NULL AND plant_id IS NULL`; 0 dòng thì phân biệt 404 và 409 bằng một lần đọc | `pk_diagnoses` |
| Q9 | P5 xoá (BR-11) | `DELETE FROM plants WHERE id = :id AND user_id = :me` (khoá ngoại làm phần còn lại); đọc trước `avatar_url` và `plant_logs.image_url` để xoá ảnh sau khi xong | `pk_plants` |
| Q10 | J1 (BR-15, TD-28) | Lặp tối đa 100 lần, mỗi lần một giao dịch riêng: `SELECT r.* FROM reminders r WHERE r.is_active AND r.next_remind_at <= now() ORDER BY r.next_remind_at LIMIT 1 FOR UPDATE SKIP LOCKED`, đọc `plants` (`id`, `user_id`, `name`) và `users` (`locale`); `INSERT notifications` (kèm `reminders.note`), `UPDATE reminders` | `ix_reminders_due` |
| Q11 | R2 không trùng (BR-16) | `EXISTS reminders WHERE plant_id = :id AND reminder_type = :type AND is_active` | `ix_reminders_plant` |
| Q13 | Lịch nhắc mặc định (BR-20, OQ-84), trong giao dịch của A1, A2, D1, P6 | `SELECT id FROM reminders WHERE plant_id = :id AND reminder_type = 'RECHECK' AND source = 'SYSTEM' AND is_active ORDER BY id LIMIT 1`; có thì `UPDATE … SET next_remind_at = now() + :days, title`, không thì `INSERT (RECHECK, SYSTEM, repeat_days NULL)`. `:days` từ Q-đọc `recheck_days`, `severity` của bệnh hạng 1 (`PlantReadsQuery.recheckOf`); `recheck_days` NULL thì theo mức độ: HIGH 2, MEDIUM 3, LOW 5 (OQ-116; trước 10/12: 7). Dòng cây đã khoá ở giao dịch nên không tạo trùng | `ix_reminders_plant` |
| Q12 | N1, N2 | `notifications n LEFT JOIN reminders r ON r.id = n.reminder_id LEFT JOIN plants p ON p.id = r.plant_id WHERE n.user_id = :me ORDER BY n.created_at DESC, n.id DESC`, lấy thêm `r.reminder_type`, `p.name` (10/12, OQ-118); đếm `is_read = false` | `ix_notifications_user` |
| Q14 | R3, R4, P8, P9 (BR-09a, BR-14a; OQ-117) | Sau khi kiểm cây của mình (`pk_plants`): R3 `UPDATE reminders SET reminder_type, title, note, next_remind_at WHERE id = :rid AND plant_id = :id AND is_active` (đọc trước để trả 404); R4 `DELETE FROM reminders WHERE id = :rid AND plant_id = :id` (khoá ngoại `notifications.reminder_id` `ON DELETE SET NULL`); P8 `UPDATE plant_logs SET content, action_date, image_url WHERE id = :lid AND plant_id = :id AND log_type = 'CARE_NOTE'`; P9 `DELETE` cùng điều kiện, xoá ảnh sau khi xong | `pk_reminders`, `pk_plant_logs` |

Q1 → Q3 đọc bảng của mô-đun `diagnosis` từ mô-đun `plants`: TD-29 phương án A (chốt 23/11), truy vấn **chỉ đọc** qua `DataSource`, đặt trong một lớp riêng của `plants` (như `disease-trends.query.ts` của TD-24).

## 3. Giao dịch

| Thao tác | Trong giao dịch | Ghi chú |
|---|---|---|
| P6 cập nhật tình trạng | Q6 | BR-08 (ERD 6.5) |
| P5 xoá cây | Q9 | Xoá ảnh trong kho **sau** khi giao dịch xong; lỗi xoá ảnh chỉ ghi log |
| P2, P4, P7 có ảnh | Lưu ảnh trước, rồi ghi CSDL; ghi lỗi thì xoá ảnh vừa lưu | Như avatar của `auth` |
| A1 | Q8 + Q7 | `diagnosis` gọi service của `plants` với cùng `EntityManager` |
| A2 | Tạo cây + Q8 + Q7 | Như trên |
| D1 có `plantId` | Q7 nằm trong giao dịch bước 6 của D1 (BR-13 của `diagnosis`) | |
| J1 | Mỗi nhắc một giao dịch nhỏ | Một nhắc lỗi không chặn các nhắc khác |
| A1, A2, D1, P6 `DISEASED` | Q13 nằm trong giao dịch của thao tác | Lịch nhắc mặc định đi cùng việc đổi tình trạng (BR-20) |

## 4. Migration và seed

- Đợt 1, 2: không có migration mới.
- **CR 01/12:** `1796176800000-reminder-schedule.ts` (ReminderSchedule1796176800000): CHECK `ck_reminders_reminder_type` thêm `TREATMENT`; CHECK `ck_plant_logs_content_by_type` nhận `DISEASED`; điền `diseases.recheck_days` (chỉ ô trống) cho 26 bệnh của dữ liệu thật theo tên bệnh và mã loại cây. CSDL mới (chưa có bệnh lúc chạy migration) nhận cùng giá trị từ cột `recheckDays` của `data/data_vie.xlsx`, `data_eng.xlsx` khi chạy `seed:real` (đã điền 01/12, bản cũ ở `data/backup/20261201-before-recheck-days/`). Đã chạy trên CSDL dev 01/12; `schema:log` báo khớp.
- **`recheck_days` đề xuất 01/12 (Claude, OQ-84; thay bởi dãy 10/12 ở trên):** căn cứ tốc độ lây lan và khoảng cách phun thuốc thông thường. 3 ngày: bệnh lây rất nhanh (mốc sương cà chua, khoai tây). 5 ngày: bệnh vi khuẩn, nguy hại cao, có môi giới (sọc lá vi khuẩn lúa, đốm vi khuẩn cà chua và ớt chuông, cháy lá lớn ngô, đốm mục tiêu cà chua, xoăn vàng lá TYLCV, nhện đỏ, thối đen nho). 7 ngày: nấm trung bình, virus không có môi giới (cháy lá dạng vằn lúa, gỉ sắt và đốm lá xám ngô, đốm vòng sớm cà chua và khoai tây, mốc lá, Septoria, khảm ToMV, ghẻ táo, đốm lá Isariopsis). 10 ngày: bệnh nhẹ, chậm (đốm than đen và Alternaria trên lúa, thối đen táo). 14 ngày: bệnh mạn tính hoặc chu kỳ dài (trắng đầu lá lúa do tuyến trùng, gỉ sắt táo, Esca nho).
- **CR 10/12 (OQ-116, Dương giao dãy số):** `recheck_days` theo mức độ nguy hại (cao 1–3 ngày, trung bình 2–4, thấp 5–7). Ghi vào cột `recheckDays` của `data/data_vie.xlsx`, `data_eng.xlsx` (bản cũ ở `data/backup/20261210-before-recheck-v2/`, không vào git) và nạp bằng `npm run seed:real -- --publish --replace-images=Apple_3` (ô đã điền ghi đè CSDL; `--replace-images` thay ảnh minh hoạ Apple_3, thêm 10/12). Migration 01/12 chỉ điền ô trống nên không dùng được. Đã chạy trên CSDL dev 10/12. Thay đề xuất 01/12 ở gạch đầu dòng dưới:

  | Loại cây | Bệnh | Mức độ | Ngày |
  |---|---|---|---|
  | Lúa | Sọc lá vi khuẩn | Trung bình | 2 |
  | Lúa | Cháy lá dạng vằn (leaf scald) | Thấp | 5 |
  | Lúa | Đốm than đen (leaf smut) | Thấp | 7 |
  | Lúa | Đốm lá Alternaria (stackburn) | Thấp | 5 |
  | Lúa | Trắng đầu lá | Thấp | 5 |
  | Ngô | Gỉ sắt thường | Trung bình | 3 |
  | Ngô | Đốm lá xám | Trung bình | 3 |
  | Ngô | Cháy lá lớn | Cao | 2 |
  | Ớt chuông | Đốm vi khuẩn | Trung bình | 2 |
  | Cà chua | Đốm vi khuẩn | Trung bình | 2 |
  | Cà chua | Đốm vòng sớm | Trung bình | 3 |
  | Cà chua | Mốc sương | Cao | 1 |
  | Cà chua | Mốc lá | Trung bình | 3 |
  | Cà chua | Đốm lá Septoria | Trung bình | 3 |
  | Cà chua | Đốm mục tiêu | Cao | 2 |
  | Cà chua | Khảm do ToMV | Trung bình | 2 |
  | Cà chua | Xoăn vàng lá do TYLCV | Cao | 1 |
  | Cà chua | Nhện đỏ hai chấm | Trung bình | 2 |
  | Táo | Thối đen và đốm mắt ếch | Trung bình | 4 |
  | Táo | Gỉ sắt (táo–bách xù) | Trung bình | 4 |
  | Táo | Ghẻ táo | Trung bình | 3 |
  | Nho | Thối đen | Cao | 2 |
  | Nho | Thân gỗ Esca | Cao | 3 |
  | Nho | Đốm lá Isariopsis | Trung bình | 4 |
  | Khoai tây | Đốm vòng sớm | Trung bình | 3 |
  | Khoai tây | Mốc sương | Cao | 1 |
- **Chu kỳ tưới, bón dữ liệu thật (CR 12/12, OQ-120):** sheet References của `data/data_vie.xlsx`, `data_eng.xlsx` và migration `1797062400000-crop-care-intervals.ts` (ghi đè, để production có ngay khi deploy; `down` trả về giá trị trước 12/12). Tưới/bón (ngày): Lúa 5/12, Ngô 5/15, Ớt chuông 3/28, Cà chua 3/14, Khoai tây 7/21, Táo 7/30, Nho 7/30. Nguồn: `care_interval_research.md`. Không thêm cột: cây bệnh dùng cùng chu kỳ của loại cây.
- **Seed dev (OQ-52, chốt 23/11, đợt 2):** điền mẫu khi cột đang trống (`SAMPLE_CROP_INTERVALS`, `SAMPLE_RECHECK_DAYS` trong `seeds/dev-sample-content.ts`; đã chạy `seed:dev` 24/11). Giá trị thật: `docs/_shared/real_data_needed.md`.
  - `crops.watering_interval_days`, `fertilizing_interval_days`: Lúa —/20, Ngô 3/21, Cà chua 2/14, Ớt 2/14, Khoai tây 3/14 (ngày). Lúa không gợi ý tưới vì là ruộng nước.
  - `diseases.recheck_days` của 6 bệnh mẫu: 7 ngày. (Dữ liệu thật: xem gạch đầu dòng CR 01/12 ở trên.)

## 5. Quyết định áp dụng

| Mã | Ảnh hưởng |
|---|---|
| OQ-24 (chốt 20/11) | Xoá, hoàn tác lượt chẩn đoán không đổi tình trạng (Q7 chỉ chạy khi gắn) |
| OQ-09 (chốt 20/11) | J1 chỉ tạo `notifications` |
| DC-07 → DC-10 (chốt 20/11) | `plant_logs.plant_id` CASCADE; giữ `status_after`, `image_url`, `planted_date`; cột `plants.note` |
| TD-25 (chốt 22/11) | A1, A2, D1 ở mô-đun `diagnosis`, gọi service của `plants` |
| OQ-45 → OQ-48, OQ-52, TD-28 (chốt 23/11) | Thứ tự, phân trang danh sách; bệnh đang mắc; cách áp kết quả; seed mẫu; job |
| TD-29 (chốt 23/11, phương án A) | Q1 → Q3 đọc `diagnoses` từ `plants`, chỉ đọc |

## Lịch sử thay đổi

| Ngày | Phiên bản | Nội dung | Người |
|---|---|---|---|
| 23/11/2026 | 0.1 | Sinh từ specs my_plants v0.2 (build-first) | Claude |
| 23/11/2026 | 0.2 | Dương duyệt (Q1 phân trang 10 cây). Chuyển REVIEWED | Claude theo quyết định của Dương |
| 23/11/2026 | 0.3 | Code xong đợt 1 | Claude |
| 24/11/2026 | 0.4 | Code xong đợt 2. Q10 cài bằng vòng lặp lấy một nhắc mỗi giao dịch (`LIMIT 1 FOR UPDATE OF r SKIP LOCKED`), tối đa 100 lần mỗi lần chạy | Claude |
| 01/12/2026 | 0.5 | CR (OQ-83 → OQ-85): migration sửa 2 CHECK và điền `recheck_days`; Q6, Q10 sửa; thêm Q13 (lịch nhắc mặc định) | Claude theo yêu cầu của Dương |
| 02/12/2026 | 0.6 | Bỏ email (OQ-82): Q10 không đọc `email`, `full_name`; J1 không gửi thư | Claude theo yêu cầu của Dương |
| 10/12/2026 | 0.7 | CR 10/12: Q12 nối `plants`; Q13 số ngày theo mức độ; thêm Q14 (sửa, xoá lịch nhắc và ghi chú); dãy `recheck_days` mới (mục 4) | Claude theo yêu cầu của Dương |
| 12/12/2026 | 0.8 | CR 12/12 (OQ-120): chu kỳ tưới, bón dữ liệu thật cho 7 loại cây (mục 4), migration dữ liệu `1797062400000-crop-care-intervals.ts` | Claude theo yêu cầu của Dương |
