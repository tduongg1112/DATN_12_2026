# Design — Xem dashboard & báo cáo (`dashboard`)

> **Trạng thái:** DRAFT (build-first 25/11, chờ Dương duyệt) · Theo design system `../design/` (xem `code/design_overview.md`).
> **Nơi đặt (TD-11):** `design/screens/dashboard.md`, ngoài git. Nguồn nghiệp vụ: `code/docs/dashboard/specs_dashboard.md` v0.3, C4 Bảng 4.11, 4.12. API: `code/docs/dashboard/api_dashboard.md`.
> **Khuôn "Quản trị" (design/06):** nền xám, dock dọc, **bento số liệu**, bảng; thiết kế cho desktop trước (OQ-39). Ở 390 không vỡ, không tràn ngang.
> Chữ đánh dấu ✎ là câu Claude soạn, **chờ duyệt** (OQ-65). Chữ không đánh dấu lấy từ C4 (Bảng 4.11, 4.12), specs hoặc đã duyệt ở feature trước.

## Danh sách màn hình

| # | Màn hình | Route | Khuôn trang | Phục vụ |
|---|---|---|---|---|
| S1 | Dashboard | `/admin` (`?range=7|30|90` hoặc `?from=yyyy-MM-dd&to=yyyy-MM-dd`) | Quản trị, bento | US-01, US-02 · BR-01, 02, 04 → 06 |
| S2 | Chi tiết chỉ số | `/admin/diagnoses?range=…` (hoặc `from`, `to`) `&result=&crop=&disease=` | Quản trị, danh sách | US-03 · BR-03, 05 |

- `/admin` là trang mặc định sau khi quản trị viên đăng nhập (C4 UC01 5a; đã làm ở `auth`), thay trang tạm hiện nay. Dock: mục "Dashboard" (đã có).
- Khoảng thời gian nằm trên URL để quay lại từ S2 vẫn giữ khoảng đã chọn. URL chỉ chứa ngày `yyyy-MM-dd`; `from`, `to` ISO gửi API do giao diện tính theo giờ máy (OQ-61 ✎).

**Thành phần mới (TD-34 ✎):** biểu đồ đường và biểu đồ tròn chưa có trong design/05, nên dựng bằng SVG theo 6 câu hỏi của design/00. Không thêm thư viện biểu đồ.

| Thành phần | Đặt ở | Trả lời 6 câu hỏi của design/00 |
|---|---|---|
| `RangePicker` | `components/dashboard/` | Dùng lại `FilterChips` ("7 ngày", "30 ngày", "90 ngày", "Tuỳ chọn") và 2 ô ngày như bộ lọc của `history` |
| `LineChart` | `components/ds/` | (1) Không có sẵn; gần nhất là `.bars`. (2) Đường bo tròn đầu và khớp nối (`stroke-linecap/linejoin: round`), điểm tròn. (3) Đặt trên card trắng, không bóng. (4) Một màu: đường `#282828` dày 2, lưới ngang nét đứt `--line-hairline`. (5) Ngày đang chọn: chấm oliu `#CBD77E` viền `#282828`, số `num-md` kèm đơn vị bé ngay trên chấm. (6) Chạm hoặc rê bất kỳ đâu trên biểu đồ chọn ngày gần nhất; bàn phím: mũi tên trái phải. Trục ngang chỉ ghi ngày đầu, giữa, cuối (`dd/MM`); trục dọc ghi 0 và giá trị lớn nhất |
| `DonutChart` | `components/ds/` | (1) Không có sẵn; cùng họ hình tròn với dial, cung sọc. (2) Vành tròn dày 28, các phần cách nhau một khe trắng nhỏ. (3) Không bóng. (4) Ba màu của "biểu đồ nhiều chuỗi" ở design/05: `#282828`, `#CBD77E`, `#E6CA9A`, luôn có chú giải (design/05). (5) Giữa vành: tổng số `num-lg` và đơn vị bé. (6) Chú giải là các hàng bấm được (cao ≥ 44), không phải bấm vào từng lát nhỏ |
| `BarChart` | `components/ds/` | Dùng `.bars` có sẵn (design/05): cột `#E6E6E6`, cột đang chọn `--active` sọc ngang, giá trị cột đang chọn ở phía trên bằng `num-md` kèm đơn vị. Mỗi cột là một nút |
| Bảng số liệu ẩn | trong mỗi biểu đồ | Bảng `sr-only` (ngày/nhóm – số lượt) cho trình đọc màn hình; vùng SVG `aria-hidden` |

**Màu biểu đồ tròn ✎:** "Phát hiện bệnh" `#282828`, "Cây khoẻ mạnh" `#CBD77E`, "Chưa xác định" `#E6CA9A`. Chữ của chú giải dùng đúng nhãn `ResultStatus` (Bảng 4.4, OQ-40).

