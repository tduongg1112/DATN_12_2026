# Design — Xem dashboard & báo cáo (`dashboard`)

> **Trạng thái:** REVIEWED (build-first; Dương duyệt tài liệu 30/11). **Bố cục và thành phần viết lại theo design system web v2 ngày 26/11 (U2), Dương duyệt bố cục 27/11.** Feature chưa build: U2 chỉ sửa file này; code làm theo prompt build feature khi tài liệu được duyệt (`design_system/web/PROMPT_v2_migration.md`, bảng U2). Danh sách màn, câu chữ và hành vi giữ như bản 25/11.
> **Theo:** `design_system/web/DESIGN_SYSTEM_WEB.md` (gọi tắt DS; quyết định ở DS mục 13 thắng các mục khác). **Nơi đặt (DS2-05):** `design_system/screens/dashboard.md`. Nguồn nghiệp vụ: `docs/dashboard/specs_dashboard.md` v0.3, C4 Bảng 4.11, 4.12. API: `docs/dashboard/api_dashboard.md`.
> **Khung quản trị (DS 6.3, DS2-02, DS2-12):** sidebar tối, mục "Dashboard" ở đầu menu quản trị. Nội dung dùng hết bề rộng. Dưới 768: thanh trên có nút "Mở menu" (drawer trái), không có dock.
> **Ưu tiên máy tính (OQ-39):** bố cục desktop là bản chính, kiểm kỹ ở 1440. Từ 360 trở lên không vỡ, không tràn ngang.
> **v2.1 (30/11, DS2-24, DS2-27, DS2-28, P8):** S1 xếp thành 4 nhóm có tiêu đề L2, khoảng thời gian lên page header, ô ngày dùng `DateField`; sửa lỗi bảng dữ liệu ẩn của biểu đồ đè lên biểu đồ (R1). Hành vi, API và câu chữ đã duyệt không đổi. **Đã làm ở R2e (1/12)**, xem "Ghi chú khi code bản 2.1".
> **v4 "Leafy" (11/12, bản chốt cuối; Figma D1, D8, D8b, MA1):** bố cục, màu, chữ, bo góc và kiểu nút theo `design_system/web/DESIGN_SYSTEM_WEB.md` (mục 7, 8) và khung Figma ở `docs/ui_v4_migration.md` mục 3; **phần này thắng mọi mô tả bố cục, màu, cỡ chữ, tên lớp ở dưới, kể cả mục "Cập nhật v3"**. Câu chữ, dữ liệu, trạng thái, hành vi và quyết định nghiệp vụ trong file giữ nguyên. Tên sản phẩm nay là Leafy. Các đường dẫn `docs/ui_v3/…`, `docs/ui_v3_migration.md`, `docs/ui_v2_migration.md`, `design_system/web/review_v2.1/…` nhắc ở dưới là hồ sơ các đợt cũ, đã xoá khỏi repo 11/12 (còn trong lịch sử git; mã DS2-xx, DS3-xx tra ở `docs/ui_v4_migration.md` mục 6).
>
> **v3 "Mầm" (10/12, V2 của `docs/ui_v3_migration.md`; Figma D1, D8, D8b, MA1):** bố cục đổi theo mục "Cập nhật v3" ở cuối file; **mục đó thắng các mô tả bố cục ở trên**. Câu chữ, dữ liệu, luồng và hành vi không đổi. **Chữ theo DS3-13 (10/12):** Google Sans Flex, độ đậm 400 / 500 / 600; tên lớp trong file đã đổi theo bảng quy đổi ở `docs/ui_v3_migration.md` mục 7.7, trừ các ghi chú lịch sử "(v2…)", "(bản 2.1…)".
> Chữ đánh dấu ✎ là câu Claude soạn, Dương duyệt theo đề xuất 30/11 (OQ-65). Chữ không đánh dấu lấy từ C4 (Bảng 4.11, 4.12), specs hoặc đã duyệt ở feature trước. Chữ đánh dấu ✎ **mới** là câu thêm ở U2, Dương duyệt 27/11.

## Danh sách màn hình

| # | Màn hình | Route | Khuôn trang (DS 6.6) | Phục vụ |
|---|---|---|---|---|
| S1 | Dashboard | `/admin` (`?range=7|30|90` hoặc `?from=yyyy-MM-dd&to=yyyy-MM-dd`) | Tổng quan (khung quản trị) | US-01, US-02 · BR-01, 02, 04 → 06 |
| S2 | Chi tiết chỉ số | `/admin/diagnoses?range=…` (hoặc `from`, `to`) `&result=&crop=&disease=` | Danh sách (khung quản trị) | US-03 · BR-03, 05 |

- `/admin` là trang mặc định sau khi quản trị viên đăng nhập (C4 UC01 5a; đã làm ở `auth`), thay trang tạm hiện nay.
- Khoảng thời gian nằm trên URL để quay lại từ S2 vẫn giữ khoảng đã chọn. URL chỉ chứa ngày `yyyy-MM-dd`; `from`, `to` ISO gửi API do giao diện tính theo giờ máy (OQ-61 ✎).

**Thành phần:**

