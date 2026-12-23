# Giao diện v4 "Leafy": quyết định, cách code, bản đồ màn hình

> Bản chốt cuối của giao diện (Dương chốt 11/12/2026). Thay toàn bộ bản v3 "Mầm". Đợt này **chỉ đổi giao diện**: nghiệp vụ, API, route, luồng, phân quyền và câu chữ giữ nguyên.
> Nguồn hình: Figma file Planning `l9u1BNd2v0MgWWOFzUQnsQ`, trang `1570:143422`, Section `3331:93543` "ĐATN · Leafy · Chốt theo hướng Roofroot - tduong".
> Nguồn giá trị: `frontend/styles/tokens.css`. Mô tả đầy đủ từng thành phần: `design_system/web/DESIGN_SYSTEM_WEB.md`.

## 1. Quyết định (DS4-xx)

| Mã | Quyết định |
|---|---|
| DS4-01 | **Tên và logo.** Tên chính thức của đồ án là **Leafy** (`lib/brand.ts`). Logo: dấu tròn ba gân lá màu xanh logo `#2E6B1F` + chữ "Leafy" font **Montserrat Medium** (`components/ds/logo.tsx`, lớp `type-brand`). Dấu dựng lại thành vector từ bản tham khảo trong `design_system/Design Mock/Leafy - Logo References`. Tên miền `mambotanic.site` không đổi. |
| DS4-02 | **Bảng màu Roofroot.** Moss `#1F3B2D` (chữ, nền tối, nút cấp 2), Leaf `#3E7B4F` (liên kết, icon nhấn), Sprout `#B8D64B` (nhấn chính), Oat `#F6F1E7` (nền trang), Mist `#DCE1D9` (nền trung tính), Clay `#B5532D` (nguy hại, xoá), thẻ `#FBF9F3`, tint `#E7EEC3`, clay nhạt `#F3E2D8`. Nền trang có quầng sáng Sprout góc trên phải và ba vòng tròn mảnh (`app-canvas`). Chỉ có light mode. |
| DS4-03 | **Chữ.** Font giao diện **Hanken Grotesk** (bản vẽ gốc Roofroot dùng Instrument Sans nhưng font đó **không có chữ tiếng Việt có dấu**; Hanken Grotesk gần nhất về dáng và có đủ bộ `vietnamese`). Chỉ hai độ đậm: **400 và 500** (`font-medium`; `font-semibold` cũng ra 500). Số lớn (KPI, phần trăm, số đếm ở hero) dùng nét thường 400. Tiêu đề trang và câu chính viết hoa. Không còn font mono cho chữ số. |
| DS4-04 | **Bốn cấp nút.** Cấp 1 `primary` nền Sprout chữ Moss, **mỗi màn (hoặc mỗi hộp thoại) tối đa một**. Cấp 2 `secondary-brand` nền Moss chữ trắng. Cấp 3 `secondary-gray` / `tertiary-gray` viền mảnh nền trắng mờ. Cấp 4 `link` chữ Leaf, `text` chữ Moss. Xoá: chữ Clay (`tertiary-negative`, hoặc `text` + `text-fg-danger`), nút xác nhận trong hộp thoại xoá là `primary-negative` nền Clay. Trên nền tối: `accent` (Sprout) và `inverse` (viền trắng). Thứ tự trong nhóm: nút phụ trước, nút chính cuối cùng bên phải; trên mobile nút chính ở trên, rộng hết. |
| DS4-05 | **Cấp màu của khối.** Thẻ sáng (`<Card>`) cho nội dung thường. **Thẻ nền Moss** (`<Card tone="inverse">`, chữ trắng, số và icon Sprout) chỉ cho khối quan trọng nhất của màn: kết quả chẩn đoán, chỉ số chính, hướng dẫn; tối đa 1–2 khối. Hero trang chủ là thẻ sáng phủ quầng Sprout (`wash-sprout`). |
| DS4-06 | **Tag.** `success` nền tint; `warning` nền clay nhạt chữ Clay; `danger` là viên **Clay đặc chữ trắng**; `info`, `neutral` nền Mist. Mức nguy hại: cao = Clay đặc, trung bình = clay nhạt, thấp = Mist, không chấm. Dạng kết quả trong bảng: "Phát hiện bệnh" viền mảnh + chấm Clay, "Cây khoẻ mạnh" tint + chấm Leaf, "Chưa xác định" Mist. Ánh xạ nhãn → tone của 21/11 giữ nguyên. Tag loại cây là viên tint (`<Tag>`). |
| DS4-07 | **Kính mờ.** Lớp `glass` (trắng 64%, mờ nền 28, viền trắng) cho sidebar, dock mobile, thanh lọc nổi, nhãn nổi trên ảnh. Lớp `glass-dark` (Moss 74%, mờ nền 22) cho bảng chữ đặt trên ảnh và toast. Trạng thái rỗng: icon trong ô tròn tint 72 (lỗi: clay nhạt), không còn dùng bộ minh hoạ xám. |
| DS4-08 | **Điều hướng: sidebar** (chốt, không dùng navbar). Từ 768: tấm kính nổi cách mép 24, rộng 248 (thu gọn 76), bo 28; mục cao 46, mục đang chọn là viên Moss chữ trắng, icon Sprout. Không có thanh trên vùng nội dung: nút đổi ngôn ngữ và chuông (nút trắng mờ có bóng, `CANVAS_CONTROL_CLASS`) nằm bên phải hàng tiêu đề trang. Mọi màn có hàng tiêu đề trang, kể cả trang chủ. |
| DS4-09 | **Bo góc và khoảng cách.** Bo 28 (`rounded-2xl`): khối lớn (sidebar, hero, thẻ Moss, thẻ bảng, thanh lọc, thẻ form, hộp thoại). Bo 24 (`rounded-xl`): thẻ thường. Bo 20 (`rounded-lg`): khối lồng trong thẻ, textarea, alert, menu thả. Bo 16 (`rounded-md`): ảnh nhỏ. Bo 12 (`rounded-sm`): mục menu. Nút, ô nhập, chip, tag: viên thuốc. Khoảng cách là bội số của 4: giữa các khối 24; padding thẻ 24 (thẻ form 28, mobile 20); giữa các nhóm trong thẻ 20; giữa các dòng liên quan 12; nhãn → ô nhập 8; tiêu đề → mô tả 4–6; chip cách nhau 8; nút cách nhau 12. |
| DS4-10 | **Mobile (< 768).** Cùng token với bản rộng. Thanh trên 56 nền Oat mờ (logo, chuông, avatar). Dock đáy là viên kính nổi cách đáy 22, mục đang chọn là viên Moss có icon Sprout và nhãn ngắn. Lề trang 20, thẻ bo 24 padding 20, tiêu đề trang 26/30, nút chính cao 52 rộng hết, ô nhập cao 48. Bảng chuyển thành danh sách thẻ. Tấm trượt đáy thay hộp thoại. |
| DS4-11 | **Khu quản trị dùng chung token** với khu người dùng (bỏ khối token mật độ cao `[data-area="admin"]` của DS3-09). `data-area` vẫn gắn trên khung để nhận biết khu. |
| DS4-12 | **Card có viền trắng mảnh và bóng rất nhẹ** (`border-line-card`, `shadow-card`), thay "không viền, không bóng" của DS3-04. Vẫn chỉ dùng `<Card>`, không tự thêm viền hay bóng. |

