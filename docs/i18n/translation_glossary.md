# Bảng thuật ngữ Việt – Anh (`i18n`)

> **Trạng thái:** soạn 01/12/2026 khi xong P4. Bản tiếng Anh do Claude dịch từ bản tiếng Việt (Dương cho tự dịch, OQ-80); Dương duyệt lướt ở UAT, chỗ nào muốn đổi thì sửa bản `en` trong file chữ tương ứng.
> **Nguồn sự thật của chữ giao diện** là code: `frontend/lib/<feature>/text.ts` (bản `vi` và `en` cùng kiểu), `frontend/lib/i18n/common-text.ts` (chữ dùng chung), `frontend/lib/navigation.ts` (menu), `frontend/lib/auth/messages.ts`, `frontend/lib/api/errors.ts`, `frontend/lib/device/text.ts`. Câu lỗi backend: các file `*-messages.ts` (`docs/i18n/api_i18n.md` mục 2). File này chỉ ghi thuật ngữ để giữ thống nhất, không chép lại toàn bộ chữ.
> Quy tắc viết (DS 9.1): sentence case, câu ngắn, nhãn nút là động từ, kết quả AI dùng "likely". Số ít, số nhiều xử lý trong hàm của bản `en` (vd "1 diagnosis", "2 diagnoses").

## 1. Thuật ngữ chung (bắt buộc dùng)

| Tiếng Việt | Tiếng Anh |
|---|---|
| Chẩn đoán (trang, tiêu đề) / (nút) | Diagnosis / Diagnose |
| Lượt chẩn đoán, lượt tra cứu, lần tra cứu | diagnosis (số nhiều diagnoses) |
| Lịch sử tra cứu / Chi tiết tra cứu | Diagnosis history / Diagnosis details |
| Kết quả chẩn đoán | Diagnosis result |
| Cây trồng của tôi | My plants |
| Bệnh cây hay gặp / Thông tin bệnh | Common plant diseases / Disease details |
| Loại cây; Chọn loại cây | Crop; Select crop |
| Tên gọi / Tên cây | Name / Plant name |
| Độ tin cậy; Có khả năng … | Confidence; Likely … |
| Phát hiện bệnh / Cây khoẻ mạnh / Chưa xác định; Dạng kết quả | Disease detected / Healthy plant / Uncertain; Result type |
| Mức độ nguy hại: Thấp / Trung bình / Cao | Severity: Low / Medium / High ("Nguy hại cao" → "High severity") |
| Tác nhân gây bệnh; Nhóm tác nhân | Pathogen; Pathogen group |
| Nấm / Vi khuẩn / Virus / Côn trùng, nhện hại / Sinh lý / Nấm noãn / Tuyến trùng | Fungus / Bacteria / Virus / Insects and mites / Physiological / Oomycete / Nematode |
| Triệu chứng / Nguyên nhân / Phòng ngừa / Cách xử lý | Symptoms / Causes / Prevention / Treatment |
| Bệnh đang mắc | Current disease |
| Tình trạng: Chưa chẩn đoán / Khoẻ mạnh / Đang có bệnh / Đang điều trị / Đã khỏi | Status: Not diagnosed / Healthy / Diseased / Under treatment / Recovered |
| Lịch nhắc; Đặt lịch nhắc (thay "Nhắc tôi kiểm tra lại" từ 01/12); Kiểm tra lại | Reminders; Set reminder (replaces "Remind me to recheck"); Recheck |
| Phun, bôi thuốc; Việc khác; Bị bệnh lại (01/12) | Spraying or treatment; Other task; Sick again |
| Tưới nước / Bón phân | Watering / Fertilizing |
| Thông báo; Đánh dấu tất cả đã đọc | Notifications; Mark all as read |
| Dòng thời gian; Ghi chú chăm sóc | Timeline; Care note |
| Ngày trồng | Planting date |
| Ảnh gốc / Ảnh đã chỉnh | Original photo / Edited photo |
| Chụp ảnh / Tải ảnh lên / Chụp lại | Take photo / Upload photo / Retake |
| Hướng dẫn chụp | Photo tips |
| Lưu vào cây trồng của tôi | Save to my plants |
| Đang phổ biến / Nổi bật | Trending / Featured |
| Chỉ mang tính tham khảo | For reference only |
| Danh mục bệnh / Danh mục loại cây / Nhãn mô hình / Mã lớp | Disease catalog / Crop catalog / Model labels / Class code |
| Công khai / Nháp / Ẩn (bệnh); Hiển thị / Ẩn (loại cây) | Published / Draft / Hidden; Visible / Hidden |
| Khu quản trị / Khu người dùng | Admin area / User area |
| Đăng nhập / Tạo tài khoản / Đăng ký / Đăng xuất / Hồ sơ | Sign in / Create account / Sign up / Sign out / Profile |
| Lưu / Huỷ / Xoá / Chỉnh sửa / Thêm / Xem thêm / Xem tất cả / Thử lại / Quay lại / Đóng / Hoàn tác | Save / Cancel / Delete / Edit / Add / Load more / View all / Try again / Back / Close / Undo |
| Đang tải; Đang ngoại tuyến. | Loading; You're offline. |
| Không tìm thấy dữ liệu | Not found (trùng câu backend) |
| Từ ngày / Đến ngày; Khoảng thời gian; Tuỳ chọn | From / To; Date range; Custom |

