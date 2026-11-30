# Rà soát giao diện web và đề xuất Design system Web v2.1

> **Ngày:** 30/11/2026 · **Trạng thái:** ĐỀ XUẤT, chờ Dương chốt các mục ở phần 6.
> **Đầu vào:** góp ý của Dương ngày 30/11 trên 11 ảnh chụp màn (bản đang chạy sau U3), code `frontend/` tại commit `6d25ae0` (lúc rà, phần dashboard còn thay đổi chưa commit).
> **Hình mẫu:** `mockups/` (1440 px). Hình chỉ minh hoạ bố cục và phân cấp; số đo chính xác nằm trong file này.
> **Phạm vi:** chỉ đổi giao diện và sửa lỗi hiển thị. Không đổi API, dữ liệu hay phân quyền. Riêng các điểm sau có đổi hành vi hoặc thêm nội dung, nên cần Dương duyệt và phải ghi vào specs trước khi code: Trang chủ mới (5.1), khoá bước tải ảnh ở màn chẩn đoán (5.2), ô nhập ngày (5.9).

## 1. Tóm tắt

| # | Dương thấy | Nguyên nhân trong code | Hướng sửa | Mục |
|---|---|---|---|---|
| 1 | Tiêu đề trang nhỏ, chưa phủ được trang | `PageHeader` dùng `type-h3` (24/32, weight 500) | Tiêu đề trang 30/40 weight 600 | 3.1 |
| 2 | Tiêu đề card ("Hướng dẫn chụp", "Loại cây") chỉ to hơn nội dung một chút | `CardTitle` là `type-title` (16/24, weight 500), trong khi nội dung 14 | Thang 4 cấp. Tiêu đề khối 20/28 weight 600 | 3.1 |
| 3 | Chữ díu, các dòng sát nhau | Đoạn văn dài dùng 14/22, các khối cách nhau 4–8 | Đoạn đọc dài dùng 16/26; quy định khoảng cách giữa các cấp | 3.1, 3.3 |
| 4 | Card trắng trên nền be không tách lớp | Nền `#F7F7F7`, viền card `#ECECEC`, không có bóng: tương phản 1,07 | Nền `#F4F4F4`, viền card `#E1E1E1`, bóng rất nhẹ | 3.2 |
| 5 | Nút sát avatar (chi tiết tra cứu, danh mục, cây trồng) | Thanh trên cao 56, cùng màu nền với trang, không viền. Hàng nút của page header nằm ngay dưới, cách khoảng 8 px | Thanh trên trắng 64 có viền dưới, page header cách 32. Màn chi tiết đưa nút vào card kết quả hoặc card thông tin | 3.4 |
| 6 | Chip loại cây đang chọn nhạt, chưa đủ nổi | Chip đang chọn dùng `olive-100` (`#EEF3D0`) | Chip đang chọn tô màu logo (`olive-400`), viền `olive-600`, chữ đậm, có dấu tích | 3.5 |
| 7 | Chưa thấy luật "chọn cây trước rồi mới tải ảnh" | Vùng tải ảnh luôn mở; thiếu loại cây chỉ báo lỗi lúc gửi | Hai bước đánh số. Bước 2 khoá tới khi chọn loại cây | 5.2 |
| 8 | Bảng lịch sử: tiêu đề cột nhỏ, nội dung lệch tên cột, mức độ nguy hại không có cột | Header 14 weight 500 màu nhạt. Mỗi ô tự căn. Tag nguy hại nằm chung cột "Trạng thái" | Header 14 weight 600 đậm màu. Một cấu hình căn cho cả header và ô. Thêm cột "Mức độ nguy hại" | 3.6, 5.3 |
| 9 | Dashboard vỡ layout | (a) Bảng dự phòng cho trình đọc màn hình đặt `sr-only` lên `<table>`, nên `<caption>` vẫn hiện và đè lên biểu đồ ("Số lượt chẩn đoán", "Tỷ lệ dạng kết quả", "Phân bố theo loại cây"). (b) Sidebar `sticky h-dvh` dừng ở chiều cao màn khi trang dài. (c) Card cùng hàng kéo cao bằng nhau nên để trống lớn | (a) Bọc bảng trong `<div className="sr-only">`. (b) Cột sidebar kéo hết trang, phần trong dính. (c) Hàng có chiều cao lệch dùng `items-start` | 3.7, 3.8, 5.6 |
| 10 | Dashboard không rõ đâu là đầu mục | Mọi card cùng một cấp tiêu đề, không có tiêu đề nhóm | 4 nhóm có tiêu đề 20/600, card con 16/600 | 5.6 |
| 11 | Trang chủ chưa nói app dùng để làm gì | Trang chủ chỉ có chuyên mục "Bệnh cây hay gặp" (US-01) | 3 hướng ở 5.1. Đề xuất hướng C | 5.1 |

**Claude thấy thêm:**

- **Ô ngày** ở lịch sử hiện `mm / dd / yyyy`, trái DS 9.2 (`dd/MM/yyyy`). Đây là `input type="date"` gốc, nên định dạng theo ngôn ngữ trình duyệt (5.9).
- **Trạng thái bị lặp.** Ở chi tiết tra cứu, tag "Phát hiện bệnh" hiện cả trên ảnh lẫn trong card kết quả. Chỉ giữ một chỗ, trong card kết quả.
- **KPI dashboard.** Chỉ "Người dùng mới" có "Kỳ trước" (đúng API S1). Bốn card cần cùng cấu trúc và căn đỉnh, để số liệu nằm cùng một hàng.
- **Nút "N" tròn ở góc dưới phải** là chỉ báo của Next.js ở chế độ dev, không có trong bản build, không cần sửa.

## 2. Tách design system web và mobile

Dương chốt 30/11: hai bộ riêng. **Mobile** dùng nguyên bộ v1 (homai, `../design/`), vì bộ này lấy ref từ một app mobile. **Web** giữ hướng v2 hiện tại, chỉnh theo file này thành v2.1.

**Cấu trúc đề xuất** (giữ một thư mục `design_system/` để đường dẫn ngắn, mỗi nền tảng một thư mục con):