| Thành phần | Nơi | Ghi chú |
|---|---|---|
| `AdminPageShell`, `PageHeader` | `layout/`, `ds/page-header.tsx` | S1: tiêu đề. S2: nút quay lại + tiêu đề + mô tả (dòng tóm tắt bộ lọc) |
| `Segmented` | `ds/segmented.tsx` | Chọn khoảng "7 ngày", "30 ngày", "90 ngày", "Tuỳ chọn" (DS 7.7: 4 lựa chọn loại trừ nhau) |
| Ô ngày | `ds/date-field.tsx` (mới ở R1) | **v2.1 (DS2-28):** `DateField` `dd/mm/yyyy` như bộ lọc ngày của `history` (nhãn bên trái ô, ô rộng 160). v2: `ui/input` `type="date"` |
| `Card`, `CardHeader`, `CardTitle`, `CardAction` | `ui/card.tsx` | Mỗi chỉ số một card; link "Xem chi tiết" kèm `ArrowRight` 16 ở header card (DS 7.8) |
| `Kpi` | `ds/kpi.tsx` | Hàng KPI 4 card (DS 7.18) |
| `StatusTag` | `ds/status-tag.tsx` | So sánh kỳ trước của "Người dùng mới" (tag tone, DS 7.18); dạng kết quả ở S2 (`ResultStatus`) |
| `InfoList`, `InfoRow` | `ds/info-row.tsx` | Card "Chất lượng mô hình" (v2.1: prop `metric`, nhãn trái, số phải `font-bold`, thêm ở R2e) |
| `Tag` | `ds/status-tag.tsx` | "Phiên bản mô hình" (tag trung tính) |
| `Table` … `TableCell` | `ui/table.tsx` | Bảng xếp hạng bệnh, bảng số bệnh công khai, bảng S2 |
| `Pagination` | `ds/pagination.tsx` | S2 |
| `LineChart`, `DonutChart`, `BarChart` | `components/ds/` (mới, TD-34 đã chốt 27/11) | SVG tự vẽ theo DS 7.19, không thêm thư viện. Quy cách ở dưới |
| `ResultStatus`, `CoverImage`, `historyTitle` | `ds/`, `components/history/history-row.tsx` | S2 dùng lại cách đặt tiêu đề theo dạng kết quả (OQ-43) |
| `Dialog` | `ui/dialog.tsx` | S2 ảnh lớn (modal nội dung ~880, DS 7.11) |
| `EmptyState`, `ErrorState`, `Skeleton`, `OfflineBanner` | `ds/states/`, `ui/skeleton.tsx` | Minh hoạ DS 5.2 `dashboard-empty` ("Khoảng thời gian chưa có dữ liệu"), `error` |

**Biểu đồ (TD-34, Dương chốt 27/11; DS 2.5, 7.19).** Mỗi biểu đồ: vùng SVG `aria-hidden`, kèm bảng `sr-only` (ngày hoặc nhóm – số lượt) cho trình đọc màn hình; luôn có chú giải hoặc nhãn bằng chữ; chuyển động theo token `--dur-*` (về 0 khi `prefers-reduced-motion`).

| Thành phần | Quy cách |
|---|---|
| `LineChart` | Lưới ngang nét đứt `border-line-subtlest`, không lưới dọc. Nhãn trục `type-footnote text-fg-subtlest`: trục ngang chỉ ghi ngày đầu, giữa, cuối (`dd/MM`); trục dọc ghi 0 và giá trị lớn nhất. Đường dày 2 màu `chart-1`, đầu và khớp nối bo tròn, điểm tròn 6. Rê chuột hoặc chạm bất kỳ đâu chọn ngày gần nhất; bàn phím: vùng biểu đồ nhận focus, mũi tên trái phải đổi ngày. Ngày đang chọn hiện tooltip sáng (DS 7.5): `dd/MM/yyyy` và "{n} lượt" |
| `DonutChart` | Vành tròn dày 28, các phần cách nhau khe 2 màu `surface`. Giữa vành: tổng `type-h3` và đơn vị ✎ "lượt" `type-footnote text-fg-subtlest`. Màu theo DS 2.5 (giữ màu đã đề xuất 25/11, đổi sang token): "Phát hiện bệnh" `chart-1`, "Cây khoẻ mạnh" `chart-2`, "Chưa xác định" `chart-3`. Chú giải là các hàng bấm được (cao 32, dưới 768 cao 44): ô màu 8 bo 2, nhãn dạng kết quả (chữ của `ResultStatus`, Bảng 4.4, OQ-40), số lượt căn phải, phần trăm 1 chữ số `text-fg-subtle`. Không bấm vào từng lát |
| `BarChart` | Cột bo trên 4, màu gray-200 (token Semantic tương ứng, thiếu thì thêm khi build theo luật token); cột đang chọn `--stripe-brand`. Giá trị cột đang chọn ghi phía trên cột `type-body font-medium`. Nhãn dưới cột là tên loại cây `type-footnote text-fg-subtlest`. Mỗi cột là một nút (`aria-pressed`), dùng được bằng bàn phím. **Dưới 768 (sửa sau review 30/11):** cột ngang, mỗi hàng là một nút cao 44: tên loại cây `type-footnote` (rộng 96, đang chọn `font-medium text-fg`), thanh cao 16 bo phải 4 (`bg-neutral`, đang chọn `bg-stripe-brand`), số lượt căn phải ở mọi hàng |

