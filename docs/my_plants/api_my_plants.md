# API — Quản lý cây trồng của tôi (`my_plants`)

> **Trạng thái:** REVIEWED (build-first 23/11, review lại ở giai đoạn test) · Sinh từ `specs_my_plants.md` v0.2 và phần hoãn của `specs_diagnosis.md` (BR-22 → BR-27), `specs_history.md` (BR-06) · Định dạng response và lỗi theo TD-05 (đã chốt)
> Câu có trong specs hoặc C4 được chép nguyên văn. Câu và giá trị **Claude soạn** (nguồn không có) đánh dấu ✎, Dương đã duyệt ngày 23/11 (OQ-45 → OQ-52). Điểm kỹ thuật: TD-28, TD-29 (phương án A), TD-30 (chốt 23/11).
> Dữ liệu đang tạm (chu kỳ tưới, bón, `recheck_days`, ngưỡng…) cần thay bằng dữ liệu thật: `docs/_shared/real_data_needed.md`.
> **Code:** DONE (build-first). Đợt 1 (23/11): `backend/src/modules/plants/`, `diagnosis/plant-link/`, test `test/plants.e2e-spec.ts`; frontend `components/plants/`. Đợt 2 (24/11): `plants/reminder.job.ts`, `reminder-rules.ts`, `notifications.controller.ts`, test `test/reminders.e2e-spec.ts`; frontend `components/plants/reminder-sheets.tsx`, `components/notifications/`, `components/layout/notification-bell.tsx`.
> **CR 01/12 (OQ-83 → OQ-85):** R1 đổi thành `POST /plants/:id/reminders` (loại, thời điểm, ghi chú); P6 nhận thêm `DISEASED` ("Bị bệnh lại"); lượt bệnh được áp vào cây (A1, A2, D1) và "Bị bệnh lại" tự tạo lịch nhắc mặc định, `suggestions` chỉ còn tưới, bón; R2 bỏ `RECHECK`; thông báo J1 kèm ghi chú; `ReminderView` có `note`. Code: `plants/` (DTO, service, job, `reminder-rules.ts`), migration `1796176800000-reminder-schedule.ts`; test `test/reminders.e2e-spec.ts`. **02/12:** bỏ email đã làm ngày 01/12 (OQ-82, TD-42 bỏ): J1 chỉ thông báo trong ứng dụng.
> **CR 10/12 (OQ-116 → OQ-118):** thêm R3, R4 (sửa, xoá lịch nhắc) và P8, P9 (sửa, xoá ghi chú chăm sóc); N1 trả thêm `reminderType`, `plantName` cho thẻ thông báo trong cửa sổ bật ra (giao diện bỏ trang `/notifications`); số ngày của lịch nhắc mặc định theo mức độ nguy hại khi bệnh chưa có `recheck_days`. Không đổi CSDL.
> **CR 12/12 (OQ-120):** `PlantLink` (A1, A2, D1) thêm trường `recheck`: số ngày và mốc của lịch nhắc mặc định vừa tạo hoặc dời, để giao diện hiện chỉ xem. Gợi ý tưới, bón không đổi (A2 vẫn theo chu kỳ của loại cây, kể cả lượt bệnh; A1, D1 vẫn rỗng). Chu kỳ của 7 loại cây ghi bằng migration `1797062400000-crop-care-intervals.ts`.
> **Song ngữ (01/12, feature `i18n`):** mọi endpoint đọc header `Accept-Language` (`vi` mặc định, `en`). `message` và `errors[].message` của lỗi theo ngôn ngữ đó; bản tiếng Anh nằm cạnh câu tiếng Việt trong file messages ở backend. Trường lấy từ cột có bản `*_en` (tên loại cây, tên và nội dung bệnh, chú thích ảnh) trả theo ngôn ngữ, chưa có bản tiếng Anh thì trả bản tiếng Việt. Chi tiết: `docs/i18n/api_i18n.md`.

## Phạm vi và chia đợt (TD-30)

| Đợt | Gồm | US / BR |
|---|---|---|
| **1. Hồ sơ cây** | Danh sách, thêm, chi tiết kèm dòng thời gian, sửa, xoá cây; cập nhật tình trạng; ghi chú chăm sóc; "Lưu vào cây trồng của tôi" từ kết quả chẩn đoán và lịch sử; chẩn đoán từ hồ sơ cây | my_plants US-01 → 08; BR-01 → 13 · diagnosis US-06, 07; BR-22 → 25, 27 (phần tình trạng) · history US-04, BR-06 |
| **2. Nhắc việc và thông báo** | "Đặt lịch nhắc" (loại, ngày giờ, ghi chú, OQ-83); lịch kiểm tra lại mặc định theo `recheck_days` / mức độ nguy hại (OQ-84, OQ-116); gợi ý nhắc tưới, bón (`R2`, không còn gợi ý `RECHECK`); sửa/xoá lịch nhắc và ghi chú (CR 10/12, OQ-117); job gửi nhắc; chuông và cửa sổ thông báo dạng thẻ (CR 10/12, OQ-118) | my_plants US-09 → 15; BR-09a, 14 → 20 · diagnosis BR-26, 27 |

Mỗi đợt duyệt kế hoạch code riêng. Tài liệu này mô tả đủ cả hai đợt.

Tiền tố chung: `/api/v1`. Mô-đun backend:
- `plants` (`backend/src/modules/plants/`): cây, nhật ký, nhắc việc, thông báo, job.
- `diagnosis`: các endpoint **ghi** vào `diagnoses` (gắn lượt vào cây, D1 nhận `plantId`). Chiều phụ thuộc giữ TD-25: `diagnosis` → `plants`; `plants` không import `diagnosis`.

## Tổng quan

