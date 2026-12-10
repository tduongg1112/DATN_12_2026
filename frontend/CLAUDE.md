@AGENTS.md

## Giao diện
Mọi việc liên quan đến UI phải tuân theo design system web v3 "Mầm" tại ../design_system/web/DESIGN_SYSTEM_WEB.md (đọc khi làm UI, không nạp tự động vì file dài). Đọc mục 0.1 trước; mục 0.1 và các quyết định ở mục 13 của file đó thắng các mục khác.
Giá trị thiết kế chỉ lấy từ styles/tokens.css (bản chạy thật của khối 10.1 trong DS). Khu quản trị nhận token mật độ cao qua `[data-area="admin"]` (DS3-09), không nhân đôi component.
Mô tả màn hình của từng feature ở `../design_system/screens/<feature>.md`.
Đợt v3 xong phần code 10/12/2026 (V1 nền móng, V2 cả 7 feature, V3 dọn dẹp và hồi quy). Quyết định DS3-01 → DS3-13 (DS3-13: font Google Sans Flex, độ đậm chỉ 400 / 500 / 600, không dùng `font-bold`, `font-extrabold`), bản đồ route → khung Figma, tiến độ và các chỗ lệch bản vẽ ở ../docs/ui_v3_migration.md. Hồ sơ các đợt v2 (28/11) và v2.1 (01/12) ở ../docs/ui_v2_migration.md.
../design_system/mobile/ (bộ homai v1) không áp vào thư mục này (DS3-10 thay DS2-33): dưới 768 dùng cùng token với bản rộng, `styles/mobile.css` chỉ còn vài token cho màn chạm.