```
design_system/
├── README.md                    ← mới: bộ nào dùng khi nào, thứ tự đọc
├── web/
│   ├── DESIGN_SYSTEM_WEB.md     ← chuyển từ design_system/DESIGN_SYSTEM_WEB.md, nâng lên v2.1
│   ├── PROMPT_v2_migration.md   ← đổi tên từ design_system/PROMPT_claude_code.md (hồ sơ đợt v2)
│   └── review_v2.1/             ← file này, PROMPT_v2.1.md và mockups/
├── mobile/
│   ├── DESIGN_SYSTEM_MOBILE.md  ← README.md của ../design/ đổi tên, thêm đầu file "phạm vi"
│   ├── 00-design-dna.md … 08-nextjs-shadcn.md   (chép nguyên từ ../design/)
│   ├── code/ (tokens.css, components.css, globals.css)
│   ├── reference/homai-analysis.md
│   └── preview/style-guide.html
├── screens/                     ← giữ nguyên chỗ cũ: mô tả màn (bố cục web)
├── assets/empty-states/         ← dùng chung
└── ref/                         ← không vào git
```

**Phạm vi bộ mobile (đề xuất, DS2-29):**

- Bộ mobile dùng cho **bản app di động** đóng gói sau này.
- Trong đợt này **không áp vào code**. Bản web dưới 768 px vẫn theo DS web mục 6 (thanh trên tối và dock đáy, vốn đã mượn từ bộ mobile).
- Khi làm app, mới chốt cách tách giao diện theo nền tảng, ví dụ cờ build cho Capacitor hoặc nhóm route riêng.
- Lý do: hai bộ có token trùng tên mà khác giá trị (bo góc 12 với 32, nút 32/40 với 52). Trộn chung trong một bản build theo điểm ngắt sẽ phải viết lại toàn bộ component hai lần.

## 3. Quy tắc nền mới (thay các mục tương ứng trong DS web)

### 3.1 Phân cấp chữ (thay DS 3.2, 3.3)

Nguyên tắc:

- Một màn có tối đa **4 cấp tiêu đề**.
- Cấp sau phải nhỏ hơn cấp trước ít nhất 4 px, hoặc cùng cỡ nhưng khác độ đậm.
- Không đặt hai cấp liền nhau cùng cỡ và cùng độ đậm.
- Tiêu đề dùng weight **600** (`font-bold` đã map về 600; vẫn không dùng `font-semibold`). DS v2 trước đây hạn chế 600, v2.1 bỏ hạn chế này cho tiêu đề.

| Cấp | Class mới | Cỡ / dòng · đậm | Dùng cho | Thay cho |
|---|---|---|---|---|
| Hero | `type-display` | 46/56 · 600, `letter-spacing: -0.02em` | Câu chính của Trang chủ. Mỗi trang tối đa 1 | `type-h0` (300) |
| **L1** Tiêu đề trang | `type-page-title` | 30/40 · 600, `-0.01em` | Tiêu đề page header của mọi trang; tiêu đề đăng nhập, đăng ký | `type-h3` (24/500) |
| **L2** Tiêu đề khối | `type-section` | 20/28 · 600 | Card đứng riêng trên trang ("Loại cây", "Hướng dẫn chụp", "Triệu chứng", "Hướng xử lý", "Các bệnh liên quan", "Tra cứu gần đây"); tiêu đề nhóm ở dashboard ("Tổng quan"); tên cây trên thẻ cây | `type-title` (16/500) |
| **L3** Tiêu đề con | `type-subsection` | 16/24 · 600 | Card nằm trong một nhóm (card con của dashboard, "Các khả năng khác", "Thông tin lượt tra cứu"); tiêu đề từng mục hướng dẫn; tên bệnh trên thẻ bệnh; nhãn câu hỏi trong hero ("Bạn đang trồng cây gì?") | `type-title`, `type-body font-medium` |
| Tên kết quả | `type-h2` + `font-bold` | 30/40 · 600 | Tên bệnh trong card kết quả và trang thông tin bệnh; số KPI | `type-h3` |
| Tên trong dòng | `type-title` | 16/24 · 500 | Tên bệnh, tên cây trong dòng bảng và danh sách | `type-body font-medium` |
| Đoạn đọc | `type-body-lg` (mới) | 16/26 · 400 | Đoạn văn người dùng đọc kỹ: mô tả bệnh, triệu chứng, nguyên nhân, cách xử lý, mô tả kết quả, mô tả hero | `type-body` |
| Nội dung | `type-body` | 14/22 · 400 | Chữ giao diện, ô nhập, nhãn nút M, mô tả ngắn trong thẻ và hướng dẫn | — |
| Meta | `type-body text-fg-subtlest` | 14/22 · 400 | Loại cây, tên cây, thời gian dưới tên. **Không dùng 12 cho meta nữa** | `type-footnote` |
| Chú thích | `type-footnote` | 12/18 · 400 | **Chỉ** dùng cho: lưu ý "chỉ mang tính tham khảo", nhãn trục biểu đồ, chữ trong tag, gợi ý và lỗi dưới ô nhập, "Kỳ trước" | — |

**Khoảng cách theo cấp:**

| Từ | Tới | Khoảng |
|---|---|---|
| L1 (page header) | khối đầu tiên | 24 |
| Nhóm L2 | nhóm L2 kế tiếp | 32 |
| Tiêu đề L2 | nội dung khối | 16 (có mô tả dưới tiêu đề thì mô tả cách 4) |
| Tiêu đề L3 | nội dung | 8–12 |
| Đoạn văn | đoạn văn | 12 |
| Mục danh sách có tiêu đề + mô tả | mục kế tiếp | 16–20 |

Màu: nội dung đọc dùng `text-fg`, mô tả dùng `text-fg-subtle`, meta dùng `text-fg-subtlest`. **Chữ đặt trực tiếp trên nền canvas** (mô tả page header) tối thiểu `text-fg-subtle`, vì `text-fg-subtlest` trên nền canvas mới chỉ đạt 4,50.

### 3.2 Nền, viền, card (thay DS 2.3 phần surface và DS 4.4, 7.8)