| # | Method | Path | Mô tả | Đợt | Phục vụ |
|---|---|---|---|---|---|
| P1 | GET | `/plants` | Danh sách cây của mình, phân trang 10 cây | 1 | US-01 · BR-01, 04, 06, 13 |
| P2 | POST | `/plants` | Thêm cây (multipart, ảnh tuỳ chọn) | 1 | US-02 · BR-02, 03 |
| P3 | GET | `/plants/:id` | Chi tiết cây, bệnh đang mắc, dòng thời gian, lịch nhắc | 1 | US-03 · BR-05, 06 |
| P4 | PATCH | `/plants/:id` | Sửa thông tin cây (multipart) | 1 | US-07 · BR-10 |
| P5 | DELETE | `/plants/:id` | Xoá cây | 1 | US-08 · BR-11 |
| P6 | POST | `/plants/:id/status` | Cập nhật tình trạng "Đang điều trị" / "Đã khỏi" / "Bị bệnh lại" | 1 | US-05 · BR-08, 16, 20 |
| P7 | POST | `/plants/:id/logs` | Thêm ghi chú chăm sóc (multipart, ảnh tuỳ chọn) | 1 | US-06 · BR-09 |
| P8 | PATCH | `/plants/:id/logs/:logId` | Sửa ghi chú chăm sóc (multipart: nội dung, ngày, ảnh mới hoặc bỏ ảnh) | CR 10/12 | US-15 · BR-09a · OQ-117 |
| P9 | DELETE | `/plants/:id/logs/:logId` | Xoá ghi chú chăm sóc và ảnh | CR 10/12 | US-15 · BR-09a · OQ-117 |
| A1 | POST | `/diagnoses/:id/plant` | Gắn một lượt vào cây đã có | 1 | diagnosis US-06, BR-22 → 25 · history BR-06 |
| A2 | POST | `/diagnoses/:id/new-plant` | Tạo cây mới từ một lượt rồi gắn (multipart) | 1 | diagnosis US-06, BR-22, 27 |
| D1 | POST | `/diagnoses` | **Bổ sung** trường `plantId`: chẩn đoán từ hồ sơ cây | 1 | diagnosis US-07, BR-24, 25 · my_plants US-04, BR-07 |
| R1 | POST | `/plants/:id/reminders` | "Đặt lịch nhắc": loại, ngày giờ, ghi chú (thay `/reminders/recheck` từ 01/12) | 2 | US-09 · BR-14 · OQ-83 |
| R2 | POST | `/plants/:id/reminders/suggested` | Tạo các nhắc tưới, bón gợi ý người dùng đã xác nhận | 2 | US-11 · BR-16, 18 · diagnosis BR-27 |
| R3 | PATCH | `/plants/:id/reminders/:reminderId` | Sửa lịch nhắc đang bật: loại, ngày giờ, ghi chú | CR 10/12 | US-14 · BR-14a · OQ-117 |
| R4 | DELETE | `/plants/:id/reminders/:reminderId` | Xoá lịch nhắc | CR 10/12 | US-14 · BR-14a · OQ-117 |
| N1 | GET | `/notifications` | Danh sách thông báo của mình, kèm số chưa đọc | 2 | US-10 · BR-17, 19 |
| N2 | GET | `/notifications/unread-count` | Số thông báo chưa đọc cho chuông | 2 | BR-19 |
| N3 | POST | `/notifications/:id/read` | Đánh dấu một thông báo đã đọc | 2 | BR-19 |
| N4 | POST | `/notifications/read-all` | Đánh dấu tất cả đã đọc ✎ | 2 | BR-19 |
| J1 | — | Job | Gửi nhắc đến hạn (thông báo trong ứng dụng) | 2 | BR-15, TD-28 |

- Mọi route gắn `@Roles('USER')`; ADMIN dùng được (OQ-22). ADMIN cũng nhận thông báo nhãn lạ ở N1 (diagnosis BR-11).
- **Sở hữu (BR-13):** mọi thao tác chỉ trên cây, lượt chẩn đoán, thông báo có `user_id` của người gọi; của người khác thì 404 như không tồn tại.
- **Đọc lượt chẩn đoán từ mô-đun `plants`** (P1 ngày chẩn đoán gần nhất, P3 bệnh đang mắc và dòng thời gian): TD-29 phương án A, ngoại lệ thứ ba của ranh giới mô-đun (truy vấn chỉ đọc qua `DataSource`, như TD-24).

## Quy ước chung

**Tình trạng sức khoẻ (Bảng 4.8, BR-04):** `NOT_DIAGNOSED` "Chưa chẩn đoán" · `HEALTHY` "Khoẻ mạnh" · `DISEASED` "Đang có bệnh" · `TREATING` "Đang điều trị" · `RECOVERED` "Đã khỏi". Màu theo `HealthStatus` đã chốt 21/11.

**Áp kết quả chẩn đoán vào cây (diagnosis BR-25, my_plants BR-04; OQ-48 ✎):**

| Kết quả của lượt | Tình trạng mới | Ghi chú |
|---|---|---|
| `DISEASE` | `DISEASED` | Tạo hoặc dời lịch nhắc mặc định "Kiểm tra lại cây" (BR-20, OQ-84) |
| `HEALTHY` | `HEALTHY` | Nếu trước đó cây `DISEASED` hoặc `TREATING` thì trả `suggestRecovered = true`: giao diện hỏi "Đã khỏi" (Bảng 4.8: hệ thống gợi ý, người dùng xác nhận), đồng ý thì gọi P6 |
| `UNCERTAIN` | Không đổi | |

Chỉ áp khi lượt này **mới hơn** mọi lượt khác đang gắn với cây và mới hơn lần "Cập nhật tình trạng" gần nhất (OQ-48 ✎). Gắn một lượt cũ từ lịch sử thì chỉ thêm vào dòng thời gian.

**Đối tượng `PlantCard`** (P1):

```json
{
  "id": 4,
  "name": "Cà chua ban công",
  "crop": { "id": 3, "code": "TOMATO", "name": "Cà chua" },
  "avatarUrl": "http://localhost:4000/uploads/plants/2026/11/….jpg",
  "healthStatus": "DISEASED",
  "lastDiagnosedAt": "2026-11-23T09:30:00.000Z"
}
```

