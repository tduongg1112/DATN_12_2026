# Template — Câu do hệ thống sinh, bản tiếng Anh (`i18n`)

> **Trạng thái:** REVIEWED (build-first 01/12, Dương duyệt cùng P0) · Bản tiếng Việt giữ nguyên như `docs/my_plants/template_my_plants.md` (REVIEWED 23/11) và `docs/diagnosis/api_diagnosis.md` D1. Toàn bộ câu tiếng Anh dưới đây do Claude soạn ✎, Dương duyệt 01/12 cùng P0 (OQ-80).
> Chọn bản theo `users.locale` của người nhận **lúc tạo**; đã tạo thì không đổi (BR-10). Giới hạn cột không đổi: `reminders.title` 150, `notifications.title` 150, `notifications.content` 500. `{plant}` là `plants.name` (tối đa 100 ký tự) nên mọi câu vẫn vừa cột.

## 1. Tiêu đề lịch nhắc (`reminders.title`)

| Loại | Tiếng Việt | Tiếng Anh ✎ |
|---|---|---|
| `RECHECK` | Kiểm tra lại cây | Recheck plant |
| `WATERING` | Tưới nước | Watering |
| `FERTILIZING` | Bón phân | Fertilizing |
| `TREATMENT` (01/12, OQ-83) | Phun, bôi thuốc | Spraying or treatment |
| `OTHER` | Việc khác *(01/12; trước là "Lịch nhắc")* | Other task *(trước là "Reminder")* |

## 2. Thông báo khi nhắc đến hạn (`notifications`, job J1)

| Loại | Tiêu đề tiếng Việt | Tiêu đề tiếng Anh ✎ | Nội dung tiếng Việt | Nội dung tiếng Anh ✎ |
|---|---|---|---|---|
| `RECHECK` | Đến lúc kiểm tra lại {plant} | Time to recheck {plant} | Hãy chụp lại {plant} để theo dõi tiến triển của cây. | Take a new photo of {plant} to track its progress. |
| `WATERING` | Đến lịch tưới nước cho {plant} | Time to water {plant} | Đã đến lịch tưới nước cho {plant}. | {plant} is due for watering. |
| `FERTILIZING` | Đến lịch bón phân cho {plant} | Time to fertilize {plant} | Đã đến lịch bón phân cho {plant}. | {plant} is due for fertilizing. |
| `TREATMENT` (01/12) | Đến lịch phun, bôi thuốc cho {plant} | Time to treat {plant} | Đã đến lịch phun, bôi thuốc cho {plant}. | {plant} is due for spraying or treatment. |
| `OTHER` | Lịch nhắc cho {plant} | Reminder for {plant} | Bạn có một lịch nhắc cho {plant}. *(01/12; trước là `reminders.title`)* | You have a reminder for {plant}. |

Nhắc có ghi chú (OQ-83): nối sau nội dung " Ghi chú: {note}" / " Note: {note}", cắt còn 500 ký tự (thêm "…").

## 3. Thông báo nhãn lạ gửi ADMIN (`diagnosis` BR-11, OQ-26)

`{code}` là `class_code` cắt còn tối đa 300 ký tự, như hiện có.

| | Tiếng Việt | Tiếng Anh ✎ |
|---|---|---|
| Tiêu đề | Nhãn mô hình chưa có trong danh mục | Model label not in catalog |
| Nội dung | Mô hình trả về nhãn {code} nhưng danh mục chưa có nhãn này. Lượt chẩn đoán đã bị dừng. Vui lòng cập nhật ánh xạ nhãn. | The model returned label {code}, which is not in the catalog. The diagnosis was stopped. Please update the label mapping. |

Kiểm tra trùng theo cả hai bản nội dung của cùng `{code}` (BR-11, `database_design_i18n.md` Q5).

## 4. Dòng ghi công ảnh (seed, OQ-73, TD-41)

| Chỗ | Tiếng Việt | Tiếng Anh ✎ |
|---|---|---|
| Cuối `crops.description` / `description_en` | Ảnh: {author}, {license} | Photo: {author}, {license} |
| Cuối `disease_images.caption` / `caption_en` | · Ảnh: {author}, {license} | · Photo: {author}, {license} |

`{author}`, `{license}` lấy từ sheet References của file cùng ngôn ngữ (`data_vie.xlsx` hoặc `data_eng.xlsx`), vì tên tác giả cũng được dịch (vd "và cộng sự" → "et al.").

## Lịch sử thay đổi

| Ngày | Phiên bản | Nội dung | Người |
|---|---|---|---|
| 01/12/2026 | 0.1 | Soạn mới | Claude |
| 01/12/2026 | 0.2 | CR `my_plants`: loại `TREATMENT`, tiêu đề và nội dung `OTHER` mới, ghi chú nối vào nội dung (OQ-83) | Claude |
