---
paths:
  - "frontend/**/*.tsx"
  - "frontend/**/*.css"
---

# Quy tắc giao diện (design system web v3 "Mầm")

> Nguồn sự thật: `design_system/web/DESIGN_SYSTEM_WEB.md` (gọi tắt **DS**, bản v3 "Mầm", áp dụng từ 10/12/2026). File này chỉ nói **bắt buộc đọc gì** và **kiểm tra gì**, không chép lại DS. Khi có mâu thuẫn, DS thắng; **DS mục 0.1 và các quyết định ở DS mục 13 (DS3-xx trước, rồi DS2-xx, P1 → P9) thắng các mục khác của DS**.
> Bộ homai (`design_system/mobile/`) **không áp vào `frontend/`** (DS3-10 thay DS2-33): dưới 768 dùng cùng token với bản rộng. Mô tả màn hình: `design_system/screens/<feature>.md` (DS2-05).
> **Đợt v3 xong phần code 10/12** (kế hoạch, bản đồ route → khung Figma, tiến độ và chỗ lệch bản vẽ ở `docs/ui_v3_migration.md`): V1 nền móng (token, font, 19 component gốc, component dùng chung, khung trang), V2 bố cục cả 7 feature, V3 dọn dẹp và hồi quy; mọi màn đã theo v3. Màn mới hoặc màn sửa sau đợt này viết thẳng theo v3, chỗ lệch bản vẽ ghi vào mục 7.2 của file đó. Bảng màu mặc định của Tailwind đã tắt nên class màu lạ (vd `text-gray-500`) **không sinh CSS** mà build không báo. Hồ sơ các đợt trước ở `docs/ui_v2_migration.md`. **Không dùng class, token hay component cũ** trong cột "Cũ" của DS 10.4.

## 1. Bắt buộc trước khi viết UI

1. Đọc **DS mục 0.1** (bản v3 đổi gì) rồi mục 0 → 6. Tra mục 7 (component) và mục 8 (màn hình) khi làm tới. Mục 10 khi đụng token hay CSS.
2. Đọc DS mục 13 (DS3-01 → DS3-13 của v3; các quyết định DS2-xx, P1 → P9 còn hiệu lực ở chỗ DS3 không thay) và `docs/ui_v3_migration.md` mục 4 (khung Figma của màn đang làm), mục 7.2 (chỗ lệch bản vẽ).
3. Đọc `design_system/screens/<feature>.md` của feature đang làm. Màn hình phải khớp mô tả ở đó; muốn đổi thì sửa file mô tả trước (Dương duyệt).
4. Không mở ảnh trong `design_system/ref/` (rất lớn, không vào git); mọi số đo đã có trong DS.
5. Mở file trong `components/ui/` trước khi dùng: shadcn ở đây dựng trên `@base-ui/react`, không phải Radix.

## 2. Luật ngắn gọn

