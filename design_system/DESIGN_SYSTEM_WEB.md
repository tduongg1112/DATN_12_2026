# Design system Web v2 — Hệ thống quản lý sức khoẻ cây trồng

> **Phiên bản:** 2.0 · 26/11/2026 · **Trạng thái:** v2.0 · đã áp dụng (U1 → U3 xong 28/11/2026, Dương chốt). Quyết định bổ sung ở mục 13.
> **Thay thế:** bộ `../../design/` (bản homai, thiết kế cho mobile) khi làm giao diện web. Sau khi duyệt, file này là **nguồn sự thật duy nhất** cho giao diện. `../../design/` chỉ còn giá trị lịch sử.
> **Nguồn:** cấu trúc, kích thước, trạng thái và component lấy từ bộ DS web của công ty trong `ref/`. Tone màu giữ theo bản homai: Lunar Shadow, Clean White, Gray Whisper, Gentle Olive, Winter Hazel.

Ký hiệu nguồn dùng trong file:

| Nhãn | Nghĩa |
|---|---|
| **[REF]** | Lấy nguyên từ ref công ty (cấu trúc, số đo, quy tắc) |
| **[REF→]** | Lấy từ ref, đổi màu hoặc đổi chi tiết cho hợp đồ án |
| **[HOM]** | Giữ từ bản homai cũ |
| **[ĐATN]** | Riêng của đồ án, ref không có |

---

## 0. Đọc file này thế nào (cho Claude Code)

1. Đọc theo thứ tự: mục 1 → 2 → 3 → 4 → 5 → 6, rồi tra mục 7 (component) và mục 8 (màn hình) khi làm đến. Mục 10 là phần cài vào code.
2. **Không mở ảnh trong `ref/`**: ảnh rất lớn (tới 18 000 px) và mọi số liệu cần dùng đã được chép vào file này. Minh hoạ đã cắt sẵn nằm ở `assets/empty-states/`.
3. Mọi giá trị nằm trong token ở mục 10.1. Component chỉ dùng token **Semantic**, không dùng Primitive, không dùng mã màu thô.
4. Gặp chỗ file này không nói: áp dụng các nguyên tắc ở mục 1, rồi ghi vào phần "Câu hỏi mở" (mục 13) để Dương chốt. Không tự đặt quy tắc mới.

---

## 1. Nguyên tắc thị giác

| Nguyên tắc | Cách làm | Nguồn |
|---|---|---|
| Hiện đại, tinh gọn | Chỉ giữ thứ giúp người dùng thao tác, bỏ trang trí thừa | [REF] |
| Mềm mại | Tách vùng bằng khoảng trắng và card viền mảnh. Không dùng divider cắt ngang cả trang, không chia vùng bằng nền tối/sáng | [REF] |
| Mật độ vừa, đọc nhanh | Chữ nội dung 14/22. Dòng bảng 48–52. Hành động đặt sát nội dung | [REF] |
| Một hành động chính | Mỗi màn (hoặc mỗi modal) có tối đa **1 nút Primary**. Các nút còn lại dùng Secondary Gray (huỷ, quay lại) hoặc Secondary Brand (hành động phụ cùng hướng) | [REF] |
| Trạng thái rõ ràng | Màn ở trạng thái nghỉ luôn hiển thị mặc định. Chỉ dùng "đang chọn" đúng ngữ cảnh | [REF] |
| Không vỡ, không lệch | Chữ không xuống dòng làm lệch hàng. Không element nào bị cắt. Số trong cột căn phải, dùng `tabular-nums` | [REF] |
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
| `surface-canvas` | gray-75 (Gray Whisper) | Nền trang, phía sau card |
| `surface-default` | gray-0 | Card, panel, thanh menu trái |
| `surface-subtle` | gray-50 | Khối phụ đặt trong card |
| `surface-sunken` | gray-100 | Header bảng, vùng lõm nhẹ |
| `surface-overlay` | gray-0 | Dropdown, popover, modal, toast (luôn đi kèm `elevation-overlay`) |
| `surface-inverse`, `-hover` | gray-800, gray-700 | Thanh điều hướng, tooltip, dock mobile |

**Nền phần tử tương tác** (nghỉ → hover → nhấn → vô hiệu)

| Token | Giá trị | Dùng khi |
|---|---|---|
| `bg-brand-bold` · `-hover` · `-pressed` · `-disabled` | gray-800 · 700 · 900 · 400 | Nút Primary |
| `bg-brand-subtle` · `-hover` · `-pressed` | olive-100 · 200 · 300 | Nút Secondary Brand |
| `bg-brand-subtlest` | olive-50 | Nền nhạt cho khối gợi ý, vùng kéo thả khi đang thả |
| `bg-highlight` | olive-400 | Tag nổi bật ("Đang phổ biến"), cột biểu đồ đang chọn. Chữ trên đó luôn `text-default` |
| `bg-neutral` · `-hover` · `-pressed` | gray-200 · 250 · 300 | Nút Secondary Gray, nền segmented, tag trung tính |
| `bg-neutral-subtle` · `-hover` · `-pressed` | trong suốt · gray-200 · 250 | Nút Text, Link, icon button không nền |
| `bg-danger-bold` · `-hover` · `-pressed` | crimson-600 · 500 · 700 | Nút Primary Negative |
| `bg-danger-subtle` · `-hover` · `-pressed` | crimson-100 · 200 · 300 | Nút Secondary Negative |
| `bg-disabled` | gray-100 | Nền nút Secondary/Tertiary vô hiệu |
| `bg-field`, `bg-field-disabled` | gray-0, gray-100 | Nền input, select, textarea |
| `bg-item-hover` | gray-100 | Hover dòng bảng, mục dropdown, mục menu |
| `bg-item-selected` · `-hover` | olive-100 · olive-200 | Dòng, mục menu, chip, mục dropdown đang chọn |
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
| `border-subtlest` | gray-200 | Viền card, panel dropdown, divider trong card và bảng |
| `border-strong` | gray-400 | Viền cần nổi rõ trên nền xám |
| `border-brand`, `-hover` | olive-700, olive-800 | Nút Tertiary Brand |
| `border-focus` | olive-600 | Input hover và focus |
| `border-selected` | olive-400 | Chip, card, dòng đang chọn |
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
| `text-default` trên trắng / trên canvas | 14.74 / 13.76 | Đạt |
| `text-subtle` trên trắng / trên canvas | 7.69 / 7.18 | Đạt |
| `text-subtlest` trên trắng / canvas / sunken | 4.95 / 4.62 / 4.50 | Đạt, sát ngưỡng trên nền sunken |
| `text-brand` trên trắng / trên `bg-item-selected` | 6.52 / 5.71 | Đạt |
| `text-danger` trên `bg-danger-subtlest` | 5.56 | Đạt |
| `text-warning` trên `bg-warning-subtlest` | 6.46 | Đạt |
| `text-info` trên `bg-info-subtlest` | 5.45 | Đạt |
| Trắng trên `bg-brand-bold` / `bg-danger-bold` / `bg-control-on` | 14.74 / 4.81 / 4.44 | Đạt (dấu tích là đồ hoạ, cần ≥ 3) |
| `text-default` trên `bg-highlight` | 9.52 | Đạt. **Không** đặt chữ trắng lên olive-400 (1.55) |
| `text-inverse-subtle` trên `surface-inverse` | 10.04 | Đạt |
| olive-400 trên gray-700 (icon tab đang chọn) | 6.80 | Đạt |
| `text-placeholder` trên trắng | 2.58 | Như ref. Không dùng cho nội dung cần đọc |

