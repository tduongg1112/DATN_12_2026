---
paths:
  - "frontend/**/*.tsx"
  - "frontend/**/*.css"
---

# Quy tắc giao diện (design system v4 "Leafy")

> Nguồn sự thật: `design_system/web/DESIGN_SYSTEM_WEB.md` (gọi tắt **DS**, bản v4 "Leafy", **bản chốt cuối**, áp dụng từ 11/12/2026 cho mọi bề rộng). File này chỉ nói **bắt buộc đọc gì** và **kiểm tra gì**, không chép lại DS. Khi có mâu thuẫn, DS thắng; **DS mục 0.1 và các quyết định DS4-xx (`docs/ui_v4_migration.md` mục 1) thắng các mục khác**.
> Giá trị thiết kế chỉ lấy từ `frontend/styles/tokens.css`. Bản đồ route → khung Figma, chỗ lệch bản vẽ: `docs/ui_v4_migration.md`. Mô tả màn hình: `design_system/screens/<feature>.md` (nội dung và hành vi còn hiệu lực; bố cục theo DS mục 8 và khung Figma).
> Bộ homai (`design_system/mobile/`) không áp vào `frontend/`. Bảng màu mặc định của Tailwind đã tắt nên class màu lạ (vd `text-gray-500`) **không sinh CSS** mà build không báo.

## 1. Bắt buộc trước khi viết UI

1. Đọc **DS mục 0.1** rồi mục 1 → 6. Tra mục 7 (thành phần) và mục 8 (màn hình) khi làm tới. Mục 10 khi đụng token hay CSS.
2. Đọc `docs/ui_v4_migration.md` mục 1 (DS4-01 → DS4-12), mục 3 (khung Figma của màn đang làm), mục 5 (chỗ lệch bản vẽ).
3. Đọc `design_system/screens/<feature>.md` của feature đang làm. Nội dung, trạng thái, câu chữ phải khớp mô tả ở đó; muốn đổi thì sửa file mô tả trước (Dương duyệt).
4. Không mở ảnh trong `design_system/Design Mock/` (lớn, không vào git); mọi số đo đã có trong DS và khung Figma.
5. Mở file trong `components/ui/` trước khi dùng: shadcn ở đây dựng trên `@base-ui/react`, không phải Radix.

## 2. Luật ngắn gọn

- **Chỉ dùng token Semantic** qua tên class ở DS 2.3 (`text-fg-*`, `bg-surface`, `bg-canvas`, `border-line-*`, `bg-accent-bold`…). Không dùng Primitive (`--moss`…), mã màu thô hay class màu mặc định của Tailwind. Trong suốt của trắng, đen dùng được (`bg-white/60`). Thiếu token thì sửa `frontend/styles/tokens.css` cùng lúc với bảng ở DS mục 2–4, Dương duyệt.
- **Chữ:** chỉ thang ở DS 3.3, dùng qua lớp `type-*`; không ghi cỡ chữ thô (`text-[15px]`). Font Hanken Grotesk (DS4-03). **Chỉ hai độ đậm:** 400 và `font-medium` 500. Không dùng `font-bold`, `font-extrabold` (Tailwind vẫn sinh CSS nên build không báo, kiểm bằng grep); code mới không viết `font-semibold`. Số lớn dùng `type-figure`, `type-kpi` (nét 400); số trong bảng thêm `type-num`. Chỉ viết hoa ở tiêu đề trang, câu chính hero và `type-label`. Chữ phụ đổi độ đậm màu (`text-fg-subtle`, `text-fg-subtlest`), không đổi màu xám.
  - Tối đa **4 cấp tiêu đề** mỗi màn: tiêu đề trang `type-page-title` (L1), tiêu đề khối `type-section` (L2), tiêu đề con `type-subsection` (L3), tên kết quả `type-h2`. `<CardTitle>` bắt buộc truyền `level="section" | "subsection"`.
  - Đoạn người dùng đọc kỹ (mô tả bệnh, triệu chứng, cách xử lý) dùng `type-body-lg`. Meta (loại cây, thời gian dưới tên) dùng `type-body-sm text-fg-subtlest`. `type-footnote` cho chú thích, chữ trong tag, gợi ý và lỗi dưới ô nhập.