- **Chỉ dùng token Semantic** qua tên class ở DS 10.3 (`text-fg-*`, `bg-surface`, `bg-canvas`, `border-line-*`, `bg-brand-bold`…). Không dùng Primitive (`--olive-400`…), mã màu thô hay class màu mặc định của Tailwind. Thiếu token thì sửa DS (mục 2 hoặc 4 và khối 10.1) cùng lúc với `frontend/styles/tokens.css`, Dương duyệt.
- **Chữ [v3]:** chỉ thang ở DS 0.1, dùng qua lớp `type-*`; không ghi cỡ chữ thô (`text-[15px]`). Google Sans Flex (DS3-13), light mode. **Chỉ 3 độ đậm:** 400 chữ thường, `font-medium` 500 (nhãn, nút, tag, chip, mục menu, tên trong dòng), `font-semibold` 600 (tiêu đề, tên kết quả, chữ số cần nhấn). **Không dùng `font-bold`, `font-extrabold`**: Tailwind vẫn sinh CSS cho hai lớp này nên build không báo, kiểm bằng grep. Không giãn chữ âm (`tracking-tight`, `letter-spacing` âm). Chữ số (KPI, %, số đếm trong bảng) thêm `type-num` (Geist Mono). Sai: `<h2 className="type-h2 font-bold">`. Đúng: `<h2 className="type-h2 font-semibold">`. *(Sửa 10/12, DS3-13.)*
  - Tối đa **4 cấp tiêu đề** mỗi màn: tiêu đề trang `type-page-title` (L1), tiêu đề khối `type-section` (L2: card đứng riêng), tiêu đề con `type-subsection` (L3: card trong một nhóm), tên kết quả `type-h2 font-semibold`. `<CardTitle>` bắt buộc truyền `level="section" | "subsection"`. Sai: `<CardTitle level="section" className="type-title">` cho card đứng riêng. Đúng: `<CardTitle level="section">` (`type-section`).
  - Đoạn người dùng đọc kỹ (mô tả bệnh, triệu chứng, cách xử lý, mô tả kết quả) dùng `type-body-lg`.
  - **Meta 14:** loại cây, tên cây, thời gian dưới tên dùng `type-body text-fg-subtlest`. `type-footnote` (13) **chỉ** cho: lưu ý "chỉ mang tính tham khảo", nhãn trục biểu đồ, chữ trong tag và badge, nhãn trường, gợi ý và lỗi dưới ô nhập, tiêu đề cột bảng, nhãn và "Kỳ trước" của KPI, email trong menu tài khoản. Sai: `<p className="type-footnote text-fg-subtlest">{crop.name}</p>`. Đúng: `<p className="type-body text-fg-subtlest">{crop.name}</p>`.
  - Không dùng `type-h3` (trừ `type-h3 font-semibold` cho số độ tin cậy, DS 7.16, và tên bệnh ở thẻ bệnh lớn của trang chủ, Figma U1), `type-h1` (chỉ `max-md:type-h1` ở hero trang chủ), `type-h2` (chỉ `type-h2 font-semibold` cho tên kết quả, `type-h2 type-num` cho KPI, donut).