---

## 3. Chữ

### 3.1 Font

- **Be Vietnam Pro** cho toàn bộ giao diện, nạp bằng `next/font/google` với bộ `latin` và `vietnamese`, các weight 300, 400, 500, 600 [HOM].
- Mã (mã lớp mô hình, mã lỗi): font mono của hệ thống (`--font-family-mono`), không nạp thêm font.
- Ref dùng Roboto. Đồ án giữ Be Vietnam Pro vì đây là font nhận diện đang dùng và có dấu tiếng Việt chuẩn. Muốn đổi sang Roboto thì chỉ đổi biến `--font-family-sans`; thang chữ dưới đây vẫn giữ nguyên.

### 3.2 Độ đậm

| Ref | Be Vietnam Pro | Tailwind | Dùng |
|---|---|---|---|
| Light | 300 | `font-light` | Chỉ cho số liệu hero (H0) |
| Regular | 400 | `font-normal` | Nội dung |
| Medium | 500 | `font-medium` | Tiêu đề, nhãn nút, nhãn form, chữ cần nhấn nhẹ |
| Bold | 600 | `font-bold` (đã map về 600) | Rất hạn chế: số đếm cần nhấn mạnh |

Không dùng `font-semibold` và weight 700 trở lên.

### 3.3 Thang chữ [REF]

| Text style | Class | Cỡ / dòng | Weight mặc định | Dùng cho |
|---|---|---|---|---|
| H0 | `type-h0` | 46 / 54 | 300 | Một số liệu hero trên màn (tổng lượt chẩn đoán) |
| H1 | `type-h1` | 38 / 46 | 500 | Tiêu đề lớn (trang giới thiệu, đăng nhập) |
| H2 | `type-h2` | 30 / 40 | 400 | Số liệu KPI trong card |
| H3 | `type-h3` | 24 / 32 | 500 | **Tiêu đề trang**, tên bệnh ở trang kết quả |
| H4 | `type-h4` | 20 / 28 | 500 | Tiêu đề khu vực, tiêu đề drawer |
| Title | `type-title` | 16 / 24 | 500 | Tiêu đề card, modal; nhãn nút L |
| Body | `type-body` | 14 / 22 | 400 | **Mặc định** mọi nội dung, nhãn nút S/M, input |
| Footnote | `type-footnote` | 12 / 18 | 400 | Meta, mô tả phụ, tag, badge chữ |
| Code | `type-code` | 14 / 22 | 400 | Mã lớp, mã lỗi |
| Badge số | `type-badge` | 10 / 14 | 500 | **Chỉ** badge đếm trên chuông thông báo [REF ngoại lệ] |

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
| `radius-xxl` | 16 | `rounded-2xl` | Modal, drawer, card nổi bật |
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

Ref có hai mức nổi: **raised** cho phần tử trên mặt phẳng, **overlay** cho lớp nổi lên trên tất cả. Card mặc định **không có bóng**, chỉ có viền `border-subtlest`.

| Token | Giá trị | Dùng cho |
|---|---|---|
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
| Khoảng cách giữa các khối dọc | 24 | 16 | 16 |
| Padding trong card | 24 | 24 | 16 |

Tổ hợp hay dùng ở desktop: 8 + 4 (nội dung + cột phụ), 7 + 5 (ảnh + kết quả), 4 + 4 + 4 (lưới thẻ), 12 (bảng). Cột biểu mẫu tối đa 720 [ĐATN]. Modal biểu mẫu rộng 520 [REF].

### 6.5 Page header

- Chiều cao theo nội dung, cách khối đầu tiên 24.
- Trái:
  - Nút quay lại (icon button M Tertiary Gray, `ArrowLeft`), chỉ có ở màn chi tiết.
  - Breadcrumb `type-footnote text-subtlest` (khu quản trị, trang chi tiết).
  - Tiêu đề `type-h3`.
  - Mô tả `type-body text-subtle`, tuỳ chọn.
- Phải: nhóm hành động, cách nhau 8, căn đáy với tiêu đề. Tối đa 1 Primary, đứng ở ngoài cùng bên phải.
- Mobile: nhóm hành động xuống dòng dưới tiêu đề. Hành động Primary có thể chuyển thành nút L rộng hết ở cuối trang.

### 6.6 Khuôn trang

| Khuôn | Bố cục desktop | Màn dùng |
|---|---|---|
| **Tổng quan** | Page header + lưới card (7+5 hoặc 8+4) | Trang chủ (bệnh cây hay gặp), Dashboard |
| **Danh sách** | Page header + card chứa toolbar (tìm, lọc) + bảng hoặc lưới thẻ + phân trang | Lịch sử tra cứu, Thư viện bệnh, Cây trồng của tôi, Thông báo, danh mục quản trị |
| **Chi tiết** | Page header có nút quay lại + 8 (nội dung) / 4 (thông tin, hành động) | Kết quả chẩn đoán, chi tiết lượt tra cứu, chi tiết bệnh, chi tiết cây |
| **Tác vụ** | Page header + 8 (vùng làm việc) / 4 (hướng dẫn) | Chẩn đoán (chọn cây, tải ảnh, chỉnh ảnh) |
| **Biểu mẫu** | Page header + 1 card tối đa 720, footer hành động căn phải | Thêm/sửa cây, thêm/sửa bệnh, hồ sơ |
| **Xác thực** | Nền canvas, card 440 giữa màn, bo 16, padding 32 | Đăng nhập, đăng ký |
| **Chụp ảnh** | Toàn màn nền đen, không top nav | Camera (giữ như bản cũ) |

