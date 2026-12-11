# Design system v4 "Leafy" — Hệ thống hỗ trợ quản lý sức khoẻ cây trồng

> **Bản chốt cuối**, áp dụng từ 11/12/2026 cho mọi bề rộng (máy tính và điện thoại dùng chung một bộ). Thay toàn bộ bản v3 "Mầm" (nội dung bản cũ nằm trong lịch sử git của file này).
> Hướng thị giác: hệ Roofroot (tham khảo trong `../Design Mock/Roofroot - Design System References`), bố cục sidebar, tên và logo Leafy.
> Hình: Figma file Planning `l9u1BNd2v0MgWWOFzUQnsQ`, Section `3331:93543` "ĐATN · Leafy · Chốt theo hướng Roofroot - tduong". Bản đồ route → khung: `../../docs/ui_v4_migration.md` mục 3.
> Giá trị chạy thật: `frontend/styles/tokens.css` (nguồn sự thật của mọi con số) và `frontend/app/globals.css` (tên class).

## 0. Đọc file này thế nào

- Làm UI: đọc mục 0.1, rồi 1 → 6. Tra mục 7 khi dùng một thành phần, mục 8 khi làm một màn, mục 10 khi đụng token hoặc CSS.
- **Mục 0.1 và các quyết định ở mục 13 thắng các mục khác.** File này thắng thói quen mặc định của công cụ.
- Mô tả từng màn (dữ liệu, trạng thái, câu chữ, hành vi) ở `../screens/<feature>.md`. Ở các file đó, phần **nội dung và hành vi còn hiệu lực**; phần mô tả bố cục viết cho bản cũ thì bố cục ở mục 8 của file này và khung Figma thắng.
- Bộ homai (`../mobile/`) là hồ sơ của bản v1, không áp vào `frontend/`.

## 0.1 Bản v4 trong một trang

| Thứ | Giá trị |
|---|---|
| Tên, logo | **Leafy**. Dấu tròn ba gân lá màu `#2E6B1F` + chữ "Leafy" Montserrat Medium |
| Màu | Moss `#1F3B2D` · Leaf `#3E7B4F` · Sprout `#B8D64B` · Oat `#F6F1E7` · Mist `#DCE1D9` · Clay `#B5532D` · thẻ `#FBF9F3` · tint `#E7EEC3` · clay nhạt `#F3E2D8` |
| Font | Hanken Grotesk, độ đậm **400 và 500**. Tiêu đề trang và câu chính viết hoa. Số lớn nét 400 |
| Điều hướng | Sidebar kính nổi (248 / thu gọn 76). Mobile: thanh trên 56 + dock kính nổi ở đáy |
| Nút | 4 cấp: Sprout (mỗi màn một nút) → Moss → viền → chữ. Xoá: Clay |
| Khối | Thẻ sáng cho nội dung thường; **thẻ nền Moss** cho 1–2 khối quan trọng nhất; kính mờ cho lớp nổi |
| Bo góc | 28 khối lớn · 24 thẻ · 20 khối lồng · 16 ảnh nhỏ · 12 mục menu · viên thuốc cho nút, ô nhập, chip, tag |
| Khoảng cách | Bội số của 4. Giữa các khối 24; padding thẻ 24 (form 28, mobile 20); nhóm trong thẻ 20; dòng liên quan 12; nhãn → ô nhập 8 |
| Control | Nút 48 (mobile 52; hàng tiêu đề trang 40; cỡ nhỏ 32). Ô nhập 48. Chip lọc 36, chip lựa chọn 40. Vùng chạm ≥ 44 |

## 1. Nguyên tắc thị giác

1. **Một điểm nhấn mỗi màn.** Mắt phải thấy ngay việc chính: một nút Sprout, một khối Moss. Mọi thứ khác lùi về sau.
2. **Nền ấm, chữ xanh đậm.** Không dùng đen và xám trung tính: chữ là Moss, chữ phụ là Moss giảm độ đậm (78%, 70%).
3. **Lớp nổi là kính.** Sidebar, dock, thanh lọc, nhãn trên ảnh, toast mờ nền phía sau thay vì đổ bóng đậm.
4. **Ảnh là nội dung.** Ảnh cây và ảnh bệnh bo góc lớn, phủ kín khung; chữ đặt trên ảnh nằm trong bảng kính tối.
5. **Thoáng và đều.** Khoảng cách theo thang, các cột cạnh nhau bằng đáy, không nhồi chú thích mà specs không yêu cầu.
6. **Clay chỉ để cảnh báo.** Mức nguy hại, lỗi, xoá. Không dùng Clay để trang trí.

## 2. Màu

### 2.1 Ba lớp

Primitive (mã màu, chỉ khai báo trong `tokens.css`) → Semantic (vai trò: chữ, nền, viền…) → class Tailwind (`text-fg`, `bg-surface`…). **Component chỉ dùng class Semantic.** Bảng màu mặc định của Tailwind đã tắt: class màu lạ (`text-gray-500`) không sinh CSS và build không báo.

### 2.2 Primitive

| Tên | Mã | Vai trò chính |
|---|---|---|
| Moss | `#1F3B2D` (600 `#2B4A3A`, 800 `#16291F`) | Chữ, nền tối, nút cấp 2, mục đang chọn |
| Leaf | `#3E7B4F` (700 `#356A44`) | Icon nhấn, chấm "khoẻ mạnh"; chữ liên kết & thành công dùng 700 (đạt AA trên mọi nền sáng & tint) |
| Sprout | `#B8D64B` (300 nhạt hơn, 600 đậm hơn) | Nút cấp 1, số và icon trên nền Moss, quầng sáng |
| Oat | `#F6F1E7` | Nền trang |
| Mist | `#DCE1D9` | Nền trung tính, skeleton |
| Clay | `#B5532D` (400 `#C4673F`, 700 `#9A4423`, 800 `#82381C`) | Nguy hại, lỗi, xoá (hover tối hơn 700, nhấn 800 giữ chữ trắng ≥ 4,5:1) |
| Paper | `#FBF9F3` | Nền thẻ |
| Tint | `#E7EEC3` (50, 200, 300) | Nền nhấn nhạt: tag, ô icon, mục đang chọn |
| Clay tint | `#F3E2D8` (50, 200, 300) | Nền cảnh báo nhạt |
| Logo | `#2E6B1F` | Chỉ dùng cho dấu logo |

