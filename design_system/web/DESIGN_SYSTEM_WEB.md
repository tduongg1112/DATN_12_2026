# Design system Web v3 "Mầm" — Hệ thống quản lý sức khoẻ cây trồng

> **Phiên bản: 3.0 "Mầm" · đang áp dụng · 10/12/2026** (Dương chốt hướng B và DS3-01 → DS3-12 ngày 09/12, font Google Sans Flex DS3-13 ngày 10/12; kế hoạch và tiến độ ở `docs/ui_v3_migration.md`). **Mục 0.1 và các quyết định DS3-xx ở mục 13 thắng nội dung các mục 1 → 12** cho tới khi từng mục được viết lại; khối 10.1 và bảng 10.3 đã là bản v3. Nguồn thiết kế: Figma (file Planning, trang "Tùng Dương Playground", Section `2991:80887`, khung "T0 · Token để code"). Dòng phiên bản bên dưới là lịch sử của bản 2.1.

> **Phiên bản:** 2.1 · đã áp dụng · 1/12/2026 (soạn 30/11, áp dụng xong R1 → R3 ngày 1/12). Bản 2.0 (26/11) đã áp dụng xong 28/11 (U1 → U3). Bản 2.1 gộp các quyết định DS2-20 → DS2-29 (mục 13, Dương chốt 30/11); đề xuất gốc và 6 hình mẫu 1440 px ở `review_v2.1/`. Code đã theo 2.1; quyết định và ghi chú từng phiên ở `docs/ui_v2_migration.md` mục "Đợt v2.1".
> **Phạm vi:** giao diện web trong `code/frontend`. Đây là **nguồn sự thật** cho giao diện từ 768 px trở lên và cho phần dưới 768 mà bộ mobile không ghi đè. Từ 02/12 (DS2-33, thay DS2-29), dưới 768 px áp thêm "lớp da" của bộ mobile ở `../mobile/` cho bản app PWA: token và kiểu component dùng chung, xem `frontend/styles/mobile.css` và `docs/mobile_app_plan.md`. Mục 12 "Không làm" (card bo 32, nút viên thuốc 52, seam, notch, nền sage) chỉ còn áp từ 768. Bộ nào dùng khi nào: `../README.md`.
> **Nguồn:** cấu trúc, kích thước, trạng thái và component lấy từ bộ DS web của công ty trong `ref/`. Tone màu giữ theo bản homai: Lunar Shadow, Clean White, Gray Whisper, Gentle Olive, Winter Hazel.

Ký hiệu nguồn dùng trong file:

| Nhãn | Nghĩa |
|---|---|
| **[REF]** | Lấy nguyên từ ref công ty (cấu trúc, số đo, quy tắc) |
| **[REF→]** | Lấy từ ref, đổi màu hoặc đổi chi tiết cho hợp đồ án |
| **[HOM]** | Giữ từ bản homai cũ |
| **[ĐATN]** | Riêng của đồ án, ref không có |
| **[v2.1]** | Đổi hoặc thêm ở bản 2.1 (30/11). Code chưa theo cho tới khi phiên R tương ứng xong |

---

## 0. Đọc file này thế nào (cho Claude Code)

1. Đọc theo thứ tự: mục 1 → 2 → 3 → 4 → 5 → 6, rồi tra mục 7 (component) và mục 8 (màn hình) khi làm đến. Mục 10 là phần cài vào code.
2. **Không mở ảnh trong `ref/`** (`design_system/ref/`): ảnh rất lớn (tới 18 000 px) và mọi số liệu cần dùng đã được chép vào file này. Minh hoạ đã cắt sẵn nằm ở `../assets/empty-states/`. Hình mẫu v2.1 (`review_v2.1/mockups/`, 1440 px) chỉ minh hoạ bố cục và phân cấp; số đo theo file này.
3. Mọi giá trị nằm trong token ở mục 10.1. Component chỉ dùng token **Semantic**, không dùng Primitive, không dùng mã màu thô.
4. Gặp chỗ file này không nói: áp dụng các nguyên tắc ở mục 1, rồi ghi vào phần "Câu hỏi mở" (mục 13) để Dương chốt. Không tự đặt quy tắc mới.

---

## 0.1 Bản v3 "Mầm": đổi gì so với 2.1 (thắng các mục dưới)

Bản v3 **giữ tên token và tên class**, đổi giá trị; giữ nguyên nghiệp vụ, câu chữ, ánh xạ tone trạng thái (2.4), quy tắc bảng, biểu mẫu, trợ năng và chuyển động. Những điểm đổi:

| Nhóm | Bản v3 | Thay cho |
|---|---|---|
| Font (DS3-13, thay phần chữ của DS3-01) | **Google Sans Flex** cho chữ (font biến thiên, nạp thêm trục `opsz` để nét tự chỉnh theo cỡ); **Geist Mono** cho chữ số (`type-num`: KPI, %, số đếm) | Plus Jakarta Sans (DS3-01, 10/12); Be Vietnam Pro (3.1) |
| Độ đậm (DS3-13) | Chỉ 3 mức: 400 chữ thường · 500 `font-medium` (nhãn, nút, tag, chip, mục menu, tên trong dòng) · 600 `font-semibold` (tiêu đề, câu chính, tên kết quả; chữ số Geist Mono cần nhấn). **Không dùng `font-bold`, `font-extrabold`**. Không giãn chữ âm (`letter-spacing` âm, `tracking-*` âm) | 400 / 500 / 600 / 700 / 800 của DS3-02; 300 / 400 / 500 / 600 (3.2) |
| Thang chữ (DS3-02, độ đậm theo DS3-13) | `type-display` 44/52 · 600; `type-page-title` 28/36 · 600; `type-section` 18/26 · 600; `type-subsection` 16/24 · 600; `type-title` 16/24 · 500; `type-body-lg` 16/26; `type-body` 14/22; `type-footnote` **13**/18; `type-badge` 11/14 · 500; `type-h1` 36/44 · 600; `type-h2` 28/36 · 600; `type-h3` 22/30 · 600; mọi cỡ `letter-spacing` 0. Vẫn tối đa 4 cấp tiêu đề mỗi màn; meta vẫn là `type-body text-fg-subtlest` | Bảng 3.3 |
| Màu trung tính (DS3-04) | Dải `stone` ngả olive: nền trang `#E9EBDD`, card `#FFFFFF`, nền chìm và ô nhập `#F3F4EC`, viền `#E4E6D9` / `#D2D5C4`, chữ `#1C1C1A` / `#2A2A28` / `#5B5E55` / `#666A5E`, nút chính `#262626`. Olive, hazel, crimson, sky giữ nguyên | Dải `gray` (2.2, 2.3) |
| Màu nhấn (DS3-08, DS3-14) | `bg-accent-bold` (olive-400 `#CBD77E`, màu logo) + `text-fg-on-accent` (olive-950): nút trên nền tối, mục dock đang chọn, tag nổi bật, ô bước đã xong; **từ 10/12 (DS3-14)** cả nút Secondary Gray trên card, sheet và ô icon tròn 40 (nhật ký, lịch nhắc, thẻ thông báo, hướng dẫn chụp, mũi tên thẻ bệnh) | — |
| Chip đang chọn (V2 10/12, Figma U5b, U7) | `bg-chip-selected` = stone-850 (cùng nút Primary) + `text-fg-inverse` + icon `Check`; chip chưa chọn trắng có viền. Viền card nổi bật tách sang `border-line-highlight` (olive-400) | Bảng 7.7 "Đang chọn" (olive) |
| Nền trạng thái | `bg-*-subtlest` lên bậc 100 (tag viên thuốc có chấm màu) | Bậc 50 (2.4) |
| Bo góc (DS3-03) | `rounded-xs` 6 (ô tích) · `rounded-sm` 10 (mục menu, tooltip) · `rounded-md` 16 (ảnh nhỏ, panel thả xuống) · `rounded-lg` 20 (khối lồng trong card, textarea) · `rounded-xl` 28 (card) · `rounded-2xl` 28 (modal, sheet) · `rounded-full` (nút, ô nhập, chip, tag) | Bảng 4.2 |
| Control (DS3-03) | S / M / L = **32 / 40 / 48**, tất cả là viên thuốc; dưới 768 nút và ô nhập mặc định cao 48 | 24 / 32 / 40 (4.3) |
| Card (DS3-04) | Nền trắng trên nền trang, **không viền, không bóng**, bo 28, padding 28 (dưới 768: 20) qua `--space-card`. Card lồng trong card là khối chìm bo 20. Card bấm được khi hover: `shadow-raised` | Viền + `shadow-card`, bo 12 (7.8, DS2-23) |
| Khu quản trị (DS3-09) | Kiểu "D1": card bo 20, padding 24, **viền mảnh** `stone-200`; dòng bảng cao 48; số liệu mono. Cài bằng token ghi đè theo phạm vi `[data-area="admin"]`, không nhân đôi component | Chung một kiểu với khu người dùng |
| Khung từ 768 (DS3-05, DS3-06) | Sidebar **trắng, nổi** (cách mép 16, bo như card), rộng 248, thu gọn 72; mục cao 44 viên thuốc, mục đang chọn nền `surface-inverse` chữ trắng icon accent; đáy sidebar: lối chuyển khu, nút thu/mở, **menu tài khoản**. **Không có thanh trên**: nút đổi ngôn ngữ và chuông nằm bên phải hàng tiêu đề trang. Không vẽ breadcrumb | Sidebar tối 240/64, thanh trên 64 (6.2, 6.3, 6.5; DS2-02, DS2-24) |
| Phần tử nằm thẳng trên nền trang | Vùng có `data-on="canvas"` (hàng tiêu đề trang, thanh trên mobile): nút Secondary Gray và ô nhập dùng nền trắng (trên card, sheet thì Secondary Gray nền olive-400, DS3-14) | — |
| Nút ở màn chi tiết (DS3-07) | Kết quả chẩn đoán và chi tiết tra cứu: "Chẩn đoán lại" ở hàng tiêu đề trang. Chi tiết cây: nút trong card thông tin như cũ. Áp ở V2 của từng feature, ghi vào `screens/<feature>.md` | "Màn chi tiết không có nút ở page header" (6.5, P4) |
| Card kết quả (DS3-08) | Card nền tối (`surface-inverse`), nút chính `variant="accent"`, nút phụ `variant="inverse"` | Dải đầu theo tone (7.8 kiểu A) ở màn kết quả |
| Dưới 768 (DS3-10) | Cùng token với bản rộng. Thanh trên **sáng** (nền trang) cao 56: logo, chuông, avatar. Dock đáy tối, mục đang chọn là viên thuốc accent có **nhãn ngắn**. Modal thành bottom sheet bo 28 có thanh nắm. Bỏ seam, notch, nền sage, nút cao 52 | Lớp da homai (DS2-33) |
| Minh hoạ rỗng (DS3-11) | Giữ 14 minh hoạ ở `assets/empty-states/` | — |

**Tương phản:** `text-fg-subtlest` dùng `#666A5E` thay cho `#8B8E84` của bản vẽ để đạt 4,5:1 trên cả card lẫn nền trang; `#8B8E84` chỉ dùng cho placeholder. `text-fg-warning` giữ `hazel-800`. Không đặt chữ trắng lên nền accent.

---

## 1. Nguyên tắc thị giác

| Nguyên tắc | Cách làm | Nguồn |
|---|---|---|
| Hiện đại, tinh gọn | Chỉ giữ thứ giúp người dùng thao tác, bỏ trang trí thừa | [REF] |
| Mềm mại | Tách vùng bằng khoảng trắng và card viền mảnh, bóng rất nhẹ (4.4) [v2.1]. Không dùng divider cắt ngang cả trang, không chia vùng bằng nền tối/sáng | [REF] |
| Mật độ vừa, đọc nhanh | Chữ giao diện 14/22; đoạn người dùng đọc kỹ 16/26 [v2.1]. Dòng bảng 52 (có ảnh 72). Hành động đặt sát nội dung | [REF] |
| Phân cấp rõ [v2.1] | Một màn tối đa 4 cấp tiêu đề; cấp sau nhỏ hơn cấp trước ít nhất 4 px, hoặc cùng cỡ mà khác độ đậm (3.3) | [ĐATN] |
| Một hành động chính | Mỗi màn (hoặc mỗi modal) có tối đa **1 nút Primary**. Các nút còn lại dùng Secondary Gray (huỷ, quay lại) hoặc Secondary Brand (hành động phụ cùng hướng) | [REF] |
| Trạng thái rõ ràng | Màn ở trạng thái nghỉ luôn hiển thị mặc định. Chỉ dùng "đang chọn" đúng ngữ cảnh | [REF] |
| Không vỡ, không lệch | Chữ không xuống dòng làm lệch hàng. Không element nào bị cắt. Mỗi cột bảng khai báo căn một lần cho cả header và ô; số đếm, %, tag căn giữa (7.10, DS2-27) [v2.1]. Số dùng `tabular-nums` | [REF→] |
| Màu có nghĩa | Đen than = hành động và khung app. Oliu = đang chọn, tích cực, điểm nhấn. Màu trạng thái luôn đi kèm chữ | [HOM] |

### Giữ gì, bỏ gì từ bản homai

| Giữ | Bỏ |
|---|---|
| 5 màu gốc và tỉ lệ dùng màu (trắng/xám chiếm chủ đạo, oliu là tín hiệu) | Card bo 32px, nút viên thuốc cao 52 |
| Khung điều hướng màu đen than | `notch` và `seam` giữa các card |
| Số liệu lớn chữ mảnh (weight 300) cho con số chính | Nền sage `#E1E3D7` cho màn hình |
| Sọc chéo oliu, **chỉ** cho thanh độ tin cậy và cột biểu đồ đang chọn | Sọc đen ở action pill, nền sọc ở hàng đang chọn |
| Dock nổi ở đáy, **chỉ** trên mobile (< 768px) | Dock dọc nổi trên desktop |
| Font Be Vietnam Pro | Thang chữ cũ (display 56, caption 12/1.4, overline 11px) |

---

## 2. Màu

### 2.1 Cấu trúc 3 lớp [REF]

```
Primitives  (gray-800, olive-400…)        chỉ để alias, KHÔNG dùng trong component
   ↓
Semantic    (text-default, bg-brand-bold…) component dùng lớp này
   ↓
Tailwind    (text-fg, bg-brand-bold…)      tên class sinh từ Semantic (mục 10.2)
```

Tên Semantic theo dạng `<thuộc tính>-<vai trò>-<độ nhấn>-<trạng thái>`, ví dụ `bg-brand-bold-hover`.

### 2.2 Primitives

**Cách dựng:** các dải màu dùng hue của bảng màu ref (Lime, Calendula Gold, Crimson, Daybreak Blue), rồi giảm độ bão hoà về cùng mức với Gentle Olive. Nhờ vậy màu trạng thái hợp tone trầm của bản homai. Riêng dải xám có cùng độ sáng với dải xám của ref nhưng đã bỏ ánh xanh. Ví dụ `gray-800` đúng bằng Lunar Shadow `#282828`.

| Bậc | gray | olive | hazel | crimson | sky |
|---|---|---|---|---|---|
| 0 | `#FFFFFF` Clean White | | | | |
| 50 | `#FAFAFA` | `#F6F9E5` | `#FCF6ED` | `#FEF2F2` | `#EFF6FD` |
| 75 | `#F7F7F7` Gray Whisper | | | | |
| 100 | `#F4F4F4` | `#EEF3D0` | `#F9EEDC` | `#FFE4E5` | `#DEEDFB` |
| 200 | `#ECECEC` | `#E3EBB2` | `#F4E2C6` | `#FACED1` | `#C5DEF5` |
| 250 | `#E1E1E1` | | | | |
| 300 | `#D5D5D5` | `#D7E196` | `#EDD6AE` | `#F1B1B4` | `#A4C9E9` |
| 400 | `#A1A1A1` | `#CBD77E` Gentle Olive | `#E6CA9A` Winter Hazel | `#E39095` | `#83B0D7` |
| 500 | `#707070` | `#ADBB5F` | `#CFAF7E` | `#D87486` | `#6298C5` |
| 600 | `#535353` | `#8E9D46` | `#B4905E` | `#C9405A` | `#4680AF` |
| 700 | `#3F3F3F` | `#707E35` | `#926E43` | `#AA3C4A` | `#326893` |
| 800 | `#282828` Lunar Shadow | `#576327` | `#745332` | `#88303B` | `#225176` |
| 900 | `#181818` | `#3F491A` | `#563C24` | | |
| 950 | | `#29300E` | | | |
| 1000 | `#000000` | | | | |

- `crimson-500`, `crimson-600` lấy nguyên từ ref.
- Ref còn 11 dải màu tag (red, volcano, orange, gold, yellow, lime, green, cyan, geekblue, purple, magenta). **Đồ án không dùng**, trừ khi biểu đồ cần quá 6 chuỗi.

### 2.3 Semantic

Giá trị chính xác nằm ở mục 10.1. Bảng này nói **dùng khi nào**.

**Chữ**

| Token | Giá trị | Dùng khi |
|---|---|---|
| `text-default` | gray-800 | Nội dung chính, tiêu đề, giá trị trong ô nhập |
| `text-strong` | gray-900 | Số liệu cần nhấn, tiêu đề hộp thoại xác nhận |
| `text-control` | gray-700 | Nhãn nút Secondary Gray, Tertiary Gray, Text |
| `text-subtle` | gray-600 | Nhãn form, mô tả, nội dung phụ |
| `text-subtlest` | gray-500 | Meta: thời gian, loại cây, số đếm, chú thích |
| `text-placeholder` | gray-400 | Placeholder |
| `text-disabled` | gray-400 | Chữ trên control vô hiệu |
| `text-inverse` | gray-0 | Chữ trên nền đen than |
| `text-inverse-subtle` | gray-300 | Mục chưa chọn trên thanh điều hướng tối |
| `text-brand`, `-hover` | olive-800, olive-900 | Link, nút Link, nút Secondary/Tertiary Brand |
| `text-selected` | gray-900 | Chữ của mục đang chọn (menu, chip, dropdown) |
| `text-danger` | crimson-700 | Lỗi, dấu `*` bắt buộc, nhãn nút phủ định |
| `text-success` | olive-800 | Tiêu đề thông báo thành công, trạng thái tốt |
| `text-warning` | hazel-800 | Tiêu đề cảnh báo |
| `text-info` | sky-700 | Tiêu đề thông tin |

**Icon** (Lucide, tô bằng `currentColor`)

| Token | Giá trị | Dùng khi |
|---|---|---|
| `icon-default` | gray-700 | Icon trong nút xám, thanh công cụ |
| `icon-subtle` | gray-500 | Icon meta, mũi tên của select, icon ô tìm kiếm |
| `icon-disabled` | gray-400 | Icon trên control vô hiệu |
| `icon-inverse` | gray-0 | Icon trên nền tối |
| `icon-brand` | olive-700 | Icon nhấn, dấu tích của mục đang chọn |
| `icon-success`, `icon-warning`, `icon-danger`, `icon-info` | olive-700, hazel-700, crimson-600, sky-600 | Icon trong alert, thông báo |

**Nền lớp bố cục (surface)**

| Token | Giá trị | Dùng khi |
|---|---|---|
| `surface-canvas` | **gray-100** [v2.1] (v2: gray-75 Gray Whisper) | Nền trang, phía sau card. Đổi để card trắng tách khỏi nền rõ hơn (1,10 thay 1,07) |
| `surface-default` | gray-0 | Card, panel, thanh menu trái |
| `surface-subtle` | gray-50 | Khối phụ đặt trong card |
| `surface-sunken` | gray-100 | Header bảng, vùng lõm nhẹ. Từ v2.1 cùng màu canvas; header bảng nằm trong card nên vẫn tách khỏi nền |
| `surface-overlay` | gray-0 | Dropdown, popover, modal, toast (luôn đi kèm `elevation-overlay`) |
| `surface-inverse`, `-hover` | gray-800, gray-700 | Thanh điều hướng, tooltip, dock mobile |

**Nền phần tử tương tác** (nghỉ → hover → nhấn → vô hiệu)