| Token | v2 | v2.1 | Lý do |
|---|---|---|---|
| `--surface-canvas` | gray-75 `#F7F7F7` | **gray-100 `#F4F4F4`** | Card trắng tách khỏi nền rõ hơn |
| `--border-card` (mới) | — | **gray-250 `#E1E1E1`** | Viền riêng cho card, panel, bảng. `border-subtlest` giữ cho đường chia bên trong card |
| `--elevation-card` (mới) | — | `0 1px 2px rgb(40 40 40 / .05), 0 1px 3px rgb(40 40 40 / .04)` | Bóng rất nhẹ ở trạng thái nghỉ. Thay quy tắc "card không bóng" của v2 |
| `--surface-subtle` | gray-50 | giữ | Khối phụ **trong** card: hộp độ tin cậy, nhóm thông tin. Kèm viền `border-subtlest`, bo 8 |
| Thanh trên | nền canvas, không viền | **nền `surface`, viền dưới `border-subtlest`** | Tách vùng tài khoản khỏi vùng nội dung (3.4) |

- **Card:** `rounded-xl border border-line-card bg-surface shadow-card`, padding 24 (mobile 16).
- **Card bấm được:** hover đổi bóng sang `shadow-raised`, viền sang `border-strong`.
- **Card nổi bật** (card kết quả, bước đang làm ở chẩn đoán) có hai kiểu:
  - Có dải đầu theo tone: dải cao 48, nền `bg-*-subtlest`, viền dưới cùng tone nhạt.
  - Viền 1,5 px `olive-600` cộng vòng `0 0 0 4px olive-100`.
  - Mỗi màn chỉ một card nổi bật.

### 3.3 Khoảng cách trong card

- Padding card 24.
- Card có bảng: phần trên 20 24, bảng sát mép.
- Giữa các phần trong card: 20. Giữa các phần cách nhau bằng đường kẻ: 16 trên và dưới đường.
- Mục danh sách trong card: padding dọc 12–16, chia bằng `border-subtlest`.
- Hàng thông tin (info row): cao tối thiểu 44, chia bằng `border-subtlest`. Nhãn rộng 150 `text-fg-subtlest`, giá trị `type-body font-medium`.

### 3.4 Thanh trên, page header, vị trí nút (thay DS 6.5 và `ui_v2_migration.md` 1.3 dòng "Thanh trên")

- **Thanh trên (≥ 768):**
  - Cao **64**, nền `surface`, viền dưới `border-subtlest`, dính trên cùng.
  - Trái: breadcrumb `type-body` (mục trước `text-fg-subtlest`, mục hiện tại `text-fg font-medium`), chỉ có ở màn chi tiết và khu quản trị.
  - Phải: chuông, rồi menu tài khoản, như cũ.
- **Page header:**
  - Cách thanh trên **32**.
  - Trái: nút quay lại 40 × 40 (Tertiary Gray), tiêu đề `type-page-title`, mô tả `type-body text-fg-subtle` (tuỳ chọn).
  - Phải: nhóm nút **căn giữa theo chiều dọc** với khối tiêu đề. Nút cỡ L (40) để cao bằng nút quay lại.
- **Nút đặt ở đâu:**

  | Loại màn | Nút |
  |---|---|
  | Danh sách (cây trồng, danh mục bệnh, loại cây) | Một nút Primary ở page header bên phải ("Thêm cây", "Thêm bệnh", "Thêm loại cây") |
  | Danh sách có thao tác trên dữ liệu ("Chọn" ở lịch sử) | Nút nằm cuối hàng công cụ trong card, không ở page header |
  | **Chi tiết** (kết quả chẩn đoán, chi tiết tra cứu, chi tiết cây, thông tin bệnh) | **Không đặt nút ở page header.** Nút nằm cuối card kết quả hoặc card thông tin ở cột phải: Primary L rộng hết, rồi hàng 2 nút phụ chia đôi. Cột phải dính khi cuộn (cách thanh trên 24) |
  | Biểu mẫu | Footer của card biểu mẫu, căn phải |

  Điểm này **đảo DS2-10 và M4** (trước đó hàng nút nằm ở page header).

### 3.5 Chip chọn (thay DS 7.7 phần trạng thái đang chọn)

| Trạng thái | Trình bày |
|---|---|
| Nghỉ | Nền `surface`, viền `border-default`, chữ `text-fg-control` 14 weight 500 |
| Hover | Nền `bg-item-hover`, viền `border-strong` |
| **Đang chọn** | **Nền `bg-highlight` (olive-400, màu logo), viền `olive-600` (token mới `--border-chip-selected`), chữ `text-fg-strong` weight 600, icon `Check` 16 đứng đầu** |
| Đang chọn + hover | Nền `olive-300` |
| Focus | `focus-brand` |
| Vô hiệu | Như v2 |

- **Chip lựa chọn** (chọn bắt buộc trong form: loại cây ở chẩn đoán, form cây, form bệnh): cao **40**, padding 0 16.
- **Chip lọc** (hàng công cụ): cao 32, padding 0 12, cùng cách tô.
- Chữ đen trên olive-400: tương phản 9,52 (DS 2.6).
- `bg-item-selected` (olive-100) **vẫn giữ** cho dòng bảng, mục menu và mục dropdown đang chọn. Chỉ chip đổi.

### 3.6 Bảng (thay DS 7.10)

- **Header:** cao 48, nền `surface-sunken`, chữ **14/22 weight 600 `text-fg-control`**.
- **Dòng:** chỉ chữ cao 52. Có ảnh cao **72** (ảnh 48 bo 8). Ô chính: tên `type-title` + meta `type-body text-fg-subtlest`.
- **Căn cột: mỗi cột khai báo `align` một lần, dùng chung cho `TableHead` và `TableCell`.** Không căn riêng từng ô.

  | Loại dữ liệu | Căn |
  |---|---|
  | Chữ dài (tên, mô tả, mã lớp), ngày giờ | Trái |
  | Tag trạng thái, mức độ, %, số đếm ngắn, cờ "Nổi bật" | **Giữa** (Dương chốt 30/11, khác ref là căn phải cho số) |
  | Hành động | Phải. Header là `sr-only` "Thao tác" |

- **Mỗi cột một loại thông tin.** Không gộp hai tag khác nghĩa vào một cột.
- **Hàng nhóm** ("Hôm nay", "7 ngày qua"): cao 40, nền `surface-subtle`, chữ 14 weight 600 `text-fg-subtle`.
- Đề xuất cho `components/ui/table.tsx`: thêm prop `align?: "left" | "center" | "right"` cho `TableHead` và `TableCell`. Màn hình khai báo mảng cột `{ key, header, align, width }` rồi render cả header lẫn ô từ mảng này.