`lastDiagnosedAt` = `MAX(created_at)` của các lượt `COMPLETED` chưa xoá đang gắn với cây, hoặc `null` (BR-06, không lưu thành cột).

**Đối tượng `PlantDetail`** (P2, P3, P4, P6):

```json
{
  "id": 4,
  "name": "Cà chua ban công",
  "crop": { "id": 3, "code": "TOMATO", "name": "Cà chua" },
  "plantedDate": "2026-10-01",
  "note": "Chậu số 2, ban công",
  "avatarUrl": null,
  "healthStatus": "DISEASED",
  "createdAt": "2026-11-20T02:00:00.000Z",
  "lastDiagnosedAt": "2026-11-23T09:30:00.000Z",
  "currentDisease": {
    "diagnosisId": 15, "id": 1, "name": "Bệnh mốc sương", "severity": "HIGH",
    "treatment": "…", "detailAvailable": true
  },
  "diagnoses": [
    { "id": 15, "createdAt": "…", "resultType": "DISEASE", "thumbnailUrl": "…", "probability": 0.81,
      "disease": { "id": 1, "name": "Bệnh mốc sương", "severity": "HIGH" } }
  ],
  "logs": [
    { "id": 9, "logType": "CARE_NOTE", "content": "Phun thuốc lần 1", "statusAfter": null,
      "imageUrl": null, "actionDate": "2026-11-23", "createdAt": "…" },
    { "id": 10, "logType": "STATUS_CHANGE", "content": null, "statusAfter": "TREATING",
      "imageUrl": null, "actionDate": "2026-11-23", "createdAt": "…" }
  ],
  "reminders": [
    { "id": 3, "type": "RECHECK", "title": "Kiểm tra lại cây", "note": null, "nextRemindAt": "…", "repeatDays": null, "source": "SYSTEM" },
    { "id": 5, "type": "TREATMENT", "title": "Phun, bôi thuốc", "note": "Phun Mancozeb, pha 20 g cho bình 8 lít", "nextRemindAt": "…", "repeatDays": null, "source": "USER" }
  ]
}
```

| Trường | Ghi chú |
|---|---|
| `currentDisease` | "Bệnh đang mắc" = bệnh của lượt `DISEASE` gần nhất của cây (BR-06). **Chỉ trả khi tình trạng là `DISEASED` hoặc `TREATING`**, còn lại `null` (OQ-46 ✎) |
| `diagnoses` | Dòng thời gian phần chẩn đoán: lượt `COMPLETED` chưa xoá đang gắn với cây, cùng dạng `HistoryItem` của `history` (bỏ `crop`, `plant`). Mới nhất trước. Không phân trang |
| `logs` | Dòng thời gian phần nhật ký (`plant_logs`). Giao diện gộp với `diagnoses` và sắp theo ngày |
| `reminders` | Lịch nhắc **đang bật** của cây, chỉ để xem (OQ-49), gồm lịch nhắc mặc định (`RECHECK`, `SYSTEM`, BR-20). `note`: ghi chú người dùng nhập ở R1, không có thì `null` |
| `allowedStatusChanges` | Thêm khi code (23/11): các lựa chọn của "Cập nhật tình trạng" theo OQ-47, OQ-85 (`TREATING`, `RECOVERED`, `DISEASED`); rỗng thì giao diện ẩn nút. Để quy tắc nằm một chỗ ở backend |

**`ReminderSuggestion`** (đợt 2; trả trong P2, A2; A1, D1 luôn `[]`): `{ "type": "WATERING" | "FERTILIZING", "days": 3 }`, lặp mỗi `days` ngày (chu kỳ của loại cây, BR-18). Chỉ gợi ý khi cây chưa có nhắc cùng loại đang bật (BR-16). *Từ 01/12 không còn `RECHECK`: lịch nhắc kiểm tra lại tự tạo (BR-20, OQ-84).*

**Câu thông báo chung:** chưa đăng nhập → 401 "Vui lòng đăng nhập". Sai tham số do giao diện tạo → 400 `VALIDATION_ERROR` "Dữ liệu không hợp lệ" (OQ-29). Không thấy cây → 404 `PLANT_NOT_FOUND` "Không tìm thấy dữ liệu".

---

## Đợt 1 — Hồ sơ cây

### P1. GET `/plants`

- **Query:** `page` (mặc định 1), `pageSize` (mặc định **10**, tối đa 50) (OQ-45).
- **Response 200:** `{ items: PlantCard[], page, pageSize, total }` (TD-05). Giao diện tải 10 cây mỗi lần, "Xem thêm" để tải tiếp.
- **Thứ tự (BR-01, OQ-45):** `DISEASED` → `TREATING` → các tình trạng còn lại; trong mỗi nhóm `lastDiagnosedAt` giảm dần (chưa chẩn đoán xếp sau), rồi `created_at` giảm dần.

### P2. POST `/plants`

- **Request** (`multipart/form-data`):

  | Trường | Bắt buộc | Validation | BR |
  |---|---|---|---|
  | `name` | Có | Cắt khoảng trắng, 1–100 ký tự | BR-02 |
  | `cropId` | Có | Loại cây `ACTIVE` | BR-02 |
  | `plantedDate` | Không | `yyyy-MM-dd`, không sau hôm nay ✎ | BR-02 |
  | `note` | Không | Tối đa 255 ký tự | BR-02 (vị trí hoặc ghi chú, DC-10) |
  | `avatar` | Không | JPG/PNG ≤ 10 MB, lưu thư mục `plants` (TD-01, TD-14) | BR-02 |

