# 03 · Hình khối, khoảng cách, chiều sâu

## Bán kính

Đo theo đường chéo góc trên ảnh gốc, quy về kích thước thiết kế.

| Token | Giá trị | Dùng cho | Nguồn |
|---|---|---|---|
| `--r-xs` | 8 | Hàng list, hàng bảng | REF |
| `--r-sm` | 12 | Cột biểu đồ | REF |
| `--r-md` | 16 | Ảnh nhỏ, khối nhỏ trong card | EXT |
| `--r-lg` | 24 | Khối lồng trong card | EXT |
| `--r-xl` | 32 | Card chính, ảnh, bottom sheet | REF |
| `--r-full` | 9999 | Nút, chip, input, dock, tag | REF |

**Bo đồng tâm:** khối lồng có bán kính bằng bán kính khối ngoài trừ đi padding. Card 32 padding 8 thì khối trong là 24.

**Viên thuốc** được dùng cả cho khối nội dung một hàng: hàng thống kê cao 84px, bo tròn hẳn hai đầu.

## Khoảng cách

Lưới 4px. Dùng `--s-1` đến `--s-30`.

| Vị trí | Mobile | Desktop |
|---|---|---|
| Mép màn hình | 10px | 60px tại 1440 |
| Giữa các card | 8px | 20px |
| Padding trong card | 20px | 32px |
| Giữa các khu vực trang | 16px | 80–120px |
| Bề rộng nội dung tối đa | | 1320px |

Card sát mép màn hình trên mobile là chủ ý: các khối lớn lấp gần đầy khung, tạo cảm giác như một bảng điều khiển.

## Kích thước

| Token | Giá trị | Dùng cho |
|---|---|---|
| `--ctl-sm` | 44 | Nút tròn phụ, ngưỡng tối thiểu của vùng chạm |
| `--ctl-md` | 52 | Nút, input, nút tròn |
| `--ctl-lg` | 64 | Nút chụp ảnh |
| `--chip-h` | 46 | Chip |
| `--banner-h` | 70 | Action pill |
| `--dock-btn` | 54 | Nút trong dock |

## Chiều sâu

Ref gần như không có bóng. Chiều sâu đến từ các lớp tông:

```
Lớp 0   nền trang     #F7F7F7 hoặc sage #E1E3D7
Lớp 1   card          #FFFFFF
Lớp 2   khối trong    #F7F7F7, #FAFAFA hoặc #F4F7E4
Lớp 3   nổi           dock #282828, toast, sheet
```

| Token | Dùng cho |
|---|---|
| `--shadow-float` | Toast, menu nổi |
| `--shadow-sheet` | Bottom sheet |

Card không có bóng. Dock không có bóng vì tự nó đã tương phản đủ mạnh.

**Hào quang:** thay cho bóng, nút quan trọng có vòng đặc `box-shadow: 0 0 0 6px var(--neutral-200)`.

## Khớp nối card

Đây là chi tiết khó thấy nhất nhưng tạo ra chất riêng của cả bộ. Luôn đặt `--seam-bg` bằng đúng màu nền phía sau.

### Seam

Hai card xếp dọc không tách rời hẳn: khe 8px chạy từ hai mép vào, mỗi bên kết thúc bằng đầu tròn, để lại một cổ rộng 130px ở giữa nối liền hai card.

```html
<div class="stack" style="--seam-bg: var(--bg-hero)">
  <div class="card">…</div>
  <div class="seam"></div>
  <div class="card">…</div>
</div>
```

Số đo: khe cao 8px, cổ rộng 130px.

### Notch

Mép trên của card đầu tiên lõm xuống, có thanh nhỏ màu trắng nổi trong vết lõm, giống tay nắm của một ngăn kéo.

```html
<div class="card card--notch">…</div>
```

Số đo: vết lõm rộng 120px, sâu 10px, vai cong. Thanh rộng 84px, cao 5px.

### Khi nào dùng

- Từ hai card liền nhau trở lên trên mobile: nối bằng `seam`
- Card đầu tiên của cụm: thêm `notch`
- Bottom sheet: dùng `notch` làm tay nắm
- Desktop với lưới nhiều cột: bỏ seam, dùng khoảng cách 20px. Khớp nối chỉ có nghĩa khi xếp dọc
- Không dùng seam giữa ảnh và card khi ảnh có nền tối sát cổ nối
