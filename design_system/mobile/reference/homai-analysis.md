# Phân tích bộ tham chiếu homai

Ghi lại nguồn gốc mọi số liệu trong design system, để sau này kiểm tra lại được.

## Nguồn

| Mục | Nội dung |
|---|---|
| Dự án | Smart home mobile app homai |
| Tác giả | Pocolo, Warsaw, Ba Lan |
| Đường dẫn | https://www.behance.net/gallery/257634173/Smart-home-mobile-app-homai |
| Đăng ngày | 27/10/2026 |
| Công cụ của tác giả | Adobe XD, After Effects |
| Lĩnh vực | Interaction Design, Branding, UI/UX |

## Quyền sử dụng

Ảnh, logo, tên thương hiệu và từng màn hình của dự án thuộc về tác giả. Design system này chỉ học ngôn ngữ thị giác: bảng màu, nhịp bo góc, cách xếp lớp, cách tổ chức thành phần. Không đưa ảnh, logo hay bộ icon của ref vào sản phẩm. Nên ghi nguồn tham khảo trong báo cáo đồ án.

## Phương pháp

Ảnh được đọc trực tiếp bằng trình duyệt, do Behance chặn tải tự động.

- **Màu:** đếm pixel trên bản PNG gốc, đối chiếu với mã in trong mục *Typography And Color*
- **Bán kính:** đo khoảng cách từ góc hộp bao tới mép khối theo đường chéo, rồi chia cho 0.2929
- **Tỉ lệ:** quy đổi từ pixel ảnh sang kích thước thiết kế theo bảng dưới
- **Cỡ chữ:** lấy độ rộng dòng chữ đo được, chia cho độ rộng tính bằng font Sora thật

| Ảnh | Mốc quy đổi | Tỉ lệ |
|---|---|---|
| Landing, bản 2800px | Khung desktop 1440 | 1.342 px/pt |
| Landing mobile, bản 2800px | Khung 390 | 1.10 px/pt |
| Bộ widget, bản 2800px | Card rộng 375pt | 2.187 px/pt |
| Điện thoại cầm tay, bản 1920px | Màn hình 393pt | 0.985 px/pt |
| Màn Energy, bản 1920px | Màn hình 393pt | 1.26 px/pt |

Kết quả là ước lượng gần đúng, sai số khoảng 1–2px. Riêng mã màu là chính xác.

## Số liệu đã đo

| Thành phần | Số đo | Token |
|---|---|---|
| Card app | R 33pt | `--r-xl` 32 |
| Card landing desktop | R 33px | `--r-xl` 32 |
| Card landing mobile | R 28px | Gộp vào 32 cho đơn giản |
| Cột biểu đồ | Rộng 37pt, R 11pt | `--r-sm` 12 |
| Hàng list | Cao 56pt, R 8pt | `--r-xs` 8 |
| Hàng thống kê dạng viên thuốc | Cao 84pt | `.card--pill` |
| Dải Intercom call | 375 × 70pt | `--banner-h` |
| Dock | 238 × 63pt | |
| Nút trong dock | 54pt, cách 4–5pt | `--dock-btn` |
| Mép màn hình | 9–10pt | `--gutter-mobile` |
| Khe seam | 8pt, cổ 130pt | `--seam-h`, `--seam-neck` |
| Notch | Rộng 120pt, sâu 10pt | `--notch-*` |
| Thanh trong notch | 84 × 5pt | `--notch-handle-*` |
| Nút landing | Cao 52px | `--ctl-md` |
| Tag landing | Cao 44px | Giảm còn 32 trong app |
| Bề rộng nội dung landing | 1320px, mép 60px, khoảng cách 20px | `--container-max` |
| Tiêu đề landing | 53px | `--type-display` |
| Tiêu đề khu vực | Khoảng 42px | `--type-h1` |
| Tiêu đề card landing | 20px | `--type-h3` |
| Tiêu đề trong app | 13–16pt | `--type-title` |
| Dòng phụ trong app | 9pt | Nâng lên 12 |
| Số lớn trong app | 31pt và 48pt | `--type-num-lg`, `--type-num-xl` |