- **Khoảng cách và bo góc [v3]:** chỉ thang DS 4.1 (`p-6`, `gap-4`…; không `p-9`, `gap-9`) và thang bo ở DS 0.1: `rounded-xs` 6, `rounded-sm` 10, `rounded-md` 16 (ảnh nhỏ, panel), `rounded-lg` 20 (khối lồng trong card, textarea), `rounded-xl` 28 (card; khu quản trị 20), `rounded-2xl` 28 (modal, sheet), `rounded-full` (nút, ô nhập, chip, tag). Padding card đi qua `--space-card` (28; dưới 768 là 20; khu quản trị 24): dùng `<Card>`, không tự ghi `p-7`.
- **Control [v3]:** cỡ S/M/L = 32/40/48, tất cả viên thuốc. Dưới 768 dùng L (48), vùng chạm ≥ 44. `Button size="md"` tự là L dưới 768, M từ 768. `Button size="sm"` (32) nằm ở hàng hành động chính hiện trên mobile thì nâng lên L bằng `BUTTON_TOUCH_CLASS` (`components/ui/button.tsx`). Sai: `<Button size="sm">Xoá</Button>` trong thanh thao tác dính đáy trên mobile. Đúng: `<Button size="sm" className={BUTTON_TOUCH_CLASS}>`. *(Thêm 26/11 sau review `history` U2; sửa cỡ 10/12.)*
- **Một hành động chính:** mỗi màn (hoặc mỗi modal) tối đa **1 nút Primary**. Nút còn lại là Secondary Gray (huỷ, quay lại) hoặc Secondary Brand (hành động phụ cùng hướng). Ngoại lệ đã chốt: trạng thái rỗng của `my_plants` S1 có Primary + Secondary Gray (DS2-08). **Trên nền tối** (`bg-surface-inverse`, vd card kết quả, DS3-08): nút chính là `variant="accent"`, nút phụ `variant="inverse"`; hai kiểu này không dùng trên nền sáng.
- **Nút gửi đang chờ API** dùng `loading={submitting}`, không dùng `disabled={submitting}` (DS 7.1: giữ màu và chữ, spinner thay icon trái, chặn bấm lặp). `disabled` chỉ dùng khi chưa được phép gửi. Sai: `<Button type="submit" disabled={submitting}>`. Đúng: `<Button type="submit" loading={submitting}>`. *(Thêm 26/11 sau review `auth` U2.)*
- **Hàng cuộn ngang hoặc phần tử con co hẹp trong `grid`:** khối chứa hàng cuộn ngang (chip, tab, dải ảnh) hoặc phần tử `max-w-full`/`whitespace-nowrap` (như `StatusTag` trong card KPI 2 cột) đặt trong `grid` thì grid dùng `grid-cols-1` (= `minmax(0, 1fr)`) và `min-w-0`, để nội dung không nới rộng cột làm tràn trang. Tag chữ dài trong cột hẹp ở mobile (như tag so sánh kỳ trước ở dashboard 360 px) phải cho phép xuống dòng trên `< 640` thay vì tràn hoặc cắt mất chữ. Sai: `<div className="grid gap-4"><div className="flex flex-col">…chip…</div></div>`. Đúng: `<div className="grid grid-cols-1 gap-4"><div className="flex min-w-0 flex-col">…</div></div>`. Kiểm bằng `document.documentElement.scrollWidth` ở 390 và 360. *(Thêm 26/11 sau review `disease_library` U2; mở rộng 1/12 sau R3.)*
- **Chuỗi dài không có khoảng trắng nằm cạnh nút** (mã lớp, email, URL trong flex/grid cùng hàng với nút): cột chữ phải co được (`min-w-0`; grid dùng `grid-cols-1`) và chuỗi dùng `truncate` hoặc `[overflow-wrap:anywhere]`. `break-words` không làm giảm bề rộng tối thiểu nên vẫn đẩy nút ra ngoài. Card có `overflow-hidden` che mất lỗi, `scrollWidth` không bắt được: kiểm bằng cách tìm nút có cạnh vượt cạnh card ở 390 và 360. Sai: `<div className="grid flex-1 gap-1"><p className="break-words">{classCode}</p></div>`. Đúng: `<div className="grid min-w-0 flex-1 grid-cols-1 gap-1"><p className="[overflow-wrap:anywhere]">{classCode}</p></div>`. *(Thêm 27/11 sau review `catalog` U2.)*
- **Bảng nhiều cột:** bảng từ 5 cột trở lên phải đo `table.scrollWidth` so với khung ở 1024 (và ở mốc nhỏ nhất còn dùng bảng), với dữ liệu dài nhất có thể (vd mã lớp thật dài tới 39 ký tự). Tràn thì gộp cột phụ thành dòng phụ dưới cột chính, cắt chuỗi dài một dòng kèm `title`, hoặc dùng danh sách thẻ dưới mốc đó. Không để cột nút nằm ngoài vùng nhìn. *(Thêm 27/11 sau review `catalog` U2.)*
- **Hàng phần tử chia đều theo số mục thay đổi** (cột biểu đồ, tab, nút của segmented rộng hết): đo bề rộng mỗi phần tử ở 360 với số mục lớn nhất có thể. Dưới 44 thì đổi bố cục dưới 768 (vd biểu đồ cột thành cột ngang, mỗi hàng cao 44). Chữ bị cắt "…" trên màn chạm không được trông vào `title` (không hiện khi chạm). Sai: 7 cột dọc chia đều 296 px ở 360 (mỗi cột 42, tên "Ớt ch…"). Đúng: `BarChart` dưới 768 vẽ hàng ngang cao 44, ghi đủ tên và số. *(Thêm 30/11 sau review `dashboard`.)*
- **Nhóm chip bắt buộc chưa chọn:** gửi form mà thiếu lựa chọn thì đánh dấu nhóm chip bằng prop `invalid` của `FilterChipGroup` (viền chip `border-line-danger`, như viền ô nhập lỗi); câu báo lỗi chung vẫn chỉ hiện một lần. Sai: chỉ ô nhập có viền đỏ, nhóm chip không có dấu hiệu gì. Đúng: `<FilterChipGroup invalid={Boolean(errors.cropId)} … />`. *(Thêm 27/11 sau review `catalog` U2.)*
- **Card [v3]** (DS3-04): dùng `<Card>`; card trắng trên nền trang, **không viền, không bóng**, bo 28. Không thêm `border-*` hay `shadow-*` để "tách" card ở khu người dùng. Khối cần tách **bên trong** card dùng `rounded-lg bg-surface-sunken` (card lồng trong card tự thành kiểu này). Card bấm được khi hover: `shadow-raised`. Lớp nổi: `shadow-overlay`. `border-line-subtlest` chỉ cho đường chia bên trong card. Khu quản trị (DS3-09) tự có viền mảnh, bo 20, padding 24 nhờ `data-area="admin"` của `AdminPageShell`: không viết class riêng cho khu này. Sai: `<Card className="border border-line-subtle shadow-card">`. Đúng: `<Card>`.
- **Phần tử nằm thẳng trên nền trang [v3]:** nút Secondary Gray, ô nhập, ô tìm kiếm đặt ngoài card (hàng tiêu đề trang, hàng công cụ trên nền trang) phải nằm trong khối có `data-on="canvas"` để chuyển sang nền trắng; nếu không chúng gần trùng màu nền trang. `PageHeader` đã gắn sẵn cho vùng `actions`. Sai: `<div className="flex gap-2"><SearchField … /></div>` ngay dưới page header. Đúng: `<div data-on="canvas" className="flex gap-2">…</div>`, hoặc đặt hàng công cụ trong card.
- **Vị trí nút ở màn chi tiết [v3]** (DS3-07): kết quả chẩn đoán và chi tiết tra cứu có "Chẩn đoán lại" ở hàng tiêu đề trang (`PageHeader actions`); chi tiết cây giữ nút trong card thông tin cột phải; các nút còn lại theo `design_system/screens/<feature>.md` (sửa ở V2 của feature). Dưới 768: Primary dính đáy trên dock như cũ. Màn danh sách giữ một Primary ở page header ("Thêm cây"…); thao tác trên dữ liệu ("Chọn" ở lịch sử) nằm ở hàng công cụ trong card.
- **Chip đang chọn** (DS 7.7, DS2-25; hình v3, Figma U5b, U7): nền tối `bg-chip-selected` (cùng màu nút Primary), chữ `text-fg-inverse` weight 500, icon `Check` 16 đứng đầu; hover `bg-chip-selected-hover`; chip chưa chọn là viên thuốc trắng có viền; cùng một kiểu ở mọi bề rộng. Chip lựa chọn bắt buộc trong form cao 40, chip lọc cao 36. `bg-item-selected` chỉ cho dòng bảng, mục menu, mục dropdown; **không dùng cho chip**. Viền nổi bật của card (`Card highlight`) dùng `border-line-highlight` (olive), không dùng màu chip.
- **Bảng: căn cột** (DS 7.10, DS2-27): mỗi cột khai báo `align` **một lần** và dùng chung cho `TableHead` lẫn `TableCell` (mảng cột `{ key, header, align, width }`). Chữ dài, ngày giờ: trái. Tag, mức độ, %, số đếm ngắn: **giữa**. Hành động: phải, tiêu đề cột `sr-only` "Thao tác". Mỗi cột một loại thông tin, không gộp hai tag khác nghĩa vào một cột. Sai: `<TableHead>Độ tin cậy</TableHead>` … `<TableCell className="text-right">`. Đúng: `{ key: "confidence", header: "Độ tin cậy", align: "center" }` rồi vẽ cả hai từ mảng.
- **Bảng dữ liệu ẩn của biểu đồ** (DS 7.19): không đặt `sr-only` lên `<table>`, vì `<caption>` nằm ngoài hộp của bảng nên không bị ẩn và đè lên biểu đồ. Sai: `<table className="sr-only"><caption>…</caption>`. Đúng: `<div className="sr-only"><table><caption>…</caption>…</table></div>`. Kiểm bằng grep `className="sr-only"` trên `<table`.
- **Ô ngày:** dùng `DateField` (DS 7.2, DS2-28), không đặt `input type="date"` hiện trực tiếp (định dạng theo ngôn ngữ trình duyệt, vd `mm/dd/yyyy`). Giá trị ra ngoài vẫn `yyyy-MM-dd`.
- **Ô giờ:** dùng `TimeField` / `TimeTextField` (DS 7.2, DS2-32), không đặt `input type="time"` hiện trực tiếp (có trình duyệt hiện 12 giờ AM/PM). Giá trị ra ngoài `HH:mm`. Ô ngày và ô giờ đặt cạnh nhau thì lưới phải `items-start`, để dòng lỗi của một ô không đẩy ô kia lệch. Sai: `<div className="grid sm:grid-cols-2">`. Đúng: `<div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2 sm:gap-2">`. *(Thêm 01/12, CR `my_plants`.)*
- **Trạng thái nghiệp vụ** luôn có cả màu lẫn chữ, dùng `StatusTag` theo tone (DS 2.4). **Giữ nguyên ánh xạ nhãn Dương chốt ngày 21/11** (và OQ-38, OQ-40), chỉ đổi tên tone (DS2-07):

  | Nhãn | Tone |
  |---|---|
  | Khoẻ mạnh, Đã khỏi, Cây khoẻ mạnh, Công khai, Hiển thị | `success` |
  | Đang điều trị, Chưa xác định, Nguy hại trung bình, Ẩn | `warning` |
  | Đang có bệnh, Phát hiện bệnh, Nguy hại cao | `danger` |
  | Chưa chẩn đoán, Nguy hại thấp, Nháp | `info` |

  Ánh xạ nằm trong `components/ds/health-status.tsx`, `result-status.tsx`, `severity-pill.tsx`, `publish-status.tsx`; không tự gán lại ở nơi dùng.
