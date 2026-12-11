@AGENTS.md

## Giao diện
Mọi việc liên quan đến UI phải tuân theo design system v4 "Leafy" (bản chốt cuối, 11/12/2026) tại ../design_system/web/DESIGN_SYSTEM_WEB.md (đọc khi làm UI, không nạp tự động vì file dài). Đọc mục 0.1 trước; mục 0.1 và các quyết định DS4-xx thắng các mục khác.
Giá trị thiết kế chỉ lấy từ styles/tokens.css (bản chạy thật của khối 10.1 trong DS). Khu quản trị dùng chung token với khu người dùng (DS4-11); `data-area` trên khung chỉ để nhận biết khu.
Mô tả màn hình của từng feature ở `../design_system/screens/<feature>.md`.
Quyết định DS4-01 → DS4-12 (tên Leafy và logo; bảng màu Moss / Leaf / Sprout / Oat / Mist / Clay; font Hanken Grotesk, độ đậm chỉ 400 / 500, không dùng `font-bold`, `font-extrabold`; bốn cấp nút; thẻ nền Moss; kính mờ; sidebar kính nổi, không navbar), cách code tra nhanh, bản đồ route → khung Figma, chỗ lệch bản vẽ và sổ quyết định cũ (DS2-xx, DS3-xx) ở ../docs/ui_v4_migration.md. Hồ sơ các đợt v2, v2.1, v3 đã xoá khỏi repo 11/12 (còn trong lịch sử git).
../design_system/mobile/ (bộ homai v1) không áp vào thư mục này (DS3-10, DS4-10): dưới 768 dùng cùng token với bản rộng, `styles/mobile.css` chỉ còn vài token cho màn chạm.
