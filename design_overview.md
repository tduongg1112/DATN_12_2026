# Design overview — Design context

> Bước 1.3 của framework (UI/UX Designer). Design system đầy đủ nằm ở `design_system/web/DESIGN_SYSTEM_WEB.md` (gọi tắt **DS**, **bản web v3 "Mầm", 10/12/2026**; v2.1 ngày 30/11, v2 ngày 26/11). File này **không chép lại** nội dung đó, chỉ ánh xạ các mục framework yêu cầu sang đúng mục của DS. Ở bản v3, **mục 0.1 và các quyết định DS3-xx ở mục 13 của DS thắng** các mục chưa viết lại.
> Bộ homai (`design_system/mobile/`) không còn áp vào `frontend/` từ v3 (DS3-10); bộ nào dùng khi nào: `design_system/README.md`. Đợt v2 xong 28/11, v2.1 xong 01/12 (`docs/ui_v2_migration.md`); **đợt v3 đang làm** (`docs/ui_v3_migration.md`).

## 1. Ánh xạ mục framework sang design system

| Mục framework yêu cầu | Đọc ở (DS) | Điểm chính |
|---|---|---|
| Design goal | Mục 0.1, mục 1 "Nguyên tắc thị giác" | Hiện đại, mềm, thoáng: nền trang ngả olive, card trắng bo lớn không viền, control viên thuốc. Mỗi màn tối đa 1 nút Primary. Màu có nghĩa: đen than là hành động chính và mục đang ở, olive là đang chọn, tích cực và nhấn trên nền tối. Thiết kế desktop trước (OQ-39), không vỡ ở 390 và 360 |
| Brand guideline (màu, hình ảnh, tone) | Mục 0.1, mục 2 "Màu", mục 5 "Icon, minh hoạ, ảnh", mục 9.1 "Nội dung" | Dải trung tính `stone` ngả olive cùng olive, hazel, crimson, sky, dựng thành 3 lớp Primitive → Semantic → Tailwind; component chỉ dùng Semantic. Không có màu xanh lá thứ hai. Tên tạm **Mambotanic**, logo tạm (DS2-06) |
| Typography | Mục 0.1 (thay mục 3) | Google Sans Flex cho chữ (DS3-13), Geist Mono cho chữ số (DS3-01). Thang `type-*`: tiêu đề trang 28/36 · 600, khối 18/26 · 600, body 14/22, footnote 13/18. Độ đậm chỉ 400 / 500 / 600, không giãn chữ âm |
| Layout system | Mục 0.1 (thay 4.2, 4.3, 6.2, 6.3, 6.5), mục 4.1, 6.1, 6.4, 6.6 | Thang khoảng cách 2–64; bo 6 / 10 / 16 / 20 / 28 và viên thuốc; control S/M/L = 32/40/48. Điểm ngắt 768, 1024, 1280; kiểm tra ở 1440, 1280, 1024, 768, 390, 360. Điều hướng: **sidebar trắng nổi** 248 (thu gọn 72), không có thanh trên; dưới 768 là thanh trên sáng + dock đáy có nhãn (DS3-05, DS3-10) |
| Component system | Mục 7, đọc cùng mục 0.1 | Button 10 kiểu + `accent`, `inverse` cho nền tối; ô nhập viên thuốc nền chìm; chip, segmented, tabs; card trắng không viền không bóng (khu quản trị viền mảnh, DS3-09); bảng, modal và bottom sheet bo 28, toast, trạng thái rỗng có minh hoạ, thanh độ tin cậy, vùng tải ảnh |
| UX rules (loading, rỗng, lỗi, giọng văn) | Mục 7.12–7.15, mục 9 | Mỗi màn có loading (ưu tiên skeleton), rỗng, lỗi, mất mạng. Câu chữ chép đúng specs; câu Claude soạn đánh dấu ✎. Bản tiếng Anh theo 9.1; định dạng ngày, số theo ngôn ngữ ở 9.2 (DS2-30); nút đổi ngôn ngữ ở 7.20; chuyển động ở 9.3 |
| Accessibility rules | Mục 2.6 "Tương phản", mục 9.4, checklist mục 11 | Trạng thái có cả màu lẫn chữ. Icon button có `aria-label` và tooltip. Focus nhìn thấy được. Vùng chạm ≥ 44 trên mobile. Tôn trọng `prefers-reduced-motion` |
| Design tool integration | Mục 14 "Nguồn"; `docs/ui_v3_migration.md` mục 4 | Bản v3 vẽ trên Figma (bản đồ route → khung ở `docs/ui_v3_migration.md` mục 4). Cấu trúc và quy tắc component gốc lấy từ bộ DS web của công ty (`design_system/ref/`, không vào git, DS2-04). Xem chạy thật ở `/dev/design-check` khi dev |
| Cài vào code | Mục 10 "Cài vào code" | `styles/tokens.css` (10.1) là nguồn sự thật của mọi giá trị; `app/globals.css` (10.2); bảng tên class (10.3); bảng chuyển từ bản cũ (10.4) |