Tên sản phẩm "Leafy" (từ 11/12, trước là "Mambotanic") giữ nguyên ở cả hai ngôn ngữ. Tiêu đề tab: "{trang} · Sức khoẻ cây trồng" ↔ "{page} · Plant health".

## 2. Lựa chọn dịch đáng chú ý theo feature

| Feature | Tiếng Việt | Tiếng Anh |
|---|---|---|
| diagnosis | Tra cứu lúc {thời gian} | Diagnosed at {time} |
| diagnosis | Chưa đủ chắc chắn để kết luận | Not certain enough to conclude |
| diagnosis | Các khả năng khác | Other possibilities |
| diagnosis | Kéo ảnh vào đây hoặc / Chụp (nút) / Phóng to | Drag a photo here or / Capture / Zoom |
| diagnosis | Chụp một lá / Ảnh rõ nét / Đủ sáng / Nền đơn giản | One leaf / Sharp photo / Good lighting / Plain background |
| history | Thời gian tra cứu | Diagnosed at |
| history | Bạn chưa thực hiện chẩn đoán nào | You haven't diagnosed any plants yet |
| history | Hôm nay / 7 ngày qua / Trước đó | Today / Last 7 days / Earlier |
| my_plants | Vị trí hoặc ghi chú; Ảnh đại diện (cây) | Location or notes; Plant photo |
| my_plants | Cây đã khỏi bệnh? / Để sau | Has the plant recovered? / Not now |
| my_plants | Sau {n} ngày / mỗi {n} ngày | In {n} days / every {n} days ("In 1 day" / "every day") |
| disease_library | Cách hoạt động | How it works |
| disease_library | Nguyên nhân và điều kiện phát sinh | Causes and conditions (catalog: "Causes and favorable conditions") |
| catalog | Thông tin chung / Nội dung hiển thị / Xuất bản | General information / Displayed content / Publishing |
| catalog | Chưa gán / Đã gán / Cập nhật theo mô hình | Unassigned / Assigned / Sync with model |
| dashboard | Tổng quan / Hoạt động chẩn đoán / Loại cây và mô hình / Bệnh và danh mục | Overview / Diagnosis activity / Crops and model / Diseases and catalog |
| dashboard | +{n}% so với kỳ trước; Kỳ trước: {n} | +{n}% vs. previous period; Previous period: {n} |
| dashboard | Thời gian phản hồi trung bình; giây | Average response time; s |
| auth | Ít nhất 8 ký tự, gồm cả chữ và số | At least 8 characters, with both letters and numbers |

## Lịch sử thay đổi

| Ngày | Nội dung | Người |
|---|---|---|
| 01/12/2026 | Soạn khi xong P4; thống nhất 3 chỗ lệch giữa các feature ("Select crop", "Not found", câu ảnh JPG/PNG theo backend) | Claude |