- **Khoảng cách và bo góc:** bội số của 4 theo DS 4.1 (giữa các khối 24, nhóm trong thẻ 20, dòng liên quan 12, nhãn → ô nhập 8). Bo góc theo DS 4.2: `rounded-2xl` 28 khối lớn, `rounded-xl` 24 thẻ, `rounded-lg` 20 khối lồng, `rounded-md` 16 ảnh nhỏ, `rounded-sm` 12 mục menu, `rounded-full` cho nút, ô nhập, chip, tag. Padding thẻ đi qua `<Card>` (24; mobile 20), không tự ghi.
- **Control:** nút `md` cao 48 (mobile 52; trong hàng tiêu đề trang 40), ô nhập 48, chip lọc 36, chip lựa chọn 40; vùng chạm ≥ 44. `Button size="sm"` (32) nằm ở hàng hành động chính hiện trên mobile thì nâng bằng `BUTTON_TOUCH_CLASS`. Sai: `<Button size="sm">Xoá</Button>` trong thanh thao tác dính đáy trên mobile. Đúng: `<Button size="sm" className={BUTTON_TOUCH_CLASS}>`.
- **Bốn cấp nút (DS4-04):** mỗi màn (hoặc mỗi hộp thoại) tối đa **1 nút `primary`** (Sprout). Cấp 2 `secondary-brand` (Moss), cấp 3 `secondary-gray` / `tertiary-gray` (viền), cấp 4 `link` / `text`. Xoá: Clay (`primary-negative` cho nút xác nhận trong hộp thoại xoá). **Trên nền tối** (thẻ Moss, trên ảnh): `accent` và `inverse`; hai kiểu này không dùng trên nền sáng. Thứ tự: nút phụ trước, nút chính cuối; mobile nút chính ở trên, rộng hết. Ngoại lệ đã chốt: trạng thái rỗng của `my_plants` S1 có nút chính + nút viền (DS2-08).
- **Nút gửi đang chờ API** dùng `loading={submitting}`, không dùng `disabled={submitting}` (DS 7.1). `disabled` chỉ dùng khi chưa được phép gửi. Sai: `<Button type="submit" disabled={submitting}>`. Đúng: `<Button type="submit" loading={submitting}>`. *(Thêm 26/11 sau review `auth` U2.)*
- **Thẻ (DS4-05, DS4-12):** dùng `<Card>` (viền trắng mảnh, bóng rất nhẹ, bo 24); không tự thêm `border-*`, `shadow-*`. Khối quan trọng nhất của màn dùng `<Card tone="inverse">` (nền Moss, bo 28), tối đa 1–2 khối. Khối cần tách bên trong thẻ: thẻ lồng (tự thành khối chìm bo 20) hoặc `rounded-lg bg-surface-sunken`. Thẻ bấm được khi hover: `shadow-raised`. Lớp nổi: `shadow-overlay`. Sai: `<Card className="border border-line-subtle shadow-card">`. Đúng: `<Card>`.
- **Kính mờ (DS4-07):** `glass` cho lớp nổi trên nền trang (thanh lọc, nhãn trên ảnh sáng); `glass-dark` cho bảng chữ đặt trên ảnh. Chữ không đặt trực tiếp lên ảnh. Không dùng kính cho thẻ nội dung thường.
- **Vị trí nút ở màn chi tiết** (DS3-07, còn hiệu lực): kết quả chẩn đoán và chi tiết tra cứu có "Chẩn đoán lại" ở hàng tiêu đề trang (`PageHeader actions`); chi tiết cây giữ nút trong thẻ thông tin; các nút còn lại theo `design_system/screens/<feature>.md`. Màn danh sách giữ một nút chính ở hàng tiêu đề ("Thêm cây"…). Dưới 768: nút chính của màn dính đáy phía trên dock ở các màn code đã làm vậy.
- **Hàng cuộn ngang hoặc phần tử con co hẹp trong `grid`:** khối chứa hàng cuộn ngang (chip, tab, dải ảnh) hoặc phần tử `max-w-full`/`whitespace-nowrap` đặt trong `grid` thì grid dùng `grid-cols-1` (= `minmax(0, 1fr)`) và `min-w-0`, để nội dung không nới rộng cột làm tràn trang. Tag chữ dài trong cột hẹp ở mobile phải cho phép xuống dòng trên `< 640`. Sai: `<div className="grid gap-4"><div className="flex flex-col">…chip…</div></div>`. Đúng: `<div className="grid grid-cols-1 gap-4"><div className="flex min-w-0 flex-col">…</div></div>`. Kiểm bằng `document.documentElement.scrollWidth` ở 390 và 360. *(Thêm 26/11; mở rộng 1/12.)*
- **Chuỗi dài không có khoảng trắng nằm cạnh nút** (mã lớp, email, URL): cột chữ phải co được (`min-w-0`; grid dùng `grid-cols-1`) và chuỗi dùng `truncate` hoặc `[overflow-wrap:anywhere]`. `break-words` không làm giảm bề rộng tối thiểu nên vẫn đẩy nút ra ngoài. Thẻ có `overflow-hidden` che mất lỗi: kiểm bằng cách tìm nút có cạnh vượt cạnh thẻ ở 390 và 360. *(Thêm 27/11 sau review `catalog` U2.)*
- **Bảng nhiều cột:** bảng từ 5 cột trở lên phải đo `table.scrollWidth` so với khung ở 1024 với dữ liệu dài nhất có thể (vd mã lớp dài 39 ký tự). Tràn thì gộp cột phụ thành dòng phụ, cắt chuỗi một dòng kèm `title`, hoặc dùng danh sách thẻ dưới mốc đó. Không để cột nút nằm ngoài vùng nhìn. *(Thêm 27/11.)*
- **Hàng phần tử chia đều theo số mục thay đổi** (cột biểu đồ, tab, segmented rộng hết): đo bề rộng mỗi phần tử ở 360 với số mục lớn nhất. Dưới 44 thì đổi bố cục dưới 768 (vd biểu đồ cột thành hàng ngang cao 44). Chữ bị cắt "…" trên màn chạm không được trông vào `title`. *(Thêm 30/11 sau review `dashboard`.)*
- **Nhóm chip bắt buộc chưa chọn:** gửi form mà thiếu lựa chọn thì đánh dấu nhóm chip bằng prop `invalid` của `FilterChipGroup`; câu báo lỗi chung vẫn chỉ hiện một lần. Đúng: `<FilterChipGroup invalid={Boolean(errors.cropId)} … />`. *(Thêm 27/11.)*
- **Chip đang chọn** (DS 7.7): nền Moss `bg-chip-selected`, chữ `text-fg-inverse` weight 500, icon `Check` 16 đứng đầu; cùng một kiểu ở mọi bề rộng. `bg-item-selected` chỉ cho dòng bảng, mục menu, mục dropdown; **không dùng cho chip**.
- **Bảng: căn cột** (DS 7.10, DS2-27): mỗi cột khai báo `align` **một lần** và dùng chung cho `TableHead` lẫn `TableCell` (mảng cột `{ key, header, align, width }`). Chữ dài, ngày giờ: trái. Tag, mức độ: giữa. %, số: phải kèm `type-num` (v4, sửa phần "số căn giữa" của DS2-27). Hành động: phải, tiêu đề cột `sr-only` "Thao tác". Mỗi cột một loại thông tin. Sai: `<TableHead>Độ tin cậy</TableHead>` … `<TableCell className="text-right">`. Đúng: `{ key: "confidence", header: "Độ tin cậy", align: "right" }` rồi vẽ cả hai từ mảng.
- **Bảng dữ liệu ẩn của biểu đồ** (DS 7.19): không đặt `sr-only` lên `<table>`, vì `<caption>` nằm ngoài hộp của bảng nên không bị ẩn và đè lên biểu đồ. Đúng: `<div className="sr-only"><table><caption>…</caption>…</table></div>`.
- **Ô ngày:** dùng `DateField` (DS 7.2, DS2-28), không đặt `input type="date"` hiện trực tiếp. Giá trị ra ngoài vẫn `yyyy-MM-dd`.
- **Ô giờ:** dùng `TimeField` / `TimeTextField` (DS2-32), không đặt `input type="time"` hiện trực tiếp. Ô ngày và ô giờ đặt cạnh nhau thì lưới phải `items-start`. Đúng: `<div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2 sm:gap-2">`. *(Thêm 01/12, CR `my_plants`.)*
- **Trạng thái nghiệp vụ** luôn có cả màu lẫn chữ, dùng `StatusTag` theo tone (DS 2.4). **Giữ nguyên ánh xạ nhãn Dương chốt ngày 21/11** (và OQ-38, OQ-40):

  | Nhãn | Tone |
  |---|---|
  | Khoẻ mạnh, Đã khỏi, Cây khoẻ mạnh, Công khai, Hiển thị | `success` |
  | Đang điều trị, Chưa xác định, Nguy hại trung bình, Ẩn | `warning` |
  | Đang có bệnh, Phát hiện bệnh, Nguy hại cao | `danger` |
  | Chưa chẩn đoán, Nguy hại thấp, Nháp | `info` |

  Ánh xạ nằm trong `components/ds/health-status.tsx`, `result-status.tsx`, `severity-pill.tsx`, `publish-status.tsx`; không tự gán lại ở nơi dùng. Hình của từng tone ở v4 (danger là Clay đặc; "Phát hiện bệnh" trong bảng là viên viền; "Chưa xác định" là viên Mist) do các component đó lo (DS4-06).