### 2.3 Semantic (tên class)

| Nhóm | Class |
|---|---|
| Chữ | `text-fg-strong`, `text-fg` (Moss) · `text-fg-subtle` (78%) · `text-fg-subtlest` (70%) · `text-fg-placeholder` (70%) · `text-fg-disabled` · `text-fg-brand` (Leaf 700) · `text-fg-danger`, `text-fg-warning` (Clay 700) · `text-fg-success` (Leaf 700) · `text-fg-on-accent` (Moss trên Sprout) |
| Chữ trên nền tối | `text-fg-inverse` · `text-fg-inverse-subtle` (trắng 74%) · `text-highlight` (Sprout: số, icon nhấn) · `text-fg-inverse-danger` |
| Icon | `text-icon` · `text-icon-subtle` · `text-icon-brand` · `text-icon-danger` · `text-icon-inverse` |
| Nền bề mặt | `bg-canvas` (Oat) · `bg-surface` (thẻ) · `bg-surface-sunken` (khối lồng) · `bg-surface-overlay` (menu, hộp thoại) · `bg-surface-inverse` (Moss) |
| Nền hành động | `bg-accent-bold` (Sprout, cấp 1) · `bg-brand-bold` (Moss, cấp 2) · `bg-brand-subtle` (tint) · `bg-brand-subtlest` · `bg-highlight` (Sprout) · `bg-danger-bold` (Clay) · `bg-danger-subtle` (clay nhạt) · `bg-neutral` · `bg-item-hover` (Moss 6%) · `bg-item-selected` (tint) · `bg-chip-selected` (Moss) |
| Nền trạng thái | `bg-success-subtlest` (tint) · `bg-warning-subtlest`, `bg-danger-subtlest` (clay nhạt) · `bg-info-subtlest`, `bg-neutral-subtlest` (Mist nhạt) · `bg-indicator-*` (chấm) |
| Viền | `border-line` (Moss 24%) · `border-line-subtle` (14%) · `border-line-subtlest` (8%) · `border-line-strong` · `border-line-brand` · `border-line-danger` · `border-line-card` (trắng 90%, viền thẻ) |
| Vòng focus | `ring-focus-brand` (Sprout 50%, 4px) · `ring-focus-neutral` · `ring-focus-danger` · `ring-focus-inverse` |

Trong suốt của trắng và đen dùng trực tiếp được (`bg-white/60`, `border-white/40`), vì đó là lớp phủ chứ không phải màu thương hiệu.

### 2.4 Trạng thái nghiệp vụ

Trạng thái luôn có **cả màu lẫn chữ**. Ánh xạ nhãn → tone Dương chốt 21/11 giữ nguyên (nằm trong `components/ds/health-status.tsx`, `result-status.tsx`, `severity-pill.tsx`, `publish-status.tsx`; không gán lại ở nơi dùng):

| Nhãn | Tone | Hình v4 |
|---|---|---|
| Khoẻ mạnh, Đã khỏi, Cây khoẻ mạnh, Công khai, Hiển thị | `success` | Nền tint, chữ Moss, chấm Leaf |
| Đang điều trị, Nguy hại trung bình, Ẩn | `warning` | Nền clay nhạt, chữ Clay |
| Đang có bệnh, Nguy hại cao | `danger` | **Clay đặc, chữ trắng** |
| Chưa chẩn đoán, Nguy hại thấp, Nháp | `info` | Nền Mist nhạt, chữ Moss |
| Phát hiện bệnh (dạng kết quả) | `danger` | Viên viền mảnh + chấm Clay (lặp nhiều trong bảng nên không tô đặc) |
| Chưa xác định (dạng kết quả) | `warning` | Viên Mist, không chấm |

Tag mức nguy hại không có chấm.

### 2.5 Biểu đồ

`--chart-1` Moss · `--chart-2` Sprout · `--chart-3` Leaf · `--chart-4` Clay · `--chart-5` xanh xám `#8FB39A` · `--chart-6` Mist đậm. Tỷ lệ dạng kết quả: Phát hiện bệnh = 1, Cây khoẻ mạnh = 2, Chưa xác định = 3.

### 2.6 Tương phản (WCAG AA, đã tính)

| Cặp | Tỷ lệ |
|---|---|
| Moss trên Oat / trên thẻ | 10,8 / 11,6 |
| Moss 78% trên thẻ (chữ phụ) | 6,0 |
| Moss 70% trên thẻ / trên Oat (chữ phụ nhạt nhất) | 4,7 / 4,6 |
| Moss trên Sprout (nút cấp 1) | 7,4 |
| Trắng trên Moss / trắng 74% trên Moss | 12,2 / 7,5 |
| Sprout trên Moss (số, icon) | 7,4 |
| Trắng trên Clay / Clay 700 (nút xoá thường / hover) | 5,0 / 6,6 |
| Clay 700 trên clay nhạt / trên thẻ | 5,2 / 6,2 |
| Leaf 700 trên thẻ / trên Oat / trên tint (liên kết, thành công) | 6,1 / 5,7 / 5,3 |
| Moss trên tint / trên Mist | 10,1 / 9,2 |

**Không** đặt chữ trắng lên Sprout, không dùng Moss dưới 70% cho chữ cần đọc hoặc placeholder, không làm nhạt nút xoá khi hover (dùng Clay 700).

## 3. Chữ

### 3.1 Font

- **Hanken Grotesk** (Google Fonts, có bộ `vietnamese`), nạp bằng `next/font` trong `app/layout.tsx`. Bản vẽ gốc của Roofroot dùng Instrument Sans, nhưng font đó **không có chữ tiếng Việt có dấu** (ơ, ư, ả, ạ, ắ…), nên thay bằng font gần dáng nhất có đủ dấu.
- **Montserrat Medium** chỉ cho chữ "Leafy" của logo (`type-brand`).
- Không có font mono cho chữ số. Mã (mã lớp mô hình) dùng `type-code` (mono của hệ điều hành).

### 3.2 Độ đậm

Chỉ **400** (chữ thường, số lớn) và **500** (`font-medium`: tiêu đề, nhãn, nút, tên trong dòng). `font-semibold` được đặt bằng 500 để code cũ không vỡ, nhưng code mới viết `font-medium`. Không dùng `font-bold`, `font-extrabold`.

### 3.3 Thang chữ (lớp `type-*`)

