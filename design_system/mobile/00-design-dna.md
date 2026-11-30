# 00 · Design DNA

Quy ước đánh dấu dùng trong toàn bộ tài liệu: **[REF]** là lấy trực tiếp từ bộ homai, **[EXT]** là mở rộng cho app của nhóm vì ref không có.

## Tinh thần

Một bảng điều khiển sáng, yên tĩnh, có cảm giác như một thiết bị thật: núm xoay, viên thuốc, khối bo tròn xếp lên nhau. Nhiều khoảng trống, ít màu. Đen than chốt hành động, oliu đánh dấu thứ đang sống và đang hoạt động.

Từ khoá: **điềm tĩnh · mềm · hình học · xúc giác · chỉn chu**.

Với app này, cảm giác cần đạt là: người trồng cây đang lo lắng mở app lên và thấy mọi thứ rõ ràng, có kiểm soát.

## 10 dấu ấn nhận diện

Một màn hình đúng chất phải có ít nhất 6 trong 10 dấu ấn này.

| # | Dấu ấn | Biểu hiện |
|---|---|---|
| 1 | **Xếp lớp tông** | Khối trắng đặt trên nền xám hoặc sage. Gần như không có bóng |
| 2 | **Bo lớn, viên thuốc** | Card 32px sát mép màn hình, mọi nút dạng tròn hoặc viên thuốc |
| 3 | **Khớp nối card** | Card liền nhau nối bằng `seam`, mép trên có `notch`. Xem `03-shape-space-depth.md` |
| 4 | **Dock đen nổi** | Viên thuốc `#282828` chứa các nút tròn `#333`, nút đang chọn màu trắng |
| 5 | **Nút tròn có hào quang** | Nút quan trọng có vòng `#F2F2F2` dày 6px bao quanh |
| 6 | **Dial vạch chia** | Vòng tròn như núm xoay, vạch nhỏ quanh viền, chuyển màu rất nhạt |
| 7 | **Sọc chéo** | Sọc 45° cùng tông trên vùng dữ liệu đang hoạt động |
| 8 | **Số to mảnh, đơn vị bé** | Số weight 300, đơn vị 11px đứng ngay cạnh |
| 9 | **Bảng màu kiệm** | Một màu nhấn chính, một màu nhấn phụ, còn lại trung tính |
| 10 | **Ảnh tràn card** | Ảnh bo 32px, nút tròn trắng và nhãn viên thuốc đè lên ảnh |

## Không bao giờ

- Gradient rực, glassmorphism, neon
- Bóng đổ lớn hoặc đậm trên card
- Viền đậm, khung bảng kẻ ô đầy đủ
- Icon tô đặc nhiều màu, emoji trong giao diện
- Nút vuông, nút bo nhẹ kiểu mặc định
- Nhiều màu nhấn cùng lúc, nhất là xanh dương hoặc tím
- Chữ trắng trên oliu hoặc hazel
- Xanh lá bão hoà kiểu "app nông nghiệp". Oliu của hệ thống này trầm và hơi vàng

## Tạo thành phần mới

Khi `05-components.md` không có thứ cần dùng, tự thiết kế theo 6 câu hỏi:

1. Có dùng được thành phần sẵn có với biến thể khác không?
2. Hình dạng có phải tròn hoặc viên thuốc không?
3. Đang tạo chiều sâu bằng lớp tông, hay vừa thêm bóng?
4. Có thể bỏ bớt màu không?
5. Trạng thái đang hoạt động đã dùng oliu hoặc sọc chưa?
6. Dùng được bằng một ngón tay không?

Thêm vào `05-components.md` sau khi dùng lại lần thứ hai, gắn nhãn [EXT].

## Chuyển ngữ sang nông nghiệp

Gợi ý ánh xạ từ widget nhà thông minh sang nghiệp vụ. Đây là định hướng, sẽ chốt khi nhóm định nghĩa màn hình.

| Widget trong ref | Dùng cho app |
|---|---|
| Dial nhiệt độ | Điểm sức khoẻ cây |
| Thẻ nhạc, bìa album | Thẻ cây của tôi, kèm tiến độ điều trị |
| Danh sách bài hát | Lịch sử tra cứu, các bước xử lý |
| Dải Intercom call | Nhắc việc chăm sóc cần làm hôm nay |
| Chip phòng | Lọc theo loại cây |
| Biểu đồ tiết kiệm điện | Lượt chẩn đoán theo ngày |
| Hàng Energy Consumption | Thống kê nhanh |
| Màn camera giám sát | Màn chụp ảnh lá |
| Vòng hẹn giờ 17:30 | Đặt giờ nhắc chăm sóc |
| Widget thời tiết | Dùng lại nếu nhóm có dữ liệu thời tiết |
| Landing page | Trang giới thiệu, nếu có |

## Giọng nội dung

- Viết tiếng Việt tự nhiên, câu ngắn, xưng hô trung tính: "bạn"
- Viết hoa chữ đầu câu. Không dùng kiểu Title Case của ref vì tiếng Việt đọc sẽ gượng
- Nhãn nút là động từ rõ việc: "Chẩn đoán ngay", không viết "OK"
- Lỗi nói rõ chuyện gì xảy ra và cần làm gì: "Ảnh quá mờ. Hãy chụp lại gần lá hơn."
- Kết quả AI luôn đi kèm độ tin cậy, dùng từ "có khả năng", không khẳng định tuyệt đối
- Nhãn tiếng Việt thường dài hơn mẫu tiếng Anh trong ref, nên chừa chỗ cho chữ khi dàn trang