---

## 7. Component

Mỗi component ghi: cấu tạo, kích thước, trạng thái, và token dùng cho từng phần. Component shadcn có sẵn trong repo dựng trên `@base-ui/react` (không phải Radix); xem file trong `components/ui/` trước khi dùng.

### 7.1 Button [REF→]

Có 7 kiểu × 3 cỡ × 3 dạng (chữ / chữ + icon / chỉ icon). Mọi kiểu có bản Negative cho hành động phủ định. Cỡ xem mục 4.3.

| Kiểu | Nghỉ | Hover | Nhấn | Vô hiệu |
|---|---|---|---|---|
| **Primary** | `bg-brand-bold` · `text-inverse` · `elevation-button-primary` | `bg-brand-bold-hover` | `bg-brand-bold-pressed` + `focus-brand` | `bg-brand-bold-disabled` · `text-inverse` |
| **Secondary Brand** | `bg-brand-subtle` · `text-brand` | `bg-brand-subtle-hover` | `bg-brand-subtle-pressed` + `focus-brand` | `bg-disabled` · `text-disabled` |
| **Secondary Gray** | `bg-neutral` · `text-control` | `bg-neutral-hover` | `bg-neutral-pressed` + `focus-neutral` | `bg-disabled` · `text-disabled` |
| **Tertiary Brand** | `surface-default` · viền `border-brand` · `text-brand` | viền `border-brand-hover` · `text-brand-hover` | + `focus-brand` | viền `border-disabled` · `text-disabled` |
| **Tertiary Gray** | `surface-default` · viền `border-default` · `text-control` · `elevation-button-default` | `bg-neutral` | `bg-neutral-hover` + `focus-neutral` | viền `border-disabled` · `text-disabled` |
| **Text** | trong suốt · `text-control` | `bg-neutral-subtle-hover` | `bg-neutral-subtle-pressed` | `text-disabled` |
| **Link** | trong suốt · `text-brand` · padding ngang 8 | `bg-neutral-subtle-hover` | `bg-neutral-subtle-pressed` | `text-disabled` |
| **Primary Negative** | `bg-danger-bold` · `text-inverse` | `bg-danger-bold-hover` | `bg-danger-bold-pressed` + `focus-danger` | `bg-brand-bold-disabled` |
| **Secondary Negative** | `bg-danger-subtle` · `text-danger` | `bg-danger-subtle-hover` | `bg-danger-subtle-pressed` + `focus-danger` | `bg-disabled` · `text-disabled` |
| **Tertiary Negative** | `surface-default` · viền `border-danger` · `text-danger` | viền `border-danger-hover` | + `focus-danger` | viền `border-disabled` · `text-disabled` |

- Focus bằng bàn phím dùng cùng vòng focus của trạng thái nhấn.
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
- **Date:** dùng `input type="date"` có style như input (OQ-42). Khoảng ngày gồm 2 ô "Từ ngày", "Đến ngày" đặt cạnh nhau, cách 8.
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

- **Chip lọc** (chọn một hoặc nhiều giá trị của một thuộc tính, ví dụ loại cây):
  - Cao 32, padding 0 12, bo full, viền `border-default`, nền trắng, chữ `text-control font-medium`.
  - Có thể kèm số đếm `type-footnote text-subtlest`.
  - Đang chọn: nền `bg-item-selected`, viền `border-selected`, chữ `text-selected`. Hover: `bg-item-hover`.
  - Đặt `aria-pressed`.
  - Quá 6 chip thì chuyển sang Select.
- **Segmented** (2–4 lựa chọn loại trừ nhau, ví dụ dạng kết quả):
  - Rãnh `bg-neutral`, bo 8, padding 2.
  - Mục cao 28, bo 6, chữ `text-subtle font-medium`.
  - Mục đang chọn: nền trắng, chữ `text-default`, `elevation-button-default`.
  - Dùng `role="radiogroup"`.
- **Tabs gạch chân** (chuyển nội dung trong cùng trang, ví dụ Tổng quan / Nhật ký / Nhắc việc của một cây):
  - Cao 40, chữ `type-body font-medium text-subtle`, cách nhau 24.
  - Tab đang chọn: chữ `text-default`, gạch dưới 2px màu `bg-brand-bold`.
  - Hàng tab có viền dưới `border-subtlest`.

### 7.8 Card [REF]

- **Khung:** nền `surface-default`, viền `border-subtlest`, bo 12, padding 24 (mobile 16), không bóng.
- **Header** (tuỳ chọn), cách thân 16:
  - Trái: tiêu đề `type-title`, mô tả `type-footnote text-subtlest`.
  - Phải: một hành động. Có thể là link "Xem tất cả" kèm `ArrowRight` 16, nút Secondary Gray S, hoặc `ChevronRight`.
- Thân: các khối cách nhau 16–24.
- Footer (tuỳ chọn): hành động căn phải, cách thân 24. Không kẻ viền trên.
- **Card bấm được:** cả card là link. Hover thêm `elevation-raised` và viền `border-subtle`. Focus dùng `focus-brand`.
- **Card đang chọn:** viền `border-selected`, nền `bg-brand-subtlest`.
- **Card trong modal:** padding 20, cách nhau 8 [REF].
- **Thẻ có ảnh** (thẻ bệnh, thẻ cây):
  - Ảnh trên cùng tỉ lệ 16:9, bo 8, nằm trong padding 16 của card. Tag đặt góc trái trên ảnh, cách mép 12.
  - Dưới ảnh: tên `type-title`, dòng meta `type-footnote text-subtlest`, mô tả `type-body text-subtle` tối đa 2 dòng, rồi tag.

### 7.9 Info row [REF]

Hiển thị cặp nhãn – giá trị trong màn chi tiết.

- Cao tối thiểu 32. Nhãn bên trái `type-body text-subtlest` rộng 160 (mobile: nhãn nằm trên giá trị). Giá trị bên phải `type-body text-default`.
- Nhóm nhiều dòng liền nhau, không kẻ viền giữa các dòng.

### 7.10 Bảng và danh sách [REF]

**Bảng**