- **Xử lý:** tạo cây `NOT_DIAGNOSED` (BR-03). Đợt 2: kèm `suggestions` tưới, bón (BR-18).
- **Response 201:** `{ plant: PlantDetail, suggestions: ReminderSuggestion[] }`. Giao diện báo "Đã thêm cây".
- **Lỗi:**

  | HTTP | `code` | Khi nào | Câu |
  |---|---|---|---|
  | 400 | `VALIDATION_ERROR` | Thiếu tên gọi hoặc loại cây (C4 6.1) | "Dữ liệu không hợp lệ" + `errors` trường `name`/`cropId` với câu "Vui lòng nhập tên gọi và chọn loại cây" |
  | 400 | `VALIDATION_ERROR` | `plantedDate` sai định dạng hoặc sau hôm nay; `name`, `note` quá dài | `errors` từng trường; câu ✎ ở OQ-51 |
  | 400 | `CROP_NOT_FOUND` | Loại cây không có hoặc đang ẩn | "Vui lòng nhập tên gọi và chọn loại cây", trường `cropId` |
  | 400 | `INVALID_IMAGE_TYPE` / `IMAGE_TOO_LARGE` | Ảnh sai | "Chỉ hỗ trợ ảnh JPG, PNG, dung lượng tối đa 10 MB" |

### P3. GET `/plants/:id`

- **Response 200:** `PlantDetail`. **Lỗi:** 404 `PLANT_NOT_FOUND`.

### P4. PATCH `/plants/:id`

- **Request** (`multipart/form-data`): các trường như P2, đều tuỳ chọn; gửi chuỗi rỗng cho `plantedDate`, `note` để xoá giá trị. Có `avatar` mới thì thay ảnh cũ (xoá ảnh cũ trong kho sau khi lưu).
- **Đổi loại cây:** được phép; không đổi tình trạng, lượt chẩn đoán hay lịch nhắc đã có.
- **Response 200:** `PlantDetail`. Giao diện báo "Đã cập nhật" (BR-10).
- **Lỗi:** như P2, thêm 404.

### P5. DELETE `/plants/:id`

- **Xử lý (BR-11):** một giao dịch xoá `plants`. Khoá ngoại tự làm phần còn lại: `plant_logs`, `reminders` xoá theo (CASCADE); `diagnoses.plant_id` thành `NULL`; `notifications.reminder_id` thành `NULL`. Sau khi giao dịch xong, xoá ảnh đại diện và ảnh ghi chú trong kho (lỗi xoá ảnh chỉ ghi log).
- **Response:** `204`. Giao diện báo "Đã xoá cây".

### P6. POST `/plants/:id/status`

- **Body:** `{ "status": "TREATING" | "RECOVERED" | "DISEASED" }`.
- **Được chuyển (OQ-47, OQ-85 ✎):** `TREATING` từ `DISEASED`; `RECOVERED` từ `DISEASED`, `TREATING`, `HEALTHY`; `DISEASED` ("Bị bệnh lại") chỉ từ `RECOVERED`. Trường hợp khác trả 400 `PLANT_STATUS_NOT_ALLOWED` ✎.
- **Xử lý (BR-08, BR-16, BR-20):** một giao dịch: đổi `health_status`, thêm `plant_logs` `STATUS_CHANGE` với `status_after`, `action_date` hôm nay. Chuyển `RECOVERED` thì tắt mọi nhắc `RECHECK` đang bật của cây (`is_active = false`). Chuyển `DISEASED` thì tạo hoặc dời lịch nhắc mặc định theo `recheck_days` của bệnh của lượt `DISEASE` gần nhất (không có lượt hoặc chưa có số ngày thì 7 ngày).
- **Response 200:** `PlantDetail`.

### P7. POST `/plants/:id/logs`

- **Request** (`multipart/form-data`): `content` bắt buộc, cắt khoảng trắng, 1–1000 ký tự ✎; `actionDate` `yyyy-MM-dd` tuỳ chọn, mặc định hôm nay, không sau hôm nay ✎; `image` JPG/PNG ≤ 10 MB tuỳ chọn, thư mục `plant-logs`.
- **Xử lý (BR-09):** thêm `plant_logs` `CARE_NOTE`. Không đổi tình trạng.
- **Response 201:** mục `logs` vừa tạo.
- **Lỗi:** 400 `VALIDATION_ERROR` trường `content` với câu ✎ "Vui lòng nhập nội dung ghi chú"; ảnh sai như P2; 404.
- Sửa, xoá ghi chú: P8, P9 (CR 10/12; trước đó không làm).

### P8. PATCH `/plants/:id/logs/:logId` (CR 10/12)

- **Request** (`multipart/form-data`): `content` bắt buộc, quy tắc như P7; `actionDate` như P7, không gửi thì giữ ngày cũ; `image` như P7, có thì **thay** ảnh cũ; `removeImage` (`true`/`false`) tuỳ chọn, `true` mà không có `image` thì bỏ ảnh.
- **Xử lý (BR-09a):** chỉ ghi chú `CARE_NOTE` của cây mình. Lưu ảnh mới trước, cập nhật dòng, xong mới xoá ảnh cũ khỏi kho; cập nhật lỗi thì xoá ảnh vừa lưu.
- **Response 200:** mục `logs` sau khi sửa. Giao diện báo ✎ "Đã cập nhật ghi chú".
- **Lỗi:** 400 như P7; 404 `PLANT_NOT_FOUND` (cây không có hoặc của người khác); 404 `PLANT_LOG_NOT_FOUND` "Không tìm thấy dữ liệu" (không có ghi chú này trong cây, hoặc là dòng `STATUS_CHANGE`).

### P9. DELETE `/plants/:id/logs/:logId` (CR 10/12)

- **Xử lý (BR-09a):** xoá hẳn dòng `plant_logs` `CARE_NOTE`, rồi xoá ảnh kèm theo khỏi kho (lỗi xoá ảnh chỉ ghi log).
- **Response 204.** Lỗi 404 như P8.

### A1. POST `/diagnoses/:id/plant`

