# Design overview — Design context

> Bước 1.3 của framework (UI/UX Designer). Design system đầy đủ nằm ở `design_system/web/DESIGN_SYSTEM_WEB.md` (gọi tắt **DS**, **bản v4 "Leafy", 11/12/2026, bản chốt cuối**). File này **không chép lại** nội dung đó, chỉ ánh xạ các mục framework yêu cầu sang đúng mục của DS. **Mục 0.1 của DS và các quyết định DS4-xx (`docs/ui_v4_migration.md` mục 1) thắng** các mục khác.
> Một bộ dùng cho mọi bề rộng (máy tính và điện thoại). Bộ homai (`design_system/mobile/`) là hồ sơ của bản v1, không áp vào `frontend/`.

## 1. Ánh xạ mục framework sang design system

| Mục framework yêu cầu | Đọc ở (DS) | Điểm chính |
|---|---|---|
| Design goal | Mục 0.1, mục 1 "Nguyên tắc thị giác" | Một điểm nhấn mỗi màn (một nút Sprout, một khối Moss); nền ấm, chữ xanh đậm; lớp nổi là kính mờ; ảnh là nội dung; thoáng và đều. Thiết kế ở 1440, không vỡ ở 390 và 360 |
| Brand guideline (màu, hình ảnh, tone) | Mục 0.1, mục 2 "Màu", mục 5, mục 9.1 | Tên **Leafy**, logo dấu tròn ba gân lá + chữ Montserrat Medium (DS4-01). Bảng màu Roofroot: Moss, Leaf, Sprout, Oat, Mist, Clay (DS4-02), dựng 3 lớp Primitive → Semantic → Tailwind; component chỉ dùng Semantic. Chỉ có light mode |
| Typography | Mục 3 | Hanken Grotesk (có đủ dấu tiếng Việt), độ đậm 400 và 500, tiêu đề trang và câu chính viết hoa, số lớn nét 400 (DS4-03). Thang `type-*` |
| Layout system | Mục 4, mục 6 | Khoảng cách bội số của 4 (giữa các khối 24); bo 28 / 24 / 20 / 16 / 12 và viên thuốc; nút 48, ô nhập 48. Điểm ngắt 768, 1024, 1280; kiểm ở 1440, 1280, 1024, 768, 390, 360. Điều hướng: **sidebar kính nổi** 248 (thu gọn 76), không navbar, không thanh trên; dưới 768 là thanh trên + dock kính ở đáy (DS4-08, DS4-10) |
| Component system | Mục 7 | Nút 4 cấp + Clay cho xoá + `accent`, `inverse` cho nền tối; ô nhập viên thuốc; chip, segmented, tabs; thẻ sáng, thẻ `highlight="brand"` (viền xanh + dải sáng chạy) và thẻ nền Moss; bảng, hộp thoại và tấm trượt bo 28; toast kính tối; trạng thái rỗng/lỗi/tải ảnh dùng bộ 14 hình minh hoạ (`public/empty-states/*.png`, khôi phục 11/12); thanh độ tin cậy; vùng tải ảnh; biểu đồ SVG |
| UX rules (loading, rỗng, lỗi, giọng văn) | Mục 7.12–7.15, mục 9 | Mỗi màn có đang tải (ưu tiên skeleton), rỗng, lỗi, mất mạng. Câu chữ chép đúng specs; câu Claude soạn đánh dấu ✎. Bản tiếng Anh theo 9.1; định dạng ngày, số theo ngôn ngữ ở 9.2; chuyển động ở 9.3 |
| Accessibility rules | Mục 2.6 "Tương phản", mục 9.4, checklist mục 11 | Trạng thái có cả màu lẫn chữ. Nút chỉ có icon có `aria-label` và tooltip. Focus nhìn thấy được. Vùng chạm ≥ 44 trên mobile. Tôn trọng `prefers-reduced-motion` |
| Design tool integration | Mục 14; `docs/ui_v4_migration.md` mục 3 | Bản v4 vẽ trên Figma (Section "ĐATN · Leafy · Chốt theo hướng Roofroot - tduong"; bản đồ route → khung ở `docs/ui_v4_migration.md` mục 3). Xem chạy thật ở `/dev/design-check` khi dev |
| Cài vào code | Mục 10 | `frontend/styles/tokens.css` là nguồn sự thật của mọi giá trị; `app/globals.css` khai báo tên class |