---

## S1. Dashboard

- **Bố cục desktop bản 2.1** (≥ 1024; đổi 30/11 theo DS 8 bản 2.1, P8; làm ở R2e; hình `design_system/web/review_v2.1/mockups/06-dashboard.png`). Nội dung từng card, link và hành vi giữ như mô tả v2 ngay sau đoạn này; chỉ đổi cách xếp và cấp chữ:
  1. **Page header:** tiêu đề L1 "Dashboard"; mô tả `type-body text-fg-subtle` là câu đã duyệt ✎ "Từ dd/MM/yyyy đến dd/MM/yyyy" (P8; không dùng "Số liệu từ … đến …" của review). Bên phải page header là `Segmented` khoảng thời gian, căn giữa theo chiều dọc (DS 6.5). Chọn "Tuỳ chọn" thì **ngay dưới page header** hiện hàng hai `DateField` "Từ ngày", "Đến ngày" (DS 7.2 bản 2.1, DS2-28), căn phải, lỗi `type-footnote text-fg-danger` dưới hai ô (P8). Bỏ hàng khoảng thời gian riêng và dòng "Từ … đến …" dưới hàng đó của v2.
  2. **4 nhóm, tiêu đề L2 `type-section`, cách nhau 32;** card trong nhóm có tiêu đề L3 `type-subsection` (DS 7.8):

     | Nhóm ✎ | Bố cục | Card |
     |---|---|---|
     | "Tổng quan" | 4 cột | 4 KPI cùng cấu trúc (DS 7.18 bản 2.1): nhãn `type-body font-medium text-fg-subtle`, số `type-h2 font-semibold` + đơn vị `type-body text-fg-subtlest`; "Người dùng mới" giữ tag so với kỳ trước, kỳ trước bằng 0 thì "Kỳ trước: {n}" `type-footnote` (OQ-61, P8). Căn đỉnh |
     | "Hoạt động chẩn đoán" | 8 + 4 | "Số lượt chẩn đoán" (giữ tên C4, P8) + link "Xem chi tiết"; "Tỷ lệ dạng kết quả" (donut 160, số ở giữa, chú giải 3 dòng dưới, chấm 10) |
     | "Loại cây và mô hình" | 8 + 4 | "Phân bố theo loại cây" + link; "Chất lượng mô hình" dạng info row (DS 7.9 bản 2.1: nhãn trái, số phải `font-semibold`), phiên bản mô hình là tag mono |
     | "Bệnh và danh mục" | 8 + 4, **`items-start`** | "Bệnh phát hiện nhiều nhất" (bảng DS 7.10 bản 2.1: cột hạng giữa, tiêu đề ẩn "Hạng" (P8); "Tên bệnh" trái `font-medium`; "Loại cây" trái; "Số lượt" giữa); "Số bệnh đang công khai" (bảng: "Loại cây" trái, "Số bệnh" giữa; dòng "Tổng" nền `surface-subtle` weight 600) |

  3. Biểu đồ: card theo DS 7.19 bản 2.1 (thân cao 220–240; bảng dữ liệu ẩn bọc trong `<div className="sr-only">`, không đặt `sr-only` lên `<table>`). Trục biểu đồ đường giữ quy cách ở mục "Biểu đồ" trên (P8; hình 06 ghi mọi ngày, không theo).
  4. Hàng 8 + 4 có hai card chênh chiều cao nhiều thì dùng `items-start` thay vì kéo cao bằng nhau (review v2.1 mục 1, dòng 9). Chỉ áp cho nhóm "Bệnh và danh mục" như bảng trên; nhóm "Loại cây và mô hình" giữ hai card cao bằng nhau như hình 06.
  5. **Đã chốt khi làm R2e (Dương duyệt 1/12):**
     - Thanh trên của S1 **không có breadcrumb** (trang gốc của khu quản trị, một mục trùng tiêu đề; hình 06 cũng không có).
     - Không thêm chữ của hình 06 chưa được duyệt: dòng "Đơn vị: lượt" dưới tiêu đề biểu đồ, đơn vị "người" sau số người dùng.
     - Donut: số ở giữa `type-h2 font-semibold` (v2: `type-h3`); chú giải dùng chấm tròn 10 (DS 7.19 bản 2.1; v2: ô 8 bo 2).
     - "Tỷ lệ 'Chưa xác định'" vẫn là link sang S2: số `font-semibold`, giữ màu link `text-fg-brand` để thấy bấm được.
     - `Segmented` khoảng thời gian giữ nền rãnh như hình 06 (nằm thẳng trên nền canvas).