- **Body:** `{ "plantId": 4 }`.
- **Điều kiện:** lượt `COMPLETED`, chưa xoá, của người gọi, **chưa gắn cây** ("với lần tra cứu chưa gắn cây", C4 UC03 7a); cây của người gọi (BR-23).
- **Khác loại cây (BR-23):** backend vẫn gắn. Giao diện cảnh báo **trước khi** gửi (OQ-50 ✎).
- **Xử lý:** một giao dịch: đặt `diagnoses.plant_id`, áp kết quả vào cây theo bảng ở "Quy ước chung".
- **Response 200 `PlantLink`:** `{ "plant": { "id", "name", "healthStatus" }, "suggestRecovered": false, "recheck": { "days": 4, "remindAt": "2026-12-16T07:00:00.000Z" }, "suggestions": [] }` (`suggestions` luôn rỗng ở A1, D1). Lượt bệnh được áp thì lịch nhắc mặc định đã có sẵn trong P3 (BR-20).
  - `recheck` (CR 12/12, OQ-120): lượt `DISEASE` được áp vào cây (lượt mới nhất, OQ-48) thì là `{ days, remindAt }` của lịch nhắc mặc định vừa tạo hoặc vừa dời (`days` = `recheck_days` của bệnh hạng 1, chưa có thì theo mức độ nguy hại; `remindAt` ISO 8601, bằng `nextRemindAt` của lịch đó trong P3). Còn lại (lượt khoẻ, chưa xác định, lượt cũ hơn) là `null`. Giao diện dùng để hiện dòng chỉ xem trong hộp "Lịch kiểm tra lại cây" / "Gợi ý lịch nhắc".
  - Giao diện báo "Đã lưu vào hồ sơ cây" (BR-22).
- **Lỗi:** 404 `DIAGNOSIS_NOT_FOUND`; 404 `PLANT_NOT_FOUND`; 409 `DIAGNOSIS_ALREADY_LINKED` ✎ "Lần tra cứu này đã được lưu vào hồ sơ cây".

### A2. POST `/diagnoses/:id/new-plant`

- **Request:** như P2. Giao diện điền sẵn loại cây của lượt (C4 bước 14).
- **Xử lý (BR-27):** một giao dịch: tạo cây với tình trạng theo kết quả (`DISEASE` → `DISEASED`, `HEALTHY` → `HEALTHY`, `UNCERTAIN` → `NOT_DIAGNOSED`), rồi gắn lượt; lượt bệnh thì tạo lịch nhắc mặc định (BR-20). `suggestions`: tưới, bón như P2. Điều kiện về lượt như A1.
- **Response 201 `PlantLink`:** `recheck` như A1 (lượt `DISEASE` thì có, còn lại `null`); `suggestions` như P2, cùng chu kỳ của loại cây kể cả lượt bệnh (OQ-120). Lỗi: như P2 và A1.

### D1. POST `/diagnoses` (bổ sung)

- **Thêm trường** multipart `plantId` (tuỳ chọn, số nguyên dương). Có `plantId` thì:
  - Cây phải của người gọi (không thì 404 `PLANT_NOT_FOUND`, chưa ghi gì) và `cropId` phải bằng loại cây của cây (không thì 400 `VALIDATION_ERROR` trường `cropId`). Giao diện khoá chip loại cây (BR-24).
  - `diagnoses.plant_id` đặt ngay khi INSERT `PROCESSING`. Giao dịch hoàn tất (bước 6 của D1) áp thêm kết quả vào cây.
- **Response:** `DiagnosisResult` thêm trường `plantLink: PlantLink | null` (chỉ ở D1, khi có `plantId`). D2 không có trường này.

---

## Đợt 2 — Nhắc việc và thông báo

### R1. POST `/plants/:id/reminders`

> Thay `POST /plants/:id/reminders/recheck` (`{ "days": 3 | 7 | 14 }`) từ 01/12 (OQ-83). Endpoint cũ đã bỏ.

- **Body (JSON):**

  | Trường | Bắt buộc | Validation | Câu lỗi (trường) |
  |---|---|---|---|
  | `type` | Có | `WATERING`, `FERTILIZING`, `TREATMENT`, `RECHECK`, `OTHER` | ✎ "Vui lòng chọn loại lịch nhắc" |
  | `remindAt` | Có | ISO 8601 **có múi giờ** (`…Z` hoặc `…+07:00`); sau thời điểm hiện tại; không quá 365 ngày tới | ✎ "Vui lòng chọn ngày và giờ nhắc" (thiếu, sai dạng) · ✎ "Thời gian nhắc phải sau thời điểm hiện tại" · ✎ "Chỉ đặt được lịch nhắc trong vòng 365 ngày tới" |
  | `note` | Không | Cắt khoảng trắng; rỗng coi như không gửi; tối đa 500 ký tự | ✎ "Ghi chú tối đa 500 ký tự" |

- **Xử lý (BR-14):** tạo `reminders` với `reminder_type = type`, `title` theo `template_my_plants.md` mục 1 (ngôn ngữ của tài khoản), `note`, `next_remind_at = remindAt`, `repeat_days = NULL`, `source = USER`. Không chặn trùng với nhắc khác.
- **Response 201:** mục `reminders` (có `note`). Giao diện báo ✎ "Đã đặt lịch nhắc".
- **Lỗi:** 400 `VALIDATION_ERROR` + `errors` theo trường như bảng trên; 404 `PLANT_NOT_FOUND`.

### R3. PATCH `/plants/:id/reminders/:reminderId` (CR 10/12)