### 3.7 Biểu đồ (sửa lỗi, bổ sung DS 7.19)

- **Lỗi:** `ds/line-chart.tsx`, `ds/donut-chart.tsx`, `ds/bar-chart.tsx` đều có `<table className="sr-only"><caption>…</caption>`. `sr-only` đặt trên `<table>` không ẩn `<caption>`, vì caption nằm ngoài hộp của bảng: thấy rõ trên Firefox, có thể cả trình duyệt khác. **Sửa:** bọc bảng trong `<div className="sr-only">`.
- Không vẽ tiêu đề biểu đồ bên trong SVG. Tiêu đề là tiêu đề card (L3), nối với SVG bằng `aria-labelledby`.
- Card biểu đồ:
  - Header: tiêu đề L3, chú thích đơn vị `type-footnote` (tuỳ chọn), link bên phải.
  - Thân: biểu đồ cao 220–240.
  - Chú giải nằm dưới hoặc bên phải, mỗi dòng: chấm 10, tên, số, %.

### 3.8 Sidebar cao hết trang (sửa DS2-02 phần khung)

`<aside>` là cột kéo hết chiều cao trang (`self-stretch`, nền `surface-inverse`). Phần nội dung bên trong mới là `sticky top-0 h-dvh`. Nhờ vậy nền tối không dừng giữa trang khi trang dài hơn màn hình (thấy rõ khi chụp cả trang).

## 4. Token và class cần thêm hoặc đổi

```css
/* tokens.css — v2.1 */
--surface-canvas: var(--gray-100);                 /* đổi từ gray-75 */
--border-card: var(--gray-250);                    /* mới */
--border-chip-selected: var(--olive-600);          /* mới */
--bg-chip-selected: var(--olive-400);              /* mới, = bg-highlight */
--bg-chip-selected-hover: var(--olive-300);        /* mới */
--elevation-card: 0 1px 2px rgb(40 40 40 / .05), 0 1px 3px rgb(40 40 40 / .04);  /* mới */
--size-topbar: 64px;                               /* mới */
```

```css
/* globals.css — v2.1 */
@theme inline {
  --color-line-card: var(--border-card);   /* class: border-line-card */
  --shadow-card: var(--elevation-card);
  --color-chip-selected: var(--bg-chip-selected);
  --color-chip-selected-hover: var(--bg-chip-selected-hover);
  --color-line-chip-selected: var(--border-chip-selected);
}
@utility type-display      { font-size: 46px; line-height: 56px; font-weight: 600; letter-spacing: -0.02em; text-wrap: balance; }
@utility type-page-title   { font-size: 30px; line-height: 40px; font-weight: 600; letter-spacing: -0.01em; text-wrap: balance; }
@utility type-section      { font-size: 20px; line-height: 28px; font-weight: 600; text-wrap: balance; }
@utility type-subsection   { font-size: 16px; line-height: 24px; font-weight: 600; }
@utility type-body-lg      { font-size: 16px; line-height: 26px; font-weight: 400; }
```

Viền card đặt tên `--color-line-card` (class `border-line-card`), vì `--color-card` đã là nền card của shadcn. Phiên R1 kiểm tra trùng tên lần cuối rồi ghi tên chốt vào DS mục 10.

## 5. Từng màn

Câu chữ đánh dấu ✎ là câu Claude soạn mới, cần Dương duyệt (danh sách ở mục 7). Câu không đánh dấu đã có trong specs.

### 5.1 Trang chủ (`/`, disease_library S1)

**Vấn đề:** người mới vào chỉ thấy danh sách bệnh, không biết app làm gì. Tiêu đề nhỏ.

**Tham khảo:**

- Trang chủ Plantix đi theo thứ tự: một câu nói rõ app làm gì, ba thẻ tính năng ("chẩn đoán cây bệnh" đứng đầu, kèm nút chẩn đoán), rồi con số tạo niềm tin.
- Bản mô tả của FAO tóm quy trình Plantix thành 3 bước: tải ảnh, AI phân tích, gợi ý cách xử lý.
- Điểm chung: **hành động chính (chẩn đoán) nằm ngay trên cùng, kèm 3 bước ngắn.** Thư viện bệnh là nội dung phụ.

**Ba hướng:**

| | A. Bắt đầu từ việc chẩn đoán | B. Góc của tôi | **C. Kết hợp (đề xuất)** |
|---|---|---|---|
| Ý chính | Trang giới thiệu gọn: nói app làm gì, cho chọn cây và chẩn đoán ngay | Bảng điều khiển cá nhân: việc đang dở, cây cần chăm | Hero của A ở trên, khối cá nhân của B ở giữa, thư viện bệnh ở dưới |
| Khối | Hero (câu chính `type-display`, mô tả, chip loại cây, 2 nút, dòng số liệu) · "Cách hoạt động" 3 bước · "Bệnh cây hay gặp" 4 thẻ | Lời chào · nút chẩn đoán lớn · "Tra cứu gần đây" · "Cây cần theo dõi" · "Bệnh cây hay gặp" | Hero tối gọn (chip loại cây + nút "Chẩn đoán cây {tên}" + 3 bước dạng dòng) · "Tra cứu gần đây" 8 cột + "Cây cần theo dõi" 4 cột · "Bệnh cây hay gặp" 4 thẻ |
| Tốt cho | Người mới, buổi bảo vệ (giám khảo hiểu ngay) | Người dùng quay lại | Cả hai: người mới thấy app làm gì; người cũ thấy việc của mình |
| Yếu | Người dùng cũ phải bấm thêm để xem việc của mình | Người mới thấy trang trống | Nhiều khối hơn. Phải xử lý trạng thái chưa có dữ liệu |
| Hình mẫu | `mockups/01-trang-chu-huong-A.png` | (không vẽ, gần với C bỏ hero) | `mockups/02-trang-chu-huong-C.png` |

**Hướng C:**