- **Chuyển động:** mọi `transition-*`, `animate-*` phải kèm thời lượng token `duration-[var(--dur-fast|base|slow)]` và `ease-standard`. Token về 0 khi `prefers-reduced-motion` (`tokens.css`), còn thời lượng mặc định của Tailwind thì không. Sai: `transition-colors`. Đúng: `transition-colors duration-[var(--dur-fast)] ease-standard`. Chỉ animate `opacity`, `transform`, màu nền, màu viền.
- **Icon:** Lucide, cỡ 16/20/24, không truyền `strokeWidth`, không phóng to bằng `scale`. Icon button có `aria-label` và tooltip.
- **Điều hướng [v3]** (DS3-05, DS3-06, DS3-10): từ 768 là sidebar **trắng nổi** (248, thu gọn 72), mục đang chọn là viên thuốc nền tối; đáy sidebar có lối chuyển khu (ADMIN), nút thu/mở và menu tài khoản. **Không có thanh trên vùng nội dung**: nút đổi ngôn ngữ và chuông do khung trang đặt ở bên phải hàng tiêu đề trang: mọi `PageHeader` trong khung tự nhận qua `PageHeaderSlotContext`, trang không tự vẽ lại và không truyền prop `utilities` (prop này chỉ cho trang dev). Không vẽ breadcrumb (prop `breadcrumb` của shell vẫn nhận nhưng không hiện). Dưới 768: thanh trên sáng (logo, chuông, avatar) + dock đáy tối, mục đang chọn có nhãn ngắn (`shortLabel` trong `lib/navigation.ts`); khu quản trị dùng drawer trái. ADMIN dùng được mọi màn của USER (OQ-22). Khối `sticky` trong trang dùng `top-6` (không còn thanh trên để chừa).
- **Câu chữ** chép đúng specs và file screens. Câu mới do Claude soạn đánh dấu ✎ trong file screens và chờ Dương duyệt. Câu mới có đủ bản tiếng Anh theo DS 9.1 (TD-40).
- **Mốc bề rộng tự đặt:** cùng một thuộc tính đã có lớp theo mốc sẵn (`sm:` … `2xl:`) thì mốc tự đặt viết bằng rem, không viết px. Tailwind v4 xếp biến thể `min-[…px]:` trước các mốc rem trong CSS nên bị `lg:`, `xl:` ghi đè mà build không báo. Sai: `xl:max-w-60 min-[1440px]:max-w-80`. Đúng: `xl:max-w-60 min-[90rem]:max-w-80`. *(Thêm 10/12 sau V3b.)*
- Kiểm tra bố cục ở 1440, 1280, 1024, 768, 390, 360 bằng `/dev/design-check`, `/dev/shells/*` và màn thật khi chạy dev.