---

## S1. Dashboard

- **Thanh đầu trang:** tiêu đề "Dashboard" (C4 bước 1); bên phải chuông (đã có).
- **Hàng khoảng thời gian** (dưới thanh đầu trang, không trong card): `RangePicker`, mặc định "30 ngày" (BR-01). Chọn "Tuỳ chọn" thì hiện 2 ô "Từ ngày", "Đến ngày" (đã duyệt ở `history`), `max` là hôm nay; ngày bắt đầu sau ngày kết thúc: "Ngày bắt đầu phải trước ngày kết thúc" (đã duyệt ở `history`); quá 366 ngày ✎ "Khoảng thời gian tối đa 366 ngày". Đổi khoảng thì tải lại mọi chỉ số cùng lúc (BR-01). Dưới hàng chip, dòng phụ ✎ "Từ dd/MM/yyyy đến dd/MM/yyyy".
- **Bento desktop (lưới 12, khoảng cách 20):**

  | Hàng | Card | Cột | Nội dung |
  |---|---|---|---|
  | 1 | "Số lượt chẩn đoán" | 8 | Tổng `num-lg` + đơn vị ✎ "lượt"; `LineChart` theo ngày. Nút chữ ✎ "Xem chi tiết" → S2 (tất cả) |
  | 1 | ✎ "Người dùng" | 4 | `stat-row` "Người dùng mới": số; dòng phụ ✎ "+{n}% so với kỳ trước" / "−{n}% so với kỳ trước", kỳ trước bằng 0 thì ✎ "Kỳ trước: {n}". `stat-row` "Người dùng hoạt động". Không có xem chi tiết (OQ-64 ✎) |
  | 2 | "Tỷ lệ dạng kết quả" | 4 | `DonutChart`; chú giải 3 hàng: chấm màu, nhãn `ResultStatus`, số lượt, phần trăm (1 chữ số). Bấm hàng → S2 lọc dạng kết quả |
  | 2 | "Phân bố theo loại cây" | 4 | `BarChart`, cột đang chọn mặc định là cột cao nhất; nhãn là tên loại cây. Dưới biểu đồ nút chữ ✎ "Xem các lượt của {loại cây}" → S2 lọc loại cây |
  | 2 | ✎ "Chất lượng mô hình" | 4 | `stat-row`: "Độ tin cậy trung bình" (`81,2` + `%`); "Tỷ lệ "Chưa xác định"" (`12,5` + `%`, bấm → S2 lọc "Chưa xác định"); "Thời gian phản hồi trung bình" (`2,3` + ✎ "giây"); "Phiên bản mô hình" là `.tag` (chưa có lượt: "—") |
  | 3 | "Bệnh phát hiện nhiều nhất" | 8 | `.list` tối đa 5 hàng: thứ hạng `01`–`05`, tên bệnh `title`, loại cây `caption`, số lượt bên phải. Bấm hàng → S2 lọc bệnh |
  | 3 | "Số bệnh đang công khai" | 4 | Bảng nhỏ (design/05 "Bảng quản trị"): loại cây – số bệnh; hàng cuối ✎ "Tổng". Không phụ thuộc khoảng thời gian, dòng phụ ✎ "Theo danh mục hiện tại" |

- **Mobile:** một cột theo thứ tự: khoảng thời gian → số lượt → người dùng → tỷ lệ dạng kết quả → loại cây → chất lượng mô hình → bệnh nhiều nhất → số bệnh công khai. Hàng chip cuộn ngang.
- **Định dạng số ✎:** dấu phẩy thập phân, dấu chấm hàng nghìn (`1.234`); phần trăm 1 chữ số thập phân; thời gian phản hồi theo giây, 1 chữ số; số lượt không có phần thập phân.
- **Trạng thái:**

  | Trạng thái | Thể hiện | Câu |
  |---|---|---|
  | Đang tải lần đầu | `Skeleton` đúng hình các card | — |
  | Đang tải lại (đổi khoảng) | Giữ số cũ, làm mờ nhẹ các card, khoá `RangePicker` | — |
  | Không có lượt nào trong khoảng (BR-06) | Card số lượt, tỷ lệ dạng kết quả, loại cây, bệnh nhiều nhất: thay biểu đồ bằng câu; thẻ số hiện `0`, giá trị trung bình hiện "—" | "Chưa có dữ liệu trong khoảng thời gian này" |
  | Lỗi | `ErrorState` thay bento, nút thử lại | `message` |
  | Mất mạng | `OfflineBanner` | "Đang ngoại tuyến." |

## S2. Chi tiết chỉ số