| Token | Giá trị | Dùng khi |
|---|---|---|
| `bg-brand-bold` · `-hover` · `-pressed` · `-disabled` | gray-800 · 700 · 900 · 400 | Nút Primary |
| `bg-brand-subtle` · `-hover` · `-pressed` | olive-100 · 200 · 300 | Nút Secondary Brand |
| `bg-brand-subtlest` | olive-50 | Nền nhạt cho khối gợi ý, vùng kéo thả khi đang thả |
| `bg-highlight` | olive-400 | Tag nổi bật ("Đang phổ biến"), cột biểu đồ đang chọn, ô logo. Chữ trên đó luôn `text-default` hoặc `text-strong` |
| `bg-chip-selected` · `-hover` [v2.1] | olive-400 · olive-300 | Chip đang chọn (7.7). Cùng màu `bg-highlight` (màu logo) |
| `bg-neutral` · `-hover` · `-pressed` | gray-200 · 250 · 300 | Nền segmented, tag trung tính (nút Secondary Gray tới 10/12; từ DS3-14 dùng `bg-accent-bold`) |
| `bg-neutral-subtle` · `-hover` · `-pressed` | trong suốt · gray-200 · 250 | Nút Text, Link, icon button không nền |
| `bg-danger-bold` · `-hover` · `-pressed` | crimson-600 · 500 · 700 | Nút Primary Negative |
| `bg-danger-subtle` · `-hover` · `-pressed` | crimson-100 · 200 · 300 | Nút Secondary Negative |
| `bg-disabled` | gray-100 | Nền nút Secondary/Tertiary vô hiệu |
| `bg-field`, `bg-field-disabled` | gray-0, gray-100 | Nền input, select, textarea |
| `bg-item-hover` | gray-100 | Hover dòng bảng, mục dropdown, mục menu |
| `bg-item-selected` · `-hover` | olive-100 · olive-200 | Dòng, mục menu, mục dropdown, trang hiện tại của phân trang đang chọn. **Từ v2.1 không dùng cho chip** (chip dùng `bg-chip-selected`) |
| `bg-control-off` · `-hover` | gray-300 · 400 | Switch tắt |
| `bg-control-on` · `-hover` | olive-700 · olive-800 | Switch bật, checkbox và radio đã chọn |

**Nền trạng thái**

| Token | Giá trị | Dùng khi |
|---|---|---|
| `bg-success-subtlest` | olive-50 | Alert, thông báo, tag thành công |
| `bg-warning-subtlest` | hazel-50 | Alert, thông báo, tag cảnh báo |
| `bg-danger-subtlest` | crimson-50 | Alert, thông báo, tag lỗi |
| `bg-info-subtlest` | sky-50 | Alert, thông báo, tag thông tin |
| `bg-neutral-subtlest` | gray-100 | Tag trung tính |
| `bg-indicator-success` · `warning` · `danger` · `info` · `neutral` | olive-600 · hazel-600 · crimson-600 · sky-600 · gray-400 | Chấm trạng thái, badge đếm (badge chưa đọc dùng `danger`) |
| `bg-skeleton` | gray-200 | Khối skeleton |

**Viền** (1px)

| Token | Giá trị | Dùng khi |
|---|---|---|
| `border-default` | gray-300 | Input, select, nút Tertiary Gray, chip chưa chọn |
| `border-subtle` | gray-250 | Checkbox, radio, đường chia đậm hơn |
| `border-subtlest` | gray-200 | Đường chia **bên trong** card và bảng, panel dropdown, khối phụ trong card, viền dưới thanh trên. Từ v2.1 không dùng cho viền ngoài card |
| `border-card` [v2.1] | gray-250 | Viền ngoài card, panel, bảng đứng riêng (4.4, 7.8) |
| `border-strong` | gray-400 | Viền cần nổi rõ trên nền xám |
| `border-brand`, `-hover` | olive-700, olive-800 | Nút Tertiary Brand |
| `border-focus` | olive-600 | Input hover và focus |
| `border-selected` | olive-400 | Card, dòng đang chọn |
| `border-chip-selected` [v2.1] | olive-600 | Viền chip đang chọn (7.7); viền card nổi bật kiểu B (7.8) |
| `border-danger`, `-hover` | crimson-600, crimson-500 | Input lỗi, nút Tertiary Negative |
| `border-disabled` | gray-250 | Control vô hiệu |

**Lớp phủ và vòng focus**

| Token | Giá trị | Dùng khi |
|---|---|---|
| `overlay-backdrop` | `rgb(40 40 40 / 0.5)` | Nền mờ sau modal, drawer, sheet |
| `focus-brand` | `0 0 0 4px` olive-200 | Nút Primary, Secondary/Tertiary Brand, input, chip [REF→] |
| `focus-danger` | `0 0 0 4px` crimson-100 | Nút Negative, input lỗi |
| `focus-neutral` | `0 0 0 4px` gray-200 | Nút Secondary/Tertiary Gray, Text |
| `focus-inverse` | `0 0 0 2px` olive-400 | Phần tử trên nền tối (thanh điều hướng, tooltip) |

Vòng focus là bóng `spread` 4px, không blur, đi cùng phần tử [REF].

### 2.4 Trạng thái nghiệp vụ

Giữ **nguyên ánh xạ nhãn đã chốt** trong `components/ds/health-status.tsx`, `result-status.tsx`, `severity-pill.tsx`. Chỉ đổi màu theo bảng tone dưới đây.

| Tone | Nền · chữ · chấm | Nhãn đang dùng (đã chốt trước đó) |
|---|---|---|
| `success` | `bg-success-subtlest` · `text-success` · `bg-indicator-success` | Khoẻ mạnh, Đã khỏi, Cây khoẻ mạnh |
| `warning` | `bg-warning-subtlest` · `text-warning` · `bg-indicator-warning` | Đang điều trị, Nguy hại trung bình |
| `danger` | `bg-danger-subtlest` · `text-danger` · `bg-indicator-danger` | Đang có bệnh, Phát hiện bệnh, Nguy hại cao |
| `info` | `bg-info-subtlest` · `text-info` · `bg-indicator-info` | Chưa chẩn đoán |
| `neutral` | `bg-neutral-subtlest` · `text-subtle` · `bg-indicator-neutral` | Chưa xác định, nhãn chưa có màu riêng |

**Không dùng màu xanh lá thứ hai.** "Thành công" và "khoẻ mạnh" dùng chính dải oliu. Một app sức khoẻ cây chỉ cần một màu xanh mang nghĩa tốt.

### 2.5 Biểu đồ

Thứ tự chuỗi: `chart-1` gray-800 · `chart-2` olive-400 · `chart-3` hazel-400 · `chart-4` sky-400 · `chart-5` crimson-400 · `chart-6` gray-300. Biểu đồ theo kết quả chẩn đoán giữ màu đã duyệt ở `design/screens/dashboard.md` (đen than, oliu, hazel). Luôn có chú giải bằng chữ.

### 2.6 Tương phản (WCAG AA, đã tính)

| Cặp | Tỉ lệ | Kết luận |
|---|---|---|
| `text-default` trên trắng / trên canvas | 14.74 / 13.40 | Đạt (canvas gray-100 từ v2.1) |
| `text-subtle` trên trắng / trên canvas | 7.69 / 6.99 | Đạt |
| `text-subtlest` trên trắng / canvas / sunken | 4.95 / 4.50 / 4.50 | Đạt, sát ngưỡng trên canvas và sunken. **Chữ đặt thẳng trên canvas** (mô tả page header, dòng chú thích ngoài card) dùng tối thiểu `text-subtle` [v2.1] |
| `text-brand` trên trắng / trên `bg-item-selected` | 6.52 / 5.71 | Đạt |
| `text-danger` trên `bg-danger-subtlest` | 5.56 | Đạt |
| `text-warning` trên `bg-warning-subtlest` | 6.46 | Đạt |
| `text-info` trên `bg-info-subtlest` | 5.45 | Đạt |
| Trắng trên `bg-brand-bold` / `bg-danger-bold` / `bg-control-on` | 14.74 / 4.81 / 4.44 | Đạt (dấu tích là đồ hoạ, cần ≥ 3) |
| `text-default` / `text-strong` trên `bg-highlight`, `bg-chip-selected` | 9.52 / 11.47 | Đạt. **Không** đặt chữ trắng lên olive-400 (1.55) |
| `text-inverse-subtle` trên `surface-inverse` / `surface-inverse-hover` | 10.04 / 7.17 | Đạt (chữ phụ trên sidebar) |
| Viền card `border-card` trên trắng / trên canvas | 1.31 / 1.19 | Đường viền trang trí, không mang nghĩa nên không cần ≥ 3 |
| olive-400 trên gray-700 (icon tab đang chọn) | 6.80 | Đạt |
| `text-placeholder` trên trắng | 2.58 | Như ref. Không dùng cho nội dung cần đọc |

---

## 3. Chữ

> **v3:** font, độ đậm và thang chữ theo mục 0.1 (DS3-02, DS3-13): Google Sans Flex + Geist Mono, độ đậm 400 / 500 / 600. Mục 3.1 → 3.3 dưới đây là bản 2.1, chỉ còn giá trị tham khảo cho tới khi viết lại (V3g).

### 3.1 Font

- **Be Vietnam Pro** cho toàn bộ giao diện, nạp bằng `next/font/google` với bộ `latin` và `vietnamese`, các weight 300, 400, 500, 600 [HOM].
- Mã (mã lớp mô hình, mã lỗi): font mono của hệ thống (`--font-family-mono`), không nạp thêm font.
- Ref dùng Roboto. Đồ án giữ Be Vietnam Pro vì đây là font nhận diện đang dùng và có dấu tiếng Việt chuẩn. Muốn đổi sang Roboto thì chỉ đổi biến `--font-family-sans`; thang chữ dưới đây vẫn giữ nguyên.

### 3.2 Độ đậm

| Ref | Be Vietnam Pro | Tailwind | Dùng |
|---|---|---|---|
| Light | 300 | `font-light` | Không dùng (số hero H0 của v2; `type-h0` đã xoá ở R3, 1/12) |
| Regular | 400 | `font-normal` | Nội dung, đoạn đọc |
| Medium | 500 | `font-medium` | Tên trong dòng (`type-title`), nhãn nút, nhãn form, chữ cần nhấn nhẹ |
| Bold | 600 | `font-bold` (đã map về 600) | **Mọi tiêu đề** (L1, L2, L3), tên kết quả, số KPI, số độ tin cậy, nhãn chip đang chọn [v2.1]. v2 hạn chế 600; v2.1 bỏ hạn chế này cho tiêu đề và số |

Không dùng `font-semibold` và weight 700 trở lên.

### 3.3 Thang chữ và phân cấp [REF→, v2.1]

**Nguyên tắc** (DS2-22, Dương chốt 30/11):

- Một màn có tối đa **4 cấp tiêu đề**: L1 tiêu đề trang, L2 tiêu đề khối, L3 tiêu đề con, cùng tên kết quả.
- Cấp sau nhỏ hơn cấp trước ít nhất 4 px, hoặc cùng cỡ nhưng khác độ đậm. Không đặt hai cấp liền nhau cùng cỡ và cùng độ đậm.
- Tiêu đề dùng weight 600 (`font-bold`); không dùng `font-semibold`.

| Cấp | Class | Cỡ / dòng · đậm | Dùng cho |
|---|---|---|---|
| **L1** Tiêu đề trang | `type-page-title` (mới) | 30 / 40 · 600, `letter-spacing: -0.01em` | Tiêu đề page header của **mọi** trang, kể cả đăng nhập và đăng ký (thay `type-h3`; sửa DS2-17) |
| **L2** Tiêu đề khối | `type-section` (mới) | 20 / 28 · 600 | Card đứng riêng trên trang ("Loại cây", "Hướng dẫn chụp", "Triệu chứng", "Hướng xử lý", "Các bệnh liên quan", "Tra cứu gần đây"); tiêu đề nhóm ở dashboard ("Tổng quan"); tên cây trên thẻ cây |
| **L3** Tiêu đề con | `type-subsection` (mới) | 16 / 24 · 600 | Card nằm trong một nhóm (card con của dashboard, "Các khả năng khác", "Thông tin lượt tra cứu"); tiêu đề từng mục hướng dẫn; tên bệnh trên thẻ bệnh; nhãn câu hỏi trong hero |
| Tên kết quả | `type-h2 font-bold` | 30 / 40 · 600 | Tên bệnh trong card kết quả và trang thông tin bệnh; số KPI (thay `type-h3`) |
| Câu chính hero | `type-display` (mới) | 46 / 56 · 600, `-0.02em` | Câu chính của hero trang chủ (DS2-21, hướng A từ 1/12; trước đó hướng C dùng `type-h1 font-bold`). Mỗi trang tối đa 1 |
| Tên trong dòng | `type-title` | 16 / 24 · 500 | Tên bệnh, tên cây trong dòng bảng và danh sách; nhãn nút L |
| Đoạn đọc | `type-body-lg` (mới) | 16 / 26 · 400 | Đoạn người dùng đọc kỹ: mô tả bệnh, triệu chứng, nguyên nhân, cách xử lý, mô tả kết quả, mô tả hero |
| Nội dung | `type-body` | 14 / 22 · 400 | **Mặc định** cho chữ giao diện, ô nhập, nhãn nút S/M, mô tả ngắn trong thẻ và hướng dẫn |
| Meta | `type-body text-fg-subtlest` | 14 / 22 · 400 | Loại cây, tên cây, thời gian dưới tên. **Không dùng 12 cho meta nữa** (v2 dùng `type-footnote`) |
| Chú thích | `type-footnote` | 12 / 18 · 400 | **Chỉ** cho: lưu ý "chỉ mang tính tham khảo", nhãn trục biểu đồ, chữ trong tag và badge chữ, gợi ý và lỗi dưới ô nhập, "Kỳ trước" của KPI |
| Code | `type-code` | 14 / 22 · 400 | Mã lớp, mã lỗi |
| Badge số | `type-badge` | 10 / 14 · 500 | **Chỉ** badge đếm trên chuông thông báo [REF ngoại lệ] |

Class của v2 còn giữ sau R3, **không dùng cho chỗ mới**: `type-h3` (24/32 · 500; chỉ cho số trong hộp độ tin cậy, `type-h3 font-bold`, 7.16). `type-h1`, `type-h2` chỉ dùng kèm `font-bold` theo bảng trên. **Đã xoá ở R3 (1/12):** `type-h0` (46/54 · 300) và `type-h4` (20/28 · 500); tiêu đề drawer (7.11) và tên sản phẩm cạnh logo cỡ 40 chuyển sang `type-section`.

**Hero** `type-display` 46/56 · 600, `letter-spacing: -0.02em`: câu chính của trang chủ hướng A (đổi 1/12), mỗi trang tối đa 1; dưới 768 dùng `type-h1 font-bold`.

**Khoảng cách theo cấp:**

| Từ | Tới | Khoảng |
|---|---|---|
| L1 (page header) | Khối đầu tiên | 24 |
| Nhóm có tiêu đề L2 | Nhóm L2 kế tiếp | 32 |
| Tiêu đề L2 | Nội dung khối | 16 (có mô tả dưới tiêu đề thì mô tả cách tiêu đề 4) |
| Tiêu đề L3 | Nội dung | 8–12 |
| Đoạn văn | Đoạn văn | 12 |
| Mục danh sách có tiêu đề + mô tả | Mục kế tiếp | 16–20 |

**Màu chữ:** nội dung đọc `text-fg`, mô tả `text-fg-subtle`, meta `text-fg-subtlest`. Chữ đặt thẳng trên nền canvas (mô tả page header) tối thiểu `text-fg-subtle` (2.6).