## 3. Checklist trước khi bàn giao màn hình (DS mục 11)

Phải tick hết mới được báo xong:

- [ ] Không có mã màu thô, Primitive (`--olive-400`…) hay class màu mặc định của Tailwind trong component
- [ ] [v3] Cỡ chữ chỉ qua lớp `type-*` (thang DS 0.1), không có cỡ chữ thô; chữ số dùng `type-num`; độ đậm chỉ `font-medium`, `font-semibold` (grep không ra `font-bold`, `font-extrabold`)
- [ ] Tối đa 4 cấp tiêu đề; tiêu đề trang `type-page-title`; tiêu đề card đúng cấp L2/L3. Meta là `type-body text-fg-subtlest`; `type-footnote` chỉ cho các trường hợp ở mục 2
- [ ] [v3] Khoảng cách thuộc thang DS 4.1. Bo góc theo thang DS 0.1; nút, ô nhập, chip, tag là viên thuốc
- [ ] Mỗi màn tối đa 1 nút Primary. Tối đa 1 loại tag nổi bật. Nút `accent`, `inverse` chỉ trên nền tối
- [ ] [v3] Card dùng `<Card>`, không tự thêm viền hay bóng; khối trong card dùng `bg-surface-sunken rounded-lg`
- [ ] [v3] Nút Secondary Gray, ô nhập nằm thẳng trên nền trang ở trong vùng `data-on="canvas"`
- [ ] [v3] Vị trí nút ở màn chi tiết theo DS3-07 và file screens
- [ ] [v3] Không còn `seam-before`, `card-notch`, `max-md:gap-(--seam-h)`, `--surface-hero`, `tone="hero"` trong màn vừa sửa
- [ ] Bảng khai báo căn cột một lần cho header và ô; số, %, tag căn giữa
- [ ] Chip đang chọn dùng `bg-chip-selected` + `text-fg-inverse` và có dấu tích
- [ ] Không có `sr-only` trên `<table>`; không có `input type="date"` hay `input type="time"` hiện trực tiếp
- [ ] [v3] Khớp khung Figma của màn (`docs/ui_v3_migration.md` mục 4); chỗ lệch ghi vào mục 7.2 của file đó
- [ ] Trạng thái có cả màu lẫn chữ
- [ ] Mọi icon button có `aria-label` và tooltip
- [ ] Focus bàn phím nhìn thấy được trên mọi phần tử tương tác
- [ ] Có đủ loading (skeleton), rỗng (minh hoạ), lỗi, mất mạng
- [ ] Không vỡ, không tràn ngang ở 1440, 1280, 1024, 768, 390, 360
- [ ] Màn hiển thị đủ ở cả hai ngôn ngữ, không tràn chữ ở 390 và 1440 (DS2-30)
- [ ] Dock mobile không che nút cuối trang
- [ ] Chụp màn hình ở 1440 và 390 lưu vào `docs/ui_v3/` (đợt v3) hoặc `docs/<feature>/evidence/`
- [ ] Không có class, token hay component cũ ở cột "Cũ" của DS 10.4, không có class màu mặc định của Tailwind (chứng minh bằng grep: các class này không sinh CSS nên lỗi không hiện khi build)