- *(Bố cục v2, nội dung card vẫn dùng, cách xếp thay bởi đoạn trên:)*
- **Bố cục desktop (≥ 1024, khuôn Tổng quan, DS 8 "Quản trị: dashboard"; lưới 12, cách 24):**
  1. **Page header:** tiêu đề "Dashboard" (C4 bước 1). Chuông và menu tài khoản đã ở thanh trên (DS2-02).
  2. **Hàng khoảng thời gian** (không trong card): `Segmented` "7 ngày" · "30 ngày" · "90 ngày" · "Tuỳ chọn" ✎, mặc định "30 ngày" (BR-01). Chọn "Tuỳ chọn" thì bên phải hiện 2 ô "Từ ngày", "Đến ngày" (đã duyệt ở `history`), `max` là hôm nay; ngày bắt đầu sau ngày kết thúc: "Ngày bắt đầu phải trước ngày kết thúc" (đã duyệt ở `history`); quá 366 ngày ✎ "Khoảng thời gian tối đa 366 ngày" (lỗi `type-footnote text-fg-danger` dưới hai ô). Dưới hàng, `type-footnote text-fg-subtlest` ✎ "Từ dd/MM/yyyy đến dd/MM/yyyy". Đổi khoảng thì tải lại mọi chỉ số cùng lúc (BR-01).
  3. **Hàng KPI** (4 card, mỗi card 3 cột):

     | Card | Nội dung |
     |---|---|
     | "Số lượt chẩn đoán" | Tổng `type-h2` + đơn vị ✎ "lượt" |
     | "Người dùng mới" | Số `type-h2`; dưới là `StatusTag` so với kỳ trước: tăng ✎ "+{n}% so với kỳ trước" (`success`), giảm ✎ "−{n}% so với kỳ trước" (`danger`), bằng 0 dùng tone `neutral`; kỳ trước bằng 0 thì thay tag bằng `type-footnote text-fg-subtlest` ✎ "Kỳ trước: {n}" |
     | "Người dùng hoạt động" | Số `type-h2` |
     | "Độ tin cậy trung bình" | `81,2` `type-h2` + `%` |

     Nhóm "Người dùng" không có xem chi tiết (OQ-64 ✎).
  4. **Lưới 8 + 4:**
     - Trái: card "Số lượt chẩn đoán" (tiêu đề card, header phải là link ✎ "Xem chi tiết" + `ArrowRight` → S2 tất cả), `LineChart` theo ngày, cao 240.
     - Phải: card "Tỷ lệ dạng kết quả": `DonutChart` 160 ở trên, chú giải 3 hàng ở dưới; bấm hàng → S2 lọc dạng kết quả.
  5. **Lưới 8 + 4:**
     - Trái: card "Phân bố theo loại cây": `BarChart` cao 240, cột đang chọn mặc định là cột cao nhất. Header phải là link ✎ "Xem các lượt của {loại cây}" + `ArrowRight` → S2 lọc loại cây đang chọn.
     - Phải: card ✎ "Chất lượng mô hình", `InfoList`:
       - "Tỷ lệ "Chưa xác định"": `12,5%` `type-body font-medium`, là link → S2 lọc "Chưa xác định".
       - "Thời gian phản hồi trung bình": `2,3` ✎ "giây".
       - "Phiên bản mô hình": tag trung tính (chưa có lượt: "—").
  6. **Lưới 8 + 4** (Dương chốt 27/11, thay "bảng xếp hạng 12 cột" của DS 8):
     - Trái: card "Bệnh phát hiện nhiều nhất", bảng xếp hạng tối đa 5 dòng nằm sát mép card: cột hạng `01`–`05` `tabular-nums text-fg-subtlest` (tiêu đề ẩn ✎ **mới** "Hạng") · "Tên bệnh" `type-body font-medium` · "Loại cây" · ✎ **mới** "Số lượt" (căn phải). Cả dòng bấm được → S2 lọc bệnh.
     - Phải: card "Số bệnh đang công khai", mô tả card ✎ "Theo danh mục hiện tại" (không phụ thuộc khoảng thời gian); bảng nhỏ sát mép card: "Loại cây" · "Số bệnh" (căn phải); dòng cuối ✎ "Tổng" `font-medium` nền `surface-subtle`.
- **768–1023 (lưới 8, cách 16):** hàng KPI 2 × 2; các cặp 8 + 4 xếp dọc, mỗi card rộng hết.
- **Mobile (< 768):** một cột theo thứ tự: khoảng thời gian (`Segmented` rộng hết, dưới tiêu đề trang; hai ô ngày xếp dưới) → tiêu đề nhóm L2 đặt trước nhóm của nó (v2.1) → KPI 2 × 2 → số lượt → tỷ lệ dạng kết quả → loại cây → chất lượng mô hình → bệnh nhiều nhất (danh sách thẻ thay bảng, DS 7.10) → số bệnh công khai. Biểu đồ đường cao 200; biểu đồ cột thành cột ngang, mỗi hàng cao 44 (review 30/11: 7 cột dọc ở 360 chỉ rộng 42 và cắt tên loại cây, ui-design-rules).
- **Định dạng số ✎:** dấu phẩy thập phân, dấu chấm hàng nghìn (`1.234`); phần trăm 1 chữ số thập phân; thời gian phản hồi theo giây, 1 chữ số; số lượt không có phần thập phân. Số dùng `tabular-nums`.
- **Trạng thái:**

  | Trạng thái | Thể hiện | Câu |
  |---|---|---|
  | Đang tải lần đầu | `Skeleton` đúng hình các card | — |
  | Đang tải lại (đổi khoảng) | Giữ số cũ, card mờ 60%, khoá `Segmented` và ô ngày | — |
  | Không có lượt nào trong khoảng (BR-06) | Card số lượt, tỷ lệ dạng kết quả, loại cây, bệnh nhiều nhất: thay biểu đồ bằng `EmptyState` cỡ nhỏ (minh hoạ `dashboard-empty` 80); KPI hiện `0`, giá trị trung bình hiện "—" | "Chưa có dữ liệu trong khoảng thời gian này" |
  | Có lượt nhưng không có lượt "Phát hiện bệnh" | Card bệnh nhiều nhất: `EmptyState` cỡ nhỏ như trên (review 30/11) | ✎ "Chưa có lượt phát hiện bệnh trong khoảng thời gian này" |
  | Lỗi | `ErrorState` (minh hoạ `error`) thay toàn bộ phần dưới hàng khoảng thời gian, nút thử lại | `message` |
  | Mất mạng | `OfflineBanner` | "Đang ngoại tuyến." |