- Footnote dùng 12/**18**, khác ref (12/16) có chủ đích: Be Vietnam Pro cao hơn Roboto, dấu chồng tiếng Việt cần thêm khoảng khi xuống dòng [ĐATN].
- Không dùng cỡ 11, 13 và các cỡ ngoài bảng.
- Đổi weight bằng `font-*`, ví dụ nhãn form là `type-body font-medium`.
- Tiêu đề dùng `text-wrap: balance`. Đoạn văn tối đa khoảng 72 ký tự mỗi dòng.
- Input trên mobile (< 768px) dùng chữ 16px để iOS không tự phóng to.

---

## 4. Khoảng cách, bo góc, kích thước, đổ bóng

### 4.1 Thang khoảng cách [REF]

`2 · 4 · 6 · 8 · 10 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 64`. Không dùng số lẻ ngoài thang.

| Token | px | Tailwind (`--spacing` = 4px) |
|---|---|---|
| `space-025` | 2 | `0.5` |
| `space-050` | 4 | `1` |
| `space-075` | 6 | `1.5` |
| `space-100` | 8 | `2` |
| `space-125` | 10 | `2.5` |
| `space-150` | 12 | `3` |
| `space-200` | 16 | `4` |
| `space-250` | 20 | `5` |
| `space-300` | 24 | `6` |
| `space-400` | 32 | `8` |
| `space-500` | 40 | `10` |
| `space-600` | 48 | `12` |
| `space-800` | 64 | `16` |

Chỉ dùng các bước Tailwind trong cột cuối, ví dụ `p-6`, `gap-4`. Không dùng `p-7`, `gap-9`.

### 4.2 Bo góc [REF]

| Token | px | Class | Dùng cho |
|---|---|---|---|
| `radius-xs` | 4 | `rounded-xs` | Checkbox, phím tắt trong tooltip |
| `radius-sm` | 6 | `rounded-sm` | Control S (cao 24), tag, mục dropdown |
| `radius-md` | 8 | `rounded-md` | Control M/L (32/40), input, panel dropdown, tooltip, alert, toast, ảnh nhỏ |
| `radius-xl` | 12 | `rounded-xl` | Card, panel, bảng, ảnh trong card |
| `radius-xxl` | 16 | `rounded-2xl` | Modal, drawer, khối hero trang chủ [v2.1]. Card nổi bật giữ bo 12 như card thường (7.8) |
| `radius-rounded` | 9999 | `rounded-full` | Chip lọc, tag trạng thái, avatar, switch, badge |

**Bo đồng tâm:** khối lồng trong card có bán kính bằng bán kính ngoài trừ padding, nhưng không nhỏ hơn 6.

### 4.3 Kích thước control [REF]

| Cỡ | Cao | Bo | Padding ngang | Chữ | Icon | Icon-only |
|---|---|---|---|---|---|---|
| S | 24 | 6 | 8 | Body Medium | 16 | 24 × 24 |
| **M (mặc định)** | 32 | 8 | 12 | Body Medium | 20 | 32 × 32 |
| L | 40 | 8 | 16 | Title Medium | 20 | 40 × 40 |

- Trên mobile (< 768px), control mặc định là **L**, vùng chạm tối thiểu 44 × 44 (mở rộng bằng `::after`, không phóng to hình).
- Khoảng cách icon – chữ: 8.
- Ref ghi icon của nút S là 18. Bản này đổi thành 16 để đúng thang icon (mục 5.1).

### 4.4 Đổ bóng [REF→]

Ref có hai mức nổi: **raised** cho phần tử trên mặt phẳng, **overlay** cho lớp nổi lên trên tất cả. **Từ v2.1 (DS2-23) card ở trạng thái nghỉ có bóng rất nhẹ `elevation-card` kèm viền `border-card`** (v2: không bóng, viền `border-subtlest`), để card trắng tách khỏi nền canvas.

| Token | Giá trị | Dùng cho |
|---|---|---|
| `elevation-card` [v2.1] | `0 1px 2px rgb(40 40 40/.05), 0 1px 3px rgb(40 40 40/.04)` | Card, panel, bảng đứng riêng ở trạng thái nghỉ |
| `elevation-raised` | `0 1px 2px rgb(40 40 40/.06), 0 2px 6px -2px rgb(40 40 40/.10)` | Card hoặc dòng bấm được khi hover |
| `elevation-overlay` | `0 6px 16px 0 rgb(40 40 40/.08), 0 3px 6px -4px rgb(40 40 40/.12), 0 9px 28px 8px rgb(40 40 40/.05)` | Dropdown, popover, modal, toast, tooltip |
| `elevation-button-primary` | `0 1px 2px rgb(40 40 40/.08)` | Nút Primary |
| `elevation-button-default` | `0 1px 2px rgb(40 40 40/.04)` | Nút Tertiary (có viền), segmented đang chọn |

Giá trị quy đổi gần đúng từ ảnh ref. Màu bóng dùng Lunar Shadow thay cho đen xanh của ref.

---

## 5. Icon, minh hoạ, ảnh, con trỏ

### 5.1 Icon

- Bộ icon: **Lucide** (`lucide-react` đã có trong repo). Ref dùng Phosphor; đồ án giữ Lucide để không thêm thư viện. Không trộn hai bộ.
- Kiểu: nét đơn, đầu và góc tròn, không tô đặc.
- Cỡ: **20 mặc định**, 16 trong control S và trong chữ 12–14, 24 cho icon đứng riêng lớn.
- Nét: `globals.css` đặt `stroke-width: 1.5` cho mọi `svg.lucide`. Vì Lucide vẽ trên khung 24, nét thực tế bằng cỡ ÷ 16 (16 → 1, 20 → 1.25, 24 → 1.5), đúng quy tắc của ref. **Không** truyền `strokeWidth`, không dùng `absoluteStrokeWidth`, không phóng to icon bằng `scale`.
- Màu: cùng màu chữ của phần tử chứa nó.
- Icon đứng riêng (đầu hàng, ô hướng dẫn) đặt trong ô tròn 40 có nền `bg-brand-subtlest` hoặc `bg-neutral-subtlest`.

Icon điều hướng giữ như `lib/navigation.ts`: `House`, `Camera`, `History`, `Sprout`, `BookOpen`, `LayoutDashboard`, `FolderTree`.

### 5.2 Minh hoạ trạng thái rỗng

Đã cắt sẵn 14 minh hoạ từ `ref/Empty States/Style 01.svg`, chuyển sang xám trung tính cho hợp tone. Chúng nằm ở `assets/empty-states/`, dạng PNG nền trong, ảnh @2x. Khi cài, chép sang `frontend/public/empty-states/`.

| File | Hình | Dùng cho |
|---|---|---|
| `history-empty.png` | Ảnh có dấu + | Chưa có lần tra cứu nào |
| `search-empty.png` | Tài liệu và kính lúp | Tìm hoặc lọc không ra kết quả |
| `plants-empty.png` | Hộp mở | Chưa có cây trồng nào |
| `reminders-empty.png` | Đồng hồ | Chưa có nhắc việc |
| `notifications-empty.png` | Chuông đang ngủ | Chưa có thông báo |
| `library-empty.png` | Cửa sổ trống | Thư viện bệnh chưa có nội dung |
| `dashboard-empty.png` | Báo cáo | Khoảng thời gian chưa có dữ liệu |
| `upload.png` | Đám mây có mũi tên | Vùng kéo thả ảnh (tuỳ chọn) |
| `done.png` | Phiếu có dấu tích | Đã hoàn tất mọi việc |
| `error.png` | Lỗi chung | Không tải được dữ liệu |
| `offline.png` | Chú chó rút dây | Mất kết nối mạng |
| `not-found.png` | 404 | Trang không tồn tại |
| `image-missing.png` | Phong cảnh (ngang) | Ảnh hết hạn hoặc không tải được |
| `maintenance.png` | Công trường (ngang) | Dịch vụ chẩn đoán tạm ngưng |

- Hiển thị 120 px (trong card), 160 px (cả trang), 80 px (khối nhỏ). Luôn `alt=""` vì chữ bên cạnh đã mô tả.
- Bộ minh hoạ này lấy từ ref của công ty. Nếu bộ này không được phép dùng cho đồ án, thay bằng phương án dự phòng: icon Lucide 24 đặt trong ô tròn 64, nền `bg-neutral-subtlest`.

### 5.3 Ảnh

- Ảnh lá do người dùng tải lên: `object-fit: cover`, nền chờ `bg-skeleton`, bo theo khối chứa (12 trong card, 8 cho ảnh nhỏ).
- Tỉ lệ: ảnh chính 4:3, ảnh thẻ 16:9, ảnh thu nhỏ 1:1 (40, 56 hoặc 64).
- Ảnh hết hạn URL hoặc lỗi: hiện `image-missing.png` 80 px trên nền `surface-sunken`, gọi lại API để lấy URL mới (quy tắc TD-01 cũ giữ nguyên).
- Đặt chữ trên ảnh: chỉ đặt tag hoặc nút có nền riêng (nền trắng hoặc `surface-inverse`), không đặt chữ trần lên ảnh.

### 5.4 Con trỏ [REF]

| Con trỏ | Khi nào |
|---|---|
| `default` | Vùng không tương tác |
| `pointer` | Nút, link, dòng bảng hoặc card bấm được, chip, tab |
| `text` | Input, textarea |
| `not-allowed` | Control vô hiệu |
| `grab` / `grabbing` | Kéo vùng cắt trong trình chỉnh ảnh |
| `move` | Di chuyển khung cắt |
| `nwse-resize`, `nesw-resize`, `ew-resize`, `ns-resize` | Tay nắm đổi kích thước khung cắt |
| `zoom-in` | Ảnh có thể phóng to xem chi tiết |
| `progress` | Đang tải nhưng vẫn thao tác được |
| `wait` | Đang xử lý và chặn thao tác (đang gửi ảnh chẩn đoán) |
| `help` | Icon ⓘ có tooltip giải thích |

---

## 6. Bố cục

### 6.1 Điểm ngắt

Thiết kế **desktop trước** (OQ-39). Khung chuẩn 1440 × 960. Ở mọi bề rộng từ 360 trở lên, giao diện không vỡ và không tràn ngang.

| Tên | Bề rộng | Tailwind | Khung điều hướng |
|---|---|---|---|
| Mobile | < 768 | mặc định | Thanh trên gọn + dock nổi ở đáy |
| Tablet | 768–1023 | `md:` | Thanh trên, tab chỉ có icon kèm tooltip |
| Desktop | 1024–1279 | `lg:` | Thanh trên, tab có icon và chữ |
| Desktop rộng | ≥ 1280 | `xl:` | Như desktop. Nội dung tối đa 1216 |

Kiểm tra bắt buộc ở **1440, 1280, 1024, 768, 390, 360**.

### 6.2 Khung app khu người dùng [REF→]

> **Thay bởi DS2-02** (sidebar trái, quy cách ở `docs/ui_v2_migration.md` mục 1.3) và **DS2-24** (thanh trên vùng nội dung bản 2.1, mục 6.5). Phần top nav dưới đây giữ làm hồ sơ; riêng phần **Mobile (< 768)** (thanh trên tối 56 + dock nổi ở đáy) vẫn áp dụng.

```
┌─────────────────────────────────────────────────────────────────────┐
│ TOP NAV 56 · nền surface-inverse                                     │
│ [logo] [Trang chủ][Chẩn đoán][Lịch sử tra cứu][Cây trồng…][Bệnh…]  🔔 [⚙] (A) Tên ▾ │
├─────────────────────────────────────────────────────────────────────┤
│ nền surface-canvas · padding trên 24, dưới 48                        │
│        ┌──────────── container tối đa 1216, căn giữa ────────────┐   │
│        │ PAGE HEADER                                              │   │
│        │ lưới 12 cột · khoảng cách 24                              │   │
│        └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
```

**Top nav (desktop ≥ 1024)**

- Cao 56, nền `surface-inverse`, padding ngang 24, dính trên cùng (`sticky`, `z-topnav`).
- Trái: logo (ô 28 bo 8 nền `bg-highlight`, icon `Sprout` 16) và tên sản phẩm `type-title`. Tên lấy từ hằng số dùng chung; nếu chưa có tên thì để chỗ.
- Tab module: cao 36, padding 0 12, bo 8, icon 20 + chữ `type-body font-medium`, cách nhau 4.
  - Nghỉ: chữ và icon `text-inverse-subtle`.
  - Hover: nền `surface-inverse-hover`.
  - Đang chọn: nền `surface-inverse-hover`, chữ `text-inverse`, icon olive-400.
  - Focus: `focus-inverse`.
- Phải, theo thứ tự:
  - Chuông thông báo: icon button 36 trên nền tối, badge đếm `bg-indicator-danger`.
  - Lối sang khu quản trị (chỉ ADMIN): icon button `LayoutDashboard`, có tooltip.
  - Avatar 32 + tên `type-body font-medium` + `ChevronDown` 16. Bấm mở dropdown: Hồ sơ, Đăng xuất.
- Tablet (768–1023): tab chỉ còn icon, có tooltip tên. Tên sản phẩm ẩn.

**Mobile (< 768)**

- Thanh trên: cao 56, nền `surface-inverse`, gồm logo, chuông, avatar.
- Điều hướng module bằng **dock nổi ở đáy** [HOM]:
  - Viên thuốc nền `surface-inverse`, padding 6, cách đáy 12 + safe-area.
  - Nút tròn 48 nền gray-700, icon 20 `icon-inverse`. Nút đang chọn có nền trắng, icon `icon-default`.
  - Nội dung trang chừa 88px ở đáy để dock không che.
- Tiêu đề trang nằm trong nội dung.

### 6.3 Khung khu quản trị [REF]

> **Thay bởi DS2-02, DS2-12** (chung sidebar tối, menu "Dashboard" + nhóm "Danh mục") và **DS2-24** (thanh trên, mục 6.5). Phần dưới giữ làm hồ sơ.

- Cùng top nav. Vùng tab thay bằng nhãn `Quản trị` (tag `bg-highlight`), bên phải có nút Secondary Gray S "Về khu người dùng".
- **Menu trái**: rộng 240 (ref dùng 280; menu đồ án ngắn nên thu lại), nền `surface-default`, viền phải `border-subtlest`, padding 12. Mục cao 40, bo 8, icon 20 + chữ `type-body`, cách nhau 2.
  - Hover: `bg-item-hover`.
  - Đang chọn: `bg-item-selected`, chữ `text-selected font-medium`, icon `icon-brand`.
  - Nhóm mục có nhãn `type-footnote font-medium text-subtlest`.
- Nội dung: padding 24 (≥ 1280: 32), không giới hạn bề rộng để bảng dùng hết chỗ.
- Mobile: menu trái thành drawer trái, mở bằng nút `Menu` trên thanh trên.

### 6.4 Lưới và khoảng cách trang

| Thuộc tính | ≥ 1024 | 768–1023 | < 768 |
|---|---|---|---|
| Padding ngang trang | 32 (≥ 1280: tự căn giữa container 1216) | 24 | 16 |
| Lưới | 12 cột, khoảng cách 24 | 8 cột, khoảng cách 16 | 4 cột, khoảng cách 16 |
| Khoảng cách giữa các khối dọc | 24; giữa các nhóm có tiêu đề L2: 32 [v2.1] | 16; nhóm L2: 24 | 16; nhóm L2: 24 |
| Thanh trên → page header [v2.1] | 32 | 32 | — (mobile: page header nằm trong nội dung, cách thanh trên 16) |
| Padding trong card | 24 | 24 | 16 |

Tổ hợp hay dùng ở desktop: 8 + 4 (nội dung + cột phụ), 7 + 5 (ảnh + kết quả), 4 + 4 + 4 (lưới thẻ), 12 (bảng). Cột biểu mẫu tối đa 720 [ĐATN]. Modal biểu mẫu rộng 520 [REF].

### 6.5 Thanh trên, page header, vị trí nút [v2.1]

Thay 6.5 của v2 và dòng "Thanh trên vùng nội dung" ở `docs/ui_v2_migration.md` mục 1.3 (DS2-24, Dương chốt 30/11).

**Thanh trên vùng nội dung (≥ 768):**

- Cao **64** (`--size-topbar`), nền `surface`, viền dưới `border-subtlest`, dính trên cùng. (v2: cao 56, nền canvas, không viền.)
- Trái: breadcrumb `type-body` (7.18), **chỉ có** ở màn chi tiết và khu quản trị. Ví dụ "Lịch sử tra cứu › Chi tiết tra cứu", "Bệnh cây hay gặp › Thông tin bệnh".
- Phải: nút đổi ngôn ngữ (7.20, thêm 01/12, DS2-30), chuông, rồi menu tài khoản, như v2.
- Dưới 768 giữ thanh trên tối 56 của mobile (6.2) và dock.

**Sidebar (sửa phần khung của DS2-02):** `<aside>` là cột kéo hết chiều cao trang (`self-stretch`, nền `surface-inverse`); phần nội dung bên trong mới là `sticky top-0 h-dvh`. Khi dùng thật, sidebar v2 vẫn phủ khung nhìn lúc cuộn; cách này để nền tối liền khi chụp cả trang.

**Page header:**

- Cách thanh trên **32**, cách khối đầu tiên 24.
- Trái: nút quay lại 40 × 40 (Tertiary Gray, `ArrowLeft`, chỉ ở màn chi tiết), tiêu đề `type-page-title` (L1), mô tả `type-body text-fg-subtle` (tuỳ chọn). Breadcrumb chuyển lên thanh trên.
- Phải: nhóm nút cách nhau 8, **căn giữa theo chiều dọc** với khối tiêu đề; nút cỡ L (40) để cao bằng nút quay lại. Tối đa 1 Primary, đứng ngoài cùng bên phải.
- Mobile (< 768): nhóm nút xuống dòng dưới tiêu đề.

**Nút đặt ở đâu:**

| Loại màn | Nút |
|---|---|
| Danh sách (cây trồng, danh mục bệnh, loại cây) | Một nút Primary ở page header bên phải ("Thêm cây", "Thêm bệnh", "Thêm loại cây") |
| Danh sách có thao tác trên dữ liệu ("Chọn" ở lịch sử) | Nút nằm cuối hàng công cụ trong card, không ở page header |
| **Chi tiết** (kết quả chẩn đoán, chi tiết tra cứu, chi tiết cây, thông tin bệnh) | **Không đặt nút ở page header.** Nút nằm cuối card kết quả hoặc card thông tin ở cột phải: Primary L rộng hết, rồi hàng nút phụ chia đôi (khung nút hẹp hơn 384 thì xếp dọc để chữ không tràn). Cột phải dính khi cuộn (cách thanh trên 24) **chỉ khi cả cột vừa khung nhìn**; cao hơn thì cuộn cùng trang để phần cuối cột không bị che (Dương chốt 30/11, R2a). Dưới 768 giữ cách của v2: Primary L rộng hết dính đáy ngay trên dock; nút phụ nằm trong card |
| Biểu mẫu | Footer của card biểu mẫu, căn phải |

Điểm này **thay DS2-10 và M4** (trước đó hàng nút của màn kết quả nằm ở page header).

### 6.6 Khuôn trang

| Khuôn | Bố cục desktop | Màn dùng |
|---|---|---|
| **Tổng quan** | Trang chủ: khối hero + các khối có tiêu đề L2 (DS2-21, mục 8). Dashboard: page header + các nhóm có tiêu đề L2, mỗi nhóm một lưới card (4 cột, 8 + 4) | Trang chủ, Dashboard |
| **Danh sách** | Page header + card chứa toolbar (tìm, lọc) + bảng hoặc lưới thẻ + phân trang | Lịch sử tra cứu, Thư viện bệnh, Cây trồng của tôi, Thông báo, danh mục quản trị |
| **Chi tiết** | Thanh trên có breadcrumb; page header có nút quay lại, không có nút hành động; 8 (nội dung) / 4 (thông tin + hành động, dính khi cuộn), hoặc 7 / 5 ở màn kết quả | Kết quả chẩn đoán, chi tiết lượt tra cứu, chi tiết bệnh, chi tiết cây |
| **Tác vụ** | Page header + 8 (vùng làm việc, các bước đánh số) / 4 (hướng dẫn) | Chẩn đoán (chọn cây, tải ảnh, chỉnh ảnh) |
| **Biểu mẫu** | Page header + 1 card tối đa 720, footer hành động căn phải | Thêm/sửa cây, thêm/sửa bệnh, hồ sơ |
| **Xác thực** | Nền canvas, card 440 giữa màn, bo 16, padding 32 | Đăng nhập, đăng ký |
| **Chụp ảnh** | Toàn màn nền đen, không sidebar, không thanh trên, không dock | Camera (giữ như bản cũ) |

---

## 7. Component

Mỗi component ghi: cấu tạo, kích thước, trạng thái, và token dùng cho từng phần. Component shadcn có sẵn trong repo dựng trên `@base-ui/react` (không phải Radix); xem file trong `components/ui/` trước khi dùng.

### 7.1 Button [REF→]

Có 7 kiểu × 3 cỡ × 3 dạng (chữ / chữ + icon / chỉ icon). Mọi kiểu có bản Negative cho hành động phủ định. Cỡ xem mục 4.3.

| Kiểu | Nghỉ | Hover | Nhấn | Vô hiệu |
|---|---|---|---|---|
| **Primary** | `bg-brand-bold` · `text-inverse` · `elevation-button-primary` | `bg-brand-bold-hover` | `bg-brand-bold-pressed` + `focus-brand` | `bg-brand-bold-disabled` · `text-inverse` |
| **Secondary Brand** | `bg-brand-subtle` · `text-brand` | `bg-brand-subtle-hover` | `bg-brand-subtle-pressed` + `focus-brand` | `bg-disabled` · `text-disabled` |
| **Secondary Gray** (DS3-14 từ 10/12) | `bg-accent-bold` · `text-on-accent` (trên nền trang: `bg-surface` · `text-control`) | `bg-accent-bold-hover` | `bg-accent-bold-pressed` + `focus-neutral` | `bg-disabled` · `text-disabled` |
| **Tertiary Brand** | `surface-default` · viền `border-brand` · `text-brand` | viền `border-brand-hover` · `text-brand-hover` | + `focus-brand` | viền `border-disabled` · `text-disabled` |
| **Tertiary Gray** | `surface-default` · viền `border-default` · `text-control` · `elevation-button-default` | `bg-neutral` | `bg-neutral-hover` + `focus-neutral` | viền `border-disabled` · `text-disabled` |
| **Text** | trong suốt · `text-control` | `bg-neutral-subtle-hover` | `bg-neutral-subtle-pressed` | `text-disabled` |
| **Link** | trong suốt · `text-brand` · padding ngang 8 | `bg-neutral-subtle-hover` | `bg-neutral-subtle-pressed` | `text-disabled` |
| **Primary Negative** | `bg-danger-bold` · `text-inverse` | `bg-danger-bold-hover` | `bg-danger-bold-pressed` + `focus-danger` | `bg-brand-bold-disabled` |
| **Secondary Negative** | `bg-danger-subtle` · `text-danger` | `bg-danger-subtle-hover` | `bg-danger-subtle-pressed` + `focus-danger` | `bg-disabled` · `text-disabled` |
| **Tertiary Negative** | `surface-default` · viền `border-danger` · `text-danger` | viền `border-danger-hover` | + `focus-danger` | viền `border-disabled` · `text-disabled` |

- Focus bằng bàn phím dùng cùng vòng focus của trạng thái nhấn.
- Kiểu "Primary trên nền tối" thêm ở R1 cho hero tối của trang chủ đã **xoá ở R3** (1/12): trang chủ chốt hướng A, hero nền trắng, không màn nào dùng.
- **Đang xử lý:** spinner 16 thay icon trái (nút chỉ có chữ thì thêm spinner vào trái). Giữ chữ, đặt `aria-busy`, chặn bấm lặp, bề rộng không đổi.
- **Nút có menu** (Button dropdown): nút chính + phần `ChevronDown` tách bằng vạch 1px màu chữ 30%. Chỉ dùng khi có ≥ 2 hành động cùng nhóm.
- Hành động huỷ hoặc quay lại đặt cạnh Primary dùng Secondary Gray. Nút xoá trong dòng bảng dùng icon-only Text cỡ S hoặc M với `Trash2`, có tooltip và `aria-label`.

### 7.2 Input, Textarea, Select, Date, Search [REF→]

- **Cấu tạo:**
  - Nhãn `type-body font-medium text-subtle`. Trường bắt buộc có dấu `*` màu `text-danger` sau nhãn.
  - Cách 4: ô nhập.
  - Cách 4: dòng gợi ý hoặc lỗi `type-footnote` (`text-subtlest` hoặc `text-danger`).
- **Ô nhập:**
  - Cao 32 (M) hoặc 40 (L). L dùng cho biểu mẫu đăng nhập và mọi ô nhập trên mobile.
  - Bo 8, nền `bg-field`, viền `border-default`, padding ngang 12, chữ `type-body`.
  - Icon đầu/cuối 16 (M) hoặc 20 (L), màu `icon-subtle`.

| Trạng thái | Viền | Nền | Khác |
|---|---|---|---|
| Nghỉ | `border-default` | `bg-field` | |
| Hover | `border-focus` | | |
| Focus | `border-focus` | | `focus-brand` |
| Lỗi | `border-danger` | | Focus thì dùng `focus-danger`. Dòng lỗi dưới ô |
| Vô hiệu | `border-disabled` | `bg-field-disabled` | Chữ `text-disabled`, con trỏ `not-allowed` |
| Chỉ đọc | `border-subtlest` | `surface-subtle` | |

- **Textarea:** bo 8, padding 8 12, tối thiểu 3 dòng, có bộ đếm ký tự `type-footnote` ở góc phải dưới khi có giới hạn.
- **Select:** giống input, `ChevronDown` 16 `icon-subtle` bên phải, mở panel dropdown (7.4). Có nhãn ngoài (biểu mẫu) hoặc nhãn trong ô ("Loại cây: Tất cả") khi đặt trong toolbar.
- **Date → `DateField`** [v2.1] (DS2-28, Dương chốt 30/11; thay `input type="date"` hiện trực tiếp vì ô gốc định dạng theo ngôn ngữ trình duyệt, vd Firefox tiếng Anh hiện `mm/dd/yyyy`, trái 9.2). Không thêm thư viện. `components/ds/date-field.tsx` gồm:
  - ô chữ có mặt nạ `dd/mm/yyyy` (tự chèn `/`, kiểm ngày có thật, lỗi dưới ô như các ô nhập khác), giữ `min`/`max` như ô gốc;
  - nút icon `Calendar` cuối ô (có `aria-label`, tooltip), gọi `showPicker()` của một `input type="date"` ẩn để vẫn có lịch của trình duyệt; chọn xong thì ghi lại vào ô dạng `dd/mm/yyyy`.
  - Giá trị ra ngoài vẫn là `yyyy-MM-dd` như hiện nay (API không đổi).
  - Áp cho mọi ô ngày: "Từ ngày", "Đến ngày" của `history` S1 và dashboard "Tuỳ chọn"; ngày trong form cây và ngày ghi chú của `my_plants`.
  - Khoảng ngày gồm 2 ô "Từ ngày", "Đến ngày" đặt cạnh nhau, cách 8 (OQ-42).
- **Giờ → `TimeField`** [ĐATN] (DS2-32, 01/12): cùng cách với `DateField` vì ô `input type="time"` gốc hiện theo ngôn ngữ trình duyệt (có máy hiện 12 giờ AM/PM). `components/ds/time-field.tsx`: ô chữ có mặt nạ `hh:mm` 24 giờ ở cả hai ngôn ngữ (tự chèn `:`, kiểm 00:00–23:59, lỗi "Giờ không hợp lệ" dưới ô), nút icon `Clock` cuối ô gọi `showPicker()` của một `input type="time"` ẩn. Giá trị ra ngoài là `HH:mm` hoặc `""`. Bản có nhãn: `TimeTextField` trong `components/ds/field.tsx`. Ngày và giờ của cùng một thời điểm đặt cạnh nhau cách 8, căn đầu ô; dưới 640 xếp dọc. Dùng ở "Đặt lịch nhắc" của `my_plants`.
- **Search:** icon `Search` 16 ở đầu, nút xoá `X` hiện khi có chữ, rộng 320 trong toolbar (mobile: rộng hết). Chờ 300 ms sau phím cuối mới tìm.
- Mật khẩu: nút `Eye` / `EyeOff` cuối ô, có `aria-label`.

### 7.3 Checkbox, Radio, Switch [REF]

| | Kích thước | Tắt | Bật | Vô hiệu |
|---|---|---|---|---|
| Checkbox | 16 × 16, bo 4 | viền `border-subtle`, nền trắng; hover viền `border-focus` | nền `bg-control-on`, dấu tích trắng nét 2 | nền `bg-disabled`, viền `border-disabled` |
| Radio | 16 tròn | như checkbox | viền 5px `bg-control-on`, lõi trắng | như checkbox |
| Switch | **luôn 40 × 22** | nền `bg-control-off`, núm trắng 18 | nền `bg-control-on`, núm sang phải | độ mờ 50% |

- Nhãn đặt bên phải, cách 8, cả nhãn bấm được.
- Switch không có icon, không có bản nhỏ [REF].
- Trạng thái "chọn một phần" (indeterminate) của checkbox: gạch ngang trắng trên nền `bg-control-on`.

### 7.4 Dropdown menu và panel lựa chọn [REF]

- **Panel:**
  - Nền `surface-overlay`, viền `border-subtlest`, bo 8, padding 4, `elevation-overlay`.
  - Cách control kích hoạt 4. Rộng tối thiểu bằng control, thường 200–320.
  - Cao tối đa 8 mục (khoảng 272), quá thì cuộn.
- **Mục:**
  - Cao 32, padding ngang 8, bo 6. Icon đầu 16 hoặc avatar 20, cách chữ 8, chữ `type-body`.
  - Mục 2 dòng (tên + mô tả): cao 52, mô tả `type-footnote text-subtlest`.

| Trạng thái mục | Trình bày |
|---|---|
| Nghỉ | trong suốt |
| Hover hoặc focus bàn phím | `bg-item-hover` |
| Đang chọn (chọn một) | `bg-item-selected`, chữ `font-medium`, dấu `Check` 16 `icon-brand` ở cuối |
| Đang chọn (chọn nhiều) | checkbox đầu dòng ở trạng thái bật |
| Vô hiệu | chữ `text-disabled` |
| Hành động nguy hiểm | chữ và icon `text-danger` |

- Nhóm mục cách nhau bằng divider 1px `border-subtlest`, có nhãn nhóm `type-footnote font-medium text-subtlest` (padding 8 8 4).
- Danh sách dài hơn 10 mục: có ô tìm ở đầu panel.
- Phím: mũi tên lên/xuống, Enter chọn, Esc đóng và trả focus về control.

### 7.5 Tooltip [REF]

- **Mặc định (tối):**
  - Nền `surface-inverse`, chữ `text-inverse` `type-body`, padding 8 12, bo 8, `elevation-overlay`.
  - Rộng tối đa 320. Mũi tên 8 × 4, tuỳ chọn. Cách phần tử 8.
- **Giàu nội dung:**
  - Tiêu đề `type-body font-medium`, mô tả `type-body`.
  - Có thể kèm phím tắt: chip `type-footnote` bo 4, nền trắng 10% trên nền tối.
- **Sáng:** nền `surface-overlay`, chữ `text-default`, mô tả `text-subtle`. Chỉ dùng khi tooltip nằm trên nền tối.
- Hiện sau 300 ms rê chuột hoặc ngay khi focus bàn phím. Ẩn khi rời chuột hoặc khi nhấn Esc.
- **Bắt buộc** cho mọi icon button. Không đặt nội dung bắt buộc phải đọc vào tooltip.

### 7.6 Tag, trạng thái, badge

| Loại | Kích thước | Trình bày | Dùng |
|---|---|---|---|
| **Status tag** | cao 24, padding 0 8, bo full | chấm 6 + chữ `type-footnote font-medium`, màu theo tone (2.4) | Trạng thái sức khoẻ, kết quả, mức nguy hại |
| **Tag trung tính** | cao 24, padding 0 8, bo 6 | nền `bg-neutral`, chữ `text-subtle` `type-footnote font-medium` | Loại cây, nhãn phụ |
| **Tag nổi bật** | như tag trung tính | nền `bg-highlight`, chữ `text-default` | "Đang phổ biến". Tối đa 1 loại tag nổi bật trên mỗi màn |
| **Badge đếm** | cao 16, tối thiểu 16, padding 0 4, bo full | nền `bg-indicator-danger`, chữ trắng `type-badge` | Số thông báo chưa đọc. Quá 99 thì ghi "99+" |
| **Chấm** | 8 tròn | `bg-indicator-*` | Có cập nhật mới, không kèm số |

- Không viết hoa toàn bộ chữ trong tag.
- Không ghép nhiều thông tin bằng dấu chấm giữa thành một chuỗi chữ khi có thể dùng tag riêng. Riêng dòng meta ("Cà chua · 23:23, 24/11/2026") thì vẫn dùng dấu `·`.

### 7.7 Chip lọc, segmented, tabs

- **Chip** [v2.1] (DS2-25, Dương chốt 30/11; thay trạng thái đang chọn của v2):
  - Bo full, `aria-pressed`. Quá 6 chip thì dùng chip sổ `FilterChipSelect` (DS2-19).
  - Hai cỡ: **chip lọc** (hàng công cụ) cao 32, padding 0 12; **chip lựa chọn** (chọn bắt buộc trong form: loại cây ở chẩn đoán, form cây, form bệnh) cao **40**, padding 0 16. Cùng cách tô.

  | Trạng thái | Trình bày |
  |---|---|
  | Nghỉ | Nền `surface`, viền `border-default`, chữ `text-fg-control` 14 weight 500. Có thể kèm số đếm `type-footnote text-fg-subtlest` |
  | Hover | Nền `bg-item-hover`, viền `border-strong` |
  | **Đang chọn** | **Nền `bg-chip-selected` (olive-400, màu logo), viền `border-chip-selected` (olive-600), chữ `text-fg-strong` weight 600, icon `Check` 16 đứng đầu** (v2: nền olive-100) |
  | Đang chọn + hover | Nền `bg-chip-selected-hover` (olive-300) |
  | Focus | `focus-brand` |
  | Vô hiệu | Như v2: viền `border-disabled`, chữ `text-disabled` |
  | Lỗi (nhóm bắt buộc chưa chọn) | Viền `border-danger` (prop `invalid`, như v2) |

  - Chip sổ `FilterChipSelect` khi đã chọn tô như chip đang chọn.
  - Chip trên nền tối (thêm ở R1 cho hero trang chủ) đã **xoá ở R3** (1/12) cùng token `border-inverse`, vì trang chủ bỏ khối chọn loại cây.
  - `bg-item-selected` (olive-100) **vẫn giữ** cho dòng bảng, mục menu, mục dropdown và trang hiện tại của phân trang. Chỉ chip đổi.
- **Segmented** (2–4 lựa chọn loại trừ nhau, ví dụ dạng kết quả):
  - Rãnh `bg-neutral`, bo 8, padding 2.
  - Mục cao 28, bo 6, chữ `text-subtle font-medium`.
  - Mục đang chọn: nền trắng, chữ `text-default`, `elevation-button-default`.
  - Dùng `role="radiogroup"`.
- **Tabs gạch chân** (chuyển nội dung trong cùng trang, ví dụ Tổng quan / Nhật ký / Nhắc việc của một cây):
  - Cao 40, chữ `type-body font-medium text-subtle`, cách nhau 24.
  - Tab đang chọn: chữ `text-default`, gạch dưới 2px màu `bg-brand-bold`.
  - Hàng tab có viền dưới `border-subtlest`.

### 7.8 Card [REF→, v2.1]

- **Khung** (DS2-23): nền `surface-default`, viền `border-card`, bo 12, padding 24 (mobile 16), bóng `elevation-card` (`rounded-xl border border-line-card bg-surface shadow-card`). v2: viền `border-subtlest`, không bóng.
- **Header** (tuỳ chọn), cách thân 16:
  - Trái: tiêu đề theo cấp (3.3): **L2 `type-section`** cho card đứng riêng trên trang, **L3 `type-subsection`** cho card nằm trong một nhóm có tiêu đề L2. Mô tả `type-body text-fg-subtle`, cách tiêu đề 4.
  - Phải: một hành động. Có thể là link "Xem tất cả" kèm `ArrowRight` 16, nút Secondary Gray S, hoặc `ChevronRight`.
- **Khoảng cách trong card:**
  - Giữa các phần trong card: 20. Hai phần cách nhau bằng đường kẻ `border-subtlest`: 16 trên và dưới đường.
  - Card có bảng: phần trên padding 20 24, bảng sát mép card.
  - Mục danh sách trong card: padding dọc 12–16, chia bằng `border-subtlest`.
  - Khối phụ **trong** card (hộp độ tin cậy, nhóm thông tin): nền `surface-subtle`, viền `border-subtlest`, bo 8, padding 16.
- Footer (tuỳ chọn): hành động căn phải, cách thân 24. Không kẻ viền trên.
- **Card bấm được:** cả card là link. Hover đổi bóng sang `elevation-raised` và viền sang `border-strong`. Focus dùng `focus-brand`.
- **Card đang chọn:** viền `border-selected`, nền `bg-brand-subtlest`.
- **Card nổi bật** (mỗi màn tối đa 1), hai kiểu:
  - **A. Dải đầu theo tone** (card kết quả chẩn đoán): dải cao 48 trên cùng card, nền `bg-*-subtlest` theo tone của dạng kết quả (2.4), viền dưới `border-subtlest`; trong dải là icon 20 màu `icon-*`, tên dạng kết quả weight 600 màu `text-*` của tone, bên phải chú thích `text-fg-subtlest`.
  - **B. Viền nhấn** (bước đang cần làm ở chẩn đoán): viền 1.5 px `border-chip-selected` (olive-600) cộng vòng `elevation-card-highlight` (`0 0 0 4px` olive-100).
- **Card trong modal:** padding 20, cách nhau 8 [REF].
- **Thẻ có ảnh** (thẻ bệnh, thẻ cây):
  - Card padding 12; ảnh 16:9 bo 8 trên cùng. Tag đặt góc trái trên ảnh, cách mép 12.
  - Phần chữ lùi vào 4, các dòng cách nhau 6–8.
  - **Thẻ bệnh** (`tile`): tên L3 `type-subsection` tối đa 2 dòng; loại cây `type-body text-fg-subtlest`; mô tả `type-body text-fg-subtle` tối đa 2 dòng; `SeverityPill` cuối thẻ, ghim đáy để các thẻ cùng hàng thẳng nhau.
  - **Thẻ cây:** tên cây L2 `type-section`; meta `type-body text-fg-subtlest` "{loại cây} · Chẩn đoán gần nhất: {dd/MM/yyyy}"; tag tình trạng trên ảnh.

### 7.9 Info row [REF→, v2.1]

Hiển thị cặp nhãn – giá trị trong màn chi tiết.

- Cao tối thiểu 44. Nhãn bên trái `type-body text-fg-subtlest` rộng 150 (mobile, hoặc cột hẹp có prop `stacked`: nhãn nằm trên giá trị). Giá trị bên phải `type-body font-medium text-fg`.
- Các dòng chia nhau bằng đường `border-subtlest` (v2: không kẻ).
- Số liệu dạng info row (vd "Chất lượng mô hình" ở dashboard): nhãn trái, số phải `font-semibold tabular-nums`.

### 7.10 Bảng và danh sách [REF→, v2.1]

**Bảng** (DS2-27, Dương chốt 30/11):

- **Khung:** viền `border-card` (bảng đứng riêng) hoặc sát mép card (`framed={false}`), bo 12, `overflow: hidden`.
- **Header:** cao 48, nền `surface-sunken`, chữ **14/22 weight 600 `text-fg-control`** (v2: 46, weight 500, `text-fg-subtle`).
- **Dòng:**
  - Chỉ chữ: cao 52. Có ảnh: cao **72**, ảnh 48 bo 8. Padding ngang 16.
  - Ô chính: tên `type-title` + meta `type-body text-fg-subtlest`.
  - Viền trên 1px `border-subtlest`. Dòng cao bằng nhau, các cột thẳng hàng.
- **Căn cột: mỗi cột khai báo `align` một lần, dùng chung cho `TableHead` và `TableCell`.** Không căn riêng từng ô. Màn hình khai báo mảng cột `{ key, header, align, width }` rồi vẽ cả header lẫn ô từ mảng này (`components/ui/table.tsx` thêm prop `align` ở R1).

  | Loại dữ liệu | Căn |
  |---|---|
  | Chữ dài (tên, mô tả, mã lớp), ngày giờ | Trái |
  | Tag trạng thái, mức độ, %, số đếm ngắn, cờ "Nổi bật" | **Giữa** (Dương chốt 30/11; ref căn phải cho số) |
  | Hành động | Phải. Tiêu đề cột là `sr-only` "Thao tác" |

- **Mỗi cột một loại thông tin.** Không gộp hai tag khác nghĩa vào một cột.
- **Hàng nhóm** ("Hôm nay", "7 ngày qua"): cao 40, nền `surface-subtle`, chữ 14 weight 600 `text-fg-subtle`.
- **Trạng thái dòng:** hover `bg-item-hover`. Đang chọn `bg-item-selected`. Dòng bấm được có con trỏ `pointer`.
- **Cột hành động:** cuối dòng, icon button S hoặc M, có tooltip. Có thể hiện rõ hơn khi hover, nhưng **luôn** truy cập được bằng bàn phím và trên màn cảm ứng.
- **Chọn nhiều:** cột checkbox đầu bảng. Phía trên bảng có hàng "Đã chọn {n}" cùng các hành động hàng loạt (OQ-44; ref ghi "{n}/{tổng}").
- Bảng rộng hơn màn hình thì cuộn ngang trong khung của nó. Trên mobile, bảng chuyển thành danh sách thẻ.

**Danh sách** (danh sách lịch sử, thông báo):

- Mỗi mục: padding 16 0. Mục cách nhau bằng đường 1px `border-subtlest`. **Không dùng nét đứt.**
- Cả mục bấm được thì hover `bg-item-hover`, bo 8, viền âm để không lệch hàng.

**Phân trang:**

- Gồm nút Tertiary Gray icon-only M (`ChevronLeft`, `ChevronRight`) và số trang dạng nút Text M.
- Trang hiện tại có nền `bg-item-selected`, chữ `font-medium` (giữ như v2; không dùng `bg-chip-selected`).
- Bên trái là "Hiển thị {a}–{b} trên {tổng}" `type-body text-fg-subtle` [v2.1].
- Danh sách cuộn dài dùng nút Secondary Gray "Xem thêm" (giữ theo OQ-37).

### 7.11 Modal, alert dialog, drawer, sheet [REF]

| | Rộng | Bo | Padding | Ghi chú |
|---|---|---|---|---|
| Modal nhập liệu | 520 | 16 | 24, các khối cách 24 | Header: tiêu đề `type-title` + mô tả 1 câu + nút đóng `X` (Text, M). Không kẻ viền dưới header và trên footer |
| Modal nội dung | ~880 | 16 | 24 | Bên trong dùng card trắng bo 12. Chia 2 vùng nội dung bằng 1 divider `border-subtlest` |
| Alert dialog (xác nhận) | 440 | 16 | 24 | Tiêu đề `type-title text-strong`, mô tả `type-body text-subtle`, footer: Secondary Gray "Huỷ" + Primary hoặc Primary Negative |
| Drawer phải | 760 | 16 ở cạnh trái | 24 | Header cao 64, tiêu đề L2 `type-section` (R3; v2 `type-h4`). Footer hành động căn phải |
| Sheet (mobile) | rộng hết | 16 ở 2 góc trên | 16 + safe-area | Thay cho modal và alert dialog khi < 768. Có thanh nắm 32 × 4 |

- Nền mờ `overlay-backdrop`. Lớp nổi dùng `elevation-overlay`.
- Mở thì đưa focus vào phần tử đầu tiên. Esc hoặc nút đóng thì trả focus về nút đã mở.

### 7.12 Alert trong trang [REF]

- **Khung:** padding 12 16, bo 8, nền theo tone `bg-*-subtlest`, không viền.
- **Nội dung:**
  - Icon 20 màu `icon-*` của tone.
  - Tiêu đề `type-body font-medium` màu `text-*` của tone.
  - Mô tả `type-body text-default`.
- Hành động: link hoặc nút S ở cuối. Nút đóng `X` là tuỳ chọn.
- **Alert gọn:** 1 dòng, cao 40, đặt trên bảng hoặc biểu mẫu.
- **Mất mạng:** alert `warning` cố định dưới top nav, kèm "Cập nhật lần cuối lúc HH:mm". Dữ liệu đã tải vẫn hiển thị.

### 7.13 Thông báo nổi (toast) [REF]

- **Toast có tone:**
  - Rộng 320 (tối đa 400), padding 12 16, bo 8, nền `bg-*-subtlest` theo tone, `elevation-overlay`.
  - Icon 20 tone ở đầu. Tiêu đề `type-body font-medium` màu tone, mô tả `type-body`.
  - Nút đóng `X` 16 ở góc phải.
- **Toast trung tính** (kết quả thao tác):
  - Nền `surface-overlay`.
  - Icon đặt trong ô tròn 32 nền `bg-*-subtlest`. Tiêu đề `type-body font-medium`, mô tả `type-body text-subtle`.
- Vị trí: góc trên phải, cách top nav 16 và cách mép 24 (desktop). Trên mobile đặt giữa trên.
- Tối đa 3 toast cùng lúc, toast mới ở trên.
- Thời gian tự ẩn:
  - Thường: 4 giây.
  - Có nút hành động (ví dụ "Hoàn tác"): 5 giây (BR-08 history).
  - Lỗi: không tự ẩn.
- Đặt `role="status"`; lỗi dùng `role="alert"`.

### 7.14 Trạng thái rỗng [REF]

- **Bố cục** (căn giữa, padding 48 trong card):
  - Minh hoạ 120 (5.2).
  - Cách 16: tiêu đề `type-title`.
  - Cách 4: mô tả `type-body text-subtle`, rộng tối đa 360.
  - Cách 16: một hành động. Dùng Primary M nếu đây là việc chính của màn, Secondary Gray nếu là việc phụ.
- **Biến thể nhỏ:** minh hoạ 80, padding 24, dùng trong card phụ.
- **Biến thể cả trang:** minh hoạ 160, dùng cho 404, lỗi, mất mạng.
- Câu chữ lấy từ phần ngoại lệ trong specs của từng feature. Không tự viết lại.

### 7.15 Loading [REF→]

| Loại | Quy cách | Dùng khi |
|---|---|---|
| Spinner tròn | Vành nền olive-100, cung olive-600 dài 25%, nét bằng cỡ ÷ 8. Cỡ 16 / 20 / 32 / 48. Quay 0.8s/vòng | Tải một khối (32), tải cả trang lần đầu (48) |
| Spinner trong nút | `currentColor`, vành nền `currentColor` 25% | Nút đang xử lý |
| Thanh tiến trình | Cao 4, bo full, rãnh gray-200, phần chạy `bg-control-on`. Không biết tiến độ thì một đoạn 30% chạy lặp | Tải ảnh lên, đang phân tích |
| Skeleton | `bg-skeleton`, bo theo hình nội dung, nhấp nháy độ mờ 1.4s | Danh sách, card đang tải. **Ưu tiên** hơn spinner |

- Không dùng spinner che cả màn.
- Không hiện phần trăm giả.
- `prefers-reduced-motion`: dừng quay và nhấp nháy, giữ hình tĩnh.

### 7.16 Thanh độ tin cậy và tiến độ [HOM, v2.1]

- Cao 8, bo full, rãnh gray-200.
- Phần đầy dùng `--stripe-brand` (sọc chéo olive-400/olive-300). Đây là chỗ duy nhất còn dùng sọc của bản homai.
- Số làm tròn **xuống** đến số nguyên ở mọi chỗ (thanh, danh sách, bảng), để lượt dưới ngưỡng (vd 0,895 với ngưỡng 0,9) không hiện "90%" (sửa ở R2a: thanh trước đó làm tròn thường).
- **Card kết quả** [v2.1]: hộp độ tin cậy là khối phụ trong card (7.8: `surface-subtle`, viền `border-subtlest`, bo 8, padding 16): nhãn "Độ tin cậy" `type-body font-medium` bên trái, số `type-h3 font-semibold` (24/32 · 600) kèm `%` bên phải, thanh ở dưới.
- **Bảng lịch sử:** số `type-title font-semibold tabular-nums`, căn giữa (7.10). **Danh sách thẻ:** số `type-body font-medium` như v2.
- Luôn có số đi kèm. Đặt `role="meter"` cùng `aria-valuenow`.
- Thanh mảnh của "Các khả năng khác": cao 6, phần đầy `bg-indicator-neutral` (gray-400), không sọc [v2.1].

### 7.17 Vùng tải ảnh [ĐATN, v2.1]

- **Khung:** viền nét đứt 1.5 px `border-focus` (olive-600), nền `bg-brand-subtlest`, bo 12, padding 32, căn giữa [v2.1] (v2: viền `border-default`, nền `surface-subtle`; hình mẫu dùng olive-500, không có token Semantic nên lấy olive-600).
- **Nội dung:**
  - Minh hoạ `upload.png` 80 như bản v2 (DS 5.2; Dương chốt 1/12: không dùng icon trong ô tròn của hình mẫu); tắt minh hoạ thì icon `ImageUp` 24 `icon-subtle`.
  - Dòng "Kéo ảnh vào đây hoặc", rồi hai nút cạnh nhau **trong khung**: Primary L "Tải ảnh lên", Secondary Gray L "Chụp ảnh" (mở camera qua `lib/device/`).
  - Gợi ý "JPG, PNG, tối đa 10 MB" chuyển lên dưới tiêu đề bước (mô tả card), không nằm trong khung.
- **Đang kéo ảnh vào:** viền `border-brand`, nền `bg-brand-subtle`.
- **Lỗi:** viền `border-danger`, dòng lỗi đúng câu trong specs.
- Vùng tải ảnh **không khoá** khi chưa chọn loại cây (DS2-26, phương án b); kiểm tra loại cây vẫn ở lúc bấm "Tiếp tục".
- Mobile (< 768) không có khung kéo thả: "Chụp ảnh" Primary L, "Tải ảnh lên" Secondary Gray L, rộng hết (DS2-15).

### 7.18 Avatar, breadcrumb, KPI

- **Avatar:** tròn, cỡ 24 / 32 / 40 / 48. Chưa có ảnh thì hiện chữ cái đầu `font-medium` trên nền gray-600, chữ trắng.
- **Breadcrumb** [v2.1]: đặt ở thanh trên (6.5), `type-body`. Mục trước là link `text-fg-subtlest`, hover `text-fg`. Mục hiện tại `text-fg font-medium`. Ngăn cách bằng `ChevronRight` 16 `icon-subtle`. (v2: `type-footnote`, trong page header.)
- **KPI trong card** [v2.1]: 4 card cùng cấu trúc, căn đỉnh để số nằm cùng một hàng.
  - Nhãn `type-body font-medium text-fg-subtle`.
  - Số `type-h2 font-semibold` kèm đơn vị `type-body text-fg-subtlest` cách 4, căn đáy.
  - So sánh kỳ trước (chỉ chỉ số có kỳ trước, vd "Người dùng mới"): tag tone tăng hoặc giảm; kỳ trước bằng 0 thì thay bằng `type-footnote text-fg-subtlest` "Kỳ trước: {n}" (OQ-61).
  - v2.1 không có số hero (`type-h0 font-light` và prop `hero` của `Kpi` đã xoá ở R3).

### 7.19 Biểu đồ [ĐATN, v2.1]

- Vẽ bằng SVG như đã chốt ở `design/screens/dashboard.md` (nhãn nguồn cũ; nay là `../screens/dashboard.md`; TD-34, không thêm thư viện).
- **Card biểu đồ:**
  - Header: tiêu đề card L3 (`type-subsection`); chú thích đơn vị `type-footnote text-fg-subtlest` dưới tiêu đề (tuỳ chọn); link bên phải.
  - Không vẽ tiêu đề bên trong SVG. Vùng biểu đồ nối với tiêu đề card bằng `aria-labelledby`.
  - Thân: biểu đồ cao 220–240.
  - Chú giải dưới hoặc bên phải biểu đồ, mỗi dòng: chấm 10, tên, số, %.
- **Lưới và trục:**
  - Lưới ngang nét đứt `border-subtlest`, không lưới dọc.
  - Nhãn trục `type-footnote text-subtlest`.
- **Đường:** dày 2, màu `chart-1`, điểm tròn 6.
- **Cột:** bo trên 4, màu gray-200. Cột đang chọn dùng `--stripe-brand`.
- **Tooltip điểm dữ liệu:** dùng tooltip sáng (7.5).
- Mỗi biểu đồ kèm bảng dữ liệu cho trình đọc màn hình. **Bọc bảng trong `<div className="sr-only">`, không đặt `sr-only` lên `<table>`**: `<caption>` nằm ngoài hộp của bảng nên không bị ẩn và đè lên biểu đồ (lỗi v2 ở `ds/line-chart.tsx`, `ds/donut-chart.tsx`, `ds/bar-chart.tsx`, sửa ở R1).

### 7.20 Nút đổi ngôn ngữ [ĐATN] (DS2-30, sửa theo DS2-31, 01/12)

- Một nút bật/tắt, không dùng dropdown vì chỉ có hai ngôn ngữ (OQ-75 → OQ-81).
- **Nút hiện cờ và mã của ngôn ngữ đang dùng** (DS2-31, thay kiểu nhãn "English"/"Tiếng Việt" + icon `Languages` của DS2-30): đang tiếng Việt thì cờ Việt Nam + "VIE", đang tiếng Anh thì cờ Anh + "ENG". Bấm là đổi sang ngôn ngữ kia.
  - Cờ: `components/ds/flags.tsx` (`FlagVN`, `FlagGB`), SVG tự vẽ, khung 20 × 14, bo `rounded-xs`, viền `line-subtlest`, `aria-hidden`. Không dùng emoji cờ (Windows hiện thành hai chữ cái). Màu cờ là màu quốc kỳ: **ngoại lệ** của luật chỉ dùng token Semantic, như màu logo Google.
  - Mã: `type-body`, cách cờ 8.
  - Tooltip (7.5) và tên truy cập nói việc nút sẽ làm, viết bằng ngôn ngữ đang dùng: "Chuyển sang tiếng Anh" / "Switch to Vietnamese". Tên truy cập bắt đầu bằng mã đang hiện ("VIE, Chuyển sang tiếng Anh") để khớp chữ nhìn thấy.
- **Vị trí:**
  - Thanh trên vùng nội dung (≥ 768, mục 6.5): nút Tertiary Gray M, cờ + mã, bên trái chuông.
  - Dưới 768: một mục của menu tài khoản (7.4), sau "Hồ sơ", trước "Đăng xuất": cờ + mã bên trái, câu gợi ý ("Chuyển sang tiếng Anh") `type-body text-fg-subtlest` bên phải, vì menu không có tooltip. Thanh trên tối 56 không thêm nút.
  - Màn đăng nhập, đăng ký: nút Tertiary Gray M ở góc trên phải màn, ngoài card, cách mép 16 (< 768) hoặc 24 (≥ 768), cộng safe-area.
- **Hành vi:** bấm là đổi ngay, không tải lại trang, không toast, focus ở lại trên nút. Dữ liệu từ API tải lại theo ngôn ngữ mới; trong lúc tải giữ nội dung cũ, không hiện skeleton toàn trang.
- Mô tả màn và câu chữ: `../screens/i18n.md`.

---

## 8. Áp vào màn hình đồ án [v2.1]

Phần này đổi **cách trình bày**. Danh sách màn, nội dung, câu chữ và hành vi theo `../screens/<feature>.md` và specs; chi tiết từng màn (dữ liệu, trạng thái, câu chữ) ở đó. Bảng dưới là bố cục desktop bản 2.1, theo đề xuất `review_v2.1/UI_REVIEW_v2.1.md` mục 5 và các quyết định DS2-20 → DS2-29, P1 → P9 (mục 13). Bố cục v2 của từng màn nằm trong lịch sử git của file này. Hình mẫu: `review_v2.1/mockups/`.

| Màn (route) | Khuôn | Bố cục desktop 2.1 |
|---|---|---|
| Trang chủ (`/`) · `disease_library` S1 · hình `01-trang-chu-huong-A.png` | Tổng quan | **Hướng A** (DS2-21, chốt lại 1/12), ba hàng cách nhau 32: (1) **Hero** là card trắng bo 16, lưới 7 + 5: trái là tag nổi bật, câu chính `type-display` (thẻ `h1`), mô tả `type-body-lg text-fg-subtle`, nút Primary L "Chẩn đoán ngay" + Tertiary Gray L "Xem bệnh cây hay gặp", dòng số liệu `type-body text-fg-subtlest` có icon 16; phải là ảnh cây bo 12 phủ kín cột. **Không có** câu "Bạn đang trồng cây gì?", hàng chip loại cây và thẻ "Ví dụ kết quả" của hình 01 (Dương 1/12). (2) "Cách hoạt động": tiêu đề L2 + 3 card (ô số 40, tiêu đề L3, mô tả). (3) Tiêu đề L2 "Bệnh cây hay gặp" + link "Xem tất cả"; 4 thẻ `tile` một hàng (P6). Không có page header riêng |
| Chẩn đoán (`/diagnose`) · `diagnosis` S1 · hình `03-chan-doan.png` | Tác vụ | Page header: quay lại + L1 "Chẩn đoán" + mô tả. Lưới 8 + 4. Trái: **hai bước đánh số** (ô số 36 nền `surface-inverse`, chữ `text-fg-inverse` weight 600): card bước 1 "Loại cây" (tiêu đề L2, tag `danger` bo 6 "Bắt buộc", mô tả, chip lựa chọn 40 lùi thẳng hàng tiêu đề); **chưa chọn thì là card nổi bật kiểu B** (7.8); đã chọn thì ô số thành dấu tích nền `bg-chip-selected`, card về viền thường, góc phải "Đã chọn: {tên}". Card bước 2 "Tải ảnh lá cây": mô tả "JPG, PNG, tối đa 10 MB", vùng tải ảnh 7.17. **Bước 2 không khoá** (DS2-26, phương án b): vẫn chỉ kiểm tra loại cây khi bấm "Tiếp tục". Phải: card "Hướng dẫn chụp" (L2 + mô tả + đường chia; 4 mục: icon 20 `icon-brand` trong ô tròn 40 nền `bg-brand-subtle`, tiêu đề L3, mô tả `type-body text-fg-subtle`, cách nhau 20). Phần khoá bước 2 trong hình 03 **không áp dụng** |
| Chỉnh ảnh, đang phân tích (`diagnosis` S3, S4) | Tác vụ | Giữ bố cục v2 (card bước 1 cố định đầu cột trái; card bước 2 thay vùng tải ảnh bằng trình chỉnh ảnh, rồi khối trạng thái). Áp thang chữ, card và chip mới |
| Kết quả (`/diagnose/result`) và chi tiết tra cứu (`/history/detail`) · hình `04-chi-tiet-tra-cuu.png` | Chi tiết | Dùng chung `ResultCards`. Thanh trên có breadcrumb. Page header: quay lại + L1 + mô tả "Tra cứu lúc {HH:mm, dd/MM/yyyy}", **không có nút** (DS2-24). Lưới 7 + 5. **Trái 7:** card ảnh padding 16, ảnh **vuông** bo 8 (P1); chi tiết tra cứu thêm `Segmented` "Ảnh đã chỉnh" · "Ảnh gốc" dưới ảnh; **không** có tag trên ảnh và **không** có gợi ý phóng to (P2). Dưới ảnh là các card đọc dài, tiêu đề L2, nội dung `type-body-lg`. **Phải 5, dính khi cuộn:** card kết quả **nổi bật kiểu A** (dải đầu theo tone dạng kết quả, P3), card "Các khả năng khác" (L3), card "Thông tin lượt tra cứu" (L3, info row 7.9), lưu ý. Nút ở cuối card kết quả theo dạng kết quả (P4). Chi tiết ở `screens/diagnosis.md` S5 |
| Lịch sử tra cứu (`/history`) · `history` S1 · hình `05-lich-su-tra-cuu.png` | Danh sách | Page header: L1 + mô tả "{total} lượt tra cứu" (P9). Nút "Chọn" chuyển xuống hàng công cụ. Một card: hàng công cụ padding 20 24 (hàng 1: ô tìm 320, chip "Tất cả", chip sổ "Chọn loại cây", nút Tertiary Gray M "Chọn" đẩy sang phải; hàng 2: segmented dạng kết quả bên trái, hai `DateField` bên phải), rồi bảng 7.10: "Kết quả" (trái) · "Dạng kết quả" (giữa) · "Mức độ nguy hại" (giữa, cột mới) · "Độ tin cậy" (giữa) · "Thời gian tra cứu" (trái) · thao tác (phải). Hàng nhóm theo 7.10. Dưới 1024: danh sách thẻ (tên 16, meta 14) |
| Bệnh cây hay gặp (`/library`) · `disease_library` S2 | Danh sách | Page header L1. Hàng công cụ giữ nguyên; chip đang chọn theo 7.7. Lưới thẻ `tile` (7.8) 4 cột (≥ 1280), 3 cột (1024–1279), 2 cột (tablet), 1 cột (mobile), cách 24 |
| Thông tin bệnh (`/library/detail`) · `disease_library` S3 | Chi tiết | Thanh trên: breadcrumb "Bệnh cây hay gặp › Thông tin bệnh". Page header: quay lại + L1 "Thông tin bệnh". 8 + 4. Trái: ảnh, card tên (tên `type-h2 font-semibold`, tác nhân `type-body text-fg-subtle`, mô tả `type-body-lg`), card nội dung (4 mục BR-06, tiêu đề L2 cách nhau 32, đoạn `type-body-lg`). Phải: card thông tin (info row 7.9) có nút Primary L rộng hết "Chẩn đoán cây của bạn" cuối card; card "Các bệnh liên quan" (L2, mục `row` có tên L3) |
| Cây trồng của tôi (`/plants`) · `my_plants` S1 | Danh sách | Page header L1 + Primary L "Thêm cây". Lưới thẻ cây (7.8) 3 cột, cách 24. **Không** thêm dòng nhắc việc trên thẻ (P7: P1 không có dữ liệu nhắc việc) |
| Chi tiết cây (`/plants/detail`) · `my_plants` S3 | Chi tiết | Thanh trên: breadcrumb "Cây trồng của tôi › {tên cây}". Page header chỉ còn quay lại + tên cây L1 + tag tình trạng cạnh tên (DS2-24). 8 + 4 (DS2-16). Trái: "Bệnh đang mắc", "Lịch nhắc", "Dòng thời gian" (L2; mục trong khối L3 + `type-body`; "Thêm ghi chú" giữ ở header card "Dòng thời gian"). Phải: card ảnh; card thông tin (info row), dưới là Primary L rộng hết "Chẩn đoán lại", hàng 2 nút chia đôi "Cập nhật tình trạng" và nút nhắc kiểm tra lại đang có, đường chia, rồi "Chỉnh sửa" (Tertiary Gray) và "Xoá cây" (Tertiary Negative). Mobile giữ "Chẩn đoán lại" dính đáy |
| Thêm/sửa cây, hồ sơ | Biểu mẫu | Card 720, các trường dọc cách nhau 20. Chip loại cây cỡ 40 (7.7). Ô ngày dùng `DateField` (7.2). Footer: Secondary Gray "Huỷ" + Primary "Lưu" |
| Thông báo (`/notifications`) | Danh sách | Như v2 (card danh sách, chấm chưa đọc `bg-indicator-info`, "Đánh dấu tất cả đã đọc" là nút Text ở header card). Áp thang chữ mới |
| Đăng nhập, đăng ký | Xác thực | Card 440: logo, tiêu đề **L1 `type-page-title`** (DS2-22; v2 dùng `type-h3` theo DS2-17), nút Google trước rồi form (DS2-17), ô nhập L, Primary L rộng hết |
| Quản trị: danh mục bệnh, loại cây, nhãn mô hình (`/admin/catalog/*`) · `catalog` S1, S4, S6 | Danh sách (khung quản trị) | Page header: L1 + mô tả số lượng ("{total} bệnh", "{n} loại cây", "{n} mã lớp") + Primary L bên phải ("Thêm bệnh", "Thêm loại cây"). Card bảng: hàng công cụ padding 20 24, bảng 7.10 (căn cột theo loại dữ liệu; thao tác có tooltip), phân trang 7.10. Nhãn mô hình: card số liệu bên phải gồm hai số `type-h2 font-semibold` + nhãn `type-body text-fg-subtle`. Form bệnh giữ 8 + 4 (DS2-11) |
| Quản trị: dashboard (`/admin`, `/admin/diagnoses`) · hình `06-dashboard.png` | Tổng quan (khung quản trị) | Page header: L1 "Dashboard" + mô tả "Từ dd/MM/yyyy đến dd/MM/yyyy" (câu đã duyệt, P8); `Segmented` khoảng thời gian bên phải page header. Chọn "Tuỳ chọn" thì hiện hàng hai `DateField` ngay dưới page header, căn phải, lỗi dưới hai ô (P8). **4 nhóm có tiêu đề L2, cách nhau 32:** "Tổng quan" (4 KPI 7.18) · "Hoạt động chẩn đoán" (8 + 4: "Số lượt chẩn đoán" giữ tên C4 (P8) + link "Xem chi tiết"; "Tỷ lệ dạng kết quả") · "Loại cây và mô hình" (8 + 4: "Phân bố theo loại cây" + link; "Chất lượng mô hình" dạng info row, phiên bản là tag mono) · "Bệnh và danh mục" (8 + 4, **`items-start`**: "Bệnh phát hiện nhiều nhất", bảng 7.10, cột hạng giữ tiêu đề ẩn "Hạng" (P8); "Số bệnh đang công khai", dòng "Tổng" nền `surface-subtle` weight 600). Card con L3. Trục biểu đồ đường giữ theo `screens/dashboard.md` (P8). `/admin/diagnoses`: cùng kiểu page header, bảng 7.10 |

---

## 9. Nội dung, định dạng, chuyển động, trợ năng

### 9.1 Nội dung

- Tiếng Việt có dấu, viết hoa chữ đầu câu, không Title Case, không viết hoa toàn bộ.
- Câu thông báo chép đúng specs. Câu mới do Claude soạn phải đánh dấu ✎ trong file screens và chờ Dương duyệt.
- Nhãn nút là động từ rõ việc ("Lưu vào cây trồng của tôi"), không dùng "OK".
- Kết quả AI luôn kèm độ tin cậy, dùng "có khả năng", không khẳng định tuyệt đối.
- **Bản tiếng Anh** (thêm 01/12, DS2-30, OQ-80): tiếng Việt là bản gốc, tiếng Anh là bản dịch cùng nghĩa. Viết hoa như tiếng Việt (sentence case: chỉ chữ đầu câu và tên riêng; không Title Case). Câu ngắn, trực tiếp; nhãn nút là động từ ("Save to my plants"). Kết quả AI dùng "likely", không khẳng định tuyệt đối. Câu tiếng Anh do Claude soạn đánh dấu ✎ và chờ Dương duyệt như câu tiếng Việt mới.

### 9.2 Định dạng [REF]

Định dạng theo ngôn ngữ đang chọn (DS2-30, 01/12), qua một chỗ chung ở frontend (`lib/i18n/format.ts`).

| Loại | Tiếng Việt | Tiếng Anh |
|---|---|---|
| Ngày giờ | `HH:mm, dd/MM/yyyy` trong danh sách; `dd/MM/yyyy HH:mm` trong info row | Giống tiếng Việt (giờ 24h) |
| Ngày | `dd/MM/yyyy`; trục biểu đồ `dd/MM` | Giống tiếng Việt. `DateField` giữ mặt nạ `dd/mm/yyyy` (DS2-28) để không nhầm với kiểu `mm/dd` |
| Số | Ngăn nghìn bằng dấu chấm `1.550`, thập phân bằng dấu phẩy `0,92` | Ngăn nghìn bằng dấu phẩy `1,550`, thập phân bằng dấu chấm `0.92` |
| Phần trăm | Số nguyên + `%`, không cách: `92%` | Giống tiếng Việt |

### 9.3 Chuyển động

| Token | Giá trị | Dùng |
|---|---|---|
| `dur-fast` | 120ms | Hover, đổi màu |
| `dur-base` | 200ms | Mở dropdown, tooltip, đổi tab |
| `dur-slow` | 320ms | Modal, drawer, sheet |
| `easing-standard` (class `ease-standard`) | `cubic-bezier(0.2, 0, 0, 1)` | Mọi chuyển động |

- Chỉ animate `opacity`, `transform`, màu nền và màu viền.
- Mọi `transition-*`, `animate-*` phải kèm thời lượng token (quy tắc cũ giữ nguyên).
- Token về 0 khi bật `prefers-reduced-motion`.

### 9.4 Trợ năng

- Focus bàn phím luôn nhìn thấy (vòng focus mục 2.3). Không bỏ `outline` khi chưa có thay thế.
- Icon button có `aria-label` và tooltip.
- Trạng thái thể hiện bằng màu kèm chữ, không chỉ bằng màu.
- Vùng chạm ≥ 44 trên mobile.
- Thứ tự tab đi theo thứ tự đọc. Modal giữ focus bên trong.
- `<html lang="vi">`.

---

## 10. Cài vào code

### 10.1 `styles/tokens.css` (nguồn sự thật)

Bản v3 (10/12/2026), chép nguyên từ `frontend/styles/tokens.css`.

```css
/* Design system Web v3 "Mầm" — tokens.css. Primitives chỉ để alias; component dùng Semantic.
   Nguồn: design_system/web/DESIGN_SYSTEM_WEB.md mục 10.1. Đổi token thì sửa DS cùng lúc.
   v3 (V1, 10/12; quyết định DS3-01 → DS3-13 ở docs/ui_v3_migration.md): giữ tên token, đổi giá
   trị. Dải trung tính `stone` (ngả olive) thay `gray`; nền trang stone-150, card trắng không
   viền không bóng, control viên thuốc, card bo 28; thêm token accent (nút trên nền tối) và
   bo `inner`. Khu quản trị ghi đè vài token ở cuối file (`[data-area="admin"]`, DS3-09). */