| Lớp | Cỡ / dòng | Dùng cho |
|---|---|---|
| `type-display` | 50/54, 500, hoa, giãn −3% | Câu chính của hero trang chủ (≥ 768) |
| `type-h1` | 34/38, hoa | Câu chính hero trên mobile |
| `type-page-title` | 32/38 (mobile 26/30), hoa | Tiêu đề trang (L1), `PageHeader` tự dùng |
| `type-h2` | 28/34 | Tên kết quả, tên bệnh ở màn chi tiết, tiêu đề mục lớn |
| `type-section` | 22/28 | Tiêu đề khối, thẻ đứng riêng (L2) |
| `type-subsection` | 18/24 | Tiêu đề thẻ trong nhóm (L3), tên trong thẻ lớn |
| `type-title` | 16/24, 500 | Tên trong dòng, chữ nút |
| `type-body-lg` | 16/25 | Đoạn đọc kỹ: mô tả bệnh, triệu chứng, cách xử lý |
| `type-body` | 15/22 | Chữ thường |
| `type-body-sm` | 14/21 | Chữ phụ, meta, chữ trong toast |
| `type-footnote` | 13/18 | Chú thích, chữ trong tag, gợi ý và lỗi dưới ô nhập |
| `type-label` | 12/16, 500, hoa, giãn 4% | Nhãn nhóm, nhãn chỉ số, tên nhóm ở sidebar |
| `type-badge` | 11/14, 500 | Badge đếm |
| `type-figure` | 60/62, 400 | Số lớn nhất (số liệu hero, độ tin cậy) |
| `type-kpi` | 44/46, 400 | Số KPI |
| `type-num` | — | Thêm cho số trong bảng (số cùng bề rộng) |

- Không ghi cỡ chữ thô (`text-[15px]`). Tối đa 4 cấp tiêu đề mỗi màn. `<CardTitle>` truyền `level="section" | "subsection"`.
- Chữ phụ đổi **độ đậm của màu** (`text-fg-subtle`, `text-fg-subtlest`), không đổi sang màu xám.
- Chỉ viết hoa: tiêu đề trang, câu chính hero, `type-label`. Tag, nút, tiêu đề thẻ không viết hoa.

## 4. Khoảng cách, bo góc, kích thước, đổ bóng

### 4.1 Thang khoảng cách

2 · 4 · 6 · 8 · 10 · 12 · 16 · 20 · 24 · 28 · 32 · 40 · 48 · 64. Quy ước:

| Chỗ | Giá trị |
|---|---|
| Giữa các khối trong trang | 24 (`gap-6`); mobile 20 |
| Lề trang | Từ 768: trái 24 (sau sidebar), phải 40, trên 32, dưới 40. Mobile: 20, dưới chừa 112 cho dock |
| Padding thẻ | 24 (`--space-card`); thẻ form 28; mobile 20 |
| Giữa các nhóm trong thẻ | 20 |
| Giữa các dòng liên quan | 12 |
| Nhãn → ô nhập | 8; ô nhập → gợi ý, lỗi: 6 |
| Tiêu đề → mô tả | 4–6 |
| Chip cách nhau | 8 |
| Nút cách nhau | 12 |
| Lưới cột | `gap-6`; các cột cạnh nhau bằng đáy |

### 4.2 Bo góc

| Class | Giá trị | Dùng |
|---|---|---|
| `rounded-xs` | 6 | Ô tích |
| `rounded-sm` | 12 | Mục menu, tooltip |
| `rounded-md` | 16 | Ảnh nhỏ |
| `rounded-lg` | 20 | Khối lồng trong thẻ, textarea, alert, menu thả, ảnh trong thẻ lớn |
| `rounded-xl` | 24 | Thẻ thường |
| `rounded-2xl` | 28 | Khối lớn: sidebar, hero, thẻ Moss, thẻ bảng, thanh lọc, thẻ form, hộp thoại, tấm trượt |
| `rounded-full` | 999 | Nút, ô nhập, chip, tag, segmented, dock |

### 4.3 Kích thước control

| Control | Từ 768 | Dưới 768 |
|---|---|---|
| Nút `md` (mặc định) | 48; trong hàng tiêu đề trang 40 | 52 |
| Nút `lg` | 48 | 48 |
| Nút `sm` | 32 | 32 (ở hàng hành động chính thì nâng bằng `BUTTON_TOUCH_CLASS`) |
| Nút tròn chỉ icon | 40 (`icon`), 48 (`icon-lg`), 32 (`icon-sm`) | 44 |
| Ô nhập, ô chọn | 48 | 48 |
| Chip lọc / chip lựa chọn | 36 / 40 | 44 |
| Mục sidebar | 46 | — |
| Mục dock | — | 48 |

Vùng chạm tối thiểu 44 × 44 trên mobile (nút nhỏ mở rộng bằng `::after`, không phóng to hình).

### 4.4 Đổ bóng và kính

| Class | Dùng |
|---|---|
| `shadow-card` | Thẻ (rất nhẹ) |
| `shadow-raised` | Thẻ bấm được khi hover, tấm kính |
| `shadow-overlay` | Menu, hộp thoại, toast, dock |
| `shadow-btn-primary` | Nút cấp 1 |
| `glass` | Kính sáng: trắng 64%, mờ nền 28, viền trắng 80% |
| `glass-dark` | Kính tối: Moss 82%, mờ nền 22, viền trắng 14%, chữ trắng |
| `wash-sprout` / `wash-leaf` | Quầng màu phủ lên thẻ hero / thẻ Moss |
| `app-canvas` | Nền trang: Oat + quầng Sprout + ba vòng tròn mảnh (khung trang đã gắn) |

Trình duyệt không hỗ trợ mờ nền thì kính tự chuyển sang nền đặc.

## 5. Icon, ảnh, con trỏ

### 5.1 Icon

Lucide, nét 2 (đặt chung trong `globals.css`, không truyền `strokeWidth`), cỡ 16 / 18 / 20 / 24, không phóng bằng `scale`. Nút chỉ có icon phải có `aria-label` và tooltip. Icon trong ô tròn: ô 40 (icon 20) hoặc 72 (icon 30); nền tint + icon Leaf, hoặc nền Sprout + icon Moss cho điểm nhấn.

### 5.2 Trạng thái rỗng

