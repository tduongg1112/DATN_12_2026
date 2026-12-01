# 01 · Màu

Giá trị nằm tại `code/tokens.css`. Component dùng lớp ngữ nghĩa như `--surface`, `--text-primary`, không gọi thẳng `--neutral-*` trừ khi không có lớp phù hợp.

## Năm màu gốc [REF]

Tên và mã in đúng như trong bộ homai, đã đối chiếu pixel.

| Tên | Mã | Vai trò |
|---|---|---|
| Lunar Shadow | `#282828` | Màu chính: chữ, nút chính, dock, khối tối |
| Clean White | `#FFFFFF` | Bề mặt card |
| Gray Whisper | `#F7F7F7` | Nền trang, khối phụ |
| Gentle Olive | `#CBD77E` | Điểm nhấn: đang hoạt động, đang chọn, khoẻ mạnh |
| Winter Hazel | `#E6CA9A` | Điểm nhấn phụ: ấm, cần chú ý nhẹ |

Không dùng `#000000` cho giao diện. Màu đen thuần trong ref chỉ là viền điện thoại.

## Tỉ lệ

Đo trên các màn hình trong ref.

| Nhóm | Tỉ lệ diện tích |
|---|---|
| Trắng và xám | khoảng 85% |
| Đen than | 5–10% |
| Oliu | 2–5% |
| Hazel | dưới 2% |

Trên một màn hình, tối đa một vùng oliu lớn. Oliu là tín hiệu, dùng nhiều sẽ mất nghĩa.

## Bảng mở rộng

| Nhóm | Token | Mã | Nguồn | Dùng cho |
|---|---|---|---|---|
| Trung tính | `--neutral-50` | `#FAFAFA` | REF | Hàng list xen kẽ |
| | `--neutral-150` | `#F5F5F5` | REF | Nền màn hình phụ |
| | `--neutral-200` | `#F2F2F2` | REF | Viền mảnh, hào quang, khối lõm |
| | `--neutral-300` | `#E6E6E6` | REF | Cột chưa kích hoạt, vòng dial, đường chia |
| | `--neutral-400` | `#C9C9C9` | EXT | Disabled |
| | `--neutral-500` | `#8A8A8A` | EXT | Placeholder, chữ không thiết yếu |
| | `--neutral-600` | `#6E6E6E` | EXT | Chữ phụ |
| | `--neutral-800` | `#333333` | REF | Nút trong dock, hover trên nền tối |
| Oliu | `--olive-25` | `#F9FAEF` | REF | Sọc mềm |
| | `--olive-50` | `#F4F7E4` | REF | Nền icon tròn, thẻ nhạt |
| | `--olive-300` | `#D0DB8B` | REF | Dải nhạt của sọc, hover |
| | `--olive-700` | `#66752A` | EXT | Chữ và icon oliu trên nền sáng |
| | `--olive-800` | `#4C5720` | EXT | Chữ trên nền oliu nhạt |
| Hazel | `--hazel-50` | `#F5F0ED` | REF | Nền ấm |
| | `--hazel-200` | `#EFDEC0` | REF | Phần dưới capsule |
| | `--hazel-700` | `#84652F` | EXT | Chữ hazel trên nền sáng |
| Phụ trợ | `--sage-200` | `#E1E3D7` | REF | Nền màn hình trung tâm |
| | `--red-500` | `#B94444` | REF | Chấm thông báo, nguy hiểm |
| | `--sky-300` | `#B4D7F3` | REF | Giọt nước, thông tin |

## Trạng thái sức khoẻ cây [EXT]

Ref không có khái niệm này, đây là phần nhóm cần riêng. Giữ độ bão hoà thấp để hợp bảng màu.

| Trạng thái | Nền | Chữ | Chấm | Dùng khi |
|---|---|---|---|---|
| `healthy` | `#F4F7E4` | `#4C5720` | `#CBD77E` | Không phát hiện bệnh, đã khỏi |
| `watch` | `#F7EEDD` | `#6F5425` | `#E6CA9A` | Bệnh nhẹ, cần theo dõi |
| `severe` | `#F8ECEA` | `#8E3232` | `#B94444` | Bệnh nặng, cần xử lý ngay |
| `info` | `#EAF3FB` | `#2F6186` | `#B4D7F3` | Thông tin trung tính |

Luôn hiển thị kèm chữ, ví dụ "Bệnh nặng". Không để màu tự truyền đạt ý nghĩa.

## Hoạ tiết

| Token | Dùng cho |
|---|---|
| `--stripe-olive` | Vùng dữ liệu đang hoạt động: thước tin cậy, cung tròn |
| `--stripe-bar` | Cột biểu đồ đang kích hoạt, sọc ngang |
| `--stripe-soft` | Nền hàng đang chọn trong list |
| `--stripe-dark` | Dải action pill trên nền đen |
| `--dots-sage` | Bề mặt chấm bi tròn, kết hợp `--sage-200`, cỡ lưới 10px |

## Tương phản

Đã tính theo WCAG. Chuẩn AA: chữ thường 4.5:1, chữ lớn và thành phần giao diện 3:1.

| Cặp | Tỉ lệ | Kết luận |
|---|---|---|
| `#282828` trên `#FFFFFF` | 14.74 | Đạt |
| `#282828` trên `#CBD77E` | 9.52 | Đạt, đây là cách viết chữ trên oliu |
| `#282828` trên `#E6CA9A` | 9.32 | Đạt |
| `#282828` trên `#E1E3D7` | 11.35 | Đạt |
| `#6E6E6E` trên `#FFFFFF` | 5.10 | Đạt |
| `#6E6E6E` trên `#F7F7F7` | 4.76 | Đạt |
| `#6E6E6E` trên `#E1E3D7` | 3.93 | **Không đạt** cho chữ nhỏ. Trên nền sage dùng `#282828` |
| `#66752A` trên `#FFFFFF` | 5.07 | Đạt |
| `#66752A` trên `#F4F7E4` | 4.65 | Đạt |
| `#FFFFFF` trên `#CBD77E` | 1.55 | **Cấm.** Đây là lỗi của ref, không chép theo |
| `#CBD77E` trên `#FFFFFF` | 1.55 | **Cấm** cho chữ và icon mang thông tin. Dùng `--olive-700` |
| `#838383` trên `#FFFFFF` | 3.79 | Màu chữ phụ của ref, không đạt, đã thay bằng `#6E6E6E` |
| `#8A8A8A` trên `#FFFFFF` | 3.45 | Chỉ cho placeholder và nội dung không thiết yếu |

## Dark mode

V1 chỉ có light mode vì ref không định nghĩa dark mode. Nếu cần sau này, chỉ đổi giá trị ở lớp ngữ nghĩa, giữ nguyên tên token.