:root {
  /* ── 1. PRIMITIVES ── */
  --stone-0:#FFFFFF; --stone-50:#F7F8F2; --stone-75:#F3F4EC; --stone-90:#F0F1E8; --stone-100:#ECEEDF;
  --stone-150:#E9EBDD; --stone-200:#E4E6D9; --stone-250:#DBDDCF; --stone-300:#D2D5C4; --stone-400:#A9AC9F;
  --stone-500:#8B8E84; --stone-550:#666A5E; --stone-600:#5B5E55; --stone-700:#3A3A38; --stone-800:#2A2A28;
  --stone-850:#262626; --stone-900:#1C1C1A; --stone-1000:#000000;

  --olive-50:#F6F9E5; --olive-100:#EEF3D0; --olive-200:#E3EBB2; --olive-300:#D7E196; --olive-400:#CBD77E;
  --olive-500:#ADBB5F; --olive-600:#8E9D46; --olive-700:#707E35; --olive-800:#576327; --olive-900:#3F491A; --olive-950:#29300E;

  --hazel-50:#FCF6ED; --hazel-100:#F9EEDC; --hazel-200:#F4E2C6; --hazel-300:#EDD6AE; --hazel-400:#E6CA9A;
  --hazel-500:#CFAF7E; --hazel-600:#B4905E; --hazel-700:#926E43; --hazel-800:#745332; --hazel-900:#563C24;

  --crimson-50:#FEF2F2; --crimson-100:#FFE4E5; --crimson-200:#FACED1; --crimson-300:#F1B1B4; --crimson-400:#E39095;
  --crimson-500:#D87486; --crimson-600:#C9405A; --crimson-700:#AA3C4A; --crimson-800:#88303B;

  --sky-50:#EFF6FD; --sky-100:#DEEDFB; --sky-200:#C5DEF5; --sky-300:#A4C9E9; --sky-400:#83B0D7;
  --sky-500:#6298C5; --sky-600:#4680AF; --sky-700:#326893; --sky-800:#225176;

  /* ── 2. SEMANTIC ── */
  /* subtlest là stone-550 (không phải #8B8E84 của bản vẽ) để đạt 4.5:1 trên cả card lẫn nền trang. */
  --text-default:var(--stone-800); --text-strong:var(--stone-900); --text-control:var(--stone-700);
  --text-subtle:var(--stone-600); --text-subtlest:var(--stone-550); --text-placeholder:var(--stone-500);
  --text-disabled:var(--stone-400); --text-inverse:var(--stone-0); --text-inverse-subtle:var(--stone-300);
  --text-brand:var(--olive-800); --text-brand-hover:var(--olive-900); --text-selected:var(--stone-900);
  --text-on-accent:var(--olive-950); /* v3: chữ trên nền accent (olive-400) */
  --text-danger:var(--crimson-700); --text-success:var(--olive-800); --text-warning:var(--hazel-800); --text-info:var(--sky-700);

  --icon-default:var(--stone-700); --icon-subtle:var(--stone-500); --icon-disabled:var(--stone-400); --icon-inverse:var(--stone-0);
  --icon-brand:var(--olive-700); --icon-success:var(--olive-700); --icon-warning:var(--hazel-700);
  --icon-danger:var(--crimson-600); --icon-info:var(--sky-600);

  --surface-default:var(--stone-0); --surface-subtle:var(--stone-50); --surface-sunken:var(--stone-75);
  --surface-canvas:var(--stone-150); --surface-overlay:var(--stone-0);
  --surface-inverse:var(--stone-850); --surface-inverse-hover:var(--stone-700);

  --bg-brand-bold:var(--stone-850); --bg-brand-bold-hover:var(--stone-700); --bg-brand-bold-pressed:var(--stone-900); --bg-brand-bold-disabled:var(--stone-400);
  --bg-brand-subtle:var(--olive-100); --bg-brand-subtle-hover:var(--olive-200); --bg-brand-subtle-pressed:var(--olive-300);
  --bg-brand-subtlest:var(--olive-50); --bg-highlight:var(--olive-400);
  --bg-accent-bold:var(--olive-400); --bg-accent-bold-hover:var(--olive-300); --bg-accent-bold-pressed:var(--olive-500); /* v3 */
  --bg-chip-selected:var(--stone-850); --bg-chip-selected-hover:var(--stone-700);
  --bg-neutral:var(--stone-100); --bg-neutral-hover:var(--stone-200); --bg-neutral-pressed:var(--stone-250);
  --bg-neutral-subtle:transparent; --bg-neutral-subtle-hover:var(--stone-100); --bg-neutral-subtle-pressed:var(--stone-200);
  --bg-danger-bold:var(--crimson-600); --bg-danger-bold-hover:var(--crimson-500); --bg-danger-bold-pressed:var(--crimson-700);
  --bg-danger-subtle:var(--crimson-100); --bg-danger-subtle-hover:var(--crimson-200); --bg-danger-subtle-pressed:var(--crimson-300);
  --bg-disabled:var(--stone-100); --bg-field:var(--stone-75); --bg-field-disabled:var(--stone-100);
  --bg-item-hover:var(--stone-75); --bg-item-selected:var(--olive-100); --bg-item-selected-hover:var(--olive-200);
  --bg-control-off:var(--stone-300); --bg-control-off-hover:var(--stone-400);
  --bg-control-on:var(--olive-700); --bg-control-on-hover:var(--olive-800);

  /* v3: nền trạng thái lên bậc 100 (tag viên thuốc có chấm màu, DS3-03). */
  --bg-success-subtlest:var(--olive-100); --bg-warning-subtlest:var(--hazel-100); --bg-danger-subtlest:var(--crimson-100);
  --bg-info-subtlest:var(--sky-100); --bg-neutral-subtlest:var(--stone-90);
  --bg-indicator-success:var(--olive-600); --bg-indicator-warning:var(--hazel-600); --bg-indicator-danger:var(--crimson-600);
  --bg-indicator-info:var(--sky-600); --bg-indicator-neutral:var(--stone-400); --bg-skeleton:var(--stone-200);

  --border-default:var(--stone-300); --border-subtle:var(--stone-200); --border-subtlest:var(--stone-100); --border-strong:var(--stone-400);
  --border-brand:var(--olive-700); --border-brand-hover:var(--olive-800); --border-focus:var(--olive-600);
  --border-selected:var(--olive-400); --border-danger:var(--crimson-600); --border-danger-hover:var(--crimson-500); --border-disabled:var(--stone-200);
  --border-card:transparent; /* v3: card không viền (DS3-04); khu quản trị ghi đè bên dưới */
  --border-chip-selected:var(--stone-850); --border-highlight:var(--olive-400);

  --overlay-backdrop:rgb(28 28 26 / 0.5);
  --focus-brand:0 0 0 4px var(--olive-200); --focus-danger:0 0 0 4px var(--crimson-100);
  --focus-neutral:0 0 0 4px var(--stone-200); --focus-inverse:0 0 0 2px var(--olive-400);

  --chart-1:var(--stone-850); --chart-2:var(--olive-400); --chart-3:var(--hazel-400);
  --chart-4:var(--sky-400); --chart-5:var(--crimson-400); --chart-6:var(--stone-300);

  --stripe-brand:repeating-linear-gradient(135deg, var(--olive-400) 0 6px, var(--olive-300) 6px 12px);

  /* ── 3. DIMENSION ── */
  --font-family-sans:var(--font-google-sans-flex, "Google Sans Flex"), system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
  --font-family-mono:var(--font-geist-mono, "Geist Mono"), ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;

  --space-025:2px; --space-050:4px; --space-075:6px; --space-100:8px; --space-125:10px; --space-150:12px; --space-200:16px;
  --space-250:20px; --space-300:24px; --space-350:28px; --space-400:32px; --space-500:40px; --space-600:48px; --space-800:64px;

  /* v3 (DS3-03): xs ô tích · sm mục menu, tooltip · md ảnh nhỏ, panel thả xuống · inner khối
     lồng trong card · xl card · xxl modal, sheet. Nút, ô nhập, chip, tag là viên thuốc (999). */
  --radius-xs-v:6px; --radius-sm-v:10px; --radius-md-v:16px; --radius-inner-v:20px; --radius-xl-v:28px; --radius-xxl-v:28px;

  --size-control-sm:32px; --size-control-md:40px; --size-control-lg:48px;
  --size-topnav:56px; /* thanh trên mobile */
  --size-sidemenu:248px; --size-sidemenu-collapsed:72px; --size-shell-gap:16px; /* sidebar nổi cách mép 16 */
  --size-container:1216px; --size-form:720px;
  --space-card:28px; /* padding card từ 768; dưới 768 là 20 */

  --elevation-card:0 0 #0000; /* v3: card không bóng, chiều sâu bằng lớp tông (DS3-04) */
  --elevation-card-highlight:0 0 0 4px var(--olive-100);
  --elevation-raised:0 1px 2px rgb(28 28 26 / 0.04), 0 6px 16px -6px rgb(28 28 26 / 0.12);
  --elevation-overlay:0 8px 24px -4px rgb(28 28 26 / 0.12), 0 2px 6px -2px rgb(28 28 26 / 0.08);
  --elevation-button-primary:0 0 #0000;
  --elevation-button-default:0 0 #0000;

  --dur-fast:120ms; --dur-base:200ms; --dur-slow:320ms; --easing-standard:cubic-bezier(0.2, 0, 0, 1);

  --z-topnav:40; --z-dock:40; --z-dropdown:50; --z-modal:60; --z-toast:70; --z-tooltip:80;
}

