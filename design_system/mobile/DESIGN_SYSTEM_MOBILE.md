# Design system — Hệ thống quản lý sức khoẻ cây trồng

> **Phạm vi (DS2-29, Dương chốt 30/11/2026).** Đây là **bộ mobile v1** (bản homai), chép nguyên từ `../design/README.md` (thư mục cha của repo) ngày 30/11/2026 và đổi tên thành `DESIGN_SYSTEM_MOBILE.md`. Nội dung bên dưới giữ nguyên như bản gốc.
>
> - **Cập nhật 02/12 (DS2-33, thay DS2-29):** bộ này áp **dưới 768 px** cho bản app PWA (TD-02 chốt PWA), ở mức "lớp da" đặt trên design system web: tông và chiều sâu, hình khối của component dùng chung, seam + notch, nền sage trang chủ. Thang chữ, màu chữ, màu trạng thái và bố cục màn vẫn theo `../web/DESIGN_SYSTEM_WEB.md`. Từ 768 px không đổi.
> - Cách tách theo nền tảng đã chốt: **theo bề rộng** (`@media (width < 48rem)` = lớp `max-md:` của Tailwind), không dò thiết bị, không nhóm route riêng. Vì hai bộ trùng tên token mà khác giá trị, frontend **không chép** `code/tokens.css`; giá trị của bộ này nằm ở `frontend/styles/mobile.css` (token tên `-m-`, ghi đè vài token ngữ nghĩa của DS web, lớp `seam-before` và `card-notch`). Kế hoạch, ánh xạ và kết quả kiểm tra: `docs/mobile_app_plan.md`.
> - Các bước ở `08-nextjs-shadcn.md` (chép CSS, đổi `button.tsx`…) **không làm**: đã thay bằng cách trên.
> - Các đoạn bên dưới mô tả trạng thái lúc viết (21/11), vd "Cài design system vào repo: Chưa làm". Repo hiện chạy design system web; đừng làm theo các bước cài đặt ở đây cho bản web.

Bộ quy tắc giao diện cho đồ án tốt nghiệp. Phong cách lấy từ dự án Behance *Smart home mobile app homai* của Pocolo, chuyển sang web app Next.js chạy trên máy tính và điện thoại, sau này đóng gói thành app mà không code mobile thuần.

**Người đọc chính là Claude Code.** Trước khi viết bất kỳ dòng UI nào, đọc file này. Khi tài liệu mâu thuẫn với thói quen mặc định, tài liệu thắng.

## Bản đồ tài liệu

| File | Đọc khi |
|---|---|
| [`00-design-dna.md`](00-design-dna.md) | Bắt đầu một phiên làm UI, hoặc phân vân "thế này có đúng chất không" |
| [`01-color.md`](01-color.md) | Chọn màu, trạng thái sức khoẻ cây, kiểm tra tương phản |
| [`02-typography.md`](02-typography.md) | Đặt cỡ chữ, viết số liệu, chữ tiếng Việt |
| [`03-shape-space-depth.md`](03-shape-space-depth.md) | Bo góc, khoảng cách, chiều sâu, khớp nối card |
| [`04-iconography.md`](04-iconography.md) | Chọn icon, ảnh, hoạ tiết, logo |
| [`05-components.md`](05-components.md) | Dựng bất kỳ thành phần nào |
| [`06-layout-responsive.md`](06-layout-responsive.md) | Khung trang, mobile và desktop, đóng gói app |
| [`07-motion-states.md`](07-motion-states.md) | Chuyển động, trạng thái loading, rỗng, lỗi |
| [`08-nextjs-shadcn.md`](08-nextjs-shadcn.md) | Cài vào repo, dùng Tailwind và shadcn đúng phong cách. **Đọc trước khi viết code React** |
| [`reference/homai-analysis.md`](reference/homai-analysis.md) | Cần nguồn gốc một số đo, hoặc xem lại ảnh gốc |

| Mã nguồn | Vai trò |
|---|---|
| [`code/tokens.css`](code/tokens.css) | **Nguồn sự thật** của mọi giá trị |
| [`code/components.css`](code/components.css) | Công thức CSS của từng thành phần |
| [`code/globals.css`](code/globals.css) | Thay cho `app/globals.css`: nối Tailwind và shadcn vào token |
| [`code/icons.svg`](code/icons.svg) | 56 icon đã chọn, dạng sprite |
| [`preview/style-guide.html`](preview/style-guide.html) | Mở bằng trình duyệt để xem tất cả chạy thật |

## 12 luật cứng