- **Body (JSON):** như R1 (`type`, `remindAt`, `note`), cùng validation và câu lỗi. Gửi lại cả form; `note` rỗng hoặc không gửi thì xoá ghi chú.
- **Xử lý (BR-14a):** chỉ lịch nhắc **đang bật** của cây mình, kể cả lịch mặc định (`RECHECK` + `SYSTEM`) ✎. Cập nhật `reminder_type`, `title` theo loại mới (ngôn ngữ của tài khoản), `note`, `next_remind_at`. Giữ `repeat_days`, `source`.
- **Response 200:** mục `reminders` sau khi sửa. Giao diện báo ✎ "Đã cập nhật lịch nhắc".
- **Lỗi:** 400 như R1; 404 `PLANT_NOT_FOUND`; 404 `REMINDER_NOT_FOUND` "Không tìm thấy dữ liệu" (không có, đã tắt, hoặc thuộc cây khác).

### R4. DELETE `/plants/:id/reminders/:reminderId` (CR 10/12)

- **Xử lý (BR-14a):** xoá hẳn dòng `reminders` của cây mình. Thông báo đã gửi vẫn còn, `notifications.reminder_id` về `NULL` theo khoá ngoại (BR-17). Xoá lịch mặc định thì lần áp bệnh sau tạo lại (BR-20).
- **Response 204.** Lỗi 404 `PLANT_NOT_FOUND`, `REMINDER_NOT_FOUND`.

### R2. POST `/plants/:id/reminders/suggested`

- **Body:** `{ "types": ["WATERING", "FERTILIZING"] }` (1–2 loại không trùng; `RECHECK` không còn nhận từ 01/12).
- **Xử lý (BR-16, BR-18, diagnosis BR-27):** backend **tự tính lại** gợi ý cho cây tại thời điểm gọi và chỉ tạo loại vừa được gợi ý vừa được chọn, `source = SYSTEM`: lặp `repeat_days` = chu kỳ của loại cây, lần đầu `now() + repeat_days`. Đã có nhắc cùng loại đang bật thì bỏ qua (BR-16).
- **Response 201:** các mục `reminders` đã tạo. Giao diện báo ✎ "Đã tạo lịch nhắc".

### Lịch nhắc mặc định (BR-20, OQ-84; không phải endpoint)

- Chạy trong giao dịch của A1, A2, D1 (khi lượt `DISEASE` được áp vào cây, tức là lượt mới nhất theo OQ-48) và P6 `DISEASED`.
- Số ngày: `diseases.recheck_days` của bệnh hạng 1 của lượt (P6: lượt `DISEASE` gần nhất của cây); `NULL` thì theo `diseases.severity`: `HIGH` 2, `MEDIUM` 3, `LOW` 5 ✎ (`DEFAULT_RECHECK_DAYS_BY_SEVERITY`, hàm `recheckDaysFor` ở `reminder-rules.ts`; OQ-116). Trước 10/12: `NULL` thì 7.
- Cây đã có nhắc `RECHECK` + `SYSTEM` đang bật: cập nhật `next_remind_at = now() + số ngày` (và `title` theo ngôn ngữ hiện tại), không tạo dòng mới. Chưa có: tạo `RECHECK`, `SYSTEM`, một lần. Nhắc `RECHECK` của người dùng (`USER`) giữ nguyên.

### N1. GET `/notifications`

- **Query:** `page` (mặc định 1), `pageSize` (mặc định 20, tối đa 50).
- **Response 200:** `{ items, page, pageSize, total, unreadCount }`. Mỗi mục: `{ id, title, content, isRead, createdAt, plantId, reminderType, plantName }`. `plantId`, `reminderType` (loại lịch nhắc, chọn icon của thẻ) và `plantName` lấy qua `reminder_id` → `reminders` → `plants`; cả ba `null` khi không gắn lịch nhắc (vd thông báo nhãn lạ cho ADMIN) hoặc lịch nhắc đã bị xoá. Mới nhất trước (BR-19). *`reminderType`, `plantName` thêm 10/12 cho cửa sổ thông báo (OQ-118).*

### N2. GET `/notifications/unread-count`

- **Response 200:** `{ "count": 3 }`.

### N3. POST `/notifications/:id/read` · N4. POST `/notifications/read-all`

- N3: đặt `is_read = true` cho thông báo của mình; đã đọc rồi thì không lỗi. Không có thì 404 `NOTIFICATION_NOT_FOUND` "Không tìm thấy dữ liệu". N4: mọi thông báo chưa đọc của mình. Cả hai trả `204`.
- Không có xoá thông báo (BR-17).

### J1. Job gửi nhắc (TD-28)

- Chạy mỗi `REMINDER_JOB_INTERVAL_MINUTES` phút (mặc định 1 từ 01/12, trước là 5; TD-28); `REMINDER_JOB_ENABLED=false` để tắt. Cài bằng `setInterval` đăng ký ở `SchedulerRegistry` của `@nestjs/schedule`, không thêm thư viện `cron` (24/11, thay cho khoá `REMINDER_CRON` dự kiến). Mỗi lần: lấy các `reminders` `is_active` và `next_remind_at <= now()` (chỉ mục `ix_reminders_due`), khoá dòng `FOR UPDATE SKIP LOCKED`, mỗi lần tối đa 100 dòng.
- Với mỗi nhắc, trong một giao dịch: tạo một `notifications` cho chủ cây (`reminder_id` = nhắc, nội dung theo `template_my_plants.md` mục 2, có ghi chú thì nối vào), đặt `last_sent_at = now()`. Nhắc lặp: cộng `repeat_days` cho tới khi `next_remind_at > now()` (máy tắt lâu thì chỉ gửi **một** thông báo, không dồn). Nhắc một lần: `is_active = false` (BR-15).
- Chỉ thông báo trong ứng dụng: không email (OQ-82, Dương chốt lại 02/12), không đẩy, không khung giờ (OQ-09).

## Quyết định đã áp (chốt 23/11)