- **Chuyển động:** mọi `transition-*`, `animate-*` phải kèm thời lượng token `duration-[var(--dur-fast|base|slow)]` và `ease-standard`. Sai: `transition-colors`. Đúng: `transition-colors duration-[var(--dur-fast)] ease-standard`. Chỉ animate `opacity`, `transform`, màu nền, màu viền.
- **Icon:** Lucide, cỡ 16/18/20/24, không truyền `strokeWidth`, không phóng to bằng `scale`. Nút chỉ có icon có `aria-label` và tooltip.
- **Điều hướng** (DS4-08, DS4-10): từ 768 là sidebar **kính nổi** (248, thu gọn 76), mục đang chọn là viên Moss; đáy sidebar có lối chuyển khu (ADMIN), nút thu/mở và menu tài khoản. **Không có thanh trên vùng nội dung, không navbar**: nút đổi ngôn ngữ và chuông do khung trang đặt ở bên phải hàng tiêu đề trang; mọi `PageHeader` trong khung tự nhận qua `PageHeaderSlotContext`, trang không tự vẽ lại và không truyền prop `utilities` (chỉ cho trang dev). Mọi màn có `PageHeader`, kể cả trang chủ. Không vẽ breadcrumb. Dưới 768: thanh trên Oat mờ (logo, chuông, avatar) + dock kính ở đáy, mục đang chọn có nhãn ngắn (`shortLabel` trong `lib/navigation.ts`); khu quản trị dùng drawer trái. ADMIN dùng được mọi màn của USER (OQ-22). Khối `sticky` trong trang dùng `top-6`.
- **Tên sản phẩm** lấy từ `PRODUCT_NAME` (`lib/brand.ts`, "Leafy"); logo dùng `<Logo>` / `<LogoMark>` (`components/ds/logo.tsx`), không tự vẽ lại.
- **Câu chữ** chép đúng specs và file screens. Câu mới do Claude soạn đánh dấu ✎ trong file screens và chờ Dương duyệt. Câu mới có đủ bản tiếng Anh theo DS 9.1 (TD-40).
- **Mốc bề rộng tự đặt:** cùng một thuộc tính đã có lớp theo mốc sẵn (`sm:` … `2xl:`) thì mốc tự đặt viết bằng rem, không viết px. Tailwind v4 xếp biến thể `min-[…px]:` trước các mốc rem nên bị `lg:`, `xl:` ghi đè mà build không báo. Sai: `xl:max-w-60 min-[1440px]:max-w-80`. Đúng: `xl:max-w-60 min-[90rem]:max-w-80`. *(Thêm 10/12.)*
- Kiểm tra bố cục ở 1440, 1280, 1024, 768, 390, 360 bằng `/dev/design-check`, `/dev/shells/*` và màn thật khi chạy dev.