@media (prefers-reduced-motion: reduce) {
  :root { --dur-fast:0ms; --dur-base:0ms; --dur-slow:0ms; }
}

/* ── Khu quản trị kiểu D1 (DS3-09): mật độ cao hơn. `AdminPageShell` gắn data-area="admin". ── */
[data-area="admin"] {
  --radius-xl-v:20px; --radius-inner-v:14px;
  --border-card:var(--stone-200);
  --space-card:24px;
}
```

Bán kính đặt hậu tố `-v`, font đặt `--font-family-*`, easing đặt `--easing-*` để không trùng biến `--radius-*`, `--font-*`, `--ease-*` của Tailwind. Nếu trùng, `@theme inline` sẽ sinh biến tự tham chiếu chính nó.

**Tên mới của v2.1:** viền card là `--color-line-card` (class `border-line-card`), vì `--color-card` đã là nền card của shadcn. Bóng card là `--shadow-card` (class `shadow-card`). R1 kiểm trùng tên với biến của Tailwind và shadcn lần cuối trước khi cài. `--size-sidemenu-collapsed` đã có trong code từ U1 (DS2-02), nay ghi vào khối này cho khớp.

### 10.2 `app/globals.css` (Tailwind v4 + shadcn)

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@import "../styles/tokens.css";

@custom-variant dark (&:is(.dark *));   /* chỉ để class dark: của shadcn biên dịch được; v2 chỉ có light */

/* Tắt bảng màu mặc định của Tailwind: chỉ dùng token. Giữ white/black cho component shadcn.
   Đã bật ở bước dọn dẹp (U3, 28/11). */
@theme {
  --color-*: initial;
  --color-white: #fff;
  --color-black: #000;
}

@theme inline {
  --font-sans: var(--font-family-sans);
  --font-mono: var(--font-family-mono);
  --font-weight-light: 300; --font-weight-normal: 400; --font-weight-medium: 500; --font-weight-bold: 600;

  /* Chữ → text-fg-* */
  --color-fg: var(--text-default); --color-fg-strong: var(--text-strong); --color-fg-control: var(--text-control);
  --color-fg-subtle: var(--text-subtle); --color-fg-subtlest: var(--text-subtlest); --color-fg-placeholder: var(--text-placeholder);
  --color-fg-disabled: var(--text-disabled); --color-fg-inverse: var(--text-inverse); --color-fg-inverse-subtle: var(--text-inverse-subtle);
  --color-fg-brand: var(--text-brand); --color-fg-brand-hover: var(--text-brand-hover); --color-fg-selected: var(--text-selected);
  --color-fg-danger: var(--text-danger); --color-fg-success: var(--text-success); --color-fg-warning: var(--text-warning); --color-fg-info: var(--text-info);
  /* Icon → text-icon-* */
  --color-icon: var(--icon-default); --color-icon-subtle: var(--icon-subtle); --color-icon-disabled: var(--icon-disabled);
  --color-icon-inverse: var(--icon-inverse); --color-icon-brand: var(--icon-brand); --color-icon-success: var(--icon-success);
  --color-icon-warning: var(--icon-warning); --color-icon-danger: var(--icon-danger); --color-icon-info: var(--icon-info);
  /* Surface → bg-surface-*, bg-canvas */
  --color-surface: var(--surface-default); --color-surface-subtle: var(--surface-subtle); --color-surface-sunken: var(--surface-sunken);
  --color-canvas: var(--surface-canvas); --color-surface-overlay: var(--surface-overlay);
  --color-surface-inverse: var(--surface-inverse); --color-surface-inverse-hover: var(--surface-inverse-hover);
  /* Nền hành động → bg-<tên> */
  --color-brand-bold: var(--bg-brand-bold); --color-brand-bold-hover: var(--bg-brand-bold-hover);
  --color-brand-bold-pressed: var(--bg-brand-bold-pressed); --color-brand-bold-disabled: var(--bg-brand-bold-disabled);
  --color-brand-subtle: var(--bg-brand-subtle); --color-brand-subtle-hover: var(--bg-brand-subtle-hover);
  --color-brand-subtle-pressed: var(--bg-brand-subtle-pressed); --color-brand-subtlest: var(--bg-brand-subtlest);
  --color-highlight: var(--bg-highlight);
  --color-chip-selected: var(--bg-chip-selected); --color-chip-selected-hover: var(--bg-chip-selected-hover); /* v2.1 */
  --color-neutral: var(--bg-neutral); --color-neutral-hover: var(--bg-neutral-hover); --color-neutral-pressed: var(--bg-neutral-pressed);
  --color-neutral-subtle-hover: var(--bg-neutral-subtle-hover); --color-neutral-subtle-pressed: var(--bg-neutral-subtle-pressed);
  --color-danger-bold: var(--bg-danger-bold); --color-danger-bold-hover: var(--bg-danger-bold-hover); --color-danger-bold-pressed: var(--bg-danger-bold-pressed);
  --color-danger-subtle: var(--bg-danger-subtle); --color-danger-subtle-hover: var(--bg-danger-subtle-hover); --color-danger-subtle-pressed: var(--bg-danger-subtle-pressed);
  --color-disabled: var(--bg-disabled); --color-field: var(--bg-field); --color-field-disabled: var(--bg-field-disabled);
  --color-item-hover: var(--bg-item-hover); --color-item-selected: var(--bg-item-selected); --color-item-selected-hover: var(--bg-item-selected-hover);
  --color-control-off: var(--bg-control-off); --color-control-off-hover: var(--bg-control-off-hover);
  --color-control-on: var(--bg-control-on); --color-control-on-hover: var(--bg-control-on-hover);
  /* Nền trạng thái */
  --color-success-subtlest: var(--bg-success-subtlest); --color-warning-subtlest: var(--bg-warning-subtlest);
  --color-danger-subtlest: var(--bg-danger-subtlest); --color-info-subtlest: var(--bg-info-subtlest); --color-neutral-subtlest: var(--bg-neutral-subtlest);
  --color-indicator-success: var(--bg-indicator-success); --color-indicator-warning: var(--bg-indicator-warning);
  --color-indicator-danger: var(--bg-indicator-danger); --color-indicator-info: var(--bg-indicator-info);
  --color-indicator-neutral: var(--bg-indicator-neutral); --color-skeleton: var(--bg-skeleton);
  /* Viền → border-line-* */
  --color-line: var(--border-default); --color-line-subtle: var(--border-subtle); --color-line-subtlest: var(--border-subtlest);
  --color-line-strong: var(--border-strong); --color-line-brand: var(--border-brand); --color-line-brand-hover: var(--border-brand-hover);
  --color-line-focus: var(--border-focus); --color-line-selected: var(--border-selected); --color-line-danger: var(--border-danger);
  --color-line-danger-hover: var(--border-danger-hover); --color-line-disabled: var(--border-disabled);
  --color-line-card: var(--border-card); --color-line-chip-selected: var(--border-chip-selected); /* v2.1 */
  /* Biểu đồ */
  --color-chart-1: var(--chart-1); --color-chart-2: var(--chart-2); --color-chart-3: var(--chart-3);
  --color-chart-4: var(--chart-4); --color-chart-5: var(--chart-5); --color-chart-6: var(--chart-6);

  /* Biến của shadcn (component trong components/ui dùng) */
  --color-background: var(--background); --color-foreground: var(--foreground);
  --color-card: var(--card); --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover); --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary); --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary); --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted); --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent); --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive); --color-border: var(--border); --color-input: var(--input); --color-ring: var(--ring);

  /* Bo góc: rounded-xs/sm/md/xl/2xl. lg, 3xl, 4xl chỉ để component shadcn biên dịch được */
  --radius-xs: var(--radius-xs-v); --radius-sm: var(--radius-sm-v); --radius-md: var(--radius-md-v);
  --radius-lg: var(--radius-md-v); --radius-xl: var(--radius-xl-v); --radius-2xl: var(--radius-xxl-v);
  --radius-3xl: var(--radius-xxl-v); --radius-4xl: var(--radius-xxl-v);

  /* Bóng: shadow-raised, shadow-overlay; xs/sm/md/lg của shadcn trỏ về đây */
  --shadow-card: var(--elevation-card); --shadow-card-highlight: var(--elevation-card-highlight); /* v2.1 */
  --shadow-raised: var(--elevation-raised); --shadow-overlay: var(--elevation-overlay);
  --shadow-btn-primary: var(--elevation-button-primary); --shadow-btn: var(--elevation-button-default);
  --shadow-xs: var(--elevation-button-default); --shadow-sm: var(--elevation-raised);
  --shadow-md: var(--elevation-raised); --shadow-lg: var(--elevation-overlay); --shadow-xl: var(--elevation-overlay);

  --ease-standard: var(--easing-standard);
}

:root {
  --background: var(--surface-canvas); --foreground: var(--text-default);
  --card: var(--surface-default); --card-foreground: var(--text-default);
  --popover: var(--surface-overlay); --popover-foreground: var(--text-default);
  --primary: var(--bg-brand-bold); --primary-foreground: var(--text-inverse);
  --secondary: var(--bg-neutral); --secondary-foreground: var(--text-control);
  --muted: var(--surface-sunken); --muted-foreground: var(--text-subtlest);
  --accent: var(--bg-item-hover); --accent-foreground: var(--text-default);
  --destructive: var(--bg-danger-bold);
  --border: var(--border-subtlest); --input: var(--border-default); --ring: var(--border-focus);
  --radius: 8px;   /* --chart-1…6 đã có trong tokens.css */
}

@layer base {
  * { @apply border-border; }
  html { @apply font-sans; }
  body { @apply bg-canvas text-fg type-body antialiased; }
  /* Hành vi kiểu app trên mobile, giữ từ bản homai (Dương chốt 28/11, U3) */
  body { -webkit-tap-highlight-color: transparent; overscroll-behavior-y: none; }
  svg.lucide { stroke-width: 1.5; }
  :focus-visible { outline: 2px solid var(--border-focus); outline-offset: 2px; }
}

/* Thang chữ */
@utility type-h1 { font-size: 38px; line-height: 46px; font-weight: 500; text-wrap: balance; }
@utility type-h2 { font-size: 30px; line-height: 40px; font-weight: 400; }
@utility type-h3 { font-size: 24px; line-height: 32px; font-weight: 500; text-wrap: balance; }
@utility type-title { font-size: 16px; line-height: 24px; font-weight: 500; }
@utility type-body { font-size: 14px; line-height: 22px; font-weight: 400; }
@utility type-footnote { font-size: 12px; line-height: 18px; font-weight: 400; }
@utility type-code { font-family: var(--font-family-mono); font-size: 14px; line-height: 22px; }
@utility type-badge { font-size: 10px; line-height: 14px; font-weight: 500; }
/* v2.1 (3.3). R3 xoá type-h0, type-h4; type-h3 chỉ cho số độ tin cậy */
@utility type-display { font-size: 46px; line-height: 56px; font-weight: 600; letter-spacing: -0.02em; text-wrap: balance; } /* hero trang chủ hướng A, 1/12 */
@utility type-page-title { font-size: 30px; line-height: 40px; font-weight: 600; letter-spacing: -0.01em; text-wrap: balance; }
@utility type-section { font-size: 20px; line-height: 28px; font-weight: 600; text-wrap: balance; }
@utility type-subsection { font-size: 16px; line-height: 24px; font-weight: 600; }
@utility type-body-lg { font-size: 16px; line-height: 26px; font-weight: 400; }

/* Vòng focus và hoạ tiết */
@utility ring-focus-brand { box-shadow: var(--focus-brand); }
@utility ring-focus-danger { box-shadow: var(--focus-danger); }
@utility ring-focus-neutral { box-shadow: var(--focus-neutral); }
@utility ring-focus-inverse { box-shadow: var(--focus-inverse); }
@utility bg-stripe-brand { background: var(--stripe-brand); }
```