- **Hero:**
  - Nền `surface-inverse`, bo 16, padding 36 40.
  - Trái:
    - Lời chào `type-body text-fg-inverse-subtle` ✎ "Chào {tên},".
    - Câu chính 38/48 weight 600 (cỡ H1 của thang ref, vì đây là hero thứ cấp) ✎ "Lá cây có dấu hiệu lạ? Chụp ảnh để biết bệnh.".
    - Mô tả `type-body-lg` ✎ "Hệ thống nhận diện bệnh trên {n} loại cây, cho biết độ tin cậy và gợi ý hướng xử lý.".
    - Dòng 3 bước ✎ "Chọn loại cây › Chụp ảnh lá › Nhận kết quả".
  - Phải: khối nền `gray-700` bo 12 gồm:
    - Tiêu đề ✎ "Bước 1 · Chọn loại cây".
    - Chip loại cây (kiểu trên nền tối: viền gray-600, chữ gray-200; đang chọn tô olive-400).
    - Nút rộng hết, kiểu mới **Primary trên nền tối** (nền olive-400, chữ gray-900) ✎ "Chẩn đoán cây {tên}". Chưa chọn thì nút là "Chẩn đoán ngay" và mở `/diagnose`.
  - Bấm nút: mở `/diagnose?cropId=…`. Đây là hành vi đã có (OQ-05).
- **"Tra cứu gần đây"** ✎ (card L2, 8 cột):
  - 3 lượt mới nhất từ H1 (`GET /diagnoses?page=1&pageSize=3`), mỗi dòng: ảnh 48, tên, meta, tag dạng kết quả, %, thời gian.
  - Link ✎ "Xem lịch sử".
  - Chưa có lượt nào: thay cả hàng bằng khối "Cách hoạt động" 3 bước của hướng A.
- **"Cây cần theo dõi"** ✎ (card L2, 4 cột):
  - Lấy từ P1 trang 1 các cây có tình trạng "Đang có bệnh" hoặc "Đang điều trị", hiện cây đầu tiên.
  - Thẻ gồm ảnh 16:9, tên cây L2, tag tình trạng, meta, nút Secondary Gray M "Chẩn đoán lại".
  - Link ✎ "Tất cả".
  - Không có cây cần theo dõi: ẩn card, "Tra cứu gần đây" rộng 12 cột.
- **"Bệnh cây hay gặp":** tiêu đề L2 + link "Xem tất cả"; 4 thẻ `tile` (L2 trang 1, cỡ 4). Giữ BR-10: không có bệnh công khai thì ẩn khối.
- **Dữ liệu:** chỉ dùng API đã có (L1, L2, H1, P1), không cần API mới. Số loại cây trong câu mô tả lấy từ L1.
- **Dòng số liệu** "7 loại cây · 26 bệnh trong thư viện" (hướng A) lấy từ L1 và `total` của L2. **Không** ghi số liệu về độ chính xác của mô hình trên giao diện khi nhóm AI chưa chốt (OQ-74, TD-39).
- **Specs:**
  - Trang chủ đổi từ một chuyên mục (US-01) thành trang tổng hợp. Cần thêm vào `specs_disease_library.md`, gồm US-01 mở rộng hoặc tách màn `home` riêng, và `screens/disease_library.md` S1.
  - Dương duyệt trước khi code.
  - Câu chữ mới ở mục 7.

### 5.2 Chẩn đoán (`/diagnose`, diagnosis S1–S3) — `mockups/03-chan-doan.png`

**Bước 1 "Chọn loại cây":**

- Card nổi bật (3.2, kiểu viền olive-600 cộng vòng olive-100) khi chưa chọn.
- Header:
  - Số bước: ô tròn 36, nền `surface-inverse`, chữ trắng 600.
  - Tiêu đề L2 "Loại cây" (câu đã chốt; mockup ghi ✎ "Chọn loại cây", tuỳ Dương).
  - Tag `danger` bo 6 ✎ "Bắt buộc".
  - Mô tả ✎ "Chọn đúng loại cây giúp mô hình nhận diện chính xác hơn. Bạn cần chọn trước khi tải ảnh." Câu này có căn cứ: OQ-05 ghi nhóm AI báo có loại cây thì kết quả tốt hơn nhiều.
- Chip lựa chọn cao 40 (3.5), lùi vào thẳng hàng với tiêu đề (lề trái 52).
- Đã chọn:
  - Ô số đổi thành dấu tích nền olive-400.
  - Card về viền thường.
  - Góc phải ✎ "Đã chọn: {tên}".
- Có `?cropId=` (từ trang bệnh, hồ sơ cây) thì đã chọn sẵn, bước 2 mở ngay.

**Bước 2 "Tải ảnh lá cây"** ✎ (tiêu đề L2):

- **Khoá khi chưa chọn loại cây:**
  - Ô số nền gray-200, tiêu đề `text-fg-subtlest`.
  - Vùng kéo thả nền `surface-subtle`, icon `Lock` 24 trong ô tròn 56.
  - Câu ✎ "Chọn loại cây ở bước 1 để tải ảnh lên".
  - Nút "Tải ảnh lên", "Chụp ảnh" vô hiệu.
  - Kéo ảnh vào thì không nhận, cuộn tới bước 1 và rung nhẹ viền (chỉ khi người dùng không bật giảm chuyển động).
- **Mở:**
  - Vùng kéo thả viền đứt `olive-500`, nền `bg-brand-subtlest`, icon `ImageUp` 24 trong ô tròn trắng.
  - "Kéo ảnh vào đây hoặc", Primary L "Tải ảnh lên", Secondary Gray L "Chụp ảnh". Hai nút nằm trong vùng kéo thả.
  - Gợi ý "JPG, PNG, tối đa 10 MB" chuyển lên dưới tiêu đề bước.
- Kiểm tra lúc gửi ở S3 ("Vui lòng chọn loại cây") **giữ nguyên** làm lớp bảo vệ thứ hai.
- **Đổi hành vi** (khoá tải ảnh) cần ghi vào `specs_diagnosis.md` và `screens/diagnosis.md` S1.
- Mobile (DS2-15): "Chụp ảnh" là nút chính, vô hiệu tới khi chọn loại cây, kèm câu nhắc ở trên.

**"Hướng dẫn chụp"** (cột phải 4):