## S2. Chi tiết chỉ số

- **v2.1 (R2e, 1/12):** thanh trên có breadcrumb "Dashboard › {tiêu đề S2}" (mục "Dashboard" về S1, giữ khoảng thời gian; Dương duyệt 1/12). Bảng theo DS 7.10 bản 2.1: cột khai báo một lần ("Kết quả" trái, "Dạng kết quả" giữa, "Thời gian" trái, "Độ tin cậy" giữa); dòng có ảnh cao 72, ảnh 48 bo 8; tiêu đề `type-title`, loại cây meta `type-body text-fg-subtlest`; dòng "Mô hình dự đoán: …" và "Người dùng đã xoá lượt này" `type-body text-fg-subtle` (v2: `type-footnote`). Thẻ dưới 768: độ tin cậy `type-title font-semibold`, meta 14. Hộp thoại ảnh dùng nhãn "Dạng kết quả".
- **Page header:** nút quay lại (về S1 với cùng khoảng thời gian), tiêu đề theo bộ lọc ✎: "Lượt chẩn đoán"; lọc "Chưa xác định" thì ✎ "Lượt "Chưa xác định"" (C4 bước 5). Mô tả page header (`type-body text-fg-subtle`, DS 6.5) là dòng tóm tắt bộ lọc: khoảng ✎ "dd/MM/yyyy – dd/MM/yyyy" · dạng kết quả · loại cây · bệnh (chỉ những gì đang lọc) · tổng ✎ "{n} lượt".
- **Một card, padding 0, chứa bảng** (BR-03: ảnh, kết quả, độ tin cậy, loại cây, thời gian), như bảng của `history` S1:

  | Cột | Nội dung |
  |---|---|
  | "Kết quả" | Ảnh 40 bo 6 (ảnh đã chỉnh, là ảnh gửi cho mô hình) + tiêu đề theo dạng kết quả như `history` (OQ-43) `type-body font-medium`, dưới là loại cây `type-footnote text-fg-subtlest`. Lượt "Chưa xác định": thêm dòng `type-footnote text-fg-subtle` ✎ "Mô hình dự đoán: {tên bệnh | Cây khoẻ mạnh}" (OQ-64 ✎). Lượt người dùng đã xoá: ô 40 nền `bg-neutral-subtlest` icon `ImageOff` 20, chú thích ✎ "Người dùng đã xoá lượt này" (`history` BR-09) |
  | "Trạng thái" (v2.1: đổi thành "Dạng kết quả" như `history`, DS2-27; căn giữa) | `ResultStatus` |
  | "Thời gian" | `HH:mm, dd/MM/yyyy` |
  | "Độ tin cậy" | ✎ "{n}%" `type-body font-medium` (v2.1: `type-title font-bold`, căn giữa, DS 7.10) |

  - Bấm dòng (khi có ảnh): modal nội dung ~880 ✎ "Ảnh đã gửi chẩn đoán": trái ảnh vuông, phải `InfoList` các thông tin trên; nút đóng `X`. Dưới 768 là sheet.
  - Không hiện tên, email người dùng hay cây trồng (OQ-64 ✎).
  - `Pagination` dưới bảng, 20 lượt mỗi trang ✎.
- **Mobile (< 768):** danh sách thẻ (DS 7.10): ảnh 56, tiêu đề + độ tin cậy cùng dòng, `ResultStatus`, dòng meta loại cây · thời gian.
- **Trạng thái:** rỗng `EmptyState` (minh hoạ `dashboard-empty`) "Chưa có dữ liệu trong khoảng thời gian này"; đang tải `Skeleton` 6 dòng; lỗi `ErrorState`; mất mạng `OfflineBanner`.

## Luồng màn hình

```
Đăng nhập ADMIN ──► S1 (30 ngày) ── đổi khoảng ──► S1 tính lại
S1 ── "Xem chi tiết" / hàng chú giải tỷ lệ / "Tỷ lệ Chưa xác định" / "Xem các lượt của {loại cây}" / dòng bệnh ──► S2 (lọc tương ứng)
S2 ── bấm dòng ──► hộp thoại ảnh lớn · quay lại ──► S1 (giữ khoảng)
```

