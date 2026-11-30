---
paths:
  - "frontend/**/*.tsx"
  - "frontend/**/*.css"
---

# Quy tắc giao diện (design system web v2)

> Nguồn sự thật: `design_system/DESIGN_SYSTEM_WEB.md` (gọi tắt **DS**). File này chỉ nói **bắt buộc đọc gì** và **kiểm tra gì**, không chép lại DS. Khi có mâu thuẫn, DS thắng; quyết định ở DS mục 13 thắng các mục khác của DS.
> `../design/` (bản homai) là bản cũ, chỉ để tra lịch sử. Mô tả màn hình: `design_system/screens/<feature>.md` (DS2-05).
> Giao diện đã chuyển xong sang DS v2 (U3, 28/11): `styles/legacy.css`, `styles/components.css` và wrapper tạm đã xoá, bảng màu mặc định của Tailwind đã tắt nên class màu lạ (vd `text-gray-500`) **không sinh CSS** mà build không báo. Quyết định của đợt chuyển (M1 → M13, quy cách sidebar mục 1.3) ở `docs/ui_v2_migration.md`. **Không dùng class, token hay component cũ** trong cột "Cũ" của DS 10.4.

## 1. Bắt buộc trước khi viết UI

1. Đọc DS mục 0 → 6. Tra mục 7 (component) và mục 8 (màn hình) khi làm tới. Mục 10 khi đụng token hay CSS.
2. Đọc DS mục 13 (các quyết định thắng nội dung phía trên, gồm sidebar DS2-02).
3. Đọc `design_system/screens/<feature>.md` của feature đang làm. Màn hình phải khớp mô tả ở đó; muốn đổi thì sửa file mô tả trước (Dương duyệt).
4. Không mở ảnh trong `design_system/ref/` (rất lớn, không vào git); mọi số đo đã có trong DS.
5. Mở file trong `components/ui/` trước khi dùng: shadcn ở đây dựng trên `@base-ui/react`, không phải Radix.

## 2. Luật ngắn gọn

