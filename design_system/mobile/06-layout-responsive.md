# 06 · Bố cục và đa nền tảng

Một mã nguồn web chạy trên máy tính và điện thoại, sau đó đóng gói thành app. Thiết kế từ mobile trước, desktop là bản mở rộng.

## Điểm ngắt

| Tên | Bề rộng | Bố cục |
|---|---|---|
| Mobile | dưới 640 | Một cột, dock nổi dưới đáy |
| Tablet | 640–1023 | Hai cột, dock nổi dưới đáy |
| Desktop | từ 1024 | Dock dọc bên trái, lưới 12 cột |
| Rộng | từ 1440 | Như desktop, nội dung tối đa 1320 |

Kiểm tra bắt buộc tại 360, 390, 768, 1024, 1440.

## Khung trang

### Mobile

```
┌───────────────────────┐
│ safe-area             │
│ topbar                │
│ [action pill nếu có]  │
│ [chips nếu có]        │
│ ┌───────────────────┐ │
│ │ card có notch     │ │  mép 10px
│ └──────seam─────────┘ │  khe 8px
│ ┌───────────────────┐ │
│ │ card              │ │
│ └───────────────────┘ │
│      ( dock nổi )     │  chừa 96px ở đáy
│ safe-area             │
└───────────────────────┘
```

### Desktop

```
┌────┬──────────────────────────────────────┐
│    │ topbar                               │
│dock│ ┌──────────────────┐ ┌─────────────┐ │
│dọc │ │ span 8           │ │ span 4      │ │  khoảng cách 20
│    │ └──────────────────┘ └─────────────┘ │
│    │ ┌──────────────────────────────────┐ │
│    │ │ span 12                          │ │
│    │ └──────────────────────────────────┘ │
└────┴──────────────────────────────────────┘
```

Chuyển từ mobile sang desktop:

- Cột card xếp dọc trở thành lưới bento. Ref dùng các ô to nhỏ khác nhau, tránh chia đều mọi ô
- Bỏ `seam`, giữ `notch` nếu muốn
- Chip giữ nguyên, không đổi thành sidebar
- Bottom sheet đổi thành hộp thoại
- Hover được thêm vào, nhưng không chức năng nào phụ thuộc vào hover

## Khuôn trang

| Khuôn | Nền | Dùng cho | Cấu trúc |
|---|---|---|---|
| Trung tâm | sage `#E1E3D7` | Trang chủ | Topbar, action pill, chip, cụm card |
| Chi tiết | xám `#F5F5F5` | Kết quả, chi tiết cây, chi tiết bệnh | Quay lại và tiêu đề, cụm card, nút chính cố định đáy |
| Danh sách | xám `#F7F7F7` | Lịch sử, cây của tôi, bệnh hay gặp | Tiêu đề, tìm kiếm, chip, list hoặc lưới thẻ |
| Biểu mẫu | trắng | Đăng nhập, đăng ký | Một cột. Desktop: card rộng 440 giữa trang, có thể kèm ảnh bên cạnh |
| Chụp ảnh | đen, ảnh tràn | Chụp lá | Không có dock |
| Quản trị | xám `#F7F7F7` | Dashboard admin | Dock dọc, bento số liệu, bảng. Thiết kế cho desktop trước, vẫn phải xem được trên mobile |
| Giới thiệu | trắng | Trang giới thiệu nếu có | Tag, tiêu đề lớn, bento tính năng, FAQ, chân trang tối |

Sau khi nhóm định nghĩa màn hình, tạo thêm `design/screens/` để mô tả từng màn.

## Đóng gói thành app

Các quy tắc dưới đây giữ cho việc đóng gói sau này không phải sửa giao diện. Công cụ cụ thể (PWA, Capacitor hay cách khác) chưa chốt, xem ràng buộc với Next.js tại `08-nextjs-shadcn.md`.

**Khung nhìn**

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#E1E3D7">
```

- Dùng `100dvh`, không dùng `100vh`
- Mọi phần tử dính mép tính thêm `env(safe-area-inset-*)`
- `overscroll-behavior-y: none` trên `body`

**Thao tác**

- Vùng chạm tối thiểu 44 × 44, các nút cách nhau tối thiểu 8px
- Không có chức năng chỉ dùng được bằng hover hoặc chuột phải
- Luôn có nút quay lại trong giao diện, vì app đóng gói không có nút Back của trình duyệt
- Biểu mẫu dùng đúng `type`, `inputmode`, `autocomplete`
- Đảm bảo bàn phím ảo không che ô đang nhập và nút gửi

**Tài nguyên**

- Tự host font và icon để hoạt động khi mạng yếu
- Nén ảnh lá ở phía trình duyệt trước khi tải lên, vì ảnh điện thoại thường rất nặng
- Mỗi màn có trạng thái mất mạng

**Tính năng thiết bị**

Chỉ dùng API web chuẩn trong tầng giao diện, bọc trong một lớp dịch vụ riêng để có thể đổi sang plugin gốc: máy ảnh, thông báo đẩy, lưu tệp. Thông báo nhắc chăm sóc là phần cần kiểm tra sớm nhất, vì khả năng thông báo của web trên iOS hạn chế hơn app gốc.