- **Khung:** viền `border-subtlest`, bo 12, `overflow: hidden`.
- **Header:** cao 46, nền `surface-sunken`, chữ `type-body font-medium text-subtle`. Cột số căn phải.
- **Dòng:**
  - Cao 48 (chỉ chữ) hoặc 52 (có ảnh 40 hoặc avatar 32). Padding ngang 16.
  - Viền trên 1px `border-subtlest`. Dòng cao bằng nhau, các cột thẳng hàng.
- **Trạng thái dòng:** hover `bg-item-hover`. Đang chọn `bg-item-selected`. Dòng bấm được có con trỏ `pointer`.
- **Cột hành động:** cuối dòng, icon button S hoặc M. Có thể hiện rõ hơn khi hover, nhưng **luôn** truy cập được bằng bàn phím và trên màn cảm ứng.
- **Chọn nhiều:** cột checkbox đầu bảng. Phía trên bảng có hàng "Đã chọn {n}/{tổng}" cùng các hành động hàng loạt [REF].
- Bảng rộng hơn màn hình thì cuộn ngang trong khung của nó. Trên mobile, bảng chuyển thành danh sách thẻ.

**Danh sách** (danh sách lịch sử, thông báo):

- Mỗi mục: padding 16 0. Mục cách nhau bằng đường 1px `border-subtlest`. **Không dùng nét đứt.**
- Cả mục bấm được thì hover `bg-item-hover`, bo 8, viền âm để không lệch hàng.

**Phân trang:**

- Gồm nút Tertiary Gray icon-only M (`ChevronLeft`, `ChevronRight`) và số trang dạng nút Text M.
- Trang hiện tại có nền `bg-item-selected`, chữ `font-medium`.
- Bên trái là "Hiển thị {a}–{b} trên {tổng}" `type-footnote text-subtlest`.
- Danh sách cuộn dài dùng nút Secondary Gray "Xem thêm" (giữ theo OQ-37).

### 7.11 Modal, alert dialog, drawer, sheet [REF]

| | Rộng | Bo | Padding | Ghi chú |
|---|---|---|---|---|
| Modal nhập liệu | 520 | 16 | 24, các khối cách 24 | Header: tiêu đề `type-title` + mô tả 1 câu + nút đóng `X` (Text, M). Không kẻ viền dưới header và trên footer |
| Modal nội dung | ~880 | 16 | 24 | Bên trong dùng card trắng bo 12. Chia 2 vùng nội dung bằng 1 divider `border-subtlest` |
| Alert dialog (xác nhận) | 440 | 16 | 24 | Tiêu đề `type-title text-strong`, mô tả `type-body text-subtle`, footer: Secondary Gray "Huỷ" + Primary hoặc Primary Negative |
| Drawer phải | 760 | 16 ở cạnh trái | 24 | Header cao 64. Footer hành động căn phải |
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

### 7.16 Thanh độ tin cậy và tiến độ [HOM]

- Cao 8, bo full, rãnh gray-200.
- Phần đầy dùng `--stripe-brand` (sọc chéo olive-400/olive-300). Đây là chỗ duy nhất còn dùng sọc của bản homai.
- Số `type-h4` (trang kết quả) hoặc `type-body font-medium` (trong danh sách), kèm `%`, đặt bên phải nhãn "Độ tin cậy".
- Luôn có số đi kèm. Đặt `role="meter"` cùng `aria-valuenow`.

### 7.17 Vùng tải ảnh [ĐATN]

- **Khung:** viền nét đứt 1.5px `border-default`, bo 12, nền `surface-subtle`, padding 32, căn giữa.
- **Nội dung:**
  - Icon `ImageUp` 24 `icon-subtle`, hoặc minh hoạ `upload.png` 80.
  - Dòng "Kéo ảnh vào đây hoặc", rồi nút Primary M "Tải ảnh lên".
  - Dòng gợi ý `type-footnote text-subtlest` "JPG, PNG, tối đa 10 MB".
- **Đang kéo ảnh vào:** viền `border-brand`, nền `bg-brand-subtlest`.
- **Lỗi:** viền `border-danger`, dòng lỗi đúng câu trong specs.
- "Chụp ảnh" là nút Secondary Gray M đặt dưới khung (mở camera qua `lib/device/`).

### 7.18 Avatar, breadcrumb, KPI

- **Avatar:** tròn, cỡ 24 / 32 / 40 / 48. Chưa có ảnh thì hiện chữ cái đầu `font-medium` trên nền gray-600, chữ trắng.
- **Breadcrumb:** `type-footnote`. Mục trước là link `text-subtlest`, hover `text-default`. Mục hiện tại `text-default`. Ngăn cách bằng `/` hoặc `ChevronRight` 12.
- **KPI trong card:**
  - Nhãn `type-body text-subtle`.
  - Số `type-h2` kèm đơn vị `type-footnote text-subtlest` cách 4, căn đáy.
  - So sánh kỳ trước là tag tone (tăng hoặc giảm), tuỳ chọn.
  - Một số hero cho cả màn dùng `type-h0 font-light`.

### 7.19 Biểu đồ [ĐATN]

- Vẽ bằng SVG như đã chốt ở `design/screens/dashboard.md` (TD-34, không thêm thư viện).
- **Lưới và trục:**
  - Lưới ngang nét đứt `border-subtlest`, không lưới dọc.
  - Nhãn trục `type-footnote text-subtlest`.
- **Đường:** dày 2, màu `chart-1`, điểm tròn 6.
- **Cột:** bo trên 4, màu gray-200. Cột đang chọn dùng `--stripe-brand`.
- **Tooltip điểm dữ liệu:** dùng tooltip sáng (7.5).
- Mỗi biểu đồ kèm bảng `sr-only` cho trình đọc màn hình.

---

## 8. Áp vào màn hình đồ án

Phần này chỉ đổi **cách trình bày**. Danh sách màn, nội dung, câu chữ và hành vi vẫn theo `design/screens/<feature>.md` và specs. Khi chuyển từng feature, Claude Code sửa phần "Bố cục desktop / mobile" và cột "Class" trong file screens tương ứng theo các công thức dưới đây.