Dùng lại bộ **14 ảnh minh hoạ PNG** ở `frontend/public/empty-states/` (`USE_ILLUSTRATIONS = true` trong `components/ds/states/illustrations.ts`) cho các trạng thái rỗng, lỗi tải, kéo thả ảnh (`upload.png`) và ảnh thiếu (`image-missing.png` khi `iconSize >= 48`) theo quyết định Dương chốt lại 11/12. Khi tắt `USE_ILLUSTRATIONS` hoặc không truyền `illustration`, rơi về icon Lucide trong ô tròn tint 72 (lỗi: clay nhạt).

### 5.3 Ảnh

- Ảnh hero và ảnh màn xác thực: `public/images/home-hero-v4.jpg` (ruộng ngô, lấy từ Pinterest; Dương chốt dùng 11/12 cho đồ án, phi thương mại).
- Ảnh loại cây, ảnh bệnh, ảnh người dùng chụp: `object-cover`, bo theo 4.2, thẻ `img` thường (bản tĩnh không dùng loader của `next/image`).
- Thiếu ảnh: ô nền Mist có icon `Leaf` hoặc `ImageOff`.
- Chữ trên ảnh luôn nằm trong bảng `glass-dark` hoặc trên lớp phủ Moss đậm dần xuống đáy.

### 5.4 Con trỏ

`pointer` cho phần tử bấm được; `not-allowed` khi vô hiệu; `wait` khi nút đang xử lý.

## 6. Bố cục

### 6.1 Điểm ngắt

`md` 768 (đổi sidebar ↔ thanh trên + dock) · `lg` 1024 (lưới hai cột, bảng) · `xl` 1280 · 1440 là khổ thiết kế. Kiểm ở 1440, 1280, 1024, 768, 390, 360. Mốc tự đặt viết bằng rem (`min-[90rem]:`), không viết px.

### 6.2 Khung app

- **Từ 768:** sidebar kính nổi bên trái (cách mép 24, cao hết màn, dính khi cuộn), vùng nội dung bên phải. **Không có thanh trên.**
- **Dưới 768:** thanh trên 56 nền Oat mờ: logo bên trái, chuông và avatar (mở menu tài khoản) bên phải. Dock nổi ở đáy.
- **Logo** (`components/ds/logo.tsx`): dấu 30 + chữ 24 trên sidebar và thanh trên; dấu 36 + chữ 29 ở màn xác thực. Trên nền tối dùng bản trắng (`inverse`).

### 6.3 Khu quản trị

Cùng khung, cùng token (DS4-11). Sidebar có tag "Quản trị" cạnh logo, nhóm mục "Danh mục", lối chuyển về khu người dùng. Dưới 768: thanh trên có nút mở drawer trái thay cho dock.

### 6.4 Sidebar và dock

- **Sidebar:** rộng 248, thu gọn 76 (chỉ icon, có tooltip). Mục cao 46, viên thuốc, icon 20 + chữ `type-body`. Đang chọn: nền Moss, chữ trắng 500, icon Sprout. Hover: `bg-item-hover`. Đáy: lối chuyển khu (chỉ ADMIN), nút "Thu gọn thanh bên", đường kẻ, hàng tài khoản (avatar Sprout + tên + email + `ChevronsUpDown`, mở menu).
- **Dock (mobile, khu người dùng):** viên kính, cách đáy 22 + safe-area, rộng hết trừ lề 20 (tối đa 420), padding 6. Năm mục; mục đang chọn là viên Moss có icon Sprout và nhãn ngắn.

### 6.5 Hàng tiêu đề trang (`PageHeader`)

- Mọi màn đều có, kể cả trang chủ. Trái: nút quay lại (màn chi tiết, form; nút tròn trắng 44) + tiêu đề L1 + mô tả tuỳ chọn. Phải: hành động của trang (cao 40), rồi **tiện ích của khung**: nút đổi ngôn ngữ và chuông (nút trắng mờ có bóng). Khung trang tự đặt tiện ích; trang không tự vẽ lại.
- Một nút cấp 1 của màn danh sách ("Thêm cây") nằm ở đây. Vị trí nút ở màn chi tiết theo DS3-07: "Chẩn đoán lại" ở hàng tiêu đề của màn kết quả và chi tiết tra cứu.
- Không vẽ breadcrumb.
- Dưới 768: tiêu đề 26/30; hành động xuống dòng dưới tiêu đề (màn chỉ có một nút nhỏ thì giữ cùng hàng tiêu đề bằng prop `actionsInline`, vd "Chọn" ở lịch sử, Figma M4); nút chính của màn có thể dính đáy phía trên dock.

### 6.6 Khuôn trang

| Khuôn | Bố cục |
|---|---|
| Tổng quan (trang chủ, dashboard) | Các khối xếp dọc cách 24; khối đầu là điểm nhấn (hero, hàng KPI) |
| Danh sách | Thanh lọc (tấm kính bo 28) → thẻ bảng bo 28 hoặc lưới thẻ → phân trang |
| Chi tiết | Lưới hai cột bằng đáy; khối quan trọng nhất là thẻ Moss |
| Tác vụ (chẩn đoán) | Cột chính các bước + cột phụ hướng dẫn (thẻ Moss) |
| Biểu mẫu | Thẻ form bo 28 padding 28, rộng tối đa 720; hàng nút cuối căn phải |
| Xác thực | Hai cột: form bên trái, ảnh bo 28 bên phải (ẩn dưới 1024) |

## 7. Thành phần

Component shadcn trong repo dựng trên `@base-ui/react` (không phải Radix): mở file trong `components/ui/` trước khi dùng.

### 7.1 Nút (`components/ui/button.tsx`)

| Cấp | `variant` | Hình | Dùng |
|---|---|---|---|
| 1 | `primary` | Nền Sprout, chữ Moss, bóng nhẹ | Hành động chính. **Mỗi màn hoặc mỗi hộp thoại tối đa một** |
| 2 | `secondary-brand` | Nền Moss, chữ trắng | Hành động quan trọng thứ hai; hành động chính khi màn đã có nút Sprout nhìn thấy phía sau |
| 3 | `secondary-gray`, `tertiary-gray` | Viền Moss 24%, nền trắng 55% | Huỷ, quay lại, hành động phụ |
| 3 | `tertiary-brand` | Viền Leaf, chữ Leaf | Hành động phụ cùng hướng với hành động chính |
| 4 | `link` / `text` | Chữ Leaf / chữ Moss, không nền | "Xem tất cả", hành động trong dòng |
| Xoá | `primary-negative` | Nền Clay, chữ trắng | Nút xác nhận trong hộp thoại xoá |
| Xoá | `secondary-negative`, `tertiary-negative` | Nền clay nhạt / viền Clay | Nút "Xoá …" trong trang |
| Nền tối | `accent` / `inverse` | Sprout / viền trắng 40% | Chỉ dùng trên thẻ Moss và trên ảnh |

