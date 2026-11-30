# 02 · Chữ

## Font

**Be Vietnam Pro**, weight 300, 400, 500, 600. Giấy phép OFL, dùng miễn phí.

Trong Next.js nạp bằng `next/font/google` với subset `latin` và `vietnamese`, xem `08-nextjs-shadcn.md`. Cách này tự host font nên không gọi ra Google khi chạy. Preview dùng Google Fonts cho tiện.

### Vì sao không dùng Sora

Ref ghi rõ font chính là Sora (Regular và SemiBold). Nhưng Sora chỉ có bộ `latin` và `latin-ext`, thiếu **48/74** ký tự tiếng Việt như `ơ ư ả ạ ệ ộ`. Những ký tự này rơi sang font hệ thống, ngay giữa một từ, nhìn rất xấu.

Đã chấm 10 font có hỗ trợ tiếng Việt theo độ trùng khớp hình chữ với Sora, rồi xem trực tiếp 3 font đứng đầu trong ngữ cảnh thật. Bảng dưới là 5 font đáng chú ý.

| Font | Trùng khớp | Điều kiện để khớp | Nhận xét |
|---|---|---|---|
| Geologica | 0.788 | Phải tăng cỡ 7%, hạ weight xuống 500 | Tiêu đề rất giống, nhưng thân chữ và số bị nặng |
| Inter Tight | 0.780 | Tăng cỡ 3% | Quá trung tính, mất chất riêng |
| **Be Vietnam Pro** | **0.772** | **Giữ nguyên cỡ và weight** | Thân chữ và số mảnh gần Sora nhất, dấu tiếng Việt chuẩn |
| Montserrat | 0.771 | Tăng cỡ 3% | Quá rộng |
| Lexend | 0.764 | Tăng cỡ 3% | Độ rộng sát Sora, nhưng dáng tròn trẻ thơ hơn |

Be Vietnam Pro được chọn vì giữ nguyên cỡ và weight đã đo, nên toàn bộ thang chữ của ref dùng được ngay. Sora rộng hơn khoảng 3%, không cần bù.

Không dùng xen kẽ Sora cho Latin và font khác cho dấu. Không dùng Sora cho số hay logo chữ: một font cho toàn bộ hệ thống.

## Thang chữ

Dùng bằng `font: var(--type-*)`.

| Token | Weight | Cỡ / dòng | Dùng cho | Đo từ ref |
|---|---|---|---|---|
| `display` | 600 | 36–56 / 1.2 | Tiêu đề lớn trang giới thiệu | 53 tại 1440 |
| `h1` | 600 | 28–42 / 1.2 | Tiêu đề trang | khoảng 42 |
| `h2` | 600 | 22–28 / 1.25 | Tiêu đề khu vực | EXT |
| `h3` | 600 | 20 / 1.35 | Tiêu đề thẻ lớn | 20 |
| `title` | 600 | 16 / 1.35 | Tiêu đề card trên mobile | 14–16 |
| `body-lg` | 400 | 18 / 1.55 | Đoạn dẫn | khoảng 18 |
| `body` | 400 | 16 / 1.55 | Nội dung | EXT |
| `body-sm` | 400 | 14 / 1.5 | Nội dung trong card | EXT |
| `caption` | 400 | 12 / 1.4 | Dòng phụ | ref 9, đã nâng lên 12 |
| `label` | 600 | 14 / 1.2 | Nút, chip | khoảng 14 |
| `overline` | 600 | 11 / 1.2 | Tag, chữ hoa, giãn `.08em` | khoảng 11 |

## Số

Số là nhân vật chính của phong cách này.

| Token | Weight | Cỡ | Dùng cho |
|---|---|---|---|
| `num-xl` | 300 | 48 | Một con số chính của màn hình |
| `num-lg` | 300 | 32 | Giá trị trong hàng thống kê, dial |
| `num-md` | 500 | 24 | Giá trị trên biểu đồ, phần trăm |
| `num-sm` | 600 | 16 | Số nhỏ, giờ |
| `unit` | 400 | 11 | Đơn vị, màu `--text-secondary` |

Đơn vị đứng ngay sau số, căn theo đường chân chữ, cách 4px. Số trong cột dùng `font-variant-numeric: tabular-nums`.

Dạng số Việt Nam: dùng dấu phẩy cho thập phân, dấu chấm cho nghìn, ngày dạng `05/11/2026`, giờ `08:16`.

## Quy tắc

- Hệ thống chỉ có weight 300, 400, 500, 600. Không dùng 700 trở lên
- Màu chữ: chính `--text-primary`, phụ `--text-secondary`. Không làm nhạt chữ bằng `opacity`
- Tiêu đề lớn hơn 24px dùng `letter-spacing: -.01em` và `text-wrap: balance`
- Dòng tiếng Việt có dấu chồng, không đặt `line-height` dưới 1.2
- Đoạn văn tối đa khoảng 65 ký tự mỗi dòng
- Input cỡ 16px trở lên, nếu không iOS sẽ tự phóng to khi chạm vào
- Tiêu đề hai tông: phần cuối câu có thể chuyển sang `--neutral-400` để nhấn nhịp, chỉ dùng cho trang giới thiệu
- Căn trái mặc định. Căn giữa chỉ cho tiêu đề trong khung nhỏ có nút hai bên
