# Design overview — Design context

> Bước 1.3 của framework (UI/UX Designer). Design system đầy đủ nằm ở `design_system/web/DESIGN_SYSTEM_WEB.md` (gọi tắt **DS**, bản web v2.1, 30/11/2026; v2 ngày 26/11). File này **không chép lại** nội dung đó, chỉ ánh xạ các mục framework yêu cầu sang đúng mục của DS và ghi trạng thái. Khi có mâu thuẫn, DS thắng; quyết định ở DS mục 13 thắng các mục khác của DS.
> Bộ homai (thiết kế cho mobile) chép vào `design_system/mobile/` ngày 30/11, chỉ dùng khi làm bản app (DS2-29); bộ nào dùng khi nào: `design_system/README.md`. Đợt chuyển giao diện sang DS v2 đã xong (28/11); đợt v2.1 đang làm. Hồ sơ và quyết định ở `docs/ui_v2_migration.md`.

## 1. Ánh xạ mục framework sang design system

| Mục framework yêu cầu | Đọc ở (DS) | Điểm chính |
|---|---|---|
| Design goal | Mục 1 "Nguyên tắc thị giác" | Hiện đại, tinh gọn, mềm mại, mật độ vừa. Mỗi màn tối đa 1 nút Primary. Màu có nghĩa: đen than là hành động và khung app, oliu là đang chọn và tích cực. Thiết kế desktop trước (OQ-39), không vỡ từ 360 trở lên |
| Brand guideline (màu, hình ảnh, tone) | Mục 2 "Màu", mục 5 "Icon, minh hoạ, ảnh", mục 9.1 "Nội dung" | 5 màu gốc của bản homai dựng thành 3 lớp Primitive → Semantic → Tailwind; component chỉ dùng Semantic. Không có màu xanh lá thứ hai. Tên tạm **Mambotanic**, logo tạm (DS2-06) |
| Typography | Mục 3 "Chữ" | Be Vietnam Pro (DS2-01), thang chữ H0–H4, Title, Body 14/22, Footnote 12/18. Không dùng `font-semibold`, cỡ 11, 13 |
| Layout system | Mục 4 "Khoảng cách, bo góc, kích thước, đổ bóng", mục 6 "Bố cục" | Thang khoảng cách 2–64; bo 4/6/8/12/16; control S/M/L = 24/32/40. Điểm ngắt 768, 1024, 1280; kiểm tra ở 1440, 1280, 1024, 768, 390, 360. Điều hướng là **sidebar trái thu gọn được** (DS2-02) |
| Component system | Mục 7 "Component" | Button 7 kiểu, input, chip, segmented, tabs, card viền mảnh không bóng, bảng, modal, toast, trạng thái rỗng có minh hoạ, thanh độ tin cậy, vùng tải ảnh |
| UX rules (loading, rỗng, lỗi, giọng văn) | Mục 7.12–7.15, mục 9 | Mỗi màn có loading (ưu tiên skeleton), rỗng, lỗi, mất mạng. Câu chữ chép đúng specs; câu Claude soạn đánh dấu ✎. Bản tiếng Anh theo 9.1; định dạng ngày, số theo ngôn ngữ ở 9.2 (DS2-30); nút đổi ngôn ngữ ở 7.20; chuyển động ở 9.3 |
| Accessibility rules | Mục 2.6 "Tương phản", mục 9.4, checklist mục 11 | Trạng thái có cả màu lẫn chữ. Icon button có `aria-label` và tooltip. Focus nhìn thấy được. Vùng chạm ≥ 44 trên mobile. Tôn trọng `prefers-reduced-motion` |
| Design tool integration | Mục 14 "Nguồn" | Cấu trúc và số đo lấy từ bộ DS web của công ty (`design_system/ref/`, không vào git, DS2-04); tone màu giữ theo homai. Xem chạy thật ở `/dev/design-check` khi dev |
| Cài vào code | Mục 10 "Cài vào code" | `styles/tokens.css` (10.1) là nguồn sự thật của mọi giá trị; `app/globals.css` (10.2); bảng tên class (10.3); bảng chuyển từ bản cũ (10.4) |