- Trạng thái: hover đổi nền một bậc; nhấn và focus bàn phím có vòng focus 4px; vô hiệu nền Mist chữ mờ.
- **Đang xử lý:** `loading={true}`: spinner thay icon trái, giữ chữ và bề rộng, chặn bấm lặp. Không dùng `disabled` cho nút đang chờ API.
- Thứ tự trong nhóm: nút phụ trước, nút chính cuối (bên phải). Mobile: nút chính ở trên, rộng hết.
- Nút tiện ích trên nền trang (đổi ngôn ngữ, chuông, quay lại): `secondary-gray` + `CANVAS_CONTROL_CLASS` (trắng 80%, không viền, bóng thẻ).

### 7.2 Ô nhập, textarea, ô chọn, ngày, giờ, tìm kiếm

- **Cấu tạo:** nhãn `type-body-sm font-medium` (bắt buộc có `*` màu Clay) → cách 8 → ô → cách 6 → gợi ý hoặc lỗi `type-footnote`.
- **Ô:** cao 48, viên thuốc, nền trắng 90%, viền `border-line`, padding ngang 18, chữ `type-body`. Hover và focus: viền Leaf, nền trắng, vòng focus Sprout. Lỗi: viền Clay, dòng lỗi dưới ô. Vô hiệu: nền Mist nhạt. Chỉ đọc: không viền, nền chìm.
- **Textarea:** bo 20, padding 14 18, tối thiểu 3 dòng, bộ đếm ký tự ở góc phải dưới khi có giới hạn.
- **Ô chọn:** như ô nhập, `ChevronDown` bên phải, mở panel 7.4.
- **Ngày → `DateField`**, **giờ → `TimeField`**: ô chữ có mặt nạ `dd/mm/yyyy`, `hh:mm` (24 giờ) + nút lịch/đồng hồ gọi bộ chọn của trình duyệt. Không đặt `input type="date"` hay `type="time"` hiện trực tiếp. Giá trị ra ngoài `yyyy-MM-dd`, `HH:mm`. Ô ngày và ô giờ cạnh nhau: lưới `items-start`.
- **Tìm kiếm:** icon `Search` ở đầu, nút xoá `X` khi có chữ, chờ 300 ms sau phím cuối.
- **Mật khẩu:** nút `Eye` / `EyeOff` cuối ô.

### 7.3 Ô tích, radio, công tắc

Ô tích 18 bo 6, radio 18 tròn; bật: nền Moss, dấu trắng. Công tắc **luôn 40 × 22**, bật nền Moss, không icon. Nhãn bên phải cách 8, cả nhãn bấm được.

### 7.4 Menu thả và panel lựa chọn

Panel nền `surface-overlay`, viền `border-line-subtlest`, bo 20, padding 8, `shadow-overlay`, cao tối đa 8 mục. Mục cao 36, bo 12; hover `bg-item-hover`; đang chọn `bg-item-selected` + dấu `Check`; hành động nguy hiểm chữ Clay. Phím: mũi tên, Enter, Esc (trả focus).

### 7.5 Tooltip

Nền Moss, chữ trắng `type-footnote font-medium`, bo 12. Hiện sau 300 ms hoặc ngay khi focus. Bắt buộc cho nút chỉ có icon; không đặt nội dung bắt buộc phải đọc vào tooltip.

### 7.6 Tag, trạng thái, badge

| Loại | Hình | Dùng |
|---|---|---|
| `StatusTag` | Viên cao 26, `type-footnote font-medium`, màu theo tone (2.4). `look="outline"`: viền + chấm. `dot={false}`: bỏ chấm. `icon`: icon 14 thay chấm (mũi tên xu hướng ở KPI dashboard) | Sức khoẻ, kết quả, mức nguy hại, xuất bản |
| `Tag` `neutral` | Nền tint, chữ Moss | Loại cây |
| `Tag` `highlight` | Nền Sprout | "Đang phổ biến". Tối đa một loại tag nổi bật mỗi màn |
| `Tag` `plain` | Nền trắng 85%, có thể kèm icon | Nhãn trên thẻ hero, trên ảnh sáng |
| `CountBadge` | Viên Clay cao 16, chữ trắng, "99+" | Số thông báo chưa đọc |
| `Dot` | Chấm 8 | Có cập nhật mới |

Không viết hoa chữ trong tag. Không nối nhiều thông tin thành một chuỗi bằng "·", "|", "—": dùng tag riêng hoặc tách dòng.

### 7.7 Chip lọc, segmented, tabs

- **Chip** (`FilterChip`): viên thuốc, `aria-pressed`. Nghỉ: nền thẻ, viền mảnh. **Đang chọn: nền Moss, chữ trắng 500, dấu `Check` 16 ở đầu.** Chip lọc cao 36, chip lựa chọn bắt buộc trong form cao 40. Nhóm bắt buộc chưa chọn khi gửi form: prop `invalid` (viền Clay). Quá 6 chip thì dùng chip sổ `FilterChipSelect`.
- **Segmented** (2–4 lựa chọn loại trừ): rãnh Moss 6%, padding 4; mục cao 36; mục đang chọn là viên Moss chữ trắng. `role="radiogroup"`. `variant="glass"`: rãnh kính trắng mờ, mục cao 32 từ 768, cho Segmented nằm thẳng trên nền trang (bộ chọn khoảng thời gian ở hàng tiêu đề dashboard).
- **Tabs gạch chân** (đổi nội dung trong cùng trang): chữ `type-body font-medium`, tab đang chọn gạch dưới 2px Moss.

### 7.8 Thẻ (`components/ui/card.tsx`)