| Mã | Nội dung | Đề xuất |
|---|---|---|
| OQ-45 | Danh sách cây: thứ tự trong nhóm, có phân trang không | `DISEASED` → `TREATING` → còn lại; trong nhóm theo ngày chẩn đoán gần nhất rồi ngày tạo, mới trước. **Phân trang 10 cây** (Dương sửa đề xuất) |
| OQ-46 | "Bệnh đang mắc" khi cây đã khoẻ hoặc đã khỏi | Chỉ hiện khi tình trạng là "Đang có bệnh" hoặc "Đang điều trị" |
| OQ-47 | "Cập nhật tình trạng" được chuyển từ đâu sang đâu | "Đang điều trị" từ "Đang có bệnh"; "Đã khỏi" từ "Đang có bệnh", "Đang điều trị", "Khoẻ mạnh" (để xác nhận gợi ý "Đã khỏi" sau lần chẩn đoán khoẻ). Cây "Chưa chẩn đoán", "Đã khỏi" không có nút |
| OQ-48 | Gắn một lượt cũ từ lịch sử vào cây có đổi tình trạng không; gợi ý "Đã khỏi" làm thế nào | Chỉ đổi khi lượt mới hơn mọi lượt khác của cây và mới hơn lần cập nhật tình trạng gần nhất. Kết quả khoẻ áp vào cây đang bệnh hoặc đang điều trị: cây thành "Khoẻ mạnh", giao diện hỏi "Đã khỏi", đồng ý thì chuyển "Đã khỏi" |
| OQ-49 | Lịch nhắc có hiện ở chi tiết cây, có sửa, xoá không (NOTI-04 hoãn) | Hiện danh sách nhắc đang bật, chỉ xem; không sửa, xoá, bật tắt |
| OQ-50 | Cảnh báo khác loại cây khi gắn lượt vào cây (diagnosis BR-23) | Cảnh báo ngay trong hộp chọn cây; vẫn cho lưu |
| OQ-51 | Câu chữ Claude soạn cho `my_plants` và nội dung thông báo nhắc | Danh sách ở `design/screens/my_plants.md` và `template_my_plants.md` |
| OQ-52 | Dữ liệu dev chưa có chu kỳ tưới, bón của loại cây và `recheck_days` của bệnh, nên đợt 2 không có gợi ý nào để thử | Claude soạn giá trị mẫu trong seed dev, chỉ điền khi cột đang trống (như OQ-36, OQ-41) |
| TD-28 | Tần suất job nhắc việc (specs mục 6: phải hỏi) và cách gửi | Mỗi 5 phút, cấu hình `REMINDER_JOB_INTERVAL_MINUTES` (code 24/11, thay cho `REMINDER_CRON` để không thêm thư viện `cron`); `FOR UPDATE SKIP LOCKED`; nhắc lặp quá hạn nhiều chu kỳ chỉ gửi một thông báo |
| TD-29 | P1, P3 cần đọc `diagnoses` (ngày chẩn đoán gần nhất, bệnh đang mắc, dòng thời gian) trong khi `plants` không được import `diagnosis` (TD-25) | **A (khuyến nghị):** ngoại lệ thứ ba của ranh giới mô-đun như TD-24: `plants` có một truy vấn **chỉ đọc** `diagnoses` qua `DataSource`. **B:** giao diện gọi thêm `GET /diagnoses?plantId=` và một endpoint tóm tắt của `diagnosis`, rồi tự ghép |
| TD-30 | Feature lớn (UC04 + NOTI + phần hoãn của `diagnosis`, `history`) | Code hai đợt như bảng đầu file, mỗi đợt duyệt kế hoạch riêng |

## Ghi chú cài đặt đợt 1 (23/11)

| Mục | Cách làm |
|---|---|
| TD-29 | `plants/plant-reads.query.ts` (`PlantReadsQuery`): danh sách cây kèm ngày chẩn đoán gần nhất, lượt của cây, và kiểm tra "lượt mới nhất" (OQ-48). Chỉ đọc, qua `DataSource` |
| Áp kết quả vào cây | `PlantsService.applyDiagnosis(manager, …)` khoá dòng cây (`FOR UPDATE`) trong giao dịch của bên gọi (A1, D1) |
| A1, A2 | `diagnosis/plant-link/` (`PlantLinkController`, `PlantLinkService`). Khoá dòng lượt chẩn đoán trong giao dịch để hai yêu cầu cùng lúc không cùng gắn. A2 kiểm tra lượt và loại cây trước khi lưu ảnh; lỗi giữa chừng thì xoá ảnh |
| D1 có `plantId` | Cây bị xoá trong lúc chờ AI (`plant_id` đã thành NULL) thì bỏ qua phần gắn cây, lượt vẫn `COMPLETED`, `plantLink = null` |
| Ngày không sau hôm nay | Backend cho lệch một ngày so với ngày UTC của máy chủ (người dùng ở UTC+7); giao diện chặn chính xác bằng `max` = hôm nay theo giờ máy |
| Câu lỗi trường | Tên gọi, nội dung ghi chú dùng một ràng buộc chọn đúng câu (thiếu hay quá dài), tránh hai câu cùng lúc |

## Ghi chú cài đặt đợt 2 (24/11)

| Mục | Cách làm |
|---|---|
| Gợi ý `RECHECK` khi gắn lượt (A1, D1) | *Thay bởi lịch nhắc mặc định từ 01/12 (BR-20), cùng điều kiện:* chỉ khi lượt bệnh **được áp** vào cây, tức là lượt mới nhất của cây (OQ-48). Gắn lượt bệnh cũ từ lịch sử thì không đặt nhắc |
| R2 tính lại gợi ý | Khoá dòng cây trong giao dịch, nên bấm hai lần không tạo trùng. *(Phần "Kiểm tra lại" của R2 bỏ từ 01/12.)* |
| J1 | Mỗi vòng lấy **một** nhắc đến hạn `FOR UPDATE OF r SKIP LOCKED` trong một giao dịch, lặp tối đa 100 lần. Lần chạy trước chưa xong thì lần sau bỏ qua |
| N1 → N4 | N1 `pageSize` mặc định 20, tối đa 50. N3 đánh dấu thông báo đã đọc rồi vẫn trả 204 |
| Giao diện | Chuông chỉ gọi API khi có phiên (trang `/dev/*` dùng chung khung trang mà không đăng nhập). Sau khi gắn lượt hoặc tạo cây: hỏi "Cây đã khỏi bệnh?" trước, rồi "Gợi ý lịch nhắc" |