- Tiêu đề L2, mô tả ✎ "Ảnh tốt giúp kết quả chính xác hơn.", rồi đường chia.
- 4 mục, mỗi mục:
  - Icon 20 trong ô tròn 40 nền `bg-brand-subtle`, màu `icon-brand`.
  - Tiêu đề L3 (16/600).
  - Mô tả `type-body text-fg-subtle`.
- Các mục cách nhau 20.

**S3 (chỉnh ảnh), S4 (đang phân tích):** giữ bố cục; áp thang chữ mới; card ảnh dùng viền và bóng mới.

### 5.3 Lịch sử tra cứu (`/history`, history S1) — `mockups/05-lich-su-tra-cuu.png`

- **Page header:** tiêu đề L1; mô tả là số lượt ✎ "{total} lượt tra cứu" (lấy `total` của H1). Nút "Chọn" chuyển xuống hàng công cụ.
- **Hàng công cụ** (trong card, padding 20 24):
  - Hàng 1: ô tìm 320, chip "Tất cả", chip sổ "Chọn loại cây", nút Tertiary Gray M "Chọn" kèm icon `ListChecks` đẩy sang phải.
  - Hàng 2: segmented dạng kết quả bên trái; "Từ ngày", "Đến ngày" bên phải (ô ngày theo 5.9).
- **Bảng:**

  | Cột | Rộng | Căn | Nội dung |
  |---|---|---|---|
  | Kết quả | còn lại | trái | Ảnh 48 + tên `type-title` + meta "{loại cây} · {tên cây}" `type-body text-fg-subtlest` |
  | Dạng kết quả ✎ (đổi từ "Trạng thái") | 170 | giữa | Tag dạng kết quả |
  | Mức độ nguy hại ✎ (cột mới) | 190 | giữa | `SeverityPill`; không có thì "—" `text-fg-subtlest` |
  | Độ tin cậy | 120 | giữa | `type-title font-bold tabular-nums` |
  | Thời gian tra cứu | 190 | trái | `HH:mm, dd/MM/yyyy` |
  | (Thao tác) | 64 | phải | Icon button xoá, tooltip |

- Hàng nhóm "Hôm nay", "7 ngày qua" theo 3.6.
- Chế độ "Chọn": cột checkbox đầu bảng, thanh "Đã chọn {n}" giữ theo DS2-18.
- Dưới 1024 vẫn là danh sách thẻ; áp thang chữ mới (tên 16, meta 14).

### 5.4 Chi tiết tra cứu (`/history/detail`) và Kết quả chẩn đoán (`/diagnose/result`) — `mockups/04-chi-tiet-tra-cuu.png`

Hai màn dùng chung `ResultCards`, nên sửa một lần cho cả hai.

- **Thanh trên:** breadcrumb "Lịch sử tra cứu › Chi tiết tra cứu".
- **Page header:** nút quay lại + tiêu đề L1 + mô tả ✎ "Tra cứu lúc {HH:mm, dd/MM/yyyy}". **Không có nút.**
- **Cột trái 7:**
  - Card ảnh (padding 16): ảnh 4:3 bo 8; dưới ảnh là segmented "Ảnh đã chỉnh / Ảnh gốc" và gợi ý ✎ "Bấm vào ảnh để phóng to" `type-footnote`.
  - Bỏ tag trạng thái trên ảnh (đã có trong card kết quả).
  - Card "Triệu chứng", card "Hướng xử lý": tiêu đề L2, nội dung `type-body-lg`, danh sách đánh số có ô số 28.
  - Ba card này nằm bên trái vì đây là phần đọc dài, cần cột rộng.
- **Cột phải 5 (dính khi cuộn):**
  1. **Card kết quả (card nổi bật kiểu dải đầu):**
     - Dải đầu: tone theo dạng kết quả (`danger` phát hiện bệnh, `success` khoẻ, `warning` chưa xác định). Gồm icon 20, tên dạng kết quả weight 600, bên phải ✎ "Kết quả chẩn đoán" `text-fg-subtlest`.
     - Thân (padding 24, các phần cách nhau 20):
       - "Có khả năng là" `text-fg-subtle`.
       - Tên bệnh `type-h2 font-bold`.
       - Hàng tag: loại cây (tag trung tính) + mức độ nguy hại.
       - Hộp độ tin cậy (`surface-subtle`, viền `border-subtlest`, bo 8, padding 16): nhãn "Độ tin cậy" weight 500 bên trái, số 24/32 weight 600 bên phải, thanh độ tin cậy cao 8 bên dưới.
       - Mô tả `type-body-lg`.
     - Đường chia, rồi **hàng nút:**
       - Nút chính theo dạng kết quả (DS2-10), Primary L rộng hết.
       - Dưới là 2 nút chia đôi: Secondary Brand "Lưu vào cây trồng của tôi" (hẹp thì rút thành ✎ "Lưu vào cây trồng"), Secondary Gray "Chẩn đoán lại".
  2. **Card "Các khả năng khác"** (L3): mỗi dòng gồm tên, % `font-bold`, thanh mảnh cao 6 màu gray-400.
  3. **Card ✎ "Thông tin lượt tra cứu"** (L3): info row "Loại cây", "Thời gian tra cứu", "Nhóm tác nhân", "Cây trồng đã gắn" (chưa gắn thì ✎ "Chưa gắn" `text-fg-subtlest`).
  4. Lưu ý "Kết quả chỉ mang tính tham khảo." `type-footnote`.
- **"Cây khoẻ mạnh" và "Chưa xác định":** cùng khung, đổi tone dải đầu và nội dung theo `screens/diagnosis.md` S5.

### 5.5 Cây trồng của tôi (`/plants`) và Chi tiết cây (`/plants/detail`)

- **Danh sách (thẻ cây):**
  - Thẻ: ảnh 16:9 bo 8, tag tình trạng trên ảnh.
  - **Tên cây L2 (20/28 weight 600)** — thay `type-title`.
  - Meta `type-body text-fg-subtlest` "{loại cây} · Chẩn đoán gần nhất: {dd/MM/yyyy}".
  - Có nhắc việc sắp tới thì thêm một dòng icon `Clock3` 16.
  - Lưới 3 cột, khoảng cách 24.