- **Chỉ dùng token Semantic** qua tên class ở DS 10.3 (`text-fg-*`, `bg-surface`, `bg-canvas`, `border-line-*`, `bg-brand-bold`…). Không dùng Primitive (`--olive-400`…), mã màu thô hay class màu mặc định của Tailwind. Thiếu token thì sửa DS (mục 2 hoặc 4 và khối 10.1) cùng lúc với `frontend/styles/tokens.css`, Dương duyệt.
- **Chữ:** chỉ thang ở DS 3.3 (`type-h0` … `type-footnote`, `type-code`, `type-badge`). Không dùng `font-semibold`, cỡ 11, 13. Be Vietnam Pro, light mode.
- **Khoảng cách và bo góc:** chỉ thang DS 4.1 (`p-6`, `gap-4`…; không `p-7`, `gap-9`) và bảng DS 4.2. `rounded-xl` là **12**, `rounded-md` là 8, `rounded-sm` là 6; không dùng `rounded-lg` trong code tự viết.
- **Control:** cỡ S/M/L = 24/32/40 (DS 4.3). Mobile (< 768) dùng L, vùng chạm ≥ 44. `Button size="sm"` (24) chỉ dùng từ 768 trở lên: dưới 768 phải nâng lên L bằng lớp `max-md:` (`max-md:h-10 max-md:px-4 max-md:type-title`), hoặc dùng `size="md"` (tự là L dưới 768, M từ 768). Sai: `<Button size="sm">Xoá</Button>` trong thanh thao tác hiện trên mobile. Đúng: `<Button size="sm" className="max-md:h-10 max-md:px-4 max-md:type-title">`. *(Thêm 26/11 sau review `history` U2.)*
- **Một hành động chính:** mỗi màn (hoặc mỗi modal) tối đa **1 nút Primary**. Nút còn lại là Secondary Gray (huỷ, quay lại) hoặc Secondary Brand (hành động phụ cùng hướng). Ngoại lệ đã chốt: trạng thái rỗng của `my_plants` S1 có Primary + Secondary Gray (DS2-08).
- **Nút gửi đang chờ API** dùng `loading={submitting}`, không dùng `disabled={submitting}` (DS 7.1: giữ màu và chữ, spinner thay icon trái, chặn bấm lặp). `disabled` chỉ dùng khi chưa được phép gửi. Sai: `<Button type="submit" disabled={submitting}>`. Đúng: `<Button type="submit" loading={submitting}>`. *(Thêm 26/11 sau review `auth` U2.)*
- **Hàng cuộn ngang trong `grid`:** khối chứa hàng cuộn ngang (chip, tab, dải ảnh) đặt trong `grid` thì grid dùng `grid-cols-1` (= `minmax(0, 1fr)`) hoặc khối con có `min-w-0`, để nội dung không xuống dòng không nới rộng trang. Sai: `<div className="grid gap-4"><div className="flex flex-col">…chip…</div></div>`. Đúng: `<div className="grid grid-cols-1 gap-4"><div className="flex min-w-0 flex-col">…</div></div>`. Kiểm bằng `document.documentElement.scrollWidth` ở 390 và 360. *(Thêm 26/11 sau review `disease_library` U2.)*
- **Chuỗi dài không có khoảng trắng nằm cạnh nút** (mã lớp, email, URL trong flex/grid cùng hàng với nút): cột chữ phải co được (`min-w-0`; grid dùng `grid-cols-1`) và chuỗi dùng `truncate` hoặc `[overflow-wrap:anywhere]`. `break-words` không làm giảm bề rộng tối thiểu nên vẫn đẩy nút ra ngoài. Card có `overflow-hidden` che mất lỗi, `scrollWidth` không bắt được: kiểm bằng cách tìm nút có cạnh vượt cạnh card ở 390 và 360. Sai: `<div className="grid flex-1 gap-1"><p className="break-words">{classCode}</p></div>`. Đúng: `<div className="grid min-w-0 flex-1 grid-cols-1 gap-1"><p className="[overflow-wrap:anywhere]">{classCode}</p></div>`. *(Thêm 27/11 sau review `catalog` U2.)*
- **Bảng nhiều cột:** bảng từ 5 cột trở lên phải đo `table.scrollWidth` so với khung ở 1024 (và ở mốc nhỏ nhất còn dùng bảng), với dữ liệu dài nhất có thể (vd mã lớp thật dài tới 39 ký tự). Tràn thì gộp cột phụ thành dòng phụ dưới cột chính, cắt chuỗi dài một dòng kèm `title`, hoặc dùng danh sách thẻ dưới mốc đó. Không để cột nút nằm ngoài vùng nhìn. *(Thêm 27/11 sau review `catalog` U2.)*
- **Hàng phần tử chia đều theo số mục thay đổi** (cột biểu đồ, tab, nút của segmented rộng hết): đo bề rộng mỗi phần tử ở 360 với số mục lớn nhất có thể. Dưới 44 thì đổi bố cục dưới 768 (vd biểu đồ cột thành cột ngang, mỗi hàng cao 44). Chữ bị cắt "…" trên màn chạm không được trông vào `title` (không hiện khi chạm). Sai: 7 cột dọc chia đều 296 px ở 360 (mỗi cột 42, tên "Ớt ch…"). Đúng: `BarChart` dưới 768 vẽ hàng ngang cao 44, ghi đủ tên và số. *(Thêm 30/11 sau review `dashboard`.)*
- **Nhóm chip bắt buộc chưa chọn:** gửi form mà thiếu lựa chọn thì đánh dấu nhóm chip bằng prop `invalid` của `FilterChipGroup` (viền chip `border-line-danger`, như viền ô nhập lỗi); câu báo lỗi chung vẫn chỉ hiện một lần. Sai: chỉ ô nhập có viền đỏ, nhóm chip không có dấu hiệu gì. Đúng: `<FilterChipGroup invalid={Boolean(errors.cropId)} … />`. *(Thêm 27/11 sau review `catalog` U2.)*
- **Card** viền mảnh `border-line-subtlest`, bo 12, không bóng. Bóng chỉ cho lớp nổi (`shadow-overlay`) và card bấm được khi hover (`shadow-raised`).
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
- **Điều hướng:** sidebar trái (DS2-02, quy cách ở `docs/ui_v2_migration.md` mục 1.3); mobile thanh trên + dock đáy. ADMIN dùng được mọi màn của USER (OQ-22): sidebar có lối chuyển giữa hai khu.
- **Câu chữ** chép đúng specs và file screens. Câu mới do Claude soạn đánh dấu ✎ trong file screens và chờ Dương duyệt.
- Kiểm tra bố cục ở 1440, 1280, 1024, 768, 390, 360 bằng `/dev/design-check`, `/dev/shells/*` và màn thật khi chạy dev.

## 3. Checklist trước khi bàn giao màn hình (DS mục 11)

Phải tick hết mới được báo xong:

- [ ] Không có mã màu thô, Primitive (`--olive-400`…) hay class màu mặc định của Tailwind trong component
- [ ] Cỡ chữ chỉ thuộc thang DS 3.3. Không có `font-semibold`, cỡ 11 hoặc 13
- [ ] Khoảng cách thuộc thang DS 4.1. Bo góc đúng bảng DS 4.2
- [ ] Mỗi màn tối đa 1 nút Primary. Tối đa 1 loại tag nổi bật
- [ ] Card có viền mảnh, không bóng. Bóng chỉ có ở lớp nổi
- [ ] Trạng thái có cả màu lẫn chữ
- [ ] Mọi icon button có `aria-label` và tooltip
- [ ] Focus bàn phím nhìn thấy được trên mọi phần tử tương tác
- [ ] Có đủ loading (skeleton), rỗng (minh hoạ), lỗi, mất mạng
- [ ] Không vỡ, không tràn ngang ở 1440, 1280, 1024, 768, 390, 360
- [ ] Dock mobile không che nút cuối trang
- [ ] Chụp màn hình ở 1440 và 390 lưu vào `docs/<feature>/evidence/`
- [ ] Không có class, token hay component cũ ở cột "Cũ" của DS 10.4, không có class màu mặc định của Tailwind (chứng minh bằng grep: các class này không sinh CSS nên lỗi không hiện khi build)

## 4. Không làm (DS mục 12)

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