| Màn (route) | Khuôn | Bố cục desktop mới |
|---|---|---|
| Trang chủ – bệnh cây hay gặp (`/`) | Tổng quan | Page header "Bệnh cây hay gặp" + link "Xem tất cả". Lưới 7 + 5: trái là thẻ có ảnh lớn (ảnh 16:9, tag nổi bật, status tag mức nguy hại, tên `type-h4`, mô tả 3 dòng); phải là card danh sách 5 mục (ảnh 1:1 56, tên `type-title`, loại cây, mô tả 2 dòng), mục cách nhau bằng đường `border-subtlest` |
| Chẩn đoán (`/diagnose`) | Tác vụ | Page header có nút quay lại. Lưới 8 + 4. Trái: card "Chọn loại cây" (chip lọc chọn một, bắt buộc, OQ-05) rồi vùng tải ảnh 7.17. Phải: card "Hướng dẫn chụp", mỗi mục là icon trong ô tròn 40 + tiêu đề `type-body font-medium` + mô tả `type-footnote` |
| Chỉnh ảnh, đang phân tích | Tác vụ | Ảnh trong card bên trái, công cụ (xoay, sáng, tương phản) là thanh nút Tertiary Gray S ở dưới ảnh. Đang phân tích: thanh tiến trình chạy lặp + câu trạng thái từ specs, không che ảnh |
| Kết quả (`/diagnose/result`) | Chi tiết | Lưới 7 + 5. Trái: card ảnh (4:3, bấm để phóng to). Phải: card kết quả (status tag, tên bệnh `type-h3`, loại cây, thanh độ tin cậy, các kết quả hạng 2–3 dạng info row); card "Cách xử lý" (danh sách có đánh số). Hành động trên page header: Primary "Lưu vào cây trồng của tôi", Secondary Gray "Chẩn đoán lại" |
| Lịch sử tra cứu (`/history`) | Danh sách | Page header + nút Tertiary Gray "Chọn" (chọn nhiều). Card chứa toolbar (search 320, chip loại cây, segmented dạng kết quả, 2 ô ngày) và bảng: ảnh 40, kết quả (tên + loại cây), trạng thái (status tag), thời gian, độ tin cậy (căn phải), xoá. Nhóm "Hôm nay / 7 ngày qua / Trước đó" là hàng tiêu đề nhóm `type-footnote font-medium text-subtlest` nền `surface-sunken` trong bảng. Mobile: danh sách thẻ |
| Chi tiết lượt tra cứu | Chi tiết | Như trang kết quả, cột phải thêm info row (thời gian, cây trồng đã gắn) |
| Thư viện bệnh (`/library`) | Danh sách | Toolbar (search + chip loại cây) nằm trên lưới. Lưới thẻ có ảnh 4 cột (≥ 1280), 3 cột (1024–1279), 2 cột (tablet), 1 cột (mobile) |
| Chi tiết bệnh | Chi tiết | 8 + 4. Trái: ảnh, các mục nội dung (triệu chứng, nguyên nhân, cách xử lý) dạng tiêu đề `type-h4` + đoạn văn. Phải: card info row (loại cây, mức nguy hại), Primary "Chẩn đoán bằng ảnh" (chọn sẵn loại cây) |
| Cây trồng của tôi (`/plants`) | Danh sách | Page header + Primary "Thêm cây". Lưới thẻ cây 3 cột: ảnh 16:9, tên, status tag tình trạng, dòng nhắc việc gần nhất |
| Chi tiết cây | Chi tiết | Page header (tên cây, status tag, Tertiary Gray "Sửa"). Tabs gạch chân: Tổng quan / Nhật ký / Nhắc việc. Cột phải: info row và card nhắc việc sắp tới |
| Thêm/sửa cây, hồ sơ | Biểu mẫu | Card 720, các trường dọc cách nhau 20. Footer: Secondary Gray "Huỷ" + Primary "Lưu" |
| Thông báo (`/notifications`) | Danh sách | Card danh sách, mục chưa đọc có chấm `bg-indicator-info` 8 và tiêu đề `font-medium`. Hành động "Đánh dấu đã đọc tất cả" là nút Text trong header card |
| Đăng nhập, đăng ký | Xác thực | Card 440: logo, tiêu đề `type-h3`, các ô nhập L, Primary L rộng hết, đường chia "hoặc", nút Tertiary Gray L "Tiếp tục với Google" (logo Google chính thức) |
| Quản trị: danh mục bệnh, loại cây, nhãn mô hình | Danh sách (khung quản trị) | Toolbar + bảng + phân trang. Thêm/sửa mở trang biểu mẫu (giữ route hiện có). Xoá dùng alert dialog Negative |
| Quản trị: dashboard | Tổng quan (khung quản trị) | Hàng chọn khoảng thời gian (segmented + 2 ô ngày), hàng KPI 4 card, lưới 8 + 4 cho biểu đồ đường và biểu đồ tròn, bảng xếp hạng 12 cột |

---

## 9. Nội dung, định dạng, chuyển động, trợ năng

### 9.1 Nội dung

- Tiếng Việt có dấu, viết hoa chữ đầu câu, không Title Case, không viết hoa toàn bộ.
- Câu thông báo chép đúng specs. Câu mới do Claude soạn phải đánh dấu ✎ trong file screens và chờ Dương duyệt.
- Nhãn nút là động từ rõ việc ("Lưu vào cây trồng của tôi"), không dùng "OK".
- Kết quả AI luôn kèm độ tin cậy, dùng "có khả năng", không khẳng định tuyệt đối.

### 9.2 Định dạng [REF]

| Loại | Dạng |
|---|---|
| Ngày giờ | `HH:mm, dd/MM/yyyy` trong danh sách; `dd/MM/yyyy HH:mm` trong info row |
| Ngày | `dd/MM/yyyy`; trục biểu đồ `dd/MM` |
| Số | Ngăn nghìn bằng dấu chấm `1.550`, thập phân bằng dấu phẩy `0,92` |
| Phần trăm | Số nguyên + `%`, không cách: `92%` |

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