**Cài theo hai bước** (đã xong cả hai, 28/11):

- **Bước nền móng (U1):** chép `tokens.css` và `globals.css`, nhưng **chưa bật** khối `--color-*: initial`. Token, utility và class cũ chưa trùng tên được gom sang `styles/legacy.css`, import sau `tokens.css`, để các màn chưa chuyển vẫn chạy. Class nào trùng tên (`type-h1`, `rounded-xl`, `bg-surface`…) thì theo giá trị mới.
- **Bước dọn dẹp (U3):** xoá `legacy.css` và bật khối reset. Sau đó `npm run build` phải qua, và class lạ (ví dụ `text-gray-500`) **không còn sinh CSS**. Trước khi bật, grep toàn bộ `app/` và `components/` để thay các class màu mặc định của Tailwind còn sót.

### 10.3 Bảng tên class

Bản v3. Giá trị thang chữ và bo góc ở mục 0.1.

| Cần | Class |
|---|---|
| Chữ chính, phụ, meta | `text-fg`, `text-fg-subtle`, `text-fg-subtlest`; tiêu đề `text-fg-strong` |
| Link | `text-fg-brand hover:text-fg-brand-hover` |
| Nền trang, card, khối chìm và header bảng | `bg-canvas`, `bg-surface`, `bg-surface-sunken` |
| Viền ô nhập, đường chia trong card | `border border-line-subtle`, `border-line-subtlest` |
| Nút | `<Button>`: viên thuốc, không tự ghép class. Trên nền tối: `variant="accent"` (chính), `variant="inverse"` (phụ) |
| Nền accent, chữ trên accent | `bg-accent-bold` (`-hover`, `-pressed`), `text-fg-on-accent` |
| Dòng bảng, mục menu đang chọn | `bg-item-selected` |
| Tag "Khoẻ mạnh" | `<StatusTag tone="success">`: `bg-success-subtlest text-fg-success` + chấm `bg-indicator-success`, viên thuốc cao 26 |
| Card | `<Card>`: `rounded-xl border border-line-card bg-surface p-(--space-card) shadow-card` (viền trong suốt và bóng rỗng ở khu người dùng; khu quản trị có viền) |
| Khối lồng trong card | `rounded-lg bg-surface-sunken p-5` |
| Chip đang chọn | `bg-chip-selected border-line-chip-selected text-fg-on-accent` (+ icon `Check` 16) |
| Panel dropdown | `rounded-md border border-line-subtlest bg-surface-overlay p-1.5 shadow-overlay` |
| Tiêu đề trang, khối, con | `type-page-title`, `type-section`, `type-subsection` |
| Đoạn đọc, meta | `type-body-lg text-fg`, `type-body text-fg-subtlest` |
| Chữ số (KPI, %, số đếm) | `type-num` |
| Vùng nằm thẳng trên nền trang | thuộc tính `data-on="canvas"` trên khối bọc |