**Nguồn sự thật của mọi giá trị:** `frontend/styles/tokens.css`. Muốn đổi token thì sửa file đó cùng lúc với bảng ở DS mục 2–4.

## 2. Khuôn trang theo feature

Lấy từ DS 6.6, bố cục từng màn ở DS mục 8. Mô tả màn hình cụ thể (nội dung, trạng thái, câu chữ) ở `design_system/screens/<feature>.md`. ADMIN kế thừa chức năng USER (OQ-22) nên dùng cả các khuôn của người dùng; sidebar có lối chuyển giữa khu quản trị và khu người dùng.

| Khuôn | Bố cục | Feature dùng |
|---|---|---|
| Tổng quan | Hàng tiêu đề + các khối xếp dọc cách 24, khối đầu là điểm nhấn | Trang chủ (`disease_library`), `dashboard` |
| Danh sách | Hàng tiêu đề + thanh lọc kính + thẻ bảng hoặc lưới thẻ + phân trang | `history`, `my_plants`, `disease_library`, `catalog` |
| Chi tiết | Hàng tiêu đề có nút quay lại + lưới hai cột bằng đáy, khối chính là thẻ Moss | Kết quả chẩn đoán, chi tiết tra cứu, chi tiết bệnh, chi tiết cây |
| Tác vụ | Cột chính các bước + cột phụ hướng dẫn (thẻ Moss) | `diagnosis` |
| Biểu mẫu | Thẻ form bo 28, rộng tối đa 720, hàng nút cuối căn phải | Thêm/sửa cây, hồ sơ; form bệnh hai cột |
| Xác thực | Form bên trái, ảnh bo 28 bên phải (ẩn dưới 1024) | `auth` |
| Chụp ảnh | Toàn màn nền tối, không sidebar | `diagnosis` (camera) |

## 3. Trạng thái

| Việc | Trạng thái |
|---|---|
| Design system | **v4 "Leafy" đang áp dụng, bản chốt cuối** (Dương chốt 11/12/2026; quyết định DS4-01 → DS4-12 và tiến độ ở `docs/ui_v4_migration.md`). Các bản trước (v2 28/11, v2.1 01/12, v3 "Mầm" 10/12) nằm trong lịch sử git |
| Tên sản phẩm, logo | **Leafy** (DS4-01). Tên miền `mambatonic.site` không đổi |
| Font | Hanken Grotesk + Montserrat cho chữ logo (DS4-03) |
| Điều hướng | Sidebar kính nổi, thu gọn được; menu tài khoản ở đáy sidebar; nút đổi ngôn ngữ và chuông ở hàng tiêu đề trang; không breadcrumb. Dưới 768: thanh trên + dock kính (DS4-08, DS4-10) |
| Light mode | Chỉ có light |
| Trạng thái rỗng | Dùng lại bộ 14 ảnh minh hoạ `public/empty-states/*.png` (Dương chốt tối 11/12, xem `docs/ui_v4_migration.md` mục 5.4) cho `EmptyState`, `ErrorState`, `ImageDropzone`, `PhotoSource` và ảnh dự phòng `CoverImage` |
| Cách đóng gói app | PWA (xem `technical_overview.md`); code vẫn tương thích bản tĩnh, xem `fe-coding-rules.md` mục 3 |
| Mô tả màn hình | Có cho 7 feature ở `design_system/screens/`; phần nội dung và hành vi còn hiệu lực, bố cục theo DS mục 8 và khung Figma |

## 4. Quy tắc cho AI

Phần bắt buộc khi viết UI nằm ở `.claude/rules/frontend/ui-design-rules.md`, tự nạp khi sửa `.tsx` hoặc `.css` trong `frontend/`.