- **Thẻ sáng** `<Card>`: nền `surface`, viền trắng mảnh, bóng rất nhẹ, bo 24, padding 24, gap 16. Không tự thêm viền hay bóng.
- **Thẻ Moss** `<Card tone="inverse">`: nền Moss, chữ trắng, bo 28; có thể thêm `wash-leaf`. Bên trong: nhãn `type-label text-fg-inverse-subtle`, số `text-highlight`, nút `accent` / `inverse`, đường chia `border-white/14`. Tối đa 1–2 thẻ Moss mỗi màn.
- **Thẻ lồng trong thẻ** tự thành khối chìm bo 20, không bóng.
- **Header thẻ:** tiêu đề L2 hoặc L3 bên trái, một hành động bên phải (link có mũi tên, nút nhỏ).
- **Thẻ bấm được:** cả thẻ là link; hover `shadow-raised`; focus vòng Sprout.
- **Thẻ có ảnh:** ảnh phủ đầu thẻ hoặc phủ kín thẻ; tag ở góc trên trái cách mép 12–16; chữ trên ảnh nằm trong bảng `glass-dark` bo 20 ở đáy.
- **Thẻ hero:** thẻ sáng bo 28 + `wash-sprout`, ảnh bo 20 nằm trong thẻ cách mép 12.

### 7.9 Dòng thông tin (`InfoRow`)

Nhãn `type-body-sm text-fg-subtlest` bên trái, giá trị `type-body font-medium` bên phải; các dòng chia bằng `border-line-subtlest`. Cột hẹp hoặc mobile: nhãn nằm trên giá trị (`stacked`).

### 7.10 Bảng, danh sách, phân trang

- **Khung:** thẻ bo 28, `overflow-hidden`. Header trong suốt, chữ `type-label text-fg-subtlest` (viết hoa 12). Dòng nhóm (vd theo thời gian) là dải `bg-item-hover` bo 12. Dòng chia bằng `border-line-subtlest`; hover `bg-item-hover`; đang chọn `bg-item-selected`.
- **Dòng có ảnh:** ảnh 56 bo 16, tên `type-title`, dòng phụ `type-footnote text-fg-subtlest`. Dòng mở được chi tiết có `ChevronRight` 20 mờ ở cuối.
- **Căn cột: mỗi cột khai báo `align` một lần**, dùng chung cho `TableHead` và `TableCell` (mảng cột `{ key, header, align, width }`). Chữ dài, ngày giờ: trái. Tag, mức độ: giữa. **%, số: phải** kèm `type-num` (v4 theo khung U4, D3; sửa phần "số căn giữa" của DS2-27). Hành động: phải, tiêu đề cột `sr-only` "Thao tác". Mỗi cột một loại thông tin.
- **Bảng từ 5 cột:** đo `table.scrollWidth` ở 1024 với dữ liệu dài nhất; tràn thì gộp cột phụ, cắt chuỗi kèm `title`, hoặc chuyển danh sách thẻ. **Mobile: bảng thành danh sách thẻ.**
- **Chọn nhiều:** cột ô tích đầu bảng; hàng "Đã chọn {n}" và hành động hàng loạt phía trên hoặc dính đáy.
- **Phân trang:** nút tròn viền `ChevronLeft` / `ChevronRight`, số trang dạng nút chữ, trang hiện tại là viên Moss; bên trái "Hiển thị {a}–{b} trên {tổng}".

### 7.11 Hộp thoại, tấm trượt

| | Rộng | Ghi chú |
|---|---|---|
| Hộp thoại nhập liệu | 520 | Bo 28, padding 28; tiêu đề `type-section` + mô tả một câu + nút đóng; hàng nút cuối căn phải |
| Hộp thoại xác nhận | 440 | Tiêu đề + mô tả; "Huỷ" viền + nút chính (xoá: `primary-negative`) |
| Hộp thoại nội dung | 760 | Ảnh, bảng thông tin |
| Drawer | 760 (phải), 280 (trái, menu quản trị) | Bo 28 ở cạnh trong |
| Tấm trượt đáy (mobile) | Rộng hết | Thay hộp thoại dưới 768; bo 28 hai góc trên; thanh nắm; nút xếp dọc, nút chính ở trên |

Nền mờ: Moss 45% + mờ nền 3px. Mở thì đưa focus vào phần tử đầu; Esc hoặc nút đóng trả focus về nút đã mở.

### 7.12 Alert trong trang

Bo 20, padding 14 18, không viền; icon 20 + tiêu đề `type-body font-medium` + mô tả. `success` nền tint; `warning`, `danger` nền clay nhạt; `info` nền Mist nhạt. Bản gọn: một dòng, viên thuốc cao 44. Mất mạng: `OfflineBanner` (viên clay nhạt, icon `WifiOff`), dữ liệu đã tải vẫn hiển thị.

### 7.13 Toast (`notify()`)

Viên **kính tối** bo 24, icon tô thẳng màu (thành công: Sprout; lỗi, cảnh báo: clay sáng; thông tin: trắng), chữ trắng `type-body-sm font-medium`, nút hành động chữ Sprout, nút đóng `X`. Desktop: góc trên phải; mobile: giữa trên. Tối đa 3. Tự ẩn 4 giây; có nút 5 giây; lỗi không tự ẩn.

### 7.14 Trạng thái rỗng, lỗi

`EmptyState`: ô tròn icon (5.2) → tiêu đề `type-subsection` → mô tả `type-body text-fg-subtle` (rộng tối đa 360) → nút. Việc chính của màn dùng nút cấp 1; việc phụ dùng nút viền. `ErrorState`: ô tròn clay nhạt, câu lỗi, nút "Thử lại" viền có icon `RefreshCw`. Câu chữ lấy từ specs.

### 7.15 Đang tải

Ưu tiên **skeleton** (nền Mist, bo theo hình nội dung) hơn spinner. Spinner: vành tint, cung Leaf. Thanh tiến trình cao 6. Không che cả màn, không hiện phần trăm giả. `prefers-reduced-motion`: dừng chuyển động.

### 7.16 Độ tin cậy

Số lớn (`type-figure` hoặc `type-kpi`) màu Sprout trên thẻ Moss, kèm thanh cao 8 có phần đầy sọc Sprout (`--stripe-brand`). Số **làm tròn xuống** đến số nguyên ở mọi chỗ. `role="meter"`. Trong bảng: `type-title type-num`.

### 7.17 Vùng tải ảnh

Khối bo 28, viền nét đứt 1,5px Leaf, nền trắng 45%; ô tròn tint có icon `ImageUp`, dòng "Kéo ảnh vào đây hoặc", hai nút ("Tải ảnh lên" cấp 1, "Chụp ảnh" viền). Đang kéo: nền tint. Lỗi: viền Clay + câu lỗi đúng specs. Mobile: không có khung kéo thả, "Chụp ảnh" là nút chính.