### 10.4 Chuyển từ bản cũ

**Token và class Tailwind**

| Cũ | Mới | Ghi chú |
|---|---|---|
| `text-ink` | `text-fg` | |
| `text-ink-secondary` | `text-fg-subtle` (mô tả) hoặc `text-fg-subtlest` (meta) | Xét từng chỗ |
| `text-ink-tertiary` | `text-fg-placeholder` | |
| `text-ink-accent`, `text-olive` | `text-fg-brand` | |
| `bg-page`, `bg-hero`, `bg-sage`, `bg-surface-muted` | `bg-canvas` | Bỏ nền sage |
| `bg-inverse`, `bg-inverse-2` | `bg-surface-inverse`, `bg-surface-inverse-hover` | |
| `border-line`, `border-hairline` | `border-line-subtlest` | |
| `border-dashed` (giữa các mục) | Viền liền `border-line-subtlest` | Nét đứt chỉ còn ở vùng tải ảnh và lưới biểu đồ |
| `text-severe` · `bg-severe-bg` | `text-fg-danger` · `bg-danger-subtlest` | |
| `text-healthy` · `bg-healthy-bg` | `text-fg-success` · `bg-success-subtlest` | |
| `text-watch` · `bg-watch-bg` | `text-fg-warning` · `bg-warning-subtlest` | |
| `bg-olive`, `bg-olive-soft` | `bg-highlight`, `bg-brand-subtlest` | |
| `var(--status-*-fg/bg/solid)` | `text-fg-*`, `bg-*-subtlest`, `bg-indicator-*` | |
| `rounded-xl` (cũ 32) | `rounded-xl` (mới 12) | Cùng tên, giá trị đổi |
| `rounded-md` (cũ 16), `rounded-lg` (cũ 24) | `rounded-md` (8) | Bỏ `rounded-lg` trong code tự viết |
| `rounded-sm` (cũ 12) | `rounded-sm` (6) hoặc `rounded-xl` | Xét từng chỗ |
| `shadow-float`, `shadow-sheet` | `shadow-overlay` | |
| `bg-stripe-olive`, `bg-stripe-bar` | `bg-stripe-brand` | Chỉ cho thanh độ tin cậy và cột biểu đồ |
| `bg-stripe-dark`, `bg-stripe-soft` | bỏ | |

**Thang chữ**

| Cũ | Mới |
|---|---|
| `type-display` | `type-h1` |
| `type-h1` (tiêu đề trang) | `type-h3` |
| `type-h2` | `type-h4` |
| `type-h3` (tiêu đề nhóm, card lớn) | `type-h4` hoặc `type-title` |
| `type-title` | `type-title` |
| `type-body-lg`, `type-body` (16) | `type-title font-normal` hoặc `type-body` |
| `type-body-sm` | `type-body` |
| `type-caption`, `type-unit` | `type-footnote` |
| `type-label` | `type-body font-medium` |
| `type-overline` | `type-footnote font-medium` (không viết hoa) |
| `type-num-xl` | `type-h0` |
| `type-num-lg` | `type-h2` |
| `type-num-md` | `type-h4` |
| `type-num-sm` | `type-title` |

> Bảng trên là ánh xạ của đợt v2 (28/11). Sau R3 v2.1 (1/12), `type-h0` và `type-h4` ở cột "Mới" đã xoá: số lớn dùng `type-h2 font-bold`, tiêu đề cỡ 20 dùng `type-section` (3.3).

**Component trong `components/ds/`**

| Hiện có | Thành | Ghi chú |
|---|---|---|
| `dock.tsx` (dọc trên desktop, nổi ở đáy trên mobile) | `layout/top-nav.tsx` (≥ 768) + `ds/mobile-dock.tsx` (< 768) | Dock chỉ còn trên mobile |
| `card-stack.tsx` (Card, seam, notch) | `ui/card.tsx` (shadcn, chỉnh theo 7.8) | Bỏ seam, notch |
| `filter-chips.tsx` | `ds/filter-chip.tsx` + `ds/segmented.tsx` | 7.7 |
| `health-status.tsx`, `result-status.tsx`, `severity-pill.tsx`, `publish-status.tsx` | Dùng chung `ds/status-tag.tsx` (prop `tone`) | Giữ ánh xạ nhãn trong từng file |
| `confidence-meter.tsx` | `ds/confidence-meter.tsx` dựng lại theo 7.16 | |
| `stat-row.tsx` | `ds/info-row.tsx`, `ds/kpi.tsx` | 7.9, 7.18 |
| `admin-table.tsx`, `pagination.tsx` | `ui/table.tsx`, `ds/pagination.tsx` | 7.10 |
| `field.tsx`, `select-field.tsx`, `search-field.tsx` | `ui/field`, `ui/input`, `ui/select`, `ds/search-field.tsx` | 7.2 |
| `switch.tsx` | `ui/switch.tsx` (40 × 22) | 7.3 |
| `sheet.tsx`, `confirm-dialog.tsx` | `ui/dialog.tsx`, `ui/alert-dialog.tsx`, `ui/sheet.tsx` | 7.11 |
| `toast.tsx` | Giữ API `notify()`, đổi giao diện theo 7.13 | |
| `image-dropzone.tsx`, `image-picker.tsx` | Giữ logic, đổi giao diện theo 7.17 | |
| `states/*` | `EmptyState` có minh hoạ (7.14), `ErrorState`, `Skeleton`, `OfflineBanner` (alert 7.12) | |
| Mới | `ui/tooltip`, `ui/dropdown-menu`, `ui/popover`, `ui/tabs`, `ui/checkbox`, `ui/radio-group`, `ds/spinner`, `ds/page-header`, `layout/side-menu` | Thêm bằng `npx shadcn add`. Component nào kéo thêm dependency thì hỏi Dương trước |

**Xoá ở bước dọn dẹp (đã xoá ở U3, 28/11):** `styles/components.css` cũ, `styles/legacy.css`, class `.seam`, `.card--notch`, `.dock--float` trên desktop, `.action-pill`, `.dial`, `.capsule`, `.app-shell--hero`, token `--sage-*`, `--r-*`, `--s-*`, `--type-*` cũ, các `@utility` cũ (`type-display`, `type-num-*`, `bg-stripe-*` cũ, `shadow-float`, `shadow-sheet`).

---

## 11. Checklist trước khi bàn giao một màn

- [ ] Không có mã màu thô, Primitive (`--olive-400`…) hay class màu mặc định của Tailwind trong component
- [ ] Cỡ chữ chỉ thuộc thang ở mục 0.1 (bản v3), dùng qua lớp `type-*`; không ghi cỡ chữ thô (`text-[15px]`)
- [ ] Tối đa 4 cấp tiêu đề; tiêu đề trang `type-page-title`, card dùng đúng cấp L2 hoặc L3. Meta 14 (`type-body text-fg-subtlest`); `type-footnote` chỉ cho các trường hợp ở 3.3
- [ ] Khoảng cách thuộc thang mục 4.1. Bo góc đúng bảng mục 4.2
- [ ] Mỗi màn tối đa 1 nút Primary. Tối đa 1 loại tag nổi bật
- [ ] Card dùng `<Card>` (không viền, không bóng; khu quản trị viền mảnh qua token); bóng chỉ cho card bấm được khi hover và lớp nổi; khối trong card dùng `bg-surface-sunken rounded-lg`
- [ ] Vị trí nút ở màn chi tiết theo DS3-07 và `screens/<feature>.md`; nút Secondary Gray, ô nhập nằm thẳng trên nền trang ở trong vùng `data-on="canvas"`
- [ ] Bảng: mỗi cột khai báo căn một lần cho cả header và ô (7.10); mỗi cột một loại thông tin
- [ ] Chip đang chọn theo 7.7 (`bg-chip-selected`, có dấu tích), không dùng `bg-item-selected`
- [ ] Không đặt `sr-only` lên `<table>` (7.19). Ô ngày dùng `DateField` (7.2)
- [ ] Trạng thái có cả màu lẫn chữ
- [ ] Mọi icon button có `aria-label` và tooltip
- [ ] Focus bàn phím nhìn thấy được trên mọi phần tử tương tác
- [ ] Có đủ loading (skeleton), rỗng (minh hoạ), lỗi, mất mạng
- [ ] Không vỡ, không tràn ngang ở 1440, 1280, 1024, 768, 390, 360
- [ ] Dock mobile không che nút cuối trang
- [ ] Chụp màn hình ở 1440 và 390 lưu vào `docs/<feature>/evidence/`

## 12. Không làm

- Không dùng mã màu thô, Primitive trực tiếp, hay class màu mặc định của Tailwind.
- Không dùng `seam`, `notch`, nền sage, nút cao 52 của bộ homai (bỏ ở v3, DS3-10). Không tự đặt bo góc ngoài thang ở mục 0.1.
- Card nghỉ không viền, không bóng (v3). Không thêm viền hay bóng cho card ở khu người dùng; không dùng bóng đậm.
- Không đặt `sr-only` lên `<table>`; bọc bảng trong `<div className="sr-only">` (7.19).
- Không dùng `type-footnote` cho meta (loại cây, tên cây, thời gian dưới tên).
- Không đặt nút ở hàng tiêu đề trang của màn chi tiết ngoài các nút đã chốt ở DS3-07.
- Không đặt chữ trắng lên nền accent (`bg-accent-bold`, `bg-highlight`, `bg-chip-selected`): dùng `text-fg-on-accent`. Không dùng nút `accent`, `inverse` ngoài nền tối.
- Không dựng lại thanh trên vùng nội dung, sidebar nền tối hay breadcrumb khi chưa có quyết định mới (DS3-05, DS3-06).
- Không đặt chữ trắng lên olive-400 hoặc hazel-400.
- Không thêm màu xanh lá thứ hai. Không dùng 11 dải màu tag của ref cho nội dung nghiệp vụ.
- Không dùng divider nét đứt giữa các mục.
- Không thêm chú thích hoặc mô tả phụ mà specs không yêu cầu.
- Không truyền `strokeWidth` cho icon, không phóng to icon bằng `scale`.
- Không dùng Switch khác 40 × 22, không dùng Switch có icon.
- Không thêm thư viện (biểu đồ, toast, icon…) khi Dương chưa đồng ý.

## 13. Câu hỏi mở (Dương chốt)

> Quyết định ở bảng này **thắng** nội dung các mục phía trên cho tới khi các mục đó được sửa lại. Chi tiết và bảng tiến độ: `docs/ui_v2_migration.md`.