Các quyết định v3 còn hiệu lực ở chỗ v4 không thay: DS3-06 (nút thu/mở sidebar), DS3-07 (vị trí nút ở màn chi tiết), ánh xạ tone 21/11, toàn bộ quy tắc hành vi (form, bảng, i18n, trạng thái).

## 2. Cách code (tra nhanh)

**Chữ** (chỉ dùng lớp `type-*`, không ghi cỡ thô):

| Lớp | Cỡ | Dùng cho |
|---|---|---|
| `type-display` | 50/54, hoa | Câu chính của hero trang chủ (≥ 768) |
| `type-page-title` | 32/38 (mobile 26/30), hoa | Tiêu đề trang (`PageHeader` tự dùng) |
| `type-h2` | 28/34 | Tên kết quả, tên bệnh ở màn chi tiết, tiêu đề mục lớn |
| `type-section` | 22/28 | Tiêu đề khối, thẻ đứng riêng (`<CardTitle level="section">`) |
| `type-subsection` | 18/24 | Tiêu đề thẻ trong nhóm, tên trong thẻ lớn |
| `type-title` | 16/24, 500 | Tên trong dòng, chữ nút |
| `type-body-lg` | 16/25 | Đoạn đọc kỹ (mô tả bệnh, cách xử lý) |
| `type-body` | 15/22 | Chữ thường |
| `type-body-sm` | 14/21 | Chữ phụ, meta |
| `type-footnote` | 13/18 | Chú thích, chữ trong tag, gợi ý dưới ô nhập |
| `type-label` | 12/16, hoa, giãn 4% | Nhãn nhóm, nhãn chỉ số, tiêu đề cột |
| `type-figure` / `type-kpi` | 60 / 44, nét 400 | Số lớn |
| `type-num` | — | Thêm cho chữ số trong bảng (số cùng bề rộng) |

Màu chữ: `text-fg-strong`, `text-fg` (Moss), `text-fg-subtle` (78%), `text-fg-subtlest` (70%), `text-fg-brand` (Leaf), `text-fg-danger` (Clay); trên nền tối `text-fg-inverse`, `text-fg-inverse-subtle`, số và icon nhấn `text-highlight`.

**Nền và viền:** `bg-canvas` (Oat, khung trang đã lo), `bg-surface` (thẻ), `bg-surface-sunken` (khối lồng), `bg-surface-inverse` (Moss), `bg-brand-subtle` (tint), `bg-highlight` (Sprout), `bg-danger-subtle` (clay nhạt), `bg-item-hover` (Moss 6%), `border-line-subtlest|subtle|line`. Không dùng mã màu thô hay class màu mặc định của Tailwind (bảng màu mặc định đã tắt, class lạ không sinh CSS).

**Thành phần dùng chung** (`components/ui`, `components/ds`; mở file trước khi dùng):