### 7.18 Avatar, KPI

- **Avatar:** tròn, cỡ 24 / 32 / 36 / 40 / 48, riêng hồ sơ 56; chưa có ảnh thì chữ cái đầu `font-medium` trên nền Sprout, chữ Moss.
- **KPI** (`Kpi`): nhãn `type-label`, số `type-kpi` + đơn vị nhỏ, tag so sánh kỳ trước. Hàng KPI bằng chiều cao; **một** KPI chính là thẻ Moss (số Sprout).

### 7.19 Biểu đồ

SVG tự vẽ (không thêm thư viện), màu theo 2.5. Đường: Moss dày 2, vùng dưới đường Sprout nhạt dần. Cột ngang: rãnh Moss 6%, cột Moss, cột đang chọn Sprout. Donut: vành 18, số giữa nét 400. Lưới mảnh `border-line-subtlest`, nhãn trục `type-footnote`. Dưới 768, biểu đồ cột dọc nhiều mục chuyển thành hàng ngang cao 44. Mỗi biểu đồ kèm bảng dữ liệu cho trình đọc màn hình, **bọc trong `<div className="sr-only">`** (không đặt `sr-only` lên `<table>`).

### 7.20 Nút đổi ngôn ngữ

Một nút bật/tắt hiện cờ + mã ngôn ngữ đang dùng ("VIE" / "ENG"), bấm là đổi ngay, không tải lại trang. Từ 768 ở hàng tiêu đề trang, trái chuông; dưới 768 là một mục trong menu tài khoản; màn xác thực ở góc trên phải.

## 8. Áp vào màn hình

Nội dung, câu chữ, trạng thái theo `../screens/<feature>.md` và specs. Bố cục v4 (khung Figma ghi trong ngoặc):

| Màn | Bố cục v4 |
|---|---|
| Trang chủ `/` (U1, M1) | Hàng tiêu đề "Trang chủ". **Hero:** thẻ bo 28 phủ quầng Sprout; trái là tag trắng, câu chính `type-display`, mô tả, nút cấp 1 "Chẩn đoán ngay" + nút viền, đường kẻ, số liệu lớn; phải là ảnh bo 20 trong thẻ, có nhãn kính tối. **Cách hoạt động:** một thẻ Moss, 3 bước đánh số "01 02 03" màu Sprout. **Bệnh cây hay gặp:** thẻ ảnh lớn có bảng kính tối + 3 thẻ ngang |
| Chẩn đoán `/diagnose` (U2, U2b, U2c, U2d, M2…) | Cột chính: bước 1 chọn loại cây (ô ảnh loại cây), bước 2 vùng tải ảnh. Cột phụ: thẻ Moss "Hướng dẫn chụp". Chỉnh ảnh: ảnh vuông bo 20, khung cắt, hàng công cụ, ba thanh trượt, "Tiếp tục". Đang phân tích: khối tint có thanh tiến trình. Máy ảnh: nền tối phủ kín, khung ngắm, nút chụp vòng tròn |
| Kết quả `/diagnose/result`, chi tiết tra cứu `/history/detail` (U3, U3b, U3c, U4b, M3) | Lưới hai cột bằng đáy: ảnh bo 28 + **thẻ Moss kết quả** (dạng kết quả, tên, độ tin cậy số lớn Sprout + thanh, nút `accent` / `inverse`). Dưới: thẻ sáng cho mô tả, triệu chứng, cách xử lý, khả năng khác, thông tin lượt tra cứu, lưu ý |
| Lịch sử `/history` (U4, M4) | Thanh lọc kính bo 28 (tìm, segmented dạng kết quả, chip, ngày) → thẻ bảng bo 28 → phân trang. Mobile: danh sách thẻ |
| Bệnh cây hay gặp `/library` (U7, M7) | Thanh lọc kính → lưới thẻ bệnh có ảnh |
| Thông tin bệnh `/library/detail` (U8, M8) | Ảnh lớn + thẻ thông tin; các mục nội dung `type-body-lg`; nút "Chẩn đoán cây của bạn" |
| Cây trồng `/plants`, chi tiết, thêm/sửa (U5, U5b, U6, M5, M5b, M6) | Lưới thẻ cây; chi tiết hai cột với khối chính là thẻ Moss; form theo khuôn Biểu mẫu |
| Thông báo (U9, M11/M12), hồ sơ `/profile` (U10) | Panel thông báo mở từ chuông (từ 768 là popover rộng 420, cao tối đa 704, padding 16); hồ sơ theo khuôn Biểu mẫu |
| Lớp phủ (O1–O7, MS1–MS5) | Hộp thoại 7.11; mobile là tấm trượt đáy |
| Đăng nhập, đăng ký (A1, A2, M9, M10) | Khuôn Xác thực: thẻ form 520 bo 28 padding 40; ảnh ruộng ngô bên phải |
| Dashboard `/admin` (D1, MA1) | Segmented chọn kỳ ở hàng tiêu đề; hàng 4 KPI (KPI chính là thẻ Moss); biểu đồ đường, donut, cột ngang, bảng xếp hạng, chất lượng mô hình, số bệnh công khai theo loại cây |
| Danh mục `/admin/catalog/*`, lượt chẩn đoán (D3–D9, MA2–MA5) | Thanh lọc kính → thẻ bảng; form hai cột (thẻ chính 720 + thẻ bên chứa xuất bản và nhóm nút) |
| Trạng thái (S0) | Rỗng, lỗi, mất mạng, skeleton, toast |

## 9. Nội dung, định dạng, chuyển động, trợ năng

### 9.1 Nội dung

- Tiếng Việt có dấu, viết hoa chữ đầu câu (trừ ba chỗ viết hoa ở 3.3). Nhãn nút là động từ rõ việc. Kết quả AI luôn kèm độ tin cậy, dùng "có khả năng".
- Câu chữ chép đúng specs. Câu mới do Claude soạn đánh dấu ✎ trong file screens, chờ Dương duyệt.
- Giao diện hai ngôn ngữ: tiếng Việt là bản gốc, tiếng Anh là bản dịch cùng nghĩa, đặt cạnh nhau trong file chữ của feature. Không viết chữ hiển thị thẳng trong component.
- Không thêm chú thích, mô tả, số liệu mà specs không yêu cầu.

### 9.2 Định dạng (`lib/i18n/format.ts`)