## Chữ Claude soạn (OQ-65, duyệt 30/11)

- **S1:** "7 ngày" · "30 ngày" · "90 ngày" · "Tuỳ chọn" · "Từ dd/MM/yyyy đến dd/MM/yyyy" · "Khoảng thời gian tối đa 366 ngày" · "lượt" · "Xem chi tiết" · "+{n}% so với kỳ trước" · "−{n}% so với kỳ trước" · "Kỳ trước: {n}" · "Chất lượng mô hình" · "giây" · "Xem các lượt của {loại cây}" · "Tổng" · "Theo danh mục hiện tại"
- **S2:** "Lượt chẩn đoán" · "Lượt "Chưa xác định"" · "dd/MM/yyyy – dd/MM/yyyy" · "{n} lượt" · "{n}%" · "Mô hình dự đoán: {…}" · "Người dùng đã xoá lượt này" · "Ảnh đã gửi chẩn đoán"
- **U2 (duyệt 27/11):** "Hạng" (tiêu đề ẩn của cột hạng) · "Số lượt" (tiêu đề cột bảng xếp hạng). Bỏ tiêu đề card ✎ "Người dùng" vì hai chỉ số người dùng chuyển lên hàng KPI
- **✎ mới khi code (30/11, chờ Dương xem):** "Khoảng thời gian" (tên nhóm cho trình đọc màn hình của `Segmented`) · "Ngày" (tiêu đề cột của bảng số liệu ẩn sau biểu đồ đường) · "{n}% so với kỳ trước" không dấu khi "Người dùng mới" bằng kỳ trước (tag `neutral`, vd "0,0% so với kỳ trước") · "Chưa có lượt phát hiện bệnh trong khoảng thời gian này" (card bệnh nhiều nhất khi khoảng có lượt nhưng không có lượt "Phát hiện bệnh"; thêm sau review 30/11)
- **v2.1 (Dương duyệt 30/11 theo đề xuất review v2.1 mục 7):** tiêu đề nhóm "Tổng quan" · "Hoạt động chẩn đoán" · "Loại cây và mô hình" · "Bệnh và danh mục". **Không dùng** (P8): "Số liệu từ {từ} đến {đến}" (giữ "Từ dd/MM/yyyy đến dd/MM/yyyy"), "Số lượt chẩn đoán theo ngày" (giữ tên C4)
- **Lỗi API mới:** `DASHBOARD_RANGE_INVALID` "Khoảng thời gian không hợp lệ (tối đa 366 ngày)"
- **Lấy từ C4 hoặc đã duyệt, không phải soạn:** "Dashboard", tên các chỉ số của Bảng 4.12, "Chưa có dữ liệu trong khoảng thời gian này" (C4 4.1), nhãn dạng kết quả (Bảng 4.4), "Chưa đủ chắc chắn để kết luận", "Cây khoẻ mạnh" (OQ-43), "Từ ngày", "Đến ngày", "Ngày bắt đầu phải trước ngày kết thúc" (OQ-44), "Trang trước", "Trang sau" (OQ-60), "Kết quả", "Trạng thái" (`history` U2), "Tên bệnh", "Loại cây", "Số bệnh" (`catalog`)

## Checklist (DS mục 11)

Chỉ token Semantic (màu biểu đồ qua `chart-*`, `--stripe-brand`); thang chữ DS 3.3; S1 không có nút Primary, S2 không có Primary; trạng thái và dạng kết quả có cả màu lẫn chữ; biểu đồ có chú giải và bảng số liệu cho trình đọc màn hình; mọi phần tử bấm được trong biểu đồ dùng được bằng bàn phím và có focus nhìn thấy; không tràn ngang ở 360; chụp 1440 và 390 vào `docs/dashboard/evidence/`.

## Ghi chú khi code (30/11)

