# 07 · Chuyển động và trạng thái

Toàn bộ phần này là [EXT]. Ảnh động trong ref chỉ minh hoạ dựng logo, video nhúng chưa được phân tích, nên ref chưa cho số liệu về chuyển động giao diện. Giá trị dưới đây được chọn cho hợp tinh thần điềm tĩnh của bộ thiết kế.

## Chuyển động

| Token | Giá trị | Dùng cho |
|---|---|---|
| `--dur-fast` | 150ms | Hover, nhấn |
| `--dur-base` | 240ms | Đổi chip, dock, mở khối nhỏ |
| `--dur-slow` | 400ms | Dial, biểu đồ, sheet |
| `--ease-standard` | `cubic-bezier(.2, .8, .2, 1)` | Mọi chuyển động |

Nguyên tắc: nhẹ, ngắn, có lý do, giống cảm giác vặn một núm xoay.

| Sự kiện | Chuyển động |
|---|---|
| Nhấn nút | `scale(.98)` |
| Đổi mục dock hoặc chip | Đổi màu nền và chữ |
| Dial đổi giá trị | Chấm oliu quay tới vị trí mới |
| Biểu đồ xuất hiện | Cột mọc từ đáy lên, lệch nhau 40ms |
| Sheet mở | Trượt lên từ đáy |
| Thông báo nổi | Trượt xuống và mờ dần vào |

Chỉ animate `transform` và `opacity`, cùng màu nền cho các phần tử nhỏ. Không animate sọc liên tục, trừ lúc đang phân tích ảnh. Không dùng hiệu ứng nảy, không tự động chạy lặp lại khi không có gì đang diễn ra.

Khi người dùng bật `prefers-reduced-motion`, token thời lượng về 0, đã có sẵn trong `tokens.css`.

## Trạng thái phân tích ảnh

Đây là khoảnh khắc chờ quan trọng nhất của app.

1. Giữ ảnh vừa chụp trên màn hình, không che toàn bộ
2. Hiện `.meter` sọc chạy chậm, kèm nhãn trạng thái: "Đang kiểm tra ảnh", "Đang phân tích lá"
3. Không hiện phần trăm giả. Nếu không biết tiến độ thật, chỉ hiện chuyển động
4. Quá 10 giây thì thêm câu trấn an và nút huỷ

## Trạng thái bắt buộc của mỗi màn

| Trạng thái | Cách thể hiện | Ví dụ |
|---|---|---|
| Đang tải | `.skeleton` đúng hình nội dung. Không dùng vòng quay toàn màn | |
| Rỗng | `.empty`: icon, một câu, một nút | "Chưa có lần tra cứu nào." + "Chụp lá đầu tiên" |
| Lỗi tải | Giữ khung trang, thông báo trong card, nút thử lại | "Không tải được lịch sử. Thử lại." |
| Mất mạng | Dải nhỏ đầu trang, dữ liệu đã có vẫn hiển thị | "Đang ngoại tuyến." |
| Không có quyền | Giải thích lý do, hướng dẫn bật lại | "Cần quyền máy ảnh để chụp lá." |
| Ảnh không đạt | Chỉ rõ vấn đề và cách sửa | "Ảnh quá mờ. Hãy chụp lại gần lá hơn." |
| Độ tin cậy thấp | Vẫn hiện kết quả, nhưng nói rõ, đề nghị chụp thêm | "Chưa chắc chắn. Chụp thêm một góc khác." |

## Trạng thái tương tác

| Trạng thái | Thể hiện |
|---|---|
| Hover | Nền nhạt hơn một bậc, chỉ trên thiết bị có chuột |
| Focus bàn phím | Viền 2px `--focus-ring`, cách 2px |
| Đang nhấn | `scale(.98)` |
| Đang chọn | Đen than cho chip, trắng cho dock, oliu cho bật tắt |
| Disabled | Nền `--neutral-200`, chữ `--neutral-500` |
