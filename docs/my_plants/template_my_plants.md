# Template — Nội dung nhắc việc và thông báo (`my_plants`)

> **Trạng thái:** REVIEWED (build-first 23/11) · Toàn bộ là câu Claude soạn ✎, Dương duyệt 23/11 (OQ-51), trừ ý "nhắc người dùng chụp lại cây để theo dõi tiến triển" lấy từ C4 UC04 10f.
> Kênh duy nhất: thông báo trong ứng dụng (OQ-09; Dương chốt lại 02/12 ở OQ-82: không email). Không đẩy.
> **CR 01/12:** thêm loại `TREATMENT`, đổi câu `OTHER`, ghi chú nối vào thông báo (OQ-83). Câu mới đánh dấu ✎, chờ Dương duyệt.
> **Bản tiếng Anh** (01/12): `docs/i18n/template_i18n.md`. Chọn bản theo `users.locale` của người nhận lúc tạo (`i18n` BR-10).

## 1. Tiêu đề lịch nhắc (`reminders.title`, tối đa 150 ký tự)

Lưu lúc tạo nhắc, không chứa tên cây (tên cây có thể đổi sau).

| Loại | `source` | Tiêu đề ✎ |
|---|---|---|
| `RECHECK` | `USER` (R1) hoặc `SYSTEM` (lịch mặc định, BR-20) | Kiểm tra lại cây |
| `WATERING` | `USER` (R1) hoặc `SYSTEM` (R2) | Tưới nước |
| `FERTILIZING` | `USER` (R1) hoặc `SYSTEM` (R2) | Bón phân |
| `TREATMENT` | `USER` (R1) | Phun, bôi thuốc ✎ (01/12) |
| `OTHER` | `USER` (R1) | Việc khác ✎ (01/12) |

Tiêu đề trùng chữ của ô chọn loại trong "Đặt lịch nhắc" (`REMINDER_TYPE_LABEL` ở frontend). Ghi chú người dùng nhập lưu ở `reminders.note`, không ghép vào tiêu đề.

## 2. Thông báo khi nhắc đến hạn (`notifications`, J1)

Ghép lúc gửi, lấy **tên cây hiện tại**. `{plant}` là `plants.name` (tối đa 100 ký tự), nên tiêu đề và nội dung luôn vừa cột (150, 500).

| Loại | Tiêu đề ✎ | Nội dung ✎ |
|---|---|---|
| `RECHECK` | Đến lúc kiểm tra lại {plant} | Hãy chụp lại {plant} để theo dõi tiến triển của cây. |
| `WATERING` | Đến lịch tưới nước cho {plant} | Đã đến lịch tưới nước cho {plant}. |
| `FERTILIZING` | Đến lịch bón phân cho {plant} | Đã đến lịch bón phân cho {plant}. |
| `TREATMENT` | Đến lịch phun, bôi thuốc cho {plant} ✎ | Đã đến lịch phun, bôi thuốc cho {plant}. ✎ |
| `OTHER` | Lịch nhắc cho {plant} | Bạn có một lịch nhắc cho {plant}. ✎ (01/12) |

**Có ghi chú** (OQ-83): nối sau nội dung `" Ghi chú: {note}"` ✎. Nội dung dài quá 500 ký tự thì cắt còn 499 và thêm "…" (ghi chú tối đa 500 nên có thể bị cắt ở thông báo; ghi chú đầy đủ vẫn xem được ở card "Lịch nhắc" khi nhắc còn bật).

## 3. Thông báo khác đã có

- Nhãn mô hình lạ, gửi ADMIN: `docs/diagnosis/api_diagnosis.md` D1 (OQ-40).

## Lịch sử thay đổi

| Ngày | Phiên bản | Nội dung | Người |
|---|---|---|---|
| 23/11/2026 | 0.1 | Soạn mới | Claude |
| 01/12/2026 | 0.2 | CR: loại `TREATMENT`, `OTHER` do người dùng tạo; ghi chú trong thông báo; mẫu email (mục 3) | Claude theo yêu cầu của Dương |
| 02/12/2026 | 0.3 | Bỏ mẫu email (OQ-82: chỉ thông báo trong ứng dụng) | Claude theo yêu cầu của Dương |