## 3. Checklist trước khi bàn giao màn hình (DS mục 11)

Phải tick hết mới được báo xong:

- [ ] Không có mã màu thô, Primitive hay class màu mặc định của Tailwind trong component (chứng minh bằng grep: các class này không sinh CSS nên lỗi không hiện khi build)
- [ ] Cỡ chữ chỉ qua lớp `type-*`; độ đậm chỉ 400, 500 (grep không ra `font-bold`, `font-extrabold`)
- [ ] Tối đa 4 cấp tiêu đề; tiêu đề thẻ đúng cấp L2/L3
- [ ] Khoảng cách và bo góc theo thang DS mục 4; nút, ô nhập, chip, tag là viên thuốc; các cột cạnh nhau bằng đáy
- [ ] Mỗi màn tối đa 1 nút `primary`; `accent`, `inverse` chỉ trên nền tối; tối đa 1–2 thẻ Moss
- [ ] Thẻ dùng `<Card>`, không tự thêm viền hay bóng; chữ trên ảnh nằm trong bảng `glass-dark`
- [ ] Vị trí nút ở màn chi tiết theo DS3-07 và file screens
- [ ] Bảng khai báo căn cột một lần cho header và ô; tag căn giữa, số và % căn phải; mobile là danh sách thẻ
- [ ] Chip đang chọn dùng `bg-chip-selected` + `text-fg-inverse` và có dấu tích
- [ ] Không có `sr-only` trên `<table>`; không có `input type="date"` hay `input type="time"` hiện trực tiếp
- [ ] Khớp khung Figma của màn (`docs/ui_v4_migration.md` mục 3); chỗ lệch ghi vào mục 5 của file đó
- [ ] Trạng thái có cả màu lẫn chữ
- [ ] Mọi nút chỉ có icon có `aria-label` và tooltip; focus bàn phím nhìn thấy được
- [ ] Có đủ đang tải (skeleton), rỗng, lỗi, mất mạng
- [ ] Không vỡ, không tràn ngang ở 1440, 1280, 1024, 768, 390, 360; dock mobile không che nút cuối trang
- [ ] Màn hiển thị đủ ở cả hai ngôn ngữ, không tràn chữ ở 390 và 1440 (DS2-30)
- [ ] Chụp màn hình ở 1440 và 390 lưu vào `docs/<feature>/evidence/`

