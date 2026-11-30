# 04 · Icon, ảnh, hoạ tiết, logo

## Icon

Ref dùng icon nét mảnh, góc tròn, rất ít chi tiết. App giữ đúng ngôn ngữ đó nhưng không sao chép từng icon của ref: nền tảng là **Lucide** (giấy phép ISC) với nét chỉnh về 1.5px.

### Ngôn ngữ

| Thuộc tính | Giá trị |
|---|---|
| Khung | 24 × 24 |
| Nét | 1.5px, không đổi theo cỡ |
| Đầu nét, góc nối | Tròn |
| Tô | Không, trừ icon trạng thái đã kích hoạt |
| Màu | `currentColor` |
| Chi tiết | Một hình chính, tối đa một chi tiết bên trong |

```html
<svg class="icon" aria-hidden="true"><use href="#i-leaf"/></svg>
```

Trong React dùng `lucide-react` đã có sẵn trong repo: `<Leaf size={24} aria-hidden />`. `globals.css` đã đặt nét 1.5px cho toàn bộ icon Lucide. Mặc định của thư viện là 2px, thô và lệch phong cách.

Cỡ: `--icon-sm` 18, `--icon-md` 24, `--icon-lg` 28.

### Đặt icon

Icon đứng riêng phải nằm trong khối tròn, đây là thói quen nhất quán của ref.

| Khối | Cỡ | Dùng cho |
|---|---|---|
| `.icon-btn` | 44 hoặc 52 | Hành động |
| `.dock__btn` | 54 | Điều hướng |
| `.icon-tile` | 60 | Đầu hàng thống kê, nền oliu nhạt |

Không đặt icon oliu `#CBD77E` trên nền trắng: tương phản chỉ 1.55:1. Dùng `--olive-700`.

### Bộ icon đã chọn

Có sẵn trong `code/icons.svg`, id dạng `i-<tên>`. Thêm icon mới thì lấy từ Lucide và thêm vào sprite.

| Nhóm | Icon |
|---|---|
| Điều hướng | `house` trang chủ · `scan-line` chẩn đoán · `sprout` cây của tôi · `history` lịch sử · `book-open` kiến thức bệnh · `user-round` tài khoản · `settings-2` cài đặt |
| Chung | `plus` `x` `check` `search` `arrow-left` `arrow-right` `arrow-up-right` `chevron-right` `ellipsis` `ellipsis-vertical` `sliders-horizontal` `pencil` `trash-2` `log-out` `eye` `eye-off` `mail` `lock` `bell` |
| Nông nghiệp | `leaf` `wheat` `trees` `flower-2` `shovel` `spray-can` `flask-conical` `droplets` `sun` `cloud-rain` `thermometer` `map-pin` `bug` `microscope` `heart-pulse` |
| Chụp ảnh | `camera` `image-up` `scan-search` |
| Lịch | `calendar-check` `calendar-days` `alarm-clock` |
| Phản hồi | `circle-check` `circle-alert` `triangle-alert` `info` `circle-help` `shield-check` |
| Quản trị | `layout-dashboard` `users` `chart-column` |

Nút "Tiếp tục với Google" dùng logo chính thức của Google, đúng hướng dẫn thương hiệu của họ, không vẽ lại và không đổi màu.

## Hình minh hoạ

Ref có hình mây và mặt trời dạng khối mềm, màu xám, hazel và xanh nhạt. Nếu cần hình minh hoạ, ví dụ cho trạng thái rỗng, tự vẽ theo nguyên tắc:

- Khối tròn mềm, không viền
- Tối đa 3 màu lấy từ bảng màu
- Không dùng phong cách 3D bóng bẩy

## Ảnh

- Ảnh tràn card, bo 32px, tỉ lệ 4:3 hoặc 1:1
- Ảnh do người dùng tải lên: `object-fit: cover`, căn giữa, có nền `--neutral-200` khi đang tải
- Ảnh nội dung của nhóm: ánh sáng tự nhiên, tông ấm, nền sạch, độ bão hoà vừa phải
- Đè lên ảnh chỉ dùng khối tròn trắng hoặc đen: `.icon-btn`, `.status` nền trắng
- Không đặt chữ trực tiếp lên ảnh nếu không có khối nền

## Hoạ tiết

Sọc, chấm và vạch là ba hoạ tiết duy nhất. Chúng mang ý nghĩa, không để trang trí.

| Hoạ tiết | Ý nghĩa |
|---|---|
| Sọc chéo 45° | Dữ liệu đang hoạt động, tiến độ, vùng đang chọn |
| Sọc ngang | Cột biểu đồ đang kích hoạt |
| Chấm bi trên sage | Bề mặt có thể thao tác, như một mặt loa |
| Vạch chia quanh dial | Thang đo |
| Đường đứt nét | Phân cách trong card, bước tiến trình |

## Logo

App chưa có tên và logo. Không dùng lại tên, logo hay wordmark của homai.

Khi thiết kế logo của nhóm:

- Một hình khối mềm, tự nghĩ, liên quan đến lá hoặc cây
- Đặt được trong ô vuông bo tròn, đọc rõ ở 32px
- Nền oliu `#CBD77E` với hình đen than, hoặc nền đen than với hình oliu
- Wordmark viết bằng Be Vietnam Pro weight 600

## Ghi công

Ghi trong báo cáo đồ án rằng phong cách giao diện tham khảo dự án của Pocolo, kèm đường dẫn tại `reference/homai-analysis.md`.