| # | Câu hỏi | Đề xuất trong file này | Quyết định | Trạng thái |
|---|---|---|---|---|
| DS2-01 | Font: giữ Be Vietnam Pro hay đổi sang Roboto như ref? | Giữ Be Vietnam Pro | Giữ Be Vietnam Pro | Đã chốt (26/11) |
| DS2-02 | Điều hướng desktop: top nav tối (như ref) thay cho dock dọc? | Top nav tối. Dock chỉ còn trên mobile | **Không dùng top nav.** Dùng sidebar trái nền `surface-inverse`, thu gọn (64, chỉ icon + tooltip) hoặc mở rộng (240, icon + tên). Thay cho mục 6.2 và 6.3; quy cách ở `docs/ui_v2_migration.md` mục 1.3. Mobile (< 768) giữ thanh trên 56 + dock đáy (khu quản trị: drawer). Thêm token `--size-sidemenu-collapsed: 64px`. **Thông báo và avatar (menu tài khoản) đặt ở góc trên phải vùng nội dung** (thanh trên cao 56, nền `canvas`); sidebar giữ điều hướng, lối chuyển khu và nút thu/mở; nội dung trang nằm dưới thanh này. Không hợp thì đổi sang top nav sau | Đã chốt (26/11). **Phần thanh trên thay bởi DS2-24** (30/11): cao 64, nền `surface`, viền dưới, có breadcrumb (6.5). Phần khung sidebar sửa theo 6.5 (cột kéo hết trang, phần trong dính) |
| DS2-03 | Bộ minh hoạ trống trong `ref/` có được phép dùng cho đồ án không? | Dùng nếu được phép. Nếu không, dùng phương án dự phòng ở 5.2 | Được dùng. Dùng khi cần (mục 5.2); bộ đã cắt ở `assets/empty-states/` được đưa vào git | Đã chốt (26/11) |
| DS2-04 | Có cần đưa `ref/` vào git không? Đây là tài liệu nội bộ của công ty | Không. Thêm `design_system/ref/` vào `.gitignore` | Không đưa vào git, dùng `.gitignore` | Đã chốt (26/11) |
| DS2-05 | Mô tả màn hình `design/screens/` (đang nằm ngoài git, TD-11) có chuyển vào `code/design_system/screens/` không? | Chuyển vào để đi cùng git | Chuyển ngay sang `design_system/screens/` | Đã chốt (26/11) |
| DS2-06 | Tên sản phẩm và logo | Chưa có, giữ chỗ trống trên top nav | Tên tạm **Mambotanic**, logo tạm do Claude vẽ. Tên chính thức chốt sau | Đã chốt tạm (26/11) |
| DS2-07 | Mục 2.4 xếp "Chưa xác định" vào `neutral`, trái OQ-40 | — | Giữ ánh xạ cũ, chỉ đổi tên tone (healthy → `success`, watch → `warning`, severe → `danger`, info → `info`). "Chưa xác định" là `warning` | Đã chốt (26/11) |
| DS2-08 | Mục 7.14 chỉ cho một hành động ở trạng thái rỗng, trái `my_plants` BR-12 | — | Specs thắng: cho phép Primary + Secondary Gray | Đã chốt (26/11) |
| DS2-09 | Câu chữ ở mục 8 khác câu đã chốt | — | Giữ câu đã chốt trong specs và screens (danh sách ở `docs/ui_v2_migration.md` M3). Mục 8 chỉ quyết định bố cục | Đã chốt (26/11) |
| DS2-10 | Màn kết quả chẩn đoán: nút Primary | "Lưu vào cây trồng của tôi" | Primary theo dạng kết quả như `screens/diagnosis.md` S5; "Lưu vào cây trồng của tôi" là Secondary Brand; hàng nút đặt ở page header | **Thay bởi DS2-24** (30/11): Primary theo dạng kết quả và Secondary Brand giữ nguyên, nhưng hàng nút chuyển vào card kết quả |
| DS2-11 | Form bệnh của quản trị có theo khuôn Biểu mẫu 720 không | 1 card 720 | Form cây theo 720. Form bệnh giữ lưới 8 + 4 (card "Xuất bản") | Đã chốt (26/11) |
| DS2-12 | Menu khu quản trị | Menu trái 240 nền sáng | Chung sidebar tối (DS2-02). Mục: "Dashboard", nhóm "Danh mục" ("Danh mục bệnh", "Danh mục loại cây", "Nhãn mô hình"); lối "Khu người dùng" ở cuối sidebar | Đã chốt (26/11) |
| DS2-13 | Chấm chưa đọc ở thông báo | `bg-indicator-info` | Theo mục 8 | Đã chốt (26/11) |
| DS2-14 | `/profile` dùng khuôn nào | Biểu mẫu | Biểu mẫu 720, có nút quay lại | Đã chốt (26/11) |
| DS2-15 | Bố cục `/diagnose` và thư viện | Mục 8 | Theo mục 8; riêng mobile `/diagnose` giữ "Chụp ảnh" là nút chính | Đã chốt (26/11) |
| DS2-16 | Chi tiết cây: một trang cuộn 8 + 4 hay tabs gạch chân | Tabs | Một trang cuộn 8 + 4, không tabs: trái "Bệnh đang mắc", "Lịch nhắc", "Dòng thời gian"; phải card ảnh, thông tin và nút phụ. Mục 8 "Chi tiết cây" vì vậy không dùng tabs | Đã chốt (26/11) |
| DS2-17 | Đăng nhập: thứ tự form và nút Google; tiêu đề `type-h1` (3.3) hay `type-h3` (mục 8) | Form trước, `type-h3` | Nút Google trước, form sau (BR-02, C4 UC01 bước 2); tiêu đề đăng nhập, đăng ký `type-h3` | Đã chốt (26/11). **Phần tiêu đề sửa bởi DS2-22** (30/11): tiêu đề đăng nhập, đăng ký là L1 `type-page-title`; thứ tự nút Google trước giữ nguyên |
| DS2-18 | Thanh chọn nhiều của lịch sử: trên bảng hay dính đáy | Trên bảng | Từ 768: hàng trong card ngay trên bảng (7.10), dính khi cuộn. Dưới 768: dính đáy ngay trên dock (dễ bấm bằng ngón cái) | Đã chốt (26/11) |
| DS2-19 | Lọc theo loại cây khi có quá 6 lựa chọn (BR-14 nay 7 loại cây, cộng "Tất cả" là 8; mục 7.7 bảo chuyển sang Select) | Select | Chip "Tất cả" + chip sổ "Chọn loại cây" (cùng kiểu chip lọc, thêm `ChevronDown` 16) mở panel 7.4 liệt kê các loại cây. Đã chọn thì chip sổ hiện tên loại cây, tô như chip đang chọn; bấm "Tất cả" để bỏ lọc. Thành phần `FilterChipSelect` (`components/ds/filter-chip.tsx`). Áp cho mọi bộ lọc loại cây: `catalog` S1, `history` S1, `disease_library` S2. Ô chọn loại cây bắt buộc trong form (chẩn đoán, form cây, form bệnh) giữ hàng chip `FilterChipGroup`: dưới 768 cuộn ngang, không xuống dòng (Dương chốt 29/11 sau cross-check); từ 768 xuống dòng khi thiếu chỗ | Đã chốt (27/11, sửa 29/11) |
| DS2-20 | Tách design system web và mobile | Mục 2 của review v2.1 | `design_system/web/` (file này, `PROMPT_v2_migration.md`, `review_v2.1/`), `design_system/mobile/` (bộ homai chép nguyên từ `../design/`, thêm khối "Phạm vi"); `screens/`, `assets/`, `ref/` dùng chung, giữ chỗ cũ; thêm `design_system/README.md`. Xoá bản trùng `design_system/UI_REVIEW_v2.1.md` | Đã chốt (30/11) |
| DS2-21 | Trang chủ theo hướng nào | C | **Đổi sang hướng A ngày 1/12** (mục 8; không có câu "Bạn đang trồng cây gì?", hàng chip và thẻ "Ví dụ kết quả"; ảnh hero CC0). Trước đó: **Hướng C**: hero tối có nút chẩn đoán (sửa 1/12: bỏ khối chọn loại cây); "Tra cứu gần đây" + "Cây cần theo dõi"; "Bệnh cây hay gặp" 4 thẻ (P6). Chỉ dùng API L1, L2, H1, P1. Ghi vào `specs_disease_library.md` (US-05, BR-12 → BR-15) và `screens/disease_library.md` S1 | Đã chốt (30/11) |
| DS2-22 | Thang chữ mới | Theo review 3.1 | Theo đề xuất (mục 3.2, 3.3): L1 30/600, L2 20/600, L3 16/600, đoạn đọc 16/26, meta 14. Áp cho cả đăng nhập, đăng ký (sửa DS2-17). *(30/11 chưa thêm `type-display`; đã thêm lại ngày 1/12 khi DS2-21 đổi sang hướng A.)* | Đã chốt (30/11, sửa 1/12) |
| DS2-23 | Nền, viền, bóng card | `#F4F4F4`, `#E1E1E1`, bóng nhẹ | Theo đề xuất (2.3, 4.4, 7.8) | Đã chốt (30/11) |
| DS2-24 | Thanh trên; vị trí nút ở màn chi tiết | Thanh trên trắng 64 có breadcrumb; nút vào card cột phải | Theo đề xuất (6.5). **Thay DS2-10 và M4**; thay vị trí nút S3 của `my_plants` (U2 26/11). Kèm P1 → P5 bên dưới | Đã chốt (30/11) |
| DS2-25 | Chip đang chọn | olive-400, viền olive-600, dấu tích; chip bắt buộc cao 40 | Theo đề xuất (7.7) | Đã chốt (30/11) |
| DS2-26 | Chẩn đoán: khoá bước tải ảnh tới khi chọn loại cây | Khoá (đổi hành vi) | **Phương án b: không khoá.** Đánh số hai bước, bước 1 là card nổi bật khi chưa chọn; vẫn chỉ kiểm tra loại cây khi bấm "Tiếp tục" (quyết định 1 của `screens/diagnosis.md`). Lý do: giữ thứ tự C4 UC02 (chọn loại cây ở bước 7, sau khi lấy và chỉnh ảnh); không đổi specs | Đã chốt (30/11) |
| DS2-27 | Căn cột bảng; cột "Mức độ nguy hại" ở lịch sử | Số và tag căn giữa; tách cột; đổi "Trạng thái" → "Dạng kết quả" | Theo đề xuất (7.10). Sửa nguyên tắc mục 1 (số căn giữa, không căn phải). Cột "Mức độ nguy hại" chỉ hiện với lượt `DISEASE`, còn lại "—" (OQ-43) | Đã chốt (30/11) |
| DS2-28 | Ô ngày | Tự làm `DateField` | Tự làm `DateField` (7.2), áp cả 4 chỗ: `history` S1, dashboard "Tuỳ chọn", form cây và ghi chú của `my_plants` | Đã chốt (30/11) |
| DS2-29 | Phạm vi bộ mobile | Chỉ tài liệu | Chỉ là tài liệu cho bản app sau này, không áp vào code; web dưới 768 giữ DS web mục 6. Khi làm app mới chốt cách tách theo nền tảng | Đã chốt (30/11). **Thay bởi DS2-33** (02/12) |
| DS2-31 | Nút đổi ngôn ngữ dùng cờ và mã ngôn ngữ thay cho chữ "English"/"Tiếng Việt" (Dương yêu cầu 01/12, sau UAT P4) | Hai lựa chọn cạnh nhau; một nút hiện ngôn ngữ đang dùng; một nút hiện ngôn ngữ sẽ chuyển sang. Cờ tiếng Anh: Anh hay Mỹ | **Một nút hiện ngôn ngữ đang dùng**: cờ Việt Nam + "VIE" hoặc cờ Anh + "ENG", bấm để đổi; tooltip nói việc sẽ làm. **Cờ Anh** cho tiếng Anh. Áp vào 7.20; cờ SVG ở `components/ds/flags.tsx` | Đã chốt (01/12) |
| DS2-30 | Song ngữ Việt – Anh: định dạng số, ngày và nút đổi ngôn ngữ (`docs/i18n_plan.md`, OQ-75 → OQ-81) | Số theo ngôn ngữ; ngày giữ `dd/MM/yyyy` ở cả hai ngôn ngữ; một nút bật/tắt ở thanh trên (≥ 768), trong menu tài khoản (< 768) và góc trên phải màn đăng nhập, đăng ký | Theo đề xuất. Áp vào 6.5, 7.20, 9.1, 9.2; mô tả màn ở `../screens/i18n.md` | Đã chốt (01/12) |
| DS2-32 | Ô chọn giờ cho "Đặt lịch nhắc" (CR `my_plants` 01/12, OQ-83); DS chưa có ô giờ | `input type="time"` gốc (định dạng theo trình duyệt, có thể 12 giờ); ô chữ mặt nạ `hh:mm` như `DateField`; thêm thư viện chọn giờ | **Ô chữ mặt nạ `hh:mm` 24 giờ + nút `Clock` mở bảng chọn của trình duyệt**, cùng cách DS2-28, không thêm thư viện. Áp vào 7.2 | Claude làm theo CR 01/12, chờ Dương duyệt |
| DS2-33 | Áp bộ mobile (homai v1) cho bản app PWA (thay DS2-29; `docs/mobile_app_plan.md` mục 4, 8) | Bộ mobile áp theo bề rộng dưới 768, mức "lớp da" 3 tầng; giữ thang chữ web; khu quản trị dùng chung | **Theo đề xuất ở mọi mục** (Q2 → Q5). Dưới 768: token tông và chiều sâu (`--surface-canvas` #F7F7F7, card không viền không bóng, thời lượng chuyển động của bộ mobile); nút và ô nhập viên thuốc cao 52; nút chỉ có icon tròn 44; card bo 32 padding 20; chip cao 46, đang chọn nền `surface-inverse`; segmented bo tròn, mục cao 44; sheet đáy bo 32, thanh nắm 84 × 5; toast nền `surface-inverse` bo 24; dock nút 54, không bóng; seam + notch ở cụm card kết quả chẩn đoán, chi tiết bệnh, "Cách hoạt động"; nền sage trang chủ. Từ 768 giữ nguyên DS web. Bản chạy thật: `frontend/styles/mobile.css` và lớp `max-md:` trong component dùng chung. Giữ của DS web: thang chữ, màu chữ, màu trạng thái, padding ngang ô nhập (12), mép trang (16) | Đã chốt (02/12) |

**Bản v3 "Mầm" (Dương chốt 09/12/2026; chi tiết và chỗ lệch bản vẽ ở `docs/ui_v3_migration.md` mục 2.2, 7.2). Các dòng này thắng DS2-xx và P1 → P9 khi mâu thuẫn:**

| # | Câu hỏi | Quyết định | Trạng thái |
|---|---|---|---|
| DS3-01 | Font | ~~Plus Jakarta Sans cho chữ~~ (DS3-13 thay), Geist Mono cho chữ số; qua `next/font/google`, không thêm dependency. **Thay DS2-01** | Đã chốt (09/12), cài 10/12; phần chữ thay bằng DS3-13 |
| DS3-02 | Thang chữ | Giữ tên `type-*`, đổi giá trị theo mục 0.1; dùng ~~độ đậm 600 / 700 / 800~~ (DS3-13 thay) và cỡ 13. **Thay DS2-22** (giá trị) | Đã chốt (09/12), cài 10/12; độ đậm thay bằng DS3-13 |
| DS3-03 | Hình khối | Card bo 28; nút, ô nhập, chip, tag là viên thuốc; tag trạng thái có chấm màu; control 32 / 40 / 48 | Đã chốt (09/12), cài 10/12 |
| DS3-04 | Nền và card | Nền trang `#E9EBDD`; card trắng không viền, không bóng; nền chìm `#F3F4EC`. **Thay DS2-23** | Đã chốt (09/12), cài 10/12 |
| DS3-05 | Khung từ 768 | Sidebar trắng nổi bo 28 rộng 248; menu tài khoản ở đáy sidebar; bỏ thanh trên 64, nút đổi ngôn ngữ và chuông cùng hàng tiêu đề trang. **Thay DS2-02 (màu, kích thước), DS2-12 (màu), DS2-24 (thanh trên)** | Đã chốt (09/12), cài 10/12 |
| DS3-06 | Sidebar thu gọn và breadcrumb | Giữ nút thu/mở (thu còn 72, tự thu ở 768–1279); không vẽ breadcrumb | Mặc định của Claude (10/12), **Dương duyệt 10/12** |
| DS3-07 | Nút ở màn chi tiết | Kết quả chẩn đoán và chi tiết tra cứu có "Chẩn đoán lại" ở hàng tiêu đề trang; chi tiết cây giữ nút trong card thông tin. **Sửa DS2-24 và P4** | Đã chốt (09/12), cài ở V2 |
| DS3-08 | Card kết quả | Card nền tối; nút chính `accent`, nút phụ `inverse`. **Sửa P3** (dải đầu theo tone) ở màn kết quả | Đã chốt (09/12); kiểu nút cài 10/12, màn cài ở V2 |
| DS3-09 | Khu quản trị | Kiểu D1: card bo 20 viền mảnh, số liệu mono, tiêu đề bảng nền chìm, dòng 48 | Đã chốt (09/12), cài 10/12 |
| DS3-10 | Dưới 768 | Thanh trên sáng; dock tối có nhãn ngắn ở mục đang chọn; sheet bo 28; bỏ seam, notch, nền sage. **Thay DS2-33** | Đã chốt (09/12), cài 10/12 (gỡ lớp cũ trong từng màn ở V2) |
| DS3-11 | Minh hoạ trạng thái rỗng | Giữ 14 minh hoạ đang có | Đã chốt (09/12) |
| DS3-13 | Font chữ giao diện. Dương so 4 phương án trên Figma (khung F1, F2, đã xoá sau khi chốt): 0 giữ Plus Jakarta Sans; A Google Sans Flex giữ độ đậm v3; B Google Sans Flex tiêu đề 500; C Google Sans Flex tiêu đề 600, nhãn 500 | **Phương án C**: Google Sans Flex (`next/font/google`, bộ `latin` + `vietnamese`, trục `opsz`) cho chữ, Geist Mono giữ cho chữ số. Độ đậm chỉ 400 / 500 / 600: `font-semibold` → `font-medium`, `font-bold` và `font-extrabold` → `font-semibold` (chữ số Geist Mono: `font-bold` → `font-semibold`, `font-semibold` giữ). Bỏ `letter-spacing` âm. **Thay phần chữ của DS3-01 và độ đậm của DS3-02** | Đã chốt (Dương, 10/12), cài 10/12 |
| DS3-14 | Nút và icon trùng màu nền olive. Dương yêu cầu 10/12: "Các Icon và Button mà đang bị trùng màu nền background olive, đổi thành sử dụng màu #CBD77E như logo cũng được" | (1) Nút **Secondary Gray** trên card, sheet, hộp thoại: nền `bg-accent-bold` (olive-400), chữ và icon `text-fg-on-accent`, hover `-hover` (olive-300), nhấn `-pressed` (olive-500), focus `focus-neutral`; vô hiệu giữ `bg-disabled`. Trong vùng `data-on="canvas"` vẫn nền trắng chữ `text-control`. (2) **Ô icon tròn 40** (`IconTile` của nhật ký, lịch nhắc, thẻ thông báo; ô icon "Hướng dẫn chụp"; ô mũi tên của thẻ bệnh) nền `bg-accent-bold`, icon `text-fg-on-accent`. (3) Giữ nguyên: ô minh hoạ trạng thái rỗng, ô số bước trang chủ, ô giữ chỗ của dashboard. Kiểu nút `accent` vẫn chỉ cho nền tối (DS3-08); đây là màu của Secondary Gray, không đổi tên kiểu. Code: `components/ui/button.tsx` (`SECONDARY_GRAY`), `components/plants/plant-timeline.tsx` (`IconTile`), `diagnosis/pick-photo.tsx`, `library/disease-card.tsx` | **Dương yêu cầu 10/12**, Claude chọn phạm vi (1) → (3), chờ Dương xem |
| DS3-12 | Hình mẫu trong repo | ~~Xuất khung Figma thành PNG vào `design_system/web/v3/mockups/`~~ **Bỏ**: repo công khai, file Figma là của công ty. Cần hình mẫu thì xuất vào `design_system/ref/` (không vào git) | **Bỏ (Dương, 10/12)** |

**Câu phụ chốt cùng DS2-21, DS2-24 (Dương chốt 30/11, theo đề xuất):**

| # | Câu hỏi | Quyết định |
|---|---|---|
| P1 | Ảnh ở màn kết quả, chi tiết tra cứu: vuông hay 4:3 | Giữ **vuông** (quyết định 4 của `screens/diagnosis.md`; ảnh gửi AI luôn vuông) |
| P2 | Gợi ý "Bấm vào ảnh để phóng to" | **Bỏ** gợi ý, không thêm chức năng phóng to (giữ quyết định 5 của `screens/diagnosis.md`) |
| P3 | Dải đầu theo dạng kết quả làm `HEALTHY` hiện "Cây khoẻ mạnh" hai lần | **Chấp nhận** để 3 dạng thống nhất. Thay quyết định 6 của `screens/diagnosis.md` (tag trên ảnh) |
| P4 | Hàng nút theo dạng kết quả | `DISEASE`: Primary "Xem chi tiết bệnh" (khi `detailAvailable`), dưới là Secondary Brand "Lưu vào cây trồng của tôi" và Secondary Gray "Chẩn đoán lại" chia đôi. `HEALTHY`: Primary "Chẩn đoán lại", dưới là Secondary Brand rộng hết. `UNCERTAIN`: Primary "Chụp lại", dưới là Secondary Brand rộng hết. Giữ dòng "Đã lưu vào hồ sơ cây {tên}" và dòng BR-14 |
| P5 | Nhãn "Tên cây" hay "Cây trồng đã gắn"; vị trí card thông tin | Giữ **"Tên cây"** (C4 Bảng 4.6, OQ-44), chỉ hiện khi đã gắn cây. Card "Thông tin lượt tra cứu" ở vị trí 3 cột phải (thay quyết định 4 của `screens/history.md`) |
| P6 | Số thẻ bệnh trên trang chủ | **4** (một hàng). Đổi OQ-37 (trước: 6) |
| P7 | Dòng nhắc việc trên thẻ cây (cần API mới) | **Bỏ**, giữ quyết định U2 của `my_plants` (không đổi API) |
| P8 | Dashboard | Giữ tên C4 "Số lượt chẩn đoán"; mô tả page header dùng câu đã duyệt "Từ dd/MM/yyyy đến dd/MM/yyyy"; "Tuỳ chọn" mở hàng hai ô ngày ngay dưới page header; giữ tag % (OQ-61), tiêu đề ẩn "Hạng", trục biểu đồ theo `screens/dashboard.md` |
| P9 | "{total} lượt tra cứu" ở lịch sử | Lấy `total` của H1 theo bộ lọc hiện tại, không gọi thêm API |

## 14. Nguồn

| Nguồn | Nội dung đã dùng |
|---|---|
| `ref/Document · Style Guide.png` | Nguyên tắc thị giác, khung app, pattern, quy tắc "Không làm" |
| `ref/Color-Primitives.png`, `ref/Color-Semantic.png`, `ref/Bảng màu.png` | Cấu trúc 3 lớp, tên token Semantic, hue các dải màu |
| `ref/Typography Rules.png`, `ref/Typo Ref.png` | Thang chữ (ưu tiên bản Typography Rules 02/11/2026) |
| `ref/Doc · Button.png`, `ref/Button.png` | Kích thước và token theo trạng thái của nút (ảnh @4x: 96/128/160 px = 24/32/40) |
| `ref/Dropdown.png` | Mục 32, mục 2 dòng 54, các trạng thái (ảnh @2x) |
| `ref/Tooltip.png` | Padding 8 × 12, rộng tối đa khoảng 328, kiểu tối và sáng (ảnh @3x) |
| `ref/Elevation · Focus.png` | Hai mức nổi, vòng focus spread 4 không blur |
| `ref/Notification Ref.png` | Thông báo rộng 320–340, 4 tone, kiểu trung tính có icon tròn |
| `ref/Loading Spinner.png` | Spinner tròn, thanh, ba chấm. Chọn spinner tròn và thanh |
| `ref/Cursors.png` | Bộ con trỏ |
| `ref/Empty States/Style 01.svg` | 14 minh hoạ đã cắt sang `assets/empty-states/` |
| Bộ homai, nay `../mobile/` | 5 màu gốc, font, dock mobile, số chữ mảnh, sọc oliu |
| `review_v2.1/UI_REVIEW_v2.1.md`, `review_v2.1/mockups/` | Bản 2.1: thang chữ, nền và card, thanh trên, chip, bảng, biểu đồ, bố cục từng màn (30/11) |