- `<Card>` thẻ sáng; `<Card tone="inverse">` thẻ Moss (bo 28). Thẻ lồng trong thẻ tự thành khối chìm bo 20.
- `<Button variant size>`: xem DS4-04. `size="md"` cao 52 trên mobile, 48 từ 768, 40 trong hàng tiêu đề trang.
- `<StatusTag tone look dot icon>`, `<Tag variant="neutral|highlight|plain">`, `SeverityPill`, `ResultStatus`, `HealthStatus`, `PublishStatusTag`.
- `Segmented` (rãnh Moss 6%, mục chọn viên Moss; `variant="glass"` trên nền trang), `FilterChip` (chọn = Moss + dấu tích), `Tabs`, `Table`, `Pagination`, `Kpi`, `InfoRow`, `Alert`, `EmptyState`, `ErrorState`, `notify()` (toast kính tối).
- Lớp tiện ích: `glass`, `glass-dark`, `wash-sprout`, `wash-leaf`, `app-canvas`.
- Icon Lucide, nét 2, cỡ 16 / 18 / 20 / 24, không truyền `strokeWidth`.

**Bố cục trang:** các khối xếp dọc cách nhau 24 (`gap-6`; mobile `gap-5`). Lưới hai cột `gap-6`, các cột cạnh nhau bằng đáy. Khối `sticky` dùng `top-6`.

## 3. Bản đồ route → khung Figma

Section `3331:93543`. Web 1440, mobile 390. Khi khung và code khác nhau về chữ hoặc chức năng thì code và specs thắng (mục 5).

| Màn | Route | Web | Mobile |
|---|---|---|---|
| Trang chủ | `/` | U1 `3346:93544` | M1 `3356:95363` |
| Chẩn đoán | `/diagnose` | U2 `3346:93740` | M2 `3356:97456` |
| Chẩn đoán, đã chọn ảnh | `/diagnose` | U2b `3356:94139` | M2b `3356:98538` |
| Chẩn đoán, đang phân tích | `/diagnose` | U2c `3356:94618` | M2c `3356:99696` |
| Chẩn đoán, máy ảnh | `/diagnose` | U2d `3356:95340` | M2d `3356:100365` |
| Kết quả: phát hiện bệnh | `/diagnose/result` | U3 `3347:93544` | M3 `3356:102422` |
| Kết quả: cây khoẻ mạnh / chưa xác định | `/diagnose/result` | U3b `3356:96206` / U3c `3356:97167` | — |
| Lịch sử tra cứu | `/history` | U4 `3347:93723` | M4 `3356:93838` |
| Chi tiết tra cứu | `/history/detail` | U4b `3356:101677` | theo M3 |
| Cây trồng của tôi | `/plants` | U5 `3354:93573` | M5 `3356:103085` |
| Thêm, sửa cây | `/plants/new`, `/plants/edit` | U5b `3356:102587` | M5b `3356:103471` |
| Chi tiết cây | `/plants/detail` | U6 `3356:93544` | M6 `3356:104363` |
| Bệnh cây hay gặp | `/library` | U7 `3356:94406` | M7 `3356:95210` |
| Thông tin bệnh | `/library/detail` | U8 `3356:95530` | M8 `3356:95730` |
| Thông báo (panel từ chuông) | — | U9 `3356:97710` | M11 `3356:98774` |
| Hồ sơ | `/profile` | U10 `3356:101073` | M12 `3356:99240` |
| Đăng nhập / Đăng ký | `/login`, `/register` | A1 `3356:98012` / A2 `3356:98071` | M9 `3356:97396` / M10 `3356:97644` |
| Cập nhật tình trạng | hộp thoại | O1 `3356:103751` | MS1 `3356:106175` |
| Thêm ghi chú | hộp thoại | O2 `3356:104614` | MS2 `3356:106442` |
| Đặt lịch nhắc | hộp thoại | O3 `3356:104944` | MS3 `3359:93544` |
| Xoá cây | hộp thoại | O4 `3356:104059` | MS4 `3359:93839` |
| Lưu vào cây trồng của tôi | hộp thoại | O5 `3356:105430` | MS5 `3359:94110` |
| Gợi ý lịch nhắc | hộp thoại | O6 `3356:105661` | theo MS3 |
| Xoá lần tra cứu | hộp thoại | O7 `3356:105872` | theo MS4 |
| Trạng thái rỗng, lỗi, mất mạng, skeleton, toast | — | S0 `3356:99916` | — |
| Dashboard | `/admin` | D1 `3356:95864` | MA1 `3356:101401` |
| Lượt chẩn đoán / ảnh đã gửi | `/admin/diagnoses` | D8 `3356:101877` / D8b `3356:102745` | theo MA2 |
| Danh mục bệnh | `/admin/catalog` | D3 `3356:96430` | MA2 `3356:102175` |
| Thêm, sửa bệnh | `/admin/catalog/diseases/*` | D4 `3356:98143` | theo M5b |
| Danh mục loại cây / ẩn loại cây | `/admin/catalog/crops` | D5 `3356:98922` / D9 `3356:99363` | MA3 `3356:103213` |
| Thêm, sửa loại cây | `/admin/catalog/crops/*` | D7 `3356:101222` | theo M5b |
| Nhãn mô hình | `/admin/catalog/labels` | D6 `3356:100400` | MA4 `3356:103602` |
| Menu quản trị (drawer) | — | — | MA5 `3356:105282` |
| Bảng design system: nền tảng (màu, chữ, nút, tag, bề mặt) | `/dev/design-check` | G1 `3340:93876` | — |
| Bảng design system: thành phần dùng chung (logo, điều hướng, ô nhập, chip, bảng, thông báo, hộp thoại) | `/dev/design-check` | G2 `3368:93544` | — |