1. **Chỉ dùng token.** Không hard-code màu, cỡ chữ, bán kính, khoảng cách. Thiếu token thì thêm vào `tokens.css` trước, không viết giá trị lẻ.
2. **Năm màu gốc, tỉ lệ cố định.** Trắng và xám khoảng 85%, đen than 5–10%, oliu 2–5%, hazel dưới 2%.
3. **Chữ trên oliu và hazel luôn là `#282828`.** Ref dùng chữ trắng ở đây nhưng tương phản chỉ 1.55:1.
4. **Font duy nhất là Be Vietnam Pro.** Không dùng Sora: Sora thiếu 48/74 ký tự tiếng Việt, chữ sẽ bị vỡ.
5. **Bo lớn hoặc tròn hẳn.** Card 32px, phần tử tương tác dạng viên thuốc hoặc tròn. Không có nút vuông.
6. **Chiều sâu bằng lớp tông, không bằng bóng.** Trắng đặt trên xám hoặc sage. Bóng chỉ cho toast và bottom sheet.
7. **Không viền đậm.** Viền nếu cần chỉ 1px `--line-hairline`. Phân cách trong card dùng đường đứt nét.
8. **Điều hướng chính là dock đen.** Nổi dưới đáy trên mobile, dọc bên trái trên desktop.
9. **Card liền nhau nối bằng `seam`, card đầu có `notch`.** Đây là chi tiết nhận diện mạnh nhất, đừng bỏ.
10. **Số liệu to, mảnh, đơn vị bé.** Số dùng weight 300, đơn vị 11px màu phụ.
11. **Icon nét đơn 1.5px, không tô đặc.** Lấy từ Lucide, đặt trong khối tròn khi đứng độc lập.
12. **Mobile trước.** Vùng chạm tối thiểu 44px, không có thao tác chỉ dùng được khi hover, luôn tính `safe-area`.

## Quy trình sinh một màn hình

1. Đọc mô tả màn hình của nhóm. Nếu có file định nghĩa màn hình, đọc nó.
2. Chọn nền: màn hình trung tâm dùng `--bg-hero`, màn hình chi tiết dùng `--bg-page`.
3. Dựng khung từ `06-layout-responsive.md`, ghép khối theo mobile trước. Code React theo `08-nextjs-shadcn.md`.
4. Chọn thành phần có sẵn trong `05-components.md`. Chỉ tạo thành phần mới khi không có gì phù hợp, và tuân theo các nguyên tắc tại `00-design-dna.md`.
5. Áp dữ liệu thật hoặc mẫu bằng tiếng Việt, đủ dấu.
6. Thêm trạng thái loading, rỗng, lỗi theo `07-motion-states.md`.
7. Chạy checklist dưới đây, chụp màn hình ở 390px và 1440px, so với `preview/style-guide.html`.

## Checklist trước khi bàn giao

- [ ] Không có màu, cỡ chữ hay bán kính nào ngoài token
- [ ] Mọi chữ tiếng Việt hiển thị đúng font, không có ký tự rơi sang font khác
- [ ] Tối đa một vùng oliu lớn trên một màn hình
- [ ] Tối đa một nút chính màu đen trong một khu vực
- [ ] Trạng thái bệnh có cả màu lẫn chữ, không chỉ dùng màu
- [ ] Bố cục không tràn ngang ở 360px
- [ ] Mọi nút chỉ có icon đều có `aria-label`
- [ ] `:focus-visible` nhìn thấy được, có tôn trọng `prefers-reduced-motion`
- [ ] Nút cuối trang không bị dock che

## Trạng thái quyết định

| Việc | Trạng thái |
|---|---|
| Màu, hình khối, ngôn ngữ thành phần | Đã chốt theo ref |
| Font | Be Vietnam Pro, cần nhóm xác nhận khi xem preview |
| Light mode | Đã chốt cho v1, ref không có dark mode |
| Tên sản phẩm và logo | Chưa có, không dùng lại tên và logo của ref |
| Stack frontend | Next.js 16, Tailwind v4, shadcn/ui, lucide-react, theo repo `code/frontend` |
| Cài design system vào repo | Chưa làm, các bước ở `08-nextjs-shadcn.md` |
| Cách đóng gói app | Chưa chốt, ảnh hưởng cách lấy dữ liệu, xem `08-nextjs-shadcn.md` |
| Danh sách màn hình | Nhóm sẽ định nghĩa ở bước sau |

## Kết nối với Claude Code

Thêm vào `code/frontend/CLAUDE.md` theo bước 5 của [`08-nextjs-shadcn.md`](08-nextjs-shadcn.md). Khi làm việc ở thư mục khác, chỉ cần yêu cầu Claude đọc file này trước.