```css
/* Design system Web v2 — tokens.css. Primitives chỉ để alias; component dùng Semantic. */
:root {
  /* ── 1. PRIMITIVES ── */
  --gray-0:#FFFFFF; --gray-50:#FAFAFA; --gray-75:#F7F7F7; --gray-100:#F4F4F4; --gray-200:#ECECEC;
  --gray-250:#E1E1E1; --gray-300:#D5D5D5; --gray-400:#A1A1A1; --gray-500:#707070; --gray-600:#535353;
  --gray-700:#3F3F3F; --gray-800:#282828; --gray-900:#181818; --gray-1000:#000000;

  --olive-50:#F6F9E5; --olive-100:#EEF3D0; --olive-200:#E3EBB2; --olive-300:#D7E196; --olive-400:#CBD77E;
  --olive-500:#ADBB5F; --olive-600:#8E9D46; --olive-700:#707E35; --olive-800:#576327; --olive-900:#3F491A; --olive-950:#29300E;

  --hazel-50:#FCF6ED; --hazel-100:#F9EEDC; --hazel-200:#F4E2C6; --hazel-300:#EDD6AE; --hazel-400:#E6CA9A;
  --hazel-500:#CFAF7E; --hazel-600:#B4905E; --hazel-700:#926E43; --hazel-800:#745332; --hazel-900:#563C24;

  --crimson-50:#FEF2F2; --crimson-100:#FFE4E5; --crimson-200:#FACED1; --crimson-300:#F1B1B4; --crimson-400:#E39095;
  --crimson-500:#D87486; --crimson-600:#C9405A; --crimson-700:#AA3C4A; --crimson-800:#88303B;

  --sky-50:#EFF6FD; --sky-100:#DEEDFB; --sky-200:#C5DEF5; --sky-300:#A4C9E9; --sky-400:#83B0D7;
  --sky-500:#6298C5; --sky-600:#4680AF; --sky-700:#326893; --sky-800:#225176;

  /* ── 2. SEMANTIC ── */
  --text-default:var(--gray-800); --text-strong:var(--gray-900); --text-control:var(--gray-700);
  --text-subtle:var(--gray-600); --text-subtlest:var(--gray-500); --text-placeholder:var(--gray-400);
  --text-disabled:var(--gray-400); --text-inverse:var(--gray-0); --text-inverse-subtle:var(--gray-300);
  --text-brand:var(--olive-800); --text-brand-hover:var(--olive-900); --text-selected:var(--gray-900);
  --text-danger:var(--crimson-700); --text-success:var(--olive-800); --text-warning:var(--hazel-800); --text-info:var(--sky-700);

  --icon-default:var(--gray-700); --icon-subtle:var(--gray-500); --icon-disabled:var(--gray-400); --icon-inverse:var(--gray-0);
  --icon-brand:var(--olive-700); --icon-success:var(--olive-700); --icon-warning:var(--hazel-700);
  --icon-danger:var(--crimson-600); --icon-info:var(--sky-600);

  --surface-default:var(--gray-0); --surface-subtle:var(--gray-50); --surface-sunken:var(--gray-100);
  --surface-canvas:var(--gray-75); --surface-overlay:var(--gray-0);
  --surface-inverse:var(--gray-800); --surface-inverse-hover:var(--gray-700);

  --bg-brand-bold:var(--gray-800); --bg-brand-bold-hover:var(--gray-700); --bg-brand-bold-pressed:var(--gray-900); --bg-brand-bold-disabled:var(--gray-400);
  --bg-brand-subtle:var(--olive-100); --bg-brand-subtle-hover:var(--olive-200); --bg-brand-subtle-pressed:var(--olive-300);
  --bg-brand-subtlest:var(--olive-50); --bg-highlight:var(--olive-400);
  --bg-neutral:var(--gray-200); --bg-neutral-hover:var(--gray-250); --bg-neutral-pressed:var(--gray-300);
  --bg-neutral-subtle:transparent; --bg-neutral-subtle-hover:var(--gray-200); --bg-neutral-subtle-pressed:var(--gray-250);
  --bg-danger-bold:var(--crimson-600); --bg-danger-bold-hover:var(--crimson-500); --bg-danger-bold-pressed:var(--crimson-700);
  --bg-danger-subtle:var(--crimson-100); --bg-danger-subtle-hover:var(--crimson-200); --bg-danger-subtle-pressed:var(--crimson-300);
  --bg-disabled:var(--gray-100); --bg-field:var(--gray-0); --bg-field-disabled:var(--gray-100);
  --bg-item-hover:var(--gray-100); --bg-item-selected:var(--olive-100); --bg-item-selected-hover:var(--olive-200);
  --bg-control-off:var(--gray-300); --bg-control-off-hover:var(--gray-400);
  --bg-control-on:var(--olive-700); --bg-control-on-hover:var(--olive-800);

  --bg-success-subtlest:var(--olive-50); --bg-warning-subtlest:var(--hazel-50); --bg-danger-subtlest:var(--crimson-50);
  --bg-info-subtlest:var(--sky-50); --bg-neutral-subtlest:var(--gray-100);
  --bg-indicator-success:var(--olive-600); --bg-indicator-warning:var(--hazel-600); --bg-indicator-danger:var(--crimson-600);
  --bg-indicator-info:var(--sky-600); --bg-indicator-neutral:var(--gray-400); --bg-skeleton:var(--gray-200);

  --border-default:var(--gray-300); --border-subtle:var(--gray-250); --border-subtlest:var(--gray-200); --border-strong:var(--gray-400);
  --border-brand:var(--olive-700); --border-brand-hover:var(--olive-800); --border-focus:var(--olive-600);
  --border-selected:var(--olive-400); --border-danger:var(--crimson-600); --border-danger-hover:var(--crimson-500); --border-disabled:var(--gray-250);

  --overlay-backdrop:rgb(40 40 40 / 0.5);
  --focus-brand:0 0 0 4px var(--olive-200); --focus-danger:0 0 0 4px var(--crimson-100);
  --focus-neutral:0 0 0 4px var(--gray-200); --focus-inverse:0 0 0 2px var(--olive-400);

  --chart-1:var(--gray-800); --chart-2:var(--olive-400); --chart-3:var(--hazel-400);
  --chart-4:var(--sky-400); --chart-5:var(--crimson-400); --chart-6:var(--gray-300);

  --stripe-brand:repeating-linear-gradient(135deg, var(--olive-400) 0 6px, var(--olive-300) 6px 12px);

  /* ── 3. DIMENSION ── */
  --font-family-sans:var(--font-be-vietnam, "Be Vietnam Pro"), system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
  --font-family-mono:ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;

  --space-025:2px; --space-050:4px; --space-075:6px; --space-100:8px; --space-125:10px; --space-150:12px; --space-200:16px;
  --space-250:20px; --space-300:24px; --space-400:32px; --space-500:40px; --space-600:48px; --space-800:64px;

  --radius-xs-v:4px; --radius-sm-v:6px; --radius-md-v:8px; --radius-xl-v:12px; --radius-xxl-v:16px;

  --size-control-sm:24px; --size-control-md:32px; --size-control-lg:40px;
  --size-topnav:56px; --size-sidemenu:240px; --size-container:1216px; --size-form:720px;

  --elevation-raised:0 1px 2px rgb(40 40 40 / 0.06), 0 2px 6px -2px rgb(40 40 40 / 0.1);
  --elevation-overlay:0 6px 16px 0 rgb(40 40 40 / 0.08), 0 3px 6px -4px rgb(40 40 40 / 0.12), 0 9px 28px 8px rgb(40 40 40 / 0.05);
  --elevation-button-primary:0 1px 2px rgb(40 40 40 / 0.08);
  --elevation-button-default:0 1px 2px rgb(40 40 40 / 0.04);

  --dur-fast:120ms; --dur-base:200ms; --dur-slow:320ms; --easing-standard:cubic-bezier(0.2, 0, 0, 1);

  --z-topnav:40; --z-dock:40; --z-dropdown:50; --z-modal:60; --z-toast:70; --z-tooltip:80;
}

@media (prefers-reduced-motion: reduce) {
  :root { --dur-fast:0ms; --dur-base:0ms; --dur-slow:0ms; }
}
```