## 4. Tiến độ

| Việc | Trạng thái |
|---|---|
| Nền móng: token, font, logo, khung trang, sidebar, dock, nút, ô nhập, thẻ | Xong 11/12 |
| Thành phần dùng chung: tag, segmented, toast, alert, trạng thái rỗng, lớp phủ | Xong 11/12 |
| Bố cục từng feature (7 feature, khu người dùng và quản trị, web và mobile) | Xong 11/12 |
| Tài liệu, quy tắc, dọn tài liệu cũ | Xong 11/12 |
| Figma: đủ màn, 2 bảng design system (G1, G2), khung U3 / M3 sửa theo code | Xong 11/12 |
| Kiểm bằng tài khoản ADMIN thật, UAT của Dương | Chưa làm |

## 5. Chỗ lệch bản vẽ và kết quả kiểm

Nguyên tắc: bản vẽ Figma quyết định **hình** (màu, bo góc, khoảng cách, cấp nút, bố cục); code quyết định **nghiệp vụ** (chức năng, luồng, dữ liệu, câu chữ). Chỗ hai bên khác nhau vì nghiệp vụ thì code giữ nguyên và ghi vào bảng dưới.

### 5.1 Chỗ cố ý lệch khung Figma

| # | Màn | Khung vẽ | Code | Lý do |
|---|---|---|---|---|
| V1 | Mọi cỡ chữ | Một số cỡ lẻ (20, 36, 40) | Lớp `type-*` gần nhất (22, 28, 44) | Chỉ dùng thang chữ của DS 3.3 |
| V2 | Trang chủ (U1) | Thẻ lớn "Bệnh cây hay gặp" không có tag loại cây | Có tag loại cây | BR-02 bắt buộc hiện loại cây |
| V3 | Trang chủ, thông tin bệnh | Hai cột từ 1024 | Hai cột từ 1280; 768–1279 xếp dọc | Sidebar mở rộng chừa nội dung khoảng 688 |
| V4 | Trang chủ dưới 768 (M1) | Không có hàng tiêu đề | Tiêu đề `sr-only` | Mọi màn có tiêu đề cho trình đọc màn hình |
| V5 | Thông tin bệnh (U8) | Cột phải dính khi cuộn | Không dính | Cột phải nằm cạnh ảnh ở hàng đầu, không còn cột dài bên cạnh |
| V6 | Bệnh cây hay gặp (U7) | Chip lọc cao 44 trong thanh lọc | Chip lọc 36 | DS 7.7 |
| V7 | Lịch sử (U4) | Phân trang "Hiển thị 1–7 trên 38" | "Xem thêm" | Luồng hiện có (OQ-37); M4 cũng vẽ "Xem thêm" |
| V8 | Lịch sử (U4) | Hai tag chung cột "Dạng kết quả"; không có nút xoá ở dòng | Cột "Mức độ nguy hại" riêng; nút xoá ở từng dòng | DS2-27 mỗi cột một loại thông tin; chức năng xoá từng lượt có sẵn |
| V9 | Lịch sử (U4) | Một ô chọn loại cây + một ô khoảng ngày | Chip "Tất cả" + chip sổ, hai ô ngày có nhãn | DS2-19, DS2-28 |
| V10 | Lịch sử | Bảng từ 1024 | Bảng từ 1280; 768–1279 danh sách thẻ hai cột | Ở 1024 cột "Kết quả" chỉ còn khoảng 100 px |
| V11 | Lịch sử (U4) | % của lượt "Chưa xác định" màu Clay | Màu chữ thường | Clay chỉ cho nguy hại và xoá |
| V13 | Thông báo (U9, M11) | M11 dùng ô icon nền Moss | Một kiểu thẻ theo U9 cho cả popover lẫn tấm trượt | Một thành phần dùng chung |
| V15 | Cây trồng, chi tiết cây (U5, U6) | Tag tình trạng nền trắng viền mảnh | `HealthStatus` theo tone (DS4-06) | Ánh xạ tone 21/11 |
| V16 | Chi tiết cây (U6) | Thẻ thông tin dính khi cuộn | Hai cột bằng đáy, không dính | Bằng đáy thì dính không còn tác dụng |
| V17 | Chi tiết cây dưới 768 (M6) | — | "Bệnh đang mắc" là thẻ sáng (từ 768 là thẻ Moss) | Theo M6 |
| V18 | Thêm ghi chú (O2) | Khung tải ảnh nét đứt | Nút "Tải ảnh lên" của `ImagePicker` | Khớp MS2; một thành phần chọn ảnh |
| V19 | Mobile, các màn có nút chính | Nút nằm trong nội dung | "Thêm cây", "Chẩn đoán lại", "Chẩn đoán cây của bạn" dính đáy phía trên dock | Hành vi có sẵn, dễ bấm bằng ngón cái |
| V21 | Chẩn đoán bước 1 (U2) | Ô ảnh từng loại cây | Hàng chip lựa chọn | API không trả ảnh loại cây; giữ DS2-19 |
| V22 | Kết quả, chi tiết tra cứu (U3) | Nhãn loại cây và thời gian nổi trên ảnh | Không có nhãn trên ảnh | Trùng dữ liệu đã có trong thẻ thông tin |
| V23 | Kết quả từ 1024 (U3) | Ảnh cao bằng cột phải | Ảnh giãn cao theo cột phải, tối đa 1,5 lần bề rộng, cắt hai bên; dưới 1024 vẫn vuông | Theo U3 (sửa P1 ở bản rộng) |
| V24 | Kết quả (U3) | Icon làm mới ở "Chẩn đoán lại"; không có ghi chú thứ hai | Icon máy ảnh; giữ đủ hai ghi chú | Câu chữ và icon có sẵn |
| V25 | Trạng thái lỗi ảnh, máy ảnh chưa cấp quyền (S0) | Nút Moss | Nút chính Sprout | Một nút chính mỗi màn |
| V26 | Nhãn mô hình (D6) | Nhóm theo loại cây | Danh sách phẳng | Dữ liệu và luồng hiện có |
| V27 | Lượt chẩn đoán (D8) | Tô màu độ tin cậy thấp, có cột mũi tên | Không tô màu, không có cột mũi tên | Clay chỉ cho nguy hại và xoá; cách mở hộp thoại ảnh giữ như code |
| V28 | Ẩn loại cây (D9) | Nút xác nhận Clay | Nút chính | Ẩn không phải xoá (`confirmVariant="primary"`) |
| V30 | Form bệnh (D4) | "Xoá bệnh" là chữ; thẻ "Xuất bản" dính khi cuộn | Nút viền Clay; không dính | Kiểu nút xoá có sẵn; lưới hai cột bằng đáy |
| V31 | Danh mục bệnh 1024–1279 (D3) | — | Cột mã lớp cắt ở 160 kèm `title` | Tiêu đề cột viết hoa rộng hơn, không cắt thì bảng tràn |
| V32 | Kết quả chẩn đoán, chi tiết tra cứu `< 1024` (M3) | Đặt thẻ ảnh + thông tin trước thẻ kết luận Moss | Đảo thẻ kết luận Moss lên `order-1`, thẻ ảnh + thông tin xuống `order-2` | Soi live mobile 390×844 (11/12): ảnh đẩy toàn bộ kết luận bệnh xuống dưới nếp gấp; đảo lên để người dùng thấy kết quả ngay |
| V33 | Chi tiết cây `< 1024` khi đang có bệnh (M6) | Thẻ thông tin + 4 nút quản trị nằm trên thẻ "Bệnh đang mắc" | Khi cây có bệnh, đảo thẻ "Bệnh đang mắc" lên `order-1`, thẻ thông tin xuống `order-2` | Soi live mobile 390×844 (11/12): ưu tiên hướng điều trị trước các nút CRUD |
| V34 | Nút chính dính đáy mobile (M3, M5, M6, M8, S3) | Nút nổi trực tiếp trên nội dung | Bọc lớp nền chuyển mờ `from-canvas via-canvas/95 to-transparent` xuống `bottom-0` | Soi live mobile (11/12): nút nổi không có nền làm cắt ngang chữ/nút bên dưới và lọt chữ ở khe trên dock |
| V35 | Thông tin bệnh từ 1280 (U8) | Hai cột cùng chiều cao kéo giãn ảnh hero (~800px+) | Thêm `xl:items-start` và `xl:max-h-140` cho thẻ ảnh hero | Soi live 1440×900 (11/12): tránh đẩy toàn bộ 4 thẻ kiến thức bệnh xuống dưới nếp gấp |
| V36 | Thông tin bệnh từ 1280 (U8) | Cột phải có card thông tin và card "Các bệnh liên quan" | Cột phải chỉ có card thông tin (kéo bằng đáy thẻ ảnh, nút sát đáy); "Các bệnh liên quan" xuống cuối trang ở mọi bề rộng, mỗi bệnh một thẻ, hai cột | Dương báo lỗi 23/12: 4 bệnh liên quan làm cột phải cao khoảng 1000 px và đẩy 4 mục nội dung xuống dưới nếp gấp (y = 1164 ở 1440 × 900); sau sửa các mục bắt đầu ở y = 639 |
| V20 | Kết quả chẩn đoán (U3, M3) | Ban đầu vẽ "Lưu vào cây trồng của tôi" là nút Sprout | "Xem chi tiết bệnh" là nút chính | P4 (nghiệp vụ). **Đã sửa khung U3, M3 theo code 11/12** |