- Code: `frontend/components/dashboard/` (`dashboard-view.tsx` S1, `range-bar.tsx`, `dashboard-diagnoses-view.tsx` S2), `app/admin/page.tsx`, `app/admin/diagnoses/page.tsx`; chữ ở `lib/dashboard/text.ts`, khoảng thời gian ở `lib/dashboard/range.ts`, API ở `lib/api/dashboard.ts`.
- **Thành phần dùng chung mới:** `ds/line-chart.tsx`, `ds/donut-chart.tsx`, `ds/bar-chart.tsx` (SVG tự vẽ theo DS 7.19, đo bề rộng bằng `hooks/use-element-size.ts` để nét 2, điểm 6, bo 4 không bị kéo giãn). `ds/segmented.tsx` thêm prop `disabled` (khoá bằng `aria-disabled` để không mất focus bàn phím).
- `BarChart`: sọc của cột đang chọn dựng bằng `pattern` SVG từ hai token Semantic cùng màu với `--stripe-brand` (`highlight` = olive-400, `brand-subtle-pressed` = olive-300), vì gradient CSS không dùng được làm `fill`. Cột gray-200 dùng `fill-neutral` (`bg-neutral`). Mỗi cột là nút trong suốt phủ trên SVG; rê chuột chỉ đậm nhãn, không tô nền (sẽ che cột).
- `LineChart`: từ 31 điểm trở xuống chấm mọi điểm; nhiều hơn (90 ngày) chỉ chấm điểm đang chọn, tránh rối. Điểm đang chọn có đường dọc mảnh `border-line-subtle`. Bàn phím: thêm `Home`, `End`; ngày đang chọn đọc qua vùng `aria-live`.
- Header card: không đủ chỗ (vd "Xem các lượt của {loại cây}" ở 390) thì link xuống dòng dưới tiêu đề, căn trái.
- Ô ngày tuỳ chọn: gõ tay ngày sau hôm nay (ở ô nào cũng vậy) thì lấy hôm nay, ghi lại vào ô rồi mới kiểm lỗi (sửa sau review 30/11: trước đó ô vẫn hiện ngày tương lai, báo nhầm quá 366 ngày). Khoá khi đang tải bằng `readOnly` (giữ focus). URL cập nhật muộn không ghi đè ô đang sửa.
- S2: bảng từ 768 (4 cột vừa ở 768), dưới 768 danh sách thẻ. Trang hiện tại nằm trên URL (`&page=`). Tiêu đề lượt lấy như `history` (OQ-43). Tên loại cây, bệnh ở dòng tóm tắt lấy từ lượt đầu của trang (mọi lượt cùng loại cây hoặc cùng bệnh khi đang lọc); danh sách rỗng thì bỏ vế đó. `?page=` vượt số trang (sửa URL tay) thì chuyển về trang cuối (review 30/11).
- Trạng thái rỗng S1, S2: icon dự phòng `ChartColumn` khi tắt minh hoạ (DS 7.14; review 30/11).
- Evidence: `docs/dashboard/evidence/ui-v2/` (19 ảnh 1440 và 390, chụp bằng tài khoản ADMIN thật, dữ liệu thật). Ảnh S2 dùng bộ lọc loại cây Ngô: CSDL dev có vài lượt thử dùng ảnh chân dung người, không đưa vào repo.

## Ghi chú khi code bản 2.1 (R2e, 1/12)

- **S1:** page header do `DashboardView` vẽ (`DashboardHeader`), vì mô tả và `Segmented` theo URL; khung chờ của trang (`app/admin/page.tsx`) chỉ vẽ tiêu đề. `range-bar.tsx` tách thành `RangeSegmented` (đặt vào `actions` của page header) và `CustomRangeFields` (hàng hai `DateField` dưới page header, căn phải từ 1024; logic chuẩn hoá về hôm nay, kiểm lỗi, chỉ đọc khi đang tải giữ nguyên). Bốn nhóm là `section` có `h2`; tiêu đề card `CardTitle as="h3" level="subsection"`. Hai bảng dùng `defineTableColumns`. Khung chờ vẽ 4 nhóm.
- **Thành phần dùng chung đổi:**
  - `ds/kpi.tsx` theo DS 7.18 bản 2.1 (nhãn `font-medium`, số `font-semibold`, đơn vị 14). Ảnh hưởng thêm hai số liệu ở trang Nhãn mô hình của `catalog` (đúng hướng review 5.7). Prop `hero` (v2) còn giữ cho `/dev/design-check`, R3 xem xoá.
  - `ds/info-row.tsx` thêm prop `metric`.
  - `ds/donut-chart.tsx`: số giữa `type-h2 font-semibold`, chấm chú giải tròn 10.
- **S2:** breadcrumb đặt bằng `usePageBreadcrumb` (tiêu đề theo bộ lọc). Chữ cột đổi khoá `COL_STATUS` → `COL_RESULT_TYPE` ("Dạng kết quả") trong `lib/dashboard/text.ts`.
- **Chưa kiểm trên trình duyệt** (không chụp màn theo yêu cầu): chữ đè biểu đồ trên Chrome và Firefox (đã kiểm bằng grep: không còn `sr-only` trên `<table>`), bố cục ở 6 bề rộng.

## Quyết định khi chuyển sang DS v2 (Dương chốt 27/11)

| # | Câu hỏi | Chốt |
|---|---|---|
| Q1 | DS 7.19 ghi TD-34 "đã chốt" nhưng TD-34 còn chờ duyệt (R6) | Duyệt TD-34: tự vẽ SVG theo DS 7.19, không thêm thư viện biểu đồ. Đã ghi vào `open_questions.md` |
| Q2 | DS 8 ghi "bảng xếp hạng 12 cột", còn bảng "Số bệnh đang công khai" chưa có chỗ | Hàng cuối 8 + 4: bảng xếp hạng 8 cột, bảng số bệnh công khai 4 cột |
| Q3 | Hàng KPI 4 card gồm chỉ số nào | "Số lượt chẩn đoán", "Người dùng mới", "Người dùng hoạt động", "Độ tin cậy trung bình". Ba chỉ số còn lại của nhóm mô hình ở card "Chất lượng mô hình". Duyệt hai câu mới "Hạng", "Số lượt" |
| Q4 | Trang tạm `/admin` dùng wrapper cũ `ds/card-stack` | Đổi ở U2 (27/11): `ui/card` + `EmptyState` minh hoạ `maintenance`, giữ câu "Trang đang được xây dựng." |