**Nguồn sự thật của mọi giá trị:** khối `tokens.css` ở DS 10.1, bản chạy thật ở `frontend/styles/tokens.css`. Muốn đổi token thì sửa DS (mục 2 hoặc 4 và khối 10.1) cùng lúc với `frontend/styles/tokens.css`.

## 2. Khuôn trang theo feature

Lấy từ DS 6.6, công thức từng màn ở DS mục 8. Mô tả màn hình cụ thể ở `design_system/screens/<feature>.md` (DS2-05, đã chuyển vào repo 26/11). ADMIN kế thừa chức năng USER (OQ-22) nên dùng cả các khuôn của người dùng; sidebar có lối chuyển giữa khu quản trị và khu người dùng.

| Khuôn | Bố cục desktop | Feature dùng |
|---|---|---|
| Tổng quan | Page header + lưới card (7 + 5 hoặc 8 + 4) | Trang chủ (`disease_library`), `dashboard` |
| Danh sách | Page header + card chứa toolbar + bảng hoặc lưới thẻ + phân trang | `history`, `my_plants` (danh sách cây, thông báo), `disease_library` (xem tất cả), `catalog` |
| Chi tiết | Page header có nút quay lại + 8 / 4 | Kết quả chẩn đoán, chi tiết lượt tra cứu, chi tiết bệnh, chi tiết cây |
| Tác vụ | Page header + 8 (vùng làm việc) / 4 (hướng dẫn) | `diagnosis` (chọn cây, tải ảnh, chỉnh ảnh) |
| Biểu mẫu | Page header + 1 card tối đa 720 | Thêm/sửa cây, hồ sơ; form bệnh giữ 8 + 4 (DS2-11) |
| Xác thực | Nền canvas, card 440 giữa màn | `auth` (đăng nhập, đăng ký) |
| Chụp ảnh | Toàn màn nền đen, không sidebar | `diagnosis` (camera) |

## 3. Trạng thái

| Việc | Trạng thái |
|---|---|
| DS web | v2.0 đã áp dụng (28/11). **v2.1: DRAFT tới khi R3 xong** (DS2-20 → DS2-29 chốt 30/11; tiến độ ở `docs/ui_v2_migration.md` mục "Đợt v2.1"). Các câu hỏi đã chốt ghi ở DS mục 13 |
| Bộ mobile | Bộ homai v1 ở `design_system/mobile/`, chỉ là tài liệu cho bản app sau này, không áp vào `frontend/` (DS2-29) |
| Font Be Vietnam Pro | Đã chốt (DS2-01, 26/11) |
| Điều hướng | Sidebar trái thu gọn được, thay top nav; thông báo và avatar ở góc trên phải vùng nội dung (DS2-02, 26/11). v2.1: thanh trên nền trắng cao 64, có viền dưới và breadcrumb (DS2-24) |
| Light mode | Đã chốt, chỉ có light |
| Tên sản phẩm, logo | Tạm "Mambotanic" và logo tạm (DS2-06). Tên chính thức chốt sau |
| Minh hoạ trạng thái rỗng | Được dùng (DS2-03, 26/11), theo bảng DS 5.2 |
| Cài DS v2 vào `frontend/` | Đã xong 28/11 theo `docs/ui_v2_migration.md` (U1 nền móng, U2 từng feature, U3 dọn dẹp) |
| Cách đóng gói app | Hoãn chọn công cụ (TD-02). Code phải tương thích cả PWA lẫn Capacitor, xem `fe-coding-rules.md` mục 3 |
| Mô tả màn hình | Đã có cho 7 feature ở `design_system/screens/`; phần bố cục được sửa theo DS v2 ở phiên U2 của từng feature |

## 4. Quy tắc cho AI

Phần bắt buộc khi viết UI nằm ở `.claude/rules/frontend/ui-design-rules.md`, tự nạp khi sửa `.tsx` hoặc `.css` trong `frontend/`.