Bán kính đặt hậu tố `-v`, font đặt `--font-family-*`, easing đặt `--easing-*` để không trùng biến `--radius-*`, `--font-*`, `--ease-*` của Tailwind. Nếu trùng, `@theme inline` sẽ sinh biến tự tham chiếu chính nó.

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
  --color-sidebar: var(--sidebar); --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar-primary: var(--sidebar-primary); --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
  --color-sidebar-accent: var(--sidebar-accent); --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
  --color-sidebar-border: var(--sidebar-border); --color-sidebar-ring: var(--sidebar-ring);

  /* Bo góc: rounded-xs/sm/md/xl/2xl. lg, 3xl, 4xl chỉ để component shadcn biên dịch được */
  --radius-xs: var(--radius-xs-v); --radius-sm: var(--radius-sm-v); --radius-md: var(--radius-md-v);
  --radius-lg: var(--radius-md-v); --radius-xl: var(--radius-xl-v); --radius-2xl: var(--radius-xxl-v);
  --radius-3xl: var(--radius-xxl-v); --radius-4xl: var(--radius-xxl-v);

  /* Bóng: shadow-raised, shadow-overlay; xs/sm/md/lg của shadcn trỏ về đây */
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
  --sidebar: var(--surface-default); --sidebar-foreground: var(--text-control);
  --sidebar-primary: var(--bg-brand-bold); --sidebar-primary-foreground: var(--text-inverse);
  --sidebar-accent: var(--bg-item-selected); --sidebar-accent-foreground: var(--text-selected);
  --sidebar-border: var(--border-subtlest); --sidebar-ring: var(--border-focus);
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
@utility type-h0 { font-size: 46px; line-height: 54px; font-weight: 300; }
@utility type-h1 { font-size: 38px; line-height: 46px; font-weight: 500; text-wrap: balance; }
@utility type-h2 { font-size: 30px; line-height: 40px; font-weight: 400; }
@utility type-h3 { font-size: 24px; line-height: 32px; font-weight: 500; text-wrap: balance; }
@utility type-h4 { font-size: 20px; line-height: 28px; font-weight: 500; text-wrap: balance; }
@utility type-title { font-size: 16px; line-height: 24px; font-weight: 500; }
@utility type-body { font-size: 14px; line-height: 22px; font-weight: 400; }
@utility type-footnote { font-size: 12px; line-height: 18px; font-weight: 400; }
@utility type-code { font-family: var(--font-family-mono); font-size: 14px; line-height: 22px; }
@utility type-badge { font-size: 10px; line-height: 14px; font-weight: 500; }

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

| Cần | Class |
|---|---|
| Chữ chính, phụ, meta | `text-fg`, `text-fg-subtle`, `text-fg-subtlest` |
| Link | `text-fg-brand hover:text-fg-brand-hover` |
| Nền trang, card, header bảng | `bg-canvas`, `bg-surface`, `bg-surface-sunken` |
| Viền card, input | `border border-line-subtlest`, `border border-line` |
| Nút Primary | `bg-brand-bold text-fg-inverse hover:bg-brand-bold-hover active:bg-brand-bold-pressed shadow-btn-primary` |
| Dòng đang chọn | `bg-item-selected` |
| Tag "Khoẻ mạnh" | `bg-success-subtlest text-fg-success` + chấm `bg-indicator-success` |
| Card | `rounded-xl border border-line-subtlest bg-surface p-6` |
| Panel dropdown | `rounded-md border border-line-subtlest bg-surface-overlay p-1 shadow-overlay` |
| Tiêu đề trang | `type-h3` |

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
- [ ] Cỡ chữ chỉ thuộc thang mục 3.3. Không có `font-semibold`, cỡ 11 hoặc 13
- [ ] Khoảng cách thuộc thang mục 4.1. Bo góc đúng bảng mục 4.2
- [ ] Mỗi màn tối đa 1 nút Primary. Tối đa 1 loại tag nổi bật
- [ ] Card có viền mảnh, không bóng. Bóng chỉ có ở lớp nổi
- [ ] Trạng thái có cả màu lẫn chữ
- [ ] Mọi icon button có `aria-label` và tooltip
- [ ] Focus bàn phím nhìn thấy được trên mọi phần tử tương tác
- [ ] Có đủ loading (skeleton), rỗng (minh hoạ), lỗi, mất mạng
- [ ] Không vỡ, không tràn ngang ở 1440, 1280, 1024, 768, 390, 360
- [ ] Dock mobile không che nút cuối trang
- [ ] Chụp màn hình ở 1440 và 390 lưu vào `docs/<feature>/evidence/`

## 12. Không làm