## Cập nhật v3 (10/12, thắng các mô tả bố cục ở trên)

Khung Figma: S1 D1 / MA1, S2 D8, hộp thoại ảnh D8b. Ảnh chụp ở `docs/ui_v3/dashboard/` (dữ liệu mẫu, xem ghi chú cuối mục). Chỗ lệch bản vẽ ở `docs/ui_v3_migration.md` 7.2b (L31 → L36, L48).

### S1 Dashboard

- **Page header:** giữ như bản 2.1 (tiêu đề, mô tả "Từ … đến …", `Segmented` khoảng thời gian bên phải; "Tuỳ chọn" mở hàng hai `DateField` ngay dưới).
- **Bỏ 4 tiêu đề nhóm** ("Tổng quan", "Hoạt động chẩn đoán", "Loại cây và mô hình", "Bệnh và danh mục"; D1 không có). Các card xếp liền nhau, cách 16:
  1. **Hàng KPI:** 4 card (dưới 1024 là 2 × 2), nội dung như bản 2.1; số `type-h2 type-num`.
  2. **Lưới 3 cột từ 1024** (`1fr : 1,22fr : 1fr`; 768–1023 hai cột; dưới 768 một cột):
     - "Số lượt chẩn đoán" trải 2 cột + "Tỷ lệ dạng kết quả".
     - "Phân bố theo loại cây" · "Bệnh phát hiện nhiều nhất" · "Chất lượng mô hình".
     - "Số bệnh đang công khai" trải hết hàng: tiêu đề + mô tả "Theo danh mục hiện tại", dưới là lưới ô chìm `rounded-lg` (khu quản trị 14) (8 ô từ 1024, 4 ô từ 640, 2 ô dưới 640): tên loại cây `type-body text-fg-subtle`, số `type-title type-num font-semibold`; ô "Tổng" nền trắng viền mảnh, chữ `font-medium`. Dữ liệu như bảng bản 2.1 (D1, MA1 không vẽ card này; giữ vì là chỉ số của Bảng 4.12).
- **Tiêu đề card:** L2 `<CardTitle level="section">` (`type-section` 18) vì card đứng riêng, không còn nằm trong nhóm.
- **Biểu đồ (DS 7.19 bản v3):**
  - Đường: vùng dưới đường tô `surface-sunken`, chỉ điểm đang trỏ có chấm (bản 2.1 có chấm mọi ngày khi ít điểm); nhãn trục `type-footnote type-num`.
  - Donut: vòng dày 18, khe 3; số giữa `type-h2 type-num font-semibold`; chú giải: số `type-body type-num font-semibold`, phần trăm `type-body type-num text-fg-subtle`.
  - Cột: **thanh ngang ở mọi bề rộng** (D1, MA1; bản 2.1 chỉ ngang dưới 768): mỗi hàng tên loại cây 80, thanh bo tròn, số `type-num`; hàng đang chọn tô `bg-highlight`, tên và số đậm; hàng cao 32 từ 768, 44 dưới 768. Link "Xem các lượt của {loại cây}" chuyển xuống **cuối card** (bản 2.1: góc phải tiêu đề).
- **"Bệnh phát hiện nhiều nhất":** bảng sát mép card 3 cột: hạng `type-num` (tiêu đề ẩn "Hạng"), "Tên bệnh" (tên là link, **loại cây thành dòng phụ** `type-body text-fg-subtlest` dưới tên thay cho cột "Loại cây" riêng), "Số lượt" căn giữa `type-num font-semibold`. Dưới 768 là danh sách: hạng, tên + loại cây, số + đơn vị "lượt".
- **"Chất lượng mô hình":** info row như bản 2.1; số `type-num` (chỉ phần số, đơn vị "giây" giữ chữ thường).
- Mép chữ của bảng trùng padding card 24 (ô đầu, ô cuối của bảng trong khu quản trị lùi theo `--space-card`, `ui/table.tsx`).
- **Trạng thái:** như bản 2.1; khung chờ là hàng KPI + các khối đúng lưới mới.

### S2 Chi tiết chỉ số

- Bảng như bản 2.1; tiêu đề lượt `type-body font-medium`; thời gian `type-num`; độ tin cậy `type-num font-semibold`. Mép chữ bảng, phân trang lùi theo padding card 24.
- **Phân trang (`ds/pagination.tsx`, dùng chung):** trang hiện tại là viên tối `bg-chip-selected` chữ trắng (D3, D8, MA2; bản 2.1: `bg-item-selected`).
- **Hộp thoại ảnh (D8b):** ảnh bo 20; `InfoRow` kiểu `spread`: nhãn trái, giá trị phải ở mọi bề rộng (prop mới của `ds/info-row.tsx`); độ tin cậy `type-num font-semibold`. Nút đóng giữ kiểu chung của `Dialog`.

### Ghi chú kiểm tra (10/12)

Ảnh trong `docs/ui_v3/dashboard/` chụp bằng **dữ liệu mẫu** qua trang dev tạm (đã xoá sau khi chụp), không phải dữ liệu thật: tài khoản thử trên máy là USER, Claude không được nâng lên ADMIN. Dương kiểm lại bằng tài khoản ADMIN thật.