**Nguồn sự thật của mọi giá trị:** khối `tokens.css` ở DS 10.1, bản chạy thật ở `frontend/styles/tokens.css`. Muốn đổi token thì sửa DS (mục 2 hoặc 4 và khối 10.1) cùng lúc với `frontend/styles/tokens.css`.

## 2. Khuôn trang theo feature

Lấy từ DS 6.6, công thức từng màn ở DS mục 8. Mô tả màn hình cụ thể ở `design_system/screens/<feature>.md` (DS2-05, đã chuyển vào repo 26/11). ADMIN kế thừa chức năng USER (OQ-22) nên dùng cả các khuôn của người dùng; sidebar có lối chuyển giữa khu quản trị và khu người dùng.

| Khuôn | Bố cục desktop | Feature dùng |
|---|---|---|
| Tổng quan | Page header + lưới card (7 + 5 hoặc 8 + 4) | Trang chủ (`disease_library`), `dashboard` |
| Danh sách | Page header + card chứa toolbar + bảng hoặc lưới thẻ + phân trang | `history`, `my_plants` (danh sách cây; thông báo từ 10/12 là cửa sổ bật ra từ chuông, OQ-118), `disease_library` (xem tất cả), `catalog` |
| Chi tiết | Page header có nút quay lại + 8 / 4 (nút ở hàng tiêu đề theo DS3-07) | Kết quả chẩn đoán, chi tiết lượt tra cứu, chi tiết bệnh, chi tiết cây |
| Tác vụ | Page header + 8 (vùng làm việc) / 4 (hướng dẫn) | `diagnosis` (chọn cây, tải ảnh, chỉnh ảnh) |
| Biểu mẫu | Page header + 1 card tối đa 720 | Thêm/sửa cây, hồ sơ; form bệnh giữ 8 + 4 (DS2-11) |
| Xác thực | Nền canvas, card 440 giữa màn | `auth` (đăng nhập, đăng ký) |
| Chụp ảnh | Toàn màn nền đen, không sidebar | `diagnosis` (camera) |

## 3. Trạng thái

| Việc | Trạng thái |
|---|---|
| DS web | **v3 "Mầm" đang áp dụng** (DS3-01 → DS3-11 chốt 09/12, DS3-12 bỏ 10/12, DS3-13 font Google Sans Flex chốt 10/12; code xong 10/12: V1 nền móng, V2 cả 7 feature, V3 dọn dẹp; tiến độ ở `docs/ui_v3_migration.md`). v2.0 áp dụng 28/11, v2.1 áp dụng 01/12. Các câu hỏi đã chốt ghi ở DS mục 13 |
| Bộ mobile | Bộ homai v1 ở `design_system/mobile/`: hồ sơ, không áp vào `frontend/` từ v3 (DS3-10 thay DS2-33) |
| Font | Google Sans Flex + Geist Mono (DS3-13, 10/12, thay Plus Jakarta Sans của DS3-01; DS3-01 đã thay Be Vietnam Pro của DS2-01) |
| Điều hướng | Sidebar trắng nổi, thu gọn được; menu tài khoản ở đáy sidebar; không có thanh trên, nút đổi ngôn ngữ và chuông ở hàng tiêu đề trang; không vẽ breadcrumb (DS3-05, DS3-06). Dưới 768: thanh trên sáng + dock đáy (DS3-10) |
| Light mode | Đã chốt, chỉ có light |
| Tên sản phẩm, logo | Tạm "Mambotanic" và logo tạm (DS2-06). Tên chính thức chốt sau |
| Minh hoạ trạng thái rỗng | Được dùng (DS2-03, 26/11), theo bảng DS 5.2 |
| Cài DS vào `frontend/` | v2 xong 28/11, v2.1 xong 01/12 (`docs/ui_v2_migration.md`). v3: nền móng (V1) xong 10/12, V2 từng feature và V3 dọn dẹp theo `docs/ui_v3_migration.md` |
| Cách đóng gói app | Hoãn chọn công cụ (TD-02). Code phải tương thích cả PWA lẫn Capacitor, xem `fe-coding-rules.md` mục 3 |
| Mô tả màn hình | Đã có cho 7 feature ở `design_system/screens/`; phần bố cục được sửa theo DS v2 ở phiên U2 của từng feature |

## 4. Quy tắc cho AI

Phần bắt buộc khi viết UI nằm ở `.claude/rules/frontend/ui-design-rules.md`, tự nạp khi sửa `.tsx` hoặc `.css` trong `frontend/`.