## 4. Không làm (DS mục 12)

- Không dùng mã màu thô, Primitive trực tiếp, hay class màu mặc định của Tailwind.
- Không đặt chữ trắng lên Sprout (`bg-accent-bold`, `bg-highlight`): dùng `text-fg-on-accent`. Không dùng Clay để trang trí.
- Không thêm nút Sprout thứ hai trên một màn; không dùng thẻ Moss cho nội dung thường.
- Không dựng lại navbar, thanh trên vùng nội dung, sidebar nền đặc hay breadcrumb. Không tự vẽ nút đổi ngôn ngữ, chuông trong trang.
- Không tự thêm viền, bóng đậm cho thẻ. Không tự đặt bo góc ngoài thang DS 4.2.
- Không dùng độ đậm ngoài 400, 500; không viết hoa ngoài ba chỗ ở DS 3.3.
- Không đặt nút ở hàng tiêu đề trang của màn chi tiết ngoài các nút đã chốt ở DS3-07. Không đặt `sr-only` lên `<table>`.
- Không đổi nghiệp vụ, API, route, luồng, phân quyền hay câu chữ khi chỉ làm giao diện.
- Không nối chữ bằng "·", "|", "—" khi có thể dùng tag riêng hoặc tách dòng. Không dùng divider nét đứt giữa các mục.
- Không thêm chú thích hoặc mô tả phụ mà specs không yêu cầu.
- Không truyền `strokeWidth` cho icon, không phóng to icon bằng `scale`.
- Không dùng công tắc khác 40 × 22, không dùng công tắc có icon.
- Không thêm thư viện (biểu đồ, toast, icon…) khi Dương chưa đồng ý.