## 4. Không làm (DS mục 12)

- Không dùng mã màu thô, Primitive trực tiếp, hay class màu mặc định của Tailwind.
- Không dùng `seam`, `notch`, nền sage, nút cao 52 của bộ homai (bỏ ở v3, DS3-10). Không tự đặt bo góc ngoài thang DS 0.1.
- Không thêm viền hay bóng cho card ở khu người dùng. Không dùng bóng đậm.
- Không dựng lại thanh trên vùng nội dung, sidebar nền tối hay breadcrumb khi chưa có quyết định mới (DS3-05, DS3-06). Không tự vẽ nút đổi ngôn ngữ, chuông trong trang.
- Không đặt nút ở hàng tiêu đề trang của màn chi tiết ngoài các nút đã chốt ở DS3-07. Không đặt `sr-only` lên `<table>`. Không dùng `type-footnote` cho meta.
- Không đặt chữ trắng lên nền accent (`bg-accent-bold`, `bg-highlight`) hoặc hazel-400: dùng `text-fg-on-accent`.
- Không đổi nghiệp vụ, API, route, luồng, phân quyền hay câu chữ trong đợt v3: chỉ đổi giao diện.
- Không thêm màu xanh lá thứ hai. Không dùng 11 dải màu tag của ref cho nội dung nghiệp vụ.
- Không dùng divider nét đứt giữa các mục.
- Không thêm chú thích hoặc mô tả phụ mà specs không yêu cầu.
- Không truyền `strokeWidth` cho icon, không phóng to icon bằng `scale`.
- Không dùng Switch khác 40 × 22, không dùng Switch có icon.
- Không thêm thư viện (biểu đồ, toast, icon…) khi Dương chưa đồng ý.
