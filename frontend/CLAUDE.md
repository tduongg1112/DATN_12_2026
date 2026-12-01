@AGENTS.md

## Giao diện
Mọi việc liên quan đến UI phải tuân theo design system web v2.1 tại ../design_system/web/DESIGN_SYSTEM_WEB.md (đọc khi làm UI, không nạp tự động vì file dài). Quyết định ở mục 13 của file đó thắng các mục khác.
Giá trị thiết kế chỉ lấy từ styles/tokens.css (bản chạy thật của khối 10.1 trong DS).
Mô tả màn hình của từng feature ở `../design_system/screens/<feature>.md`.
Đã chuyển xong giao diện sang DS v2 (28/11) và v2.1 (R1 → R3, 1/12/2026): legacy.css, components.css, wrapper tạm và class thừa v2 (`type-h0`, `type-h4`, `ui/separator.tsx`) đã xoá, bảng màu mặc định của Tailwind đã tắt. Quyết định của các đợt (sidebar, M1 → M13, Đợt v2.1) ở ../docs/ui_v2_migration.md.
../design_system/mobile/ (bộ homai v1) chỉ dành cho bản app sau này, không áp vào thư mục này (DS2-29).