- **Chi tiết cây (DS2-16, một trang cuộn 8 + 4):**
  - Page header chỉ còn: quay lại, tên cây L1, tag tình trạng cạnh tên.
  - **Hai nút đang ở page header ("Chỉnh sửa", "Chẩn đoán lại") chuyển xuống card thông tin ở cột phải.** Thứ tự trong card, dưới các hàng thông tin:
    - Primary L rộng hết "Chẩn đoán lại".
    - Hàng 2 nút chia đôi: "Cập nhật tình trạng" và nút nhắc kiểm tra lại đang có.
    - "Chỉnh sửa" (Tertiary Gray) và "Xoá cây" (Tertiary Negative) nằm cuối card, tách bằng đường chia.
    - Giữ đúng các nút và câu chữ đang có, chỉ đổi chỗ. Mobile giữ "Chẩn đoán lại" dính đáy như hiện nay.
  - Các khối trái ("Bệnh đang mắc", "Lịch nhắc", "Dòng thời gian"): tiêu đề L2, mục trong khối dùng L3 + `type-body`.

### 5.6 Dashboard (`/admin`) — `mockups/06-dashboard.png`

- Sửa lỗi 3.7 (caption đè biểu đồ) và 3.8 (sidebar).
- **Page header:** "Dashboard" L1; mô tả ✎ "Số liệu từ {dd/MM/yyyy} đến {dd/MM/yyyy}"; segmented khoảng thời gian bên phải, căn đáy.
- **4 nhóm, tiêu đề L2, cách nhau 32:**

  | Nhóm ✎ | Bố cục | Card (tiêu đề L3) |
  |---|---|---|
  | "Tổng quan" | 4 cột | 4 KPI, cùng cấu trúc: nhãn `type-body font-medium text-fg-subtle`, số `type-h2 font-bold` + đơn vị `text-fg-subtlest`, dòng "Kỳ trước" `type-footnote` (chỉ "Người dùng mới" có). Căn đỉnh |
  | "Hoạt động chẩn đoán" | 8 + 4 | "Số lượt chẩn đoán theo ngày" ✎ (đổi từ "Số lượt chẩn đoán" cho rõ trục) + link "Xem chi tiết"; "Tỷ lệ dạng kết quả" (donut 160, số ở giữa, chú giải 3 dòng) |
  | "Loại cây và mô hình" | 8 + 4 | "Phân bố theo loại cây" + link; "Chất lượng mô hình" dạng info row (nhãn trái, số phải `font-bold`), phiên bản mô hình là tag mono |
  | "Bệnh và danh mục" | 8 + 4, **`items-start`** | "Bệnh phát hiện nhiều nhất" (bảng 3.6: "#" giữa, tên trái `font-medium`, loại cây trái, "Số lượt" giữa); "Số bệnh đang công khai" (bảng, dòng "Tổng" nền `surface-subtle` weight 600) |

- Màn `/admin/diagnoses` (chi tiết chỉ số): cùng page header, bảng theo 3.6.

### 5.7 Danh mục bệnh, Danh mục loại cây, Nhãn mô hình (`/admin/catalog/*`)

- **Page header:**
  - Tiêu đề L1.
  - Mô tả là số lượng ✎ "{total} bệnh" / "{n} loại cây" / "{n} mã lớp".
  - Nút Primary L bên phải ("Thêm bệnh", "Thêm loại cây"), cách thanh trên 32 theo 3.4.
- **Card bảng:** hàng công cụ padding 20 24 (ô tìm, chip lọc, chip sổ, segmented trạng thái ở phải). Bảng theo 3.6.

  | Màn | Cột (căn) |
  |---|---|
  | Danh mục bệnh | Tên bệnh + loại cây meta (trái) · Mã lớp mono `text-fg-subtle` (trái) · Trạng thái (giữa) · Nổi bật (giữa) · Ngày cập nhật (trái) · Thao tác (phải: Ẩn/Hiện, Sửa; có tooltip) |
  | Danh mục loại cây | Ảnh 40 + tên `type-title` (trái) · Mã mono (trái) · Số bệnh (giữa) · Mã lớp khoẻ mạnh mono (trái; "Chưa gán" `text-fg-subtlest`) · Trạng thái (giữa) · Thao tác (phải) |
  | Nhãn mô hình | Mã lớp mono (trái) · Gán cho (trái) · Trạng thái (giữa) · Thao tác (phải). Card số liệu bên phải: hai số `type-h2 font-bold` + nhãn `type-body text-fg-subtle` |

- Phân trang: "Hiển thị {a}–{b} trên {tổng}" `type-body text-fg-subtle`; trang hiện tại tô `bg-chip-selected`.

### 5.8 Bệnh cây hay gặp (`/library`) và Thông tin bệnh (`/library/detail`)

- **Danh sách:**
  - Page header L1. Hàng công cụ giữ nguyên, chip đang chọn theo 3.5.
  - **Thẻ `tile`:**
    - Card padding 12, ảnh 16:9 bo 8.
    - Phần chữ lùi vào 4, các dòng cách nhau 6–8.
    - Tên L3 (16/600, tối đa 2 dòng).
    - Loại cây `type-body text-fg-subtlest`.
    - Mô tả `type-body text-fg-subtle` 2 dòng.
    - `SeverityPill` cuối thẻ, ghim đáy để các thẻ thẳng hàng.
- **Thông tin bệnh:**
  - Thanh trên có breadcrumb "Bệnh cây hay gặp › Thông tin bệnh".
  - Page header: quay lại + "Thông tin bệnh" L1.
  - Card tên: tên bệnh `type-h2 font-bold`, tác nhân `type-body text-fg-subtle`, mô tả `type-body-lg`.
  - Card nội dung: 4 mục, tiêu đề L2 cách nhau 32, đoạn văn `type-body-lg`.
  - Cột phải: card thông tin (info row theo 3.3) với nút "Chẩn đoán cây của bạn" Primary L rộng hết cuối card; card "Các bệnh liên quan" (tiêu đề L2, mục `row` có tên L3).

### 5.9 Ô nhập ngày (lịch sử, dashboard "Tuỳ chọn")