**Đã khớp bản vẽ ngày 11/12 (Dương đồng ý làm nốt), không còn là chỗ lệch:** V12 nút "Chọn" cùng hàng tiêu đề trên mobile (`PageHeader actionsInline`); V14 ảnh đại diện 56 ở hồ sơ; V29 mũi tên xu hướng trong tag (`StatusTag icon`) và vùng dưới đường tô Sprout nhạt dần (`LineChart`). Cùng đợt: `Segmented variant="glass"` cho bộ chọn khoảng thời gian (D1), popover thông báo 420 × 704 padding 16 (U9), tag "Quản trị" cạnh logo trong drawer mobile (MA5).

**Dương chốt 11/12:** dùng Hanken Grotesk thay Instrument Sans; logo (concept trên Behance) và ảnh ruộng ngô (Pinterest) dùng trong phạm vi đồ án, phi thương mại; `design_system/Design Mock/` nằm trong `.gitignore`.

### 5.2 Việc chưa kiểm được trên màn thật

- **O6 "Gợi ý lịch nhắc"** và trạng thái rỗng của `/plants`, `/history`: phải ghi hoặc xoá dữ liệu thật mới hiện, nên chỉ soát code (dùng chung `Sheet`, `EmptyState` đã kiểm ở `/dev/design-check`).
- **Dải ảnh nhỏ ở thông tin bệnh:** dữ liệu trên máy chỉ có 1 ảnh mỗi bệnh.
- **Nút "Xem thêm" của lịch sử:** tài khoản thử chỉ có 6 lượt.
- **Mũi tên xu hướng, gradient biểu đồ, Segmented kính & Khu quản trị:** **Đã kiểm trực tiếp trên production `https://mambatonic.site` bằng tài khoản ADMIN thật ngày 11/12** ở `1440×900`, `390×844`, `360×800` (VI & EN): `/admin`, `/admin/diagnoses` (kèm hộp thoại ảnh), `/admin/catalog`, `/admin/catalog/crops`, `/admin/catalog/labels`, drawer quản trị mobile (MA5). Lớp xem trước bệnh (preview modal trong form bệnh) chưa mở kiểm live.
- **Kết quả "Cây khoẻ mạnh" (U3b):** tài khoản thử không có lượt khoẻ mạnh, chỉ soát code.

