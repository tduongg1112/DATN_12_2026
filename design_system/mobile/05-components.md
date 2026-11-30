# 05 · Thành phần

Công thức nằm tại `code/components.css`, xem chạy thật tại `preview/style-guide.html`. Trong repo Next.js, bảng đối chiếu với shadcn nằm ở `08-nextjs-shadcn.md`.

Mục lục: [Khối](#khối) · [Điều hướng](#điều-hướng) · [Hành động](#hành-động) · [Dữ liệu](#dữ-liệu) · [Biểu mẫu](#biểu-mẫu-ext) · [Phản hồi](#phản-hồi-ext) · [Nghiệp vụ](#nghiệp-vụ-ext)

---

## Khối

### Card [REF]

`.card` — nền trắng, bo 32, padding 20 (desktop 32), không viền, không bóng.

| Biến thể | Class | Dùng cho |
|---|---|---|
| Mặc định | `.card` | Mọi khối nội dung |
| Phụ | `.card--muted` | Khối đặt trên nền trắng |
| Tối | `.card--inverse` | Khối nhấn, chân trang |
| Oliu | `.card--accent` | Một khối quảng bá, tối đa một lần mỗi màn |
| Viên thuốc | `.card--pill` | Nội dung một hàng, cao 84 |
| Có notch | `.card--notch` | Card đầu cụm |

Khớp nối xem `03-shape-space-depth.md`.

### Hàng thống kê [REF]

`.stat-row` trong `.card` hoặc `.card--pill`.

```
[icon-tile 60]  Tiêu đề 15/600        268 đơn vị
                Dòng phụ 12           num-lg  11
```

Nhiều hàng liên tiếp cách nhau bằng đường đứt nét 1px. Xen kẽ `.icon-tile` oliu và `.icon-tile--neutral` để biểu thị đang hoạt động và không.

### Ảnh [REF]

`.photo-card` với `.photo-card__overlay`. Xem quy tắc ảnh tại `04-iconography.md`.

---

## Điều hướng

### Dock [REF]

```html
<nav class="dock dock--float" aria-label="Điều hướng chính">
  <a class="dock__btn" aria-current="page" aria-label="Trang chủ">…</a>
  <a class="dock__btn" aria-label="Chẩn đoán">…</a>
</nav>
```

| Thuộc tính | Giá trị |
|---|---|
| Nền | `#282828`, viên thuốc, padding 5 |
| Nút | 54, nền `#333333`, icon trắng, cách nhau 4 |
| Đang chọn | Nền trắng, icon `#282828` |
| Có cập nhật | Thêm `<span class="dot"></span>` |
| Số mục | 4 hoặc 5 |

Mobile: nổi giữa đáy, cách đáy 12px cộng safe-area. Desktop: dạng dọc, dính bên trái. Nội dung trang phải chừa 96px ở đáy.

Dock chỉ có icon nên bắt buộc có `aria-label`. Trên desktop thêm tooltip khi hover hoặc focus.

### Chip [REF]

`.chips` chứa `.chip`. Cao 46, chữ `label`. Trắng khi không chọn, `#282828` khi chọn. Đặt `aria-selected` nếu là tab, `aria-pressed` nếu là bộ lọc. Hàng chip cuộn ngang trên mobile, không xuống dòng.

### Thanh đầu trang [REF]

`.app-topbar`: avatar 46 bên trái, các nút tròn bên phải. Màn chi tiết: nút quay lại, tiêu đề giữa, nút tuỳ chọn.

---

## Hành động

### Nút [REF]

`.btn` cao 52, viên thuốc, padding ngang 24, chữ `label`.

| Biến thể | Class | Dùng cho |
|---|---|---|
| Chính | `.btn--primary` | Hành động quan trọng nhất, một nút mỗi khu vực |
| Oliu | `.btn--accent` | Xác nhận, lưu |
| Trung tính | `.btn--neutral` | Đặt trên nền màu hoặc nền tối |
| Chữ | `.btn--ghost` | Phụ, thường kèm mũi tên |
| Nguy hiểm | `.btn--danger` | Xoá [EXT] |

Trạng thái: hover nhạt hơn một bậc, active thu về `scale(.98)`, disabled nền `--surface-sunken`. Mũi tên `arrow-right` 18px sau chữ thể hiện đi tiếp.

### Nút tròn [REF]

`.icon-btn` 52, thêm `--sm` để 44.

| Biến thể | Class | Dùng cho |
|---|---|---|
| Trắng | mặc định | Đặt trên nền sage, xám hoặc ảnh |
| Viền mảnh | `--outline` | Đặt trên card trắng |
| Xám | `--tone` | Hành động phụ trên card |
| Tối | `--dark` | Hành động chính dạng tròn |
| Oliu | `--accent` | Đang bật |
| Hazel | `--warm` | Cần chú ý |
| Hào quang | `--halo` | Kết hợp với các biến thể trên, nhấn nút quan trọng |

Chấm thông báo: `<span class="dot dot--alert"></span>` bên trong nút.

### Action pill [REF]

`.action-pill` cao 70, nền sọc đen, bên trái nút oliu, bên phải nút trắng có mũi tên. Dùng cho một việc cần làm ngay, ví dụ lịch phun thuốc hôm nay. Tối đa một dải trên màn hình, đặt đầu trang.

### Tag [REF]

`.tag` nền oliu, chữ `overline` viết hoa màu `#282828`, cao 32. Dùng làm nhãn khu vực, không bấm được.

---

## Dữ liệu

### Dial [REF]

Số lớn đặt giữa vòng núm xoay. Dùng cho một chỉ số duy nhất của màn hình.

```html
<div class="dial" style="--size: 240px; --value: .82"
     role="img" aria-label="Điểm sức khoẻ 82 trên 100">
  <span class="dial__ticks"></span>
  <span class="dial__plate"></span>
  <span class="dial__knob"></span>
  <span class="dial__core">82</span>
  <span class="dial__mark"></span>
</div>
```

`--value` từ 0 đến 1, chấm oliu quay trong cung 300°. Mỗi màn hình tối đa một dial.

### Cung sọc [REF]

Dùng SVG để có đầu bo tròn. `pathLength="100"` giúp đặt phần trăm trực tiếp.

```html
<svg viewBox="0 0 200 200" width="220" role="img" aria-label="Đã hoàn thành 32 phần trăm">
  <defs>
    <pattern id="arc-stripe" width="32" height="32" patternUnits="userSpaceOnUse"
             patternTransform="rotate(45)">
      <rect width="32" height="32" style="fill: var(--olive-300)"/>
      <rect width="12" height="32" style="fill: var(--olive-400)"/>
    </pattern>
  </defs>
  <circle cx="100" cy="100" r="72" fill="none" stroke-width="36"
          style="stroke: var(--neutral-100)"/>
  <circle cx="100" cy="100" r="72" fill="none" stroke="url(#arc-stripe)" stroke-width="36"
          stroke-linecap="round" pathLength="100" stroke-dasharray="32 100"
          transform="rotate(-70 100 100)"/>
</svg>
```

Giữa cung đặt số và nhãn: `17:30`, weight 600.

### Biểu đồ cột [REF]

`.bars` chứa `.bars__col`, mỗi cột đặt `--v` là chiều cao. Bo 12, rộng tối đa 64. Cột đang chọn thêm `.bars__col--active`, nền sọc ngang. Cột còn lại `#E6E6E6`. Đặt giá trị của cột đang chọn phía trên bằng `num-md` kèm đơn vị. Nhãn trục `caption`.

Không dùng màu khác cho biểu đồ cột. Biểu đồ nhiều chuỗi trong trang quản trị dùng lần lượt `#282828`, `#CBD77E`, `#E6CA9A`, `#E6E6E6`, và luôn có chú giải.

### List [REF]

`.list` chứa `.list-row` cao 56, bo 8, hàng lẻ nền `#FAFAFA`. Hàng đang chọn thêm `.list-row--active`, nền sọc mềm.

### Thanh tiến trình [REF]

| Class | Dùng cho |
|---|---|
| `.scrubber` | Đường mảnh 2px có chấm, tiến độ theo thời gian |
| `.meter` | Thước dày 26, sọc chéo, giá trị có độ lớn như độ tin cậy |
| `.steps` | Chấm và đường đứt nét, chuỗi bước rời rạc |

Đặt `--value` từ 0 đến 1. Luôn có số hoặc chữ đi kèm.

### Capsule [REF]

`.capsule`, rộng 76–84, cao 180. Thanh trượt dọc dạng viên thuốc. Đặt trực tiếp trên nền sage hoặc xám; trên card trắng dùng `.capsule--warm`. Khi có tương tác, phải dùng được bằng bàn phím, ví dụ `input type="range"`.

### Câu hỏi thường gặp [REF]

`.accordion`: đánh số `01`, câu hỏi, dấu cộng bên phải, đường kẻ mảnh giữa các mục.

---

## Biểu mẫu [EXT]

Ref chỉ có ô nhập email ở chân trang. Toàn bộ biểu mẫu suy ra từ ô đó.

`.field` gồm `.field__label`, `.field__input`, `.field__help`.

| Trạng thái | Biểu hiện |
|---|---|
| Mặc định | Viên thuốc cao 52, nền `#F7F7F7`, không viền. Trên nền xám đổi thành nền trắng |
| Focus | Nền trắng, viền `--focus-ring` |
| Lỗi | Thêm `.field--error`: nền đỏ nhạt, viền đỏ, dòng giải thích bên dưới |
| Disabled | Nền `--neutral-200`, chữ `--neutral-500` |

- Nhãn luôn nằm trên ô, không dùng placeholder thay nhãn
- Mật khẩu có nút `eye` ở cuối ô
- Ô nhiều dòng bo 24
- Chọn một trong ít mục: dùng `.chip`. Nhiều mục: dùng ô chọn dạng viên thuốc có `chevron-right` xoay xuống
- Bật tắt: `.switch`, oliu khi bật
- Đăng nhập Google: `.btn--neutral` có viền mảnh, logo chính thức của Google, chữ "Tiếp tục với Google"

---

## Phản hồi [EXT]

| Thành phần | Class | Quy cách |
|---|---|---|
| Thông báo nổi | `.toast` | Viên thuốc đen, hiện 3 giây, ở trên cùng khi trên mobile |
| Trạng thái | `.status` | Viên thuốc có chấm, xem `01-color.md` |
| Bottom sheet | `.sheet` | Bo 32 phía trên, kèm notch làm tay nắm |
| Hộp thoại | `.dialog` | Card trắng bo 32, rộng tối đa 440, nền phủ `rgba(40,40,40,.4)`. Trên mobile dùng sheet |
| Trạng thái rỗng | `.empty` | Icon trong khối tròn, một câu, một nút |
| Tải | `.skeleton` | Khối `#F2F2F2` đúng hình nội dung |

---

## Nghiệp vụ [EXT]

Các mẫu ghép cho app chẩn đoán bệnh. Hoàn thiện sau khi nhóm định nghĩa màn hình.

### Tải ảnh

`.dropzone`: viền đứt nét oliu, nền oliu nhạt, bo 32. Trên điện thoại, nút chính là "Chụp ảnh", dùng `accept="image/*" capture="environment"`. "Chọn từ thư viện" là lựa chọn phụ.

### Màn chụp ảnh

Theo màn camera của ref: ảnh tràn màn hình, nút quay lại tròn trắng ở góc trên, tiêu đề chữ trắng ở giữa. Phía dưới: nút chụp tròn trắng 64 có vòng viền, hai bên là nút tròn đen. Có khung hướng dẫn đặt lá vào giữa.

### Thẻ kết quả

Từ trên xuống, nối bằng `seam`:

1. `.photo-card` có ảnh lá và `.status` đè lên
2. `.card`: tên bệnh `h3`, mô tả, `.meter` độ tin cậy kèm số
3. `.card`: `.list` các bước xử lý, bước hiện tại dùng `.list-row--active`
4. Nút chính: tạo lịch nhắc chăm sóc

Khi độ tin cậy thấp, hiện rõ thông điệp đề nghị chụp lại. Ngưỡng do nhóm AI quyết định.

### Thẻ cây

`.card`: ảnh cây 84 × 104 bo 16, `.status`, tên cây `title`, dòng phụ, `.scrubber` tiến độ điều trị.

### Bảng quản trị

`.table` trong `.table-wrap`. Không kẻ ô, hàng lẻ `#FAFAFA`, tiêu đề cột 12px màu phụ, căn trái, số căn phải. Bảng rộng cuộn ngang trong khung của nó, không làm tràn trang. Phân trang dùng `.icon-btn--sm --outline` và số trang dạng chip nhỏ.