- **Hiện tại:** `input type="date"` gốc, nên định dạng theo ngôn ngữ trình duyệt (Firefox tiếng Anh hiện `mm/dd/yyyy`).
- **Đề xuất (không thêm thư viện):** thành phần `DateField` gồm:
  - ô chữ có mặt nạ `dd/mm/yyyy` (tự chèn `/`, kiểm tra ngày hợp lệ, lỗi dưới ô theo DS 7.2);
  - nút icon `Calendar` cuối ô. Nút này gọi `showPicker()` của một `input type="date"` ẩn, để vẫn có lịch của trình duyệt. Chọn xong thì đổi giá trị về `dd/mm/yyyy`.
- Giá trị gửi API vẫn là `yyyy-MM-dd` như hiện nay.
- **Phương án khác:** giữ ô gốc, chấp nhận định dạng theo trình duyệt.

## 6. Quyết định cần Dương chốt

| # | Câu hỏi | Đề xuất |
|---|---|---|
| DS2-20 | Cấu trúc tách web và mobile | Như mục 2: `design_system/web/`, `design_system/mobile/`; `screens/`, `assets/` dùng chung |
| DS2-21 | Trang chủ theo hướng nào | **C** (5.1). Câu chữ mới ở mục 7 |
| DS2-22 | Thang chữ mới (3.1): tiêu đề trang 30/600, khối 20/600, đoạn đọc 16/26, meta 14 | Theo đề xuất |
| DS2-23 | Nền `#F4F4F4`, viền card `#E1E1E1`, card có bóng rất nhẹ (3.2) | Theo đề xuất |
| DS2-24 | Thanh trên trắng 64 có viền và breadcrumb; màn chi tiết đưa nút vào card ở cột phải (3.4, **đảo DS2-10 và M4**) | Theo đề xuất |
| DS2-25 | Chip đang chọn tô màu logo olive-400, viền olive-600, có dấu tích (3.5); chip chọn bắt buộc cao 40 | Theo đề xuất |
| DS2-26 | Chẩn đoán: khoá bước tải ảnh tới khi chọn loại cây (5.2), có đổi hành vi | Theo đề xuất, ghi vào specs |
| DS2-27 | Bảng: căn cột theo 3.6 (số và tag căn giữa); lịch sử tách cột "Mức độ nguy hại", đổi "Trạng thái" thành "Dạng kết quả" | Theo đề xuất |
| DS2-28 | Ô ngày: tự làm `DateField` `dd/mm/yyyy` hay giữ ô gốc (5.9) | Tự làm `DateField` |
| DS2-29 | Phạm vi bộ mobile (mục 2) | Chỉ tài liệu; áp khi làm app. Web dưới 768 giữ DS web |

## 7. Câu chữ mới cần duyệt (✎)

**Trang chủ (hướng C):**

- "Chào {tên},"
- "Lá cây có dấu hiệu lạ? Chụp ảnh để biết bệnh."
- "Hệ thống nhận diện bệnh trên {n} loại cây, cho biết độ tin cậy và gợi ý hướng xử lý."
- "Chọn loại cây", "Chụp ảnh lá", "Nhận kết quả"
- "Bước 1 · Chọn loại cây"
- "Chẩn đoán cây {tên}", "Chẩn đoán ngay"
- "Tra cứu gần đây", "Xem lịch sử"
- "Cây cần theo dõi", "Tất cả"
- Khối "Cách hoạt động" khi chưa có lượt nào:
  - "Chọn đúng loại cây giúp kết quả chính xác hơn."
  - "Chụp hoặc tải ảnh lá"
  - "Một lá rõ nét, đủ sáng, trên nền đơn giản."
  - "Nhận kết quả và hướng xử lý"
  - "Lưu vào cây trồng của tôi để theo dõi tiếp."

**Hướng A** (nếu chọn):

- "Nhận diện bệnh qua ảnh lá"
- "Chẩn đoán bệnh cây từ một tấm ảnh lá"
- "Chọn loại cây, chụp hoặc tải ảnh lá có dấu hiệu bệnh. Hệ thống nhận diện bệnh, cho biết độ tin cậy và gợi ý hướng xử lý."
- "Bạn đang trồng cây gì?"
- "{n} loại cây", "{n} bệnh trong thư viện", "Kết quả kèm độ tin cậy"
- "Ví dụ kết quả"

**Chẩn đoán:**

- "Làm lần lượt hai bước dưới đây để nhận kết quả."
- "Bắt buộc"
- "Chọn đúng loại cây giúp mô hình nhận diện chính xác hơn. Bạn cần chọn trước khi tải ảnh."
- "Đã chọn: {tên}"
- "Tải ảnh lá cây"
- "Chọn loại cây ở bước 1 để tải ảnh lên"
- "Ảnh tốt giúp kết quả chính xác hơn."

**Lịch sử, kết quả:**

- "{total} lượt tra cứu"
- "Dạng kết quả", "Mức độ nguy hại"
- "Tra cứu lúc {thời gian}"
- "Kết quả chẩn đoán" (dải đầu)
- "Bấm vào ảnh để phóng to"
- "Thông tin lượt tra cứu", "Chưa gắn", "Lưu vào cây trồng"

**Dashboard và danh mục:**

- "Số liệu từ {từ} đến {đến}"
- "Tổng quan", "Hoạt động chẩn đoán", "Loại cây và mô hình", "Bệnh và danh mục"
- "Số lượt chẩn đoán theo ngày"
- "{total} bệnh", "{n} loại cây", "{n} mã lớp"

**Thao tác:**

- "Thao tác" (`sr-only`)

## 8. Nguồn

- Ảnh chụp màn của Dương, 30/11/2026, 11 ảnh.
- Code: `components/layout/{page-shells,content-bar,sidebar}.tsx`, `components/ds/{page-header,filter-chip,line-chart,donut-chart,bar-chart}.tsx`, `components/ui/{card,table}.tsx`, `components/diagnosis/{crop-picker,pick-photo,result-cards}.tsx`, `components/history/history-list-view.tsx`, `components/dashboard/dashboard-view.tsx`.
- Tài liệu: `design_system/DESIGN_SYSTEM_WEB.md` (mục 13), `docs/ui_v2_migration.md` (1.3), `design_system/screens/disease_library.md`, `docs/*/api_*.md`, `docs/_shared/open_questions.md` (OQ-05).
- Tham khảo trang chủ: [plantix.net](https://plantix.net/en/), [FAO Agritech Observatory · Plantix](https://agritechobservatory.review.fao.org/en/plantix-crop-doctor).