### 5.4 Đợt hoàn thiện UI v4 sau kiểm `/impeccable critique` & soi live 11/12/2026

Đã áp dụng trọn gói P1 + P2 (39 phát hiện) trên nhánh `tduong-dev` (chưa commit/deploy):

- **Tương phản & token (`tokens.css` + đồng bộ DS mục 2):** `--text-brand` & `--text-success` → `var(--leaf-700)` (`#356A44`); `--text-placeholder` → Moss 70%; `--bg-danger-bold-hover` → `var(--clay-700)` & pressed `var(--clay-800)` (`#82381C`); `--bg-control-off` → `#8E9B8C`; `--glass-dark-bg` → Moss 82%; `Checkbox`/`Radio` viền `border-line-strong`; chữ phụ trên `wash-sprout` của Hero dùng `text-fg-subtle`.
- **Biểu đồ & điểm nhấn:** `BarChart` thêm rãnh `bg-item-hover` và cột mặc định `bg-brand-bold` đúng DS 7.19; dấu tích `SaveToPlant` trên thẻ Moss dùng `text-highlight` đúng DS4-05; `DonutChart` & `TopDiseasesCard` thêm `ChevronRight` cho dòng drill-down.
- **Mobile & Responsive:** bọc nền chuyển mờ cho mọi nút chính dính đáy (V34); `MobileDock` tối ưu dưới `400px` (`max-[25rem]:`) chống cắt icon thứ 5 ở `360px`; `Segmented` giảm padding mobile và thêm mask mờ mép khi cuộn ngang; đảo thứ tự mobile `/diagnose/result`, `/history/detail` (V32) và `/plants/detail` (V33); bỏ lặp `SeverityPill` mobile và không kéo giãn ảnh hero desktop ở `/library/detail` (V35); đồng bộ `CANVAS_CONTROL_CLASS` cho nút trên `MobileBar`; thêm `env(safe-area-inset-bottom)` cho khung admin mobile và tăng dự phòng đáy khi bật `SelectBar` lịch sử; rút ngắn nhãn EN `Common diseases`.
- **Lớp phủ, A11y & Luồng lỗi:** thêm nút đóng `X` có `Tooltip` cho `Sheet`, `Dialog`, thông báo mobile (kèm cuộn nội bộ) và drawer quản trị; chuyển `CameraView` sang `@base-ui/react/dialog` + thêm nút "Thử lại"; thêm "Chuyển tới nội dung chính" (`AppFrame`); mở rộng vùng chạm `44×44` cho nút đóng `Toast`; `Tabs` thêm `grid-cols-1`, `p-1 -m-1` và `after:ease-standard`; thay `break-words` bằng `[overflow-wrap:anywhere]`; `AdminTag` dùng `type-label`; `/library` sửa cấp tiêu đề `h1 → h2`; `SearchField`/`DateField`/`ChangePasswordCard` đủ `id`/`name`/`autoComplete`.
- **Biểu mẫu & Nghiệp vụ UI:** bắt `crops.error` chống treo skeleton ở `PlantForm`, `DiseaseForm`, `DiseaseListView`; liên kết dòng có `detailAvailable` trong `PredictionList`; đồng bộ bộ lọc & trang `/admin/catalog` lên URL (`backBehavior="history"`); thêm bộ lọc `Segmented` & giữ tên loại cây khi 0 kết quả ở `/admin/diagnoses`; thêm "Xoá bộ lọc" ở `/library`, `/history`, `/admin/catalog` + trạng thái rõ khi sai khoảng ngày; thêm "Đặt lại", phân biệt "Đổi ảnh"/"Chụp lại", nút "Huỷ" tức thì và `loading` nén ảnh ở `/diagnose`; xoá lỗi khi gõ + focus ô lỗi đầu tiên + `aria-live` trên `FieldError`; cảnh báo mất dữ liệu chưa lưu ở `PlantForm`, `DiseaseForm`, `ProfileInfoCard`; bọc `<form>` + điều hướng mũi tên trên các `Sheet` nhập liệu.
- **Bổ sung theo yêu cầu Dương (tối 11/12):** khôi phục bộ 14 ảnh minh hoạ `public/empty-states/*.png` cho `EmptyState`, `ErrorState`, `ImageDropzone`, `PhotoSource` (mobile) và `CoverImage` (`>= 48`); nâng cỡ chữ & số trên 4 thẻ KPI của `/admin` (`type-body-sm font-medium` + `md:type-figure` + đơn vị `md:type-subsection`), bỏ dòng `Kỳ trước: 0` trên thẻ "Người dùng mới", và làm nổi bật thẻ "Độ tin cậy trung bình" bằng `<Card highlight="brand">` (viền xanh lá `border-line-brand`, nền `bg-brand-subtlest` và hiệu ứng dải sáng chạy `card-shimmer` tôn trọng `prefers-reduced-motion`).