- Không dùng mã màu thô, Primitive trực tiếp, hay class màu mặc định của Tailwind.
- Không dùng card bo 32, nút viên thuốc cao 52, `seam`, `notch`, nền sage. Đó là ngôn ngữ của bản mobile cũ.
- Không dùng bóng cho card ở trạng thái nghỉ. Không dùng bóng đậm.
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
| DS2-02 | Điều hướng desktop: top nav tối (như ref) thay cho dock dọc? | Top nav tối. Dock chỉ còn trên mobile | **Không dùng top nav.** Dùng sidebar trái nền `surface-inverse`, thu gọn (64, chỉ icon + tooltip) hoặc mở rộng (240, icon + tên). Thay cho mục 6.2 và 6.3; quy cách ở `docs/ui_v2_migration.md` mục 1.3. Mobile (< 768) giữ thanh trên 56 + dock đáy (khu quản trị: drawer). Thêm token `--size-sidemenu-collapsed: 64px`. **Thông báo và avatar (menu tài khoản) đặt ở góc trên phải vùng nội dung** (thanh trên cao 56, nền `canvas`); sidebar giữ điều hướng, lối chuyển khu và nút thu/mở; nội dung trang nằm dưới thanh này. Không hợp thì đổi sang top nav sau | Đã chốt (26/11) |
| DS2-03 | Bộ minh hoạ trống trong `ref/` có được phép dùng cho đồ án không? | Dùng nếu được phép. Nếu không, dùng phương án dự phòng ở 5.2 | Được dùng. Dùng khi cần (mục 5.2); bộ đã cắt ở `assets/empty-states/` được đưa vào git | Đã chốt (26/11) |
| DS2-04 | Có cần đưa `ref/` vào git không? Đây là tài liệu nội bộ của công ty | Không. Thêm `design_system/ref/` vào `.gitignore` | Không đưa vào git, dùng `.gitignore` | Đã chốt (26/11) |
| DS2-05 | Mô tả màn hình `design/screens/` (đang nằm ngoài git, TD-11) có chuyển vào `code/design_system/screens/` không? | Chuyển vào để đi cùng git | Chuyển ngay sang `design_system/screens/` | Đã chốt (26/11) |
| DS2-06 | Tên sản phẩm và logo | Chưa có, giữ chỗ trống trên top nav | Tên tạm **Mambotanic**, logo tạm do Claude vẽ. Tên chính thức chốt sau | Đã chốt tạm (26/11) |
| DS2-07 | Mục 2.4 xếp "Chưa xác định" vào `neutral`, trái OQ-40 | — | Giữ ánh xạ cũ, chỉ đổi tên tone (healthy → `success`, watch → `warning`, severe → `danger`, info → `info`). "Chưa xác định" là `warning` | Đã chốt (26/11) |
| DS2-08 | Mục 7.14 chỉ cho một hành động ở trạng thái rỗng, trái `my_plants` BR-12 | — | Specs thắng: cho phép Primary + Secondary Gray | Đã chốt (26/11) |
| DS2-09 | Câu chữ ở mục 8 khác câu đã chốt | — | Giữ câu đã chốt trong specs và screens (danh sách ở `docs/ui_v2_migration.md` M3). Mục 8 chỉ quyết định bố cục | Đã chốt (26/11) |
| DS2-10 | Màn kết quả chẩn đoán: nút Primary | "Lưu vào cây trồng của tôi" | Primary theo dạng kết quả như `screens/diagnosis.md` S5; "Lưu vào cây trồng của tôi" là Secondary Brand; hàng nút đặt ở page header | Đã chốt (26/11) |
| DS2-11 | Form bệnh của quản trị có theo khuôn Biểu mẫu 720 không | 1 card 720 | Form cây theo 720. Form bệnh giữ lưới 8 + 4 (card "Xuất bản") | Đã chốt (26/11) |
| DS2-12 | Menu khu quản trị | Menu trái 240 nền sáng | Chung sidebar tối (DS2-02). Mục: "Dashboard", nhóm "Danh mục" ("Danh mục bệnh", "Danh mục loại cây", "Nhãn mô hình"); lối "Khu người dùng" ở cuối sidebar | Đã chốt (26/11) |
| DS2-13 | Chấm chưa đọc ở thông báo | `bg-indicator-info` | Theo mục 8 | Đã chốt (26/11) |
| DS2-14 | `/profile` dùng khuôn nào | Biểu mẫu | Biểu mẫu 720, có nút quay lại | Đã chốt (26/11) |
| DS2-15 | Bố cục `/diagnose` và thư viện | Mục 8 | Theo mục 8; riêng mobile `/diagnose` giữ "Chụp ảnh" là nút chính | Đã chốt (26/11) |
| DS2-16 | Chi tiết cây: một trang cuộn 8 + 4 hay tabs gạch chân | Tabs | Một trang cuộn 8 + 4, không tabs: trái "Bệnh đang mắc", "Lịch nhắc", "Dòng thời gian"; phải card ảnh, thông tin và nút phụ. Mục 8 "Chi tiết cây" vì vậy không dùng tabs | Đã chốt (26/11) |
| DS2-17 | Đăng nhập: thứ tự form và nút Google; tiêu đề `type-h1` (3.3) hay `type-h3` (mục 8) | Form trước, `type-h3` | Nút Google trước, form sau (BR-02, C4 UC01 bước 2); tiêu đề đăng nhập, đăng ký `type-h3` | Đã chốt (26/11) |
| DS2-18 | Thanh chọn nhiều của lịch sử: trên bảng hay dính đáy | Trên bảng | Từ 768: hàng trong card ngay trên bảng (7.10), dính khi cuộn. Dưới 768: dính đáy ngay trên dock (dễ bấm bằng ngón cái) | Đã chốt (26/11) |
| DS2-19 | Lọc theo loại cây khi có quá 6 lựa chọn (BR-14 nay 7 loại cây, cộng "Tất cả" là 8; mục 7.7 bảo chuyển sang Select) | Select | Chip "Tất cả" + chip sổ "Chọn loại cây" (cùng kiểu chip lọc, thêm `ChevronDown` 16) mở panel 7.4 liệt kê các loại cây. Đã chọn thì chip sổ hiện tên loại cây, tô như chip đang chọn; bấm "Tất cả" để bỏ lọc. Thành phần `FilterChipSelect` (`components/ds/filter-chip.tsx`). Áp cho mọi bộ lọc loại cây: `catalog` S1, `history` S1, `disease_library` S2. Ô chọn loại cây bắt buộc trong form (chẩn đoán, form cây, form bệnh) giữ hàng chip `FilterChipGroup`: dưới 768 cuộn ngang, không xuống dòng (Dương chốt 29/11 sau cross-check); từ 768 xuống dòng khi thiếu chỗ | Đã chốt (27/11, sửa 29/11) |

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
| `../../design/` (bản homai) | 5 màu gốc, font, dock mobile, số chữ mảnh, sọc oliu |