## Ghi chú cài đặt CR 01/12

| Mục | Cách làm |
|---|---|
| Migration | `1796176800000-reminder-schedule.ts`: CHECK `ck_reminders_reminder_type` thêm `TREATMENT`; CHECK `ck_plant_logs_content_by_type` nhận `status_after = DISEASED`; điền `recheck_days` cho 26 bệnh (chỉ ô trống). `down` đổi `TREATMENT` thành `OTHER` và xoá mốc "Bị bệnh lại" rồi trả ràng buộc cũ |
| Lịch nhắc mặc định | `PlantsService.applyDefaultRecheck` (A1, A2, D1) và `changeStatus` (P6 `DISEASED`) cùng gọi `upsertDefaultRecheck`; số ngày mặc định `DEFAULT_RECHECK_DAYS` ở `reminder-rules.ts` |
| R1 | `CreateReminderDto` + ràng buộc `RemindAtRule` chọn đúng một câu lỗi; `checkRemindAt` (hàm thuần) kiểm sau hiện tại và trong 365 ngày |
| Email | Làm ngày 01/12 rồi **gỡ ngày 02/12** (OQ-82): bỏ `common/mail/`, `nodemailer`, khoá `SMTP_*`, `MAIL_FROM` và test email |
| Giao diện | Ô giờ mới `components/ds/time-field.tsx` (DS2-32), sheet `ReminderSheet` thay `RecheckSheet` |

## Ghi chú cài đặt CR 10/12

| Mục | Cách làm |
|---|---|
| R3, R4 | `UpdateReminderDto extends CreateReminderDto`; `PlantsService.updateReminder`, `removeReminder`; lỗi `reminderNotFound()` ở `plant-messages.ts` |
| P8, P9 | `UpdatePlantLogDto` (thêm `removeImage`, nhận chuỗi `'true'`/`'false'` của multipart); `PlantsService.updateLog`, `removeLog`; lỗi `plantLogNotFound()`; P8 dùng lại `PlantLogImageInterceptor` của P7 |
| Số ngày mặc định | `recheckDaysFor({ recheckDays, severity })` ở `reminder-rules.ts`; `PlantReadsQuery.recheckOf` đọc cả `recheck_days` và `severity` của bệnh |
| N1 | `NotificationsService` nối thêm `plants` để lấy `plantName`, đọc `reminders.reminder_type` |
| Test | Unit `plants.service.spec.ts`, `reminder-rules.spec.ts`, `notifications.service.spec.ts`; e2e `reminders.e2e-spec.ts` (R3, R4, số ngày theo mức độ), `plants.e2e-spec.ts` (P8, P9) |
| Giao diện | Nút "⋯" `components/plants/item-actions.tsx`; `ReminderSheet`, `CareNoteSheet` nhận `reminder` / `log` để sửa; cửa sổ thông báo `components/layout/notification-bell.tsx` + `components/notifications/notifications-panel.tsx`; bỏ `app/(user)/notifications/` |

## Nợ kỹ thuật

| # | Nội dung | Lý do để sau |
|---|---|---|
| N1 | Dòng thời gian của một cây không phân trang | Một cây có ít lượt và ghi chú; làm khi số liệu thật cho thấy cần |
| N2 | Chuông thông báo cập nhật số chưa đọc bằng cách hỏi lại định kỳ (OQ-51 màn hình), không đẩy thời gian thực | OQ-09: chỉ thông báo trong ứng dụng; đủ cho đồ án |

## Lịch sử thay đổi

| Ngày | Phiên bản | Nội dung | Người |
|---|---|---|---|
| 23/11/2026 | 0.1 | Sinh từ specs my_plants v0.2, diagnosis v0.3, history v0.3 (build-first) | Claude |
| 23/11/2026 | 0.2 | Dương duyệt: chốt OQ-45 (sửa: phân trang 10 cây), OQ-46 → OQ-52, TD-28, TD-29 (A), TD-30. Chuyển REVIEWED | Claude theo quyết định của Dương |
| 23/11/2026 | 0.3 | Code xong đợt 1: thêm `allowedStatusChanges` vào `PlantDetail`, mục "Ghi chú cài đặt đợt 1" | Claude |
| 24/11/2026 | 0.4 | Code xong đợt 2: job dùng `REMINDER_JOB_INTERVAL_MINUTES`, `REMINDER_JOB_ENABLED` thay cho `REMINDER_CRON`; mục "Ghi chú cài đặt đợt 2" | Claude |
| 01/12/2026 | 0.5 | CR (OQ-82 → OQ-85, TD-42): R1 mới, P6 `DISEASED`, lịch nhắc mặc định, R2 bỏ `RECHECK`, J1 gửi email, `ReminderView.note`; mục "Ghi chú cài đặt CR 01/12". Code và test xong cùng ngày | Claude theo yêu cầu của Dương |
| 02/12/2026 | 0.6 | Dương bỏ email (OQ-82): J1 chỉ thông báo trong ứng dụng; gỡ code email | Claude theo yêu cầu của Dương |
| 10/12/2026 | 0.7 | CR 10/12: thêm R3, R4, P8, P9 (OQ-117); N1 thêm `reminderType`, `plantName` (OQ-118); số ngày mặc định của lịch nhắc theo mức độ nguy hại (OQ-116); mục "Ghi chú cài đặt CR 10/12" | Claude theo yêu cầu của Dương |
| 12/12/2026 | 0.8 | CR 12/12 (OQ-120): `PlantLink` thêm `recheck` (A1, A2, D1); chu kỳ tưới, bón 7 loại cây bằng migration | Claude theo yêu cầu của Dương |