### 5.3 Kết quả kiểm ngày 11/12/2026

| Việc | Kết quả |
|---|---|
| `npm run lint` | Đạt, không cảnh báo |
| `npm run typecheck` | Đạt |
| `npm run build` | Đạt, 27 trang tĩnh |
| `npm run check:i18n` | 0 |
| `npx playwright test` (smoke, 1440 và 390) | 4/4 đạt |
| Quét tràn ngang và lỗi trang: 16 route (đăng nhập, đăng ký, 14 màn người dùng) × 1440, 1280, 1024, 768, 390, 360 | Tiếng Việt 96/96 sạch; tiếng Anh 96/96 sạch (không tràn ngang, không nút vượt mép màn, không lỗi script; lỗi tải tài nguyên như ảnh hết hạn không tính) |
| Xem ảnh chụp thật ở 1440 và 390 | Trang chủ, chẩn đoán (5 trạng thái), kết quả (bệnh, chưa xác định), lịch sử, chi tiết tra cứu, thông báo, hồ sơ, bệnh cây hay gặp, thông tin bệnh, cây trồng, chi tiết cây, form cây, các hộp thoại và tấm trượt, đăng nhập, đăng ký |
| Khu quản trị | Dashboard, lượt chẩn đoán, 3 màn danh mục, 2 form: chụp bằng dữ liệu mẫu ở 1440, 1024, 390, 360 |
| Font | Trình duyệt nạp Hanken Grotesk (có bộ `vietnamese`) và Montserrat 500 |
| Độ tương phản | Các cặp chữ và nền ở DS 2.6 đều từ 4,5 trở lên |

## 6. Sổ quyết định các bản trước (DS2-xx, DS3-xx, P1 → P6)

Mã DS2-xx (bản v2, v2.1: 26/11 → 02/12) và DS3-xx (bản v3 "Mầm": 09 → 10/12) còn được nhắc trong chú thích code, file `design_system/screens/*.md` và tài liệu feature. Hồ sơ đầy đủ của hai đợt đó (`docs/ui_v2_migration.md`, `docs/ui_v3_migration.md`, `design_system/web/review_v2.1/`, ảnh `docs/ui_v2_u3/`, `docs/ui_v3/`) đã **xoá khỏi repo ngày 11/12**, còn trong lịch sử git (commit `efdf98c` trở về trước). Bảng dưới là bản rút gọn để tra mã.

Cột "Ở v4": **Còn** = vẫn áp dụng; **Thay** = phần giao diện đã thay bởi quyết định ghi kèm, phần hành vi (nếu có) vẫn giữ; **Hết** = không còn áp dụng.