- **Thanh đầu trang:** nút quay lại (về S1 với cùng khoảng thời gian), tiêu đề theo bộ lọc ✎: "Lượt chẩn đoán"; lọc "Chưa xác định" thì ✎ "Lượt "Chưa xác định"" (C4 bước 5).
- **Dòng tóm tắt bộ lọc:** khoảng ✎ "dd/MM/yyyy – dd/MM/yyyy" · dạng kết quả · loại cây · bệnh (chỉ những gì đang lọc), và tổng ✎ "{n} lượt".
- **Danh sách** (BR-03: ảnh, kết quả, độ tin cậy, loại cây, thời gian), mỗi hàng:
  - Ảnh nhỏ 56 bo 16 (ảnh đã chỉnh, là ảnh gửi cho mô hình). Lượt người dùng đã xoá: khối xám icon `image-off`, chú thích ✎ "Người dùng đã xoá lượt này" (`history` BR-09).
  - Tiêu đề theo dạng kết quả như `history` (OQ-43); `ResultStatus`; ✎ "Độ tin cậy {n}%".
  - Lượt "Chưa xác định": thêm dòng ✎ "Mô hình dự đoán: {tên bệnh | Cây khoẻ mạnh}" (OQ-64 ✎).
  - Loại cây · thời gian `HH:mm, dd/MM/yyyy`.
  - Bấm ảnh (khi có): hộp thoại ✎ "Ảnh đã gửi chẩn đoán" hiện ảnh lớn và các thông tin trên.
- Không hiện tên, email người dùng hay cây trồng (OQ-64 ✎).
- Desktop: bảng quản trị (cột Ảnh, Kết quả, Độ tin cậy, Loại cây, Thời gian). Mobile: `.list` mỗi lượt một hàng.
- `Pagination` (dùng lại của `catalog`), 20 lượt mỗi trang ✎.
- **Trạng thái:** rỗng "Chưa có dữ liệu trong khoảng thời gian này"; đang tải `Skeleton` 6 hàng; lỗi `ErrorState`; mất mạng `OfflineBanner`.

## Luồng màn hình

```
Đăng nhập ADMIN ──► S1 (30 ngày) ── đổi khoảng ──► S1 tính lại
S1 ── "Xem chi tiết" / lát tỷ lệ / "Tỷ lệ Chưa xác định" / cột loại cây / hàng bệnh ──► S2 (lọc tương ứng)
S2 ── bấm ảnh ──► hộp thoại ảnh lớn · quay lại ──► S1 (giữ khoảng)
```

## Chữ Claude soạn (OQ-65, chờ duyệt)

- **S1:** "7 ngày" · "30 ngày" · "90 ngày" · "Tuỳ chọn" · "Từ dd/MM/yyyy đến dd/MM/yyyy" · "Khoảng thời gian tối đa 366 ngày" · "lượt" · "Xem chi tiết" · "Người dùng" · "+{n}% so với kỳ trước" · "−{n}% so với kỳ trước" · "Kỳ trước: {n}" · "Chất lượng mô hình" · "giây" · "Xem các lượt của {loại cây}" · "Tổng" · "Theo danh mục hiện tại"
- **S2:** "Lượt chẩn đoán" · "Lượt "Chưa xác định"" · "dd/MM/yyyy – dd/MM/yyyy" · "{n} lượt" · "Độ tin cậy {n}%" · "Mô hình dự đoán: {…}" · "Người dùng đã xoá lượt này" · "Ảnh đã gửi chẩn đoán"
- **Lỗi API mới:** `DASHBOARD_RANGE_INVALID` "Khoảng thời gian không hợp lệ (tối đa 366 ngày)"
- **Lấy từ C4 hoặc đã duyệt, không phải soạn:** "Dashboard", tên các chỉ số của Bảng 4.12, "Chưa có dữ liệu trong khoảng thời gian này" (C4 4.1), nhãn dạng kết quả (Bảng 4.4), "Chưa đủ chắc chắn để kết luận", "Cây khoẻ mạnh" (OQ-43), "Từ ngày", "Đến ngày", "Ngày bắt đầu phải trước ngày kết thúc" (OQ-44), "Trang trước", "Trang sau" (OQ-60)

## Checklist (design/README)

Chỉ dùng token; tối đa một vùng oliu lớn (biểu đồ chỉ dùng oliu cho điểm đang chọn và một lát của biểu đồ tròn); một nút đen mỗi khu vực; dạng kết quả có cả màu lẫn chữ; biểu đồ có chú giải và bảng số liệu cho trình đọc màn hình; không tràn ngang ở 360; nút chỉ có icon có `aria-label`; chụp 1440 và 390 làm evidence.