Ngày giờ `HH:mm, dd/MM/yyyy` trong danh sách, `dd/MM/yyyy HH:mm` trong dòng thông tin (giờ 24h ở cả hai ngôn ngữ). Số: tiếng Việt `1.550`, `0,92`; tiếng Anh `1,550`, `0.92`. Phần trăm: số nguyên + `%`.

### 9.3 Chuyển động

`--dur-fast` 120ms (hover, đổi màu) · `--dur-base` 200ms (menu, tooltip, tab) · `--dur-slow` 320ms (hộp thoại, tấm trượt) · `ease-standard`. Mọi `transition-*`, `animate-*` kèm `duration-[var(--dur-…)] ease-standard`. Chỉ animate `opacity`, `transform`, màu nền, màu viền. Token về 0 khi `prefers-reduced-motion`. Màn chạm: nút nhấn thu về 98%.

### 9.4 Trợ năng

Focus bàn phím luôn nhìn thấy. Nút chỉ có icon có `aria-label` và tooltip. Trạng thái có cả màu lẫn chữ. Vùng chạm ≥ 44. Thứ tự tab theo thứ tự đọc; hộp thoại giữ focus bên trong. `<html lang>` theo ngôn ngữ đang chọn. Tương phản theo 2.6.

## 10. Cài vào code

### 10.1 `styles/tokens.css`

Nguồn sự thật của mọi giá trị, ba khối: Primitive, Semantic, Dimension (font, khoảng cách, bo góc, kích thước, bóng, thời lượng, z-index). Đổi một giá trị thì sửa ở đây **và** bảng tương ứng ở mục 2–4 của file này. `styles/mobile.css` chỉ có vài token cho màn chạm (`--size-m-control` 52, `--size-m-field` 48, `--size-m-control-sm` 44).

### 10.2 `app/globals.css`

Nạp token vào Tailwind v4 (`@theme inline`), tắt bảng màu mặc định, khai báo lớp `type-*`, `glass`, `glass-dark`, `wash-*`, `app-canvas`, vòng focus, nét icon.

### 10.3 Tên class

Xem 2.3 (màu), 3.3 (chữ), 4.2 (bo góc), 4.4 (bóng, kính).

### 10.4 Không còn dùng (bản cũ)

Font Google Sans Flex, Geist Mono; độ đậm 600; nút chính nền tối; card "không viền, không bóng"; khối token `[data-area="admin"]`; dock nền tối; thanh trên tối; bộ minh hoạ `public/empty-states/`; `seam`, `notch`, nền sage của bộ homai; breadcrumb.

## 11. Checklist trước khi bàn giao một màn

- [ ] Không mã màu thô, không class màu mặc định của Tailwind, không cỡ chữ thô, không `font-bold`
- [ ] Tối đa một nút cấp 1 (Sprout); nút `accent`, `inverse` chỉ trên nền tối
- [ ] Tối đa 1–2 thẻ Moss; thẻ dùng `<Card>`, không tự thêm viền, bóng
- [ ] Bo góc và khoảng cách theo thang; các cột cạnh nhau bằng đáy
- [ ] Chữ trên ảnh nằm trong bảng kính tối hoặc lớp phủ Moss
- [ ] Trạng thái có cả màu lẫn chữ; ánh xạ tone không gán lại ở nơi dùng
- [ ] Bảng khai báo căn cột một lần; mobile chuyển danh sách thẻ
- [ ] Nút chỉ có icon có `aria-label` và tooltip; focus bàn phím nhìn thấy
- [ ] Đủ trạng thái đang tải (skeleton), rỗng, lỗi, mất mạng
- [ ] Không tràn ngang ở 1440, 1280, 1024, 768, 390, 360; dock không che nút cuối trang
- [ ] Đủ hai ngôn ngữ, `npm run check:i18n` ra 0
- [ ] Khớp khung Figma của màn; chỗ lệch ghi vào `docs/ui_v4_migration.md` mục 5
- [ ] `npm run lint`, `typecheck`, `build`, `check:i18n` sạch

## 12. Không làm

- Không dùng mã màu thô, Primitive trực tiếp, class màu mặc định của Tailwind.
- Không đặt chữ trắng lên Sprout; không dùng Clay để trang trí.
- Không có nút Sprout thứ hai trên cùng một màn; không dùng thẻ Moss cho nội dung thường.
- Không dựng lại navbar, thanh trên vùng nội dung, breadcrumb; không tự vẽ nút đổi ngôn ngữ, chuông trong trang.
- Không tự thêm viền, bóng đậm cho thẻ; không tự đặt bo góc ngoài thang.
- Không viết hoa ngoài ba chỗ ở 3.3; không dùng độ đậm ngoài 400, 500.
- Không nối chữ bằng "·", "|", "—"; không thêm chú thích mà specs không yêu cầu.
- Không đặt `sr-only` lên `<table>`; không dùng `input type="date"`, `type="time"` hiện trực tiếp.
- Không truyền `strokeWidth` cho icon; không dùng công tắc khác 40 × 22.
- Không thêm thư viện (biểu đồ, toast, icon…) khi Dương chưa đồng ý.
- Không đổi nghiệp vụ, API, route, luồng, phân quyền hay câu chữ khi chỉ làm giao diện.

## 13. Quyết định

DS4-01 → DS4-12 và lý do: `../../docs/ui_v4_migration.md` mục 1. Quyết định của các bản trước còn hiệu lực ở chỗ v4 không thay:

- **DS3-06** giữ nút thu/mở sidebar. **DS3-07** vị trí nút ở màn chi tiết.
- **DS2-25** chip đang chọn có dấu tích. **DS2-27** căn cột bảng. **DS2-28**, **DS2-32** `DateField`, `TimeField`. **DS2-30**, **DS2-31** song ngữ và nút đổi ngôn ngữ.
- Ánh xạ nhãn → tone ngày 21/11 (OQ-38, OQ-40).

## 14. Nguồn

- Hệ Roofroot (Behance): ảnh tham khảo trong `../Design Mock/Roofroot - Design System References` (không vào git).
- Logo: bản tham khảo trong `../Design Mock/Leafy - Logo References` (concept của một tác giả trên Behance; Dương chốt dùng 11/12 trong phạm vi đồ án, phi thương mại).
- Font: Hanken Grotesk, Montserrat (Google Fonts, giấy phép OFL). Icon: Lucide (ISC).