| Mã | Nội dung | Ở v4 |
|---|---|---|
| DS2-01 | Font Be Vietnam Pro | Hết (DS4-03) |
| DS2-02 | Không dùng top nav, dùng sidebar trái thu gọn được | Còn về hướng (sidebar); hình theo DS4-08 |
| DS2-03 | Được dùng bộ minh hoạ trạng thái rỗng | Hết (DS4-07: icon trong ô tròn) |
| DS2-04 | `design_system/ref/` không vào git | Còn (nay áp cho `design_system/Design Mock/`) |
| DS2-05 | Mô tả màn hình nằm ở `design_system/screens/` | Còn |
| DS2-06 | Tên tạm Mambotanic, logo tạm | Hết (DS4-01: Leafy) |
| DS2-07 | Giữ ánh xạ nhãn → tone 21/11; "Chưa xác định" là `warning` | Còn |
| DS2-08 | Trạng thái rỗng của `my_plants` S1 có nút chính + nút viền (BR-12) | Còn |
| DS2-09 | Câu chữ theo specs và screens; DS mục 8 chỉ quyết định bố cục | Còn |
| DS2-10 | Nút chính ở màn kết quả theo dạng kết quả | Còn (qua P4, DS3-07, DS3-08) |
| DS2-11 | Form cây theo khuôn 720; form bệnh hai cột (có khối "Xuất bản") | Còn |
| DS2-12 | Menu khu quản trị: "Dashboard", nhóm "Danh mục" (3 mục); lối "Khu người dùng" cuối sidebar | Còn; hình theo DS4-08 |
| DS2-13 | Chấm chưa đọc của thông báo dùng `bg-indicator-info` | Còn |
| DS2-14 | `/profile` dùng khuôn Biểu mẫu 720, có nút quay lại | Còn |
| DS2-15 | Mobile `/diagnose` giữ "Chụp ảnh" là nút chính | Còn |
| DS2-16 | Chi tiết cây là một trang cuộn hai cột, không tabs | Còn |
| DS2-17 | Đăng nhập: nút Google trước, form sau (BR-02) | Còn |
| DS2-18 | Thanh chọn nhiều của lịch sử: từ 768 nằm trên bảng, dưới 768 dính đáy trên dock | Còn |
| DS2-19 | Lọc loại cây: chip "Tất cả" + chip sổ `FilterChipSelect`; ô chọn loại cây bắt buộc trong form là hàng chip `FilterChipGroup` | Còn |
| DS2-20 | Tách `design_system/web/` và `design_system/mobile/` | Còn |
| DS2-21 | Trang chủ hướng A (hero ảnh, không có khối chọn loại cây) | Thay (bố cục theo khung U1 / M1; nội dung giữ) |
| DS2-22 | Thang chữ v2.1 | Hết (DS4-03, DS mục 3) |
| DS2-23 | Nền, viền, bóng card v2.1 | Hết (DS4-02, DS4-12) |
| DS2-24 | Thanh trên có breadcrumb; nút ở màn chi tiết vào cột phải | Hết phần thanh trên (DS4-08); vị trí nút theo DS3-07 |
| DS2-25 | Chip đang chọn có dấu tích; chip bắt buộc cao 40 | Còn; màu theo DS 7.7 (nền Moss) |
| DS2-26 | Chẩn đoán không khoá bước tải ảnh; chỉ kiểm loại cây khi bấm "Tiếp tục" | Còn |
| DS2-27 | Căn cột bảng (số, tag căn giữa); cột "Mức độ nguy hại" chỉ hiện với lượt `DISEASE` (OQ-43) | Còn; riêng số và % nay căn phải theo khung v4 (DS 7.10) |
| DS2-28 | Ô ngày dùng `DateField` | Còn |
| DS2-29 | Bộ mobile chỉ là tài liệu | Còn (qua DS3-10) |
| DS2-30 | Song ngữ: số theo ngôn ngữ, ngày `dd/MM/yyyy`, một nút đổi ngôn ngữ | Còn |
| DS2-31 | Nút đổi ngôn ngữ: cờ + "VIE" / "ENG", hiện ngôn ngữ đang dùng | Còn |
| DS2-32 | Ô giờ dùng `TimeField` (mặt nạ `hh:mm` 24 giờ) | Còn |
| DS2-33 | Lớp da homai dưới 768 | Hết (DS3-10, DS4-10) |
| DS3-01, DS3-13 | Font Plus Jakarta Sans rồi Google Sans Flex; độ đậm 400 / 500 / 600 | Hết (DS4-03) |
| DS3-02 | Giữ tên lớp `type-*`, đổi giá trị | Còn về tên lớp; giá trị theo DS mục 3 |
| DS3-03 | Nút, ô nhập, chip, tag là viên thuốc; control 32 / 40 / 48 | Còn; bo góc khối theo DS4-09 |
| DS3-04 | Card không viền, không bóng; nền olive | Hết (DS4-02, DS4-12) |
| DS3-05 | Bỏ thanh trên vùng nội dung; menu tài khoản ở đáy sidebar; nút đổi ngôn ngữ và chuông ở hàng tiêu đề trang | Còn; hình theo DS4-08 |
| DS3-06 | Giữ nút thu/mở sidebar (tự thu ở 768–1279); không breadcrumb | Còn |
| DS3-07 | Kết quả chẩn đoán và chi tiết tra cứu có "Chẩn đoán lại" ở hàng tiêu đề trang; chi tiết cây giữ nút trong thẻ thông tin | Còn |
| DS3-08 | Thẻ kết quả nền tối; nút `accent`, `inverse` chỉ cho nền tối | Còn (DS4-04, DS4-05) |
| DS3-09 | Khu quản trị mật độ cao qua `[data-area="admin"]` | Hết (DS4-11) |
| DS3-10 | Dưới 768 dùng cùng token với bản rộng; bộ homai không áp vào `frontend/` | Còn (DS4-10) |
| DS3-11 | Giữ 14 minh hoạ trạng thái rỗng | Hết (DS4-07) |
| DS3-12 | Không xuất hình Figma vào repo (repo công khai) | Còn |
| DS3-14 | Nút Secondary Gray và ô icon nền olive nhạt | Hết (DS4-04: cấp 3 là nút viền) |
| P1 | Ảnh ở màn kết quả, chi tiết tra cứu là ảnh vuông | Còn dưới 1024; từ 1024 ảnh giãn cao theo cột phải (V23) |
| P2 | Không có gợi ý, chức năng phóng to ảnh | Còn |
| P3 | `HEALTHY` hiện "Cây khoẻ mạnh" ở cả dải đầu lẫn tên kết quả | Còn |
| P4 | Hàng nút theo dạng kết quả: `DISEASE` nút chính "Xem chi tiết bệnh" (khi `detailAvailable`), kèm "Lưu vào cây trồng của tôi"; `HEALTHY` nút chính "Chẩn đoán lại"; `UNCERTAIN` nút chính "Chụp lại" | Còn ("Chẩn đoán lại" theo DS3-07) |
| P5 | Nhãn "Tên cây", chỉ hiện khi đã gắn cây | Còn |
| P6 | Trang chủ hiện 4 thẻ bệnh hay gặp (OQ-37) | Còn |