## Màu đo được ngoài 5 màu chính

| Mã | Vị trí |
|---|---|
| `#E1E3D7` | Nền màn hình chủ, màn Energy |
| `#F5F5F5`, `#F2F2F2` | Nền, viền mảnh |
| `#FAFAFA` | Hàng xen kẽ trong danh sách bài hát |
| `#E6E6E6` | Cột chưa kích hoạt |
| `#333333` | Nút trong dock |
| `#D0DB8B` | Dải nhạt trên thẻ font Sora |
| `#D3DD93` | Dải nhạt trên cột biểu đồ |
| `#DCE696` | Thẻ giới thiệu |
| `#F4F7E4`, `#F5F0ED` | Nền thẻ logo |
| `#F4F6E3`, `#F9FAEF` | Hai dải của hàng đang phát |
| `#EFDEC0` | Phần dưới thanh âm lượng |
| `#B94444` | Chấm thông báo |
| `#B4D7F3` | Giọt mưa |
| `#838383` | Chữ phụ |

## Điểm cố ý khác với ref

| Ref | Hệ thống này | Lý do |
|---|---|---|
| Font Sora | Be Vietnam Pro | Sora thiếu 48/74 ký tự tiếng Việt |
| Chữ trắng trên oliu và hazel | Chữ `#282828` | Tương phản 1.55:1 không đọc được |
| Chữ phụ `#838383` | `#6E6E6E` | Đạt chuẩn AA, nhìn gần như không khác |
| Dòng phụ 9pt | 12px | Dễ đọc trên điện thoại ngoài trời |
| Title Case | Viết hoa đầu câu | Tiếng Việt |
| Bộ icon, logo riêng | Lucide, logo tự thiết kế | Tôn trọng quyền của tác giả |
| Không có trạng thái bệnh, biểu mẫu | Bổ sung, gắn nhãn [EXT] | Nghiệp vụ của app cần |

## Danh sách module

Tiền tố ảnh: `https://mir-s3-cdn-cf.behance.net/project_modules/1400/`. Thay `1400` bằng `2800` để lấy bản lớn hơn nếu có.

| Module | Nội dung | Tệp |
|---|---|---|
| 1 | Mở đầu | `06dc2c257634173.6adf88c933998.png` |
| 2 | What is Home.ai | `be7fe2257634173.6adf88c937316.png` |
| 3 | Logo và các ngữ cảnh | `ffc9bb257634173.6adf88c9309e4.png` |
| 4 | Dựng hình logo (ảnh động) | `b12196257634173.6adf88c9367e3.gif` |
| 5 | Điện thoại cầm tay, dải Intercom, thời tiết | `fa361f257634173.6adf88c935dba.png` |
| 6 | Seamless Smart Living, bento | `d58957257634173.6adf88c933055.png` |
| 7 | Precise Insights, màn Energy | `bf06ca257634173.6adf88c931e81.png` |
| 8 | Enhanced Home Security, camera | `0c4f0a257634173.6adf88c9352e9.png` |
| 9 | Everything At Your Fingertips, toàn bộ widget | `455d70257634173.6adf88c934926.png` |
| 10 | Intelligent Climate Control | `20a895257634173.6adf88c937d14.png` |
| 11 | Structuring The Experience, wireframe | `9eb110257634173.6adf88c92f6c6.png` |
| 12 | Typography And Color | `fd0c1a257634173.6adf88c9314b6.png` |
| 13 | Thẻ font Sora | `e17bb9257634173.6adf88c932779.png` |
| 14 | Landing page desktop và mobile | `38966a257634173.6adf88c9394ff.png` |
| 15 | Visual System, nhiều màn hình | `3914ef257634173.6adf88c938793.png` |

Riêng ảnh động dùng tiền tố `.../project_modules/source/`. Trang còn có một video nhúng từ Vimeo, chưa được phân tích.
