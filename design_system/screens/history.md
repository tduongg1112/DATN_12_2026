# Design — Xem lịch sử tra cứu (`history`)

> **Trạng thái:** REVIEWED (build-first 23/11, review lại ở giai đoạn test) · Theo design system `../design/` (xem `code/design_overview.md`).
> **Nơi đặt (TD-11):** `design/screens/history.md`, ngoài git. Nguồn nghiệp vụ: `code/docs/history/specs_history.md` v0.3. API: `code/docs/history/api_history.md`.
> **Ưu tiên máy tính (OQ-39):** bố cục desktop là bản chính, hoàn thiện ở 1440; ở 390 không được vỡ, không tràn ngang.
> Chữ đánh dấu ✎ là câu Claude soạn (nguồn không có), Dương đã duyệt ngày 23/11 (OQ-44). Chữ không đánh dấu lấy từ C4 UC03 hoặc specs.

## Danh sách màn hình

| # | Màn hình | Route | Khuôn trang (design/06) | Vai trò | Phục vụ (US/BR) |
|---|---|---|---|---|---|
| S1 | Lịch sử tra cứu | `/history` | Danh sách | USER, ADMIN | US-01, US-02, US-06 · BR-01 → 04, 08 → 11 |
| S2 | Chi tiết lần tra cứu | `/history/detail?id=<id>` | Chi tiết | USER, ADMIN | US-03, US-05 · BR-04, 05, 07 |
| S3 | Hộp thoại xác nhận xoá | trên S1 | `.dialog` (desktop), `.sheet` (mobile) | USER, ADMIN | US-06 · BR-08 |

- Route chi tiết dùng query string thay cho `[id]` để build được bản tĩnh (fe-coding-rules mục 3).
- **Chưa làm ở lần build này:** nút "Lưu vào cây trồng của tôi" (US-04, BR-06), làm ở `my_plants`. "Tên cây" vẫn có chỗ hiển thị, ẩn khi lượt chưa gắn cây.
- **Không có** nút xoá ở S2: C4 5d chỉ nêu xoá từ danh sách.

**Thành phần mới:**

| Thành phần | Đặt ở | Class (design/05) | Ghi chú |
|---|---|---|---|
| `HistoryRow` | `components/history/` | `.list-row` mở rộng | Một lượt tra cứu ở S1 |
| `ConfirmDialog` | `components/ds/` | `.dialog`, `.sheet` | Hộp thoại xác nhận, dựng trên `AlertDialog` của `@base-ui/react`. Desktop: card giữa màn rộng tối đa 440; mobile: sheet trượt từ đáy (design/05) |
| `notify` có nút | `components/ds/toast.tsx` | `.toast` | Thêm tuỳ chọn nút hành động và thời gian hiện, cho "Hoàn tác" 5 giây (BR-08) |
| Dùng lại | — | — | `SearchField`, `FilterChips`, `CoverImage`, `ResultStatus`, `SeverityPill`, `ConfidenceMeter`, các khối kết quả của `diagnosis` S5 |

---

## S1. Lịch sử tra cứu

- **Mục đích:** xem mọi lần tra cứu của mình, mới nhất ở trên, nhóm theo thời gian (BR-01, BR-02); tìm, lọc (BR-03); xoá một hoặc nhiều mục (BR-08).
- **Bố cục desktop (≥1024):** nền `#F7F7F7`, dock dọc bên trái. Từ trên xuống:
  1. Thanh đầu trang: avatar, tiêu đề "Lịch sử tra cứu", bên phải nút phụ ✎ "Chọn" để bật chế độ chọn nhiều (BR-08).
  2. Hàng lọc 1: `SearchField` rộng tối đa 480 (nhãn ẩn ✎ "Tìm theo tên bệnh") cùng hàng với chip loại cây ("Tất cả" + 5 loại cây từ L1).
  3. Hàng lọc 2: chip dạng kết quả ✎ "Tất cả" · "Phát hiện bệnh" · "Cây khoẻ mạnh" · "Chưa xác định" (chữ theo `ResultStatus` đã duyệt ở OQ-40); bên phải hai ô ngày ✎ "Từ ngày", "Đến ngày" (`input type="date"`, OQ-42).
  4. Danh sách chia nhóm, mỗi nhóm một card có tiêu đề `type-h3`: "Hôm nay", "7 ngày qua", "Trước đó" (C4 bước 2). Nhóm không có mục thì ẩn.
  5. Còn trang sau thì nút phụ "Xem thêm" ✎ cuối danh sách (như thư viện, OQ-37).
- **Một mục (`HistoryRow`, Bảng 4.6 cột DS):** cả hàng bấm được, sang S2.
  - Trái: ảnh đã chỉnh thu nhỏ vuông 72, bo 16 (`CoverImage`).
  - Giữa, dòng 1: tiêu đề `type-title` theo dạng kết quả (OQ-43 ✎): `DISEASE` là tên bệnh; `HEALTHY` là "Cây khoẻ mạnh"; `UNCERTAIN` là "Chưa đủ chắc chắn để kết luận".
  - Giữa, dòng 2: `ResultStatus`; với `DISEASE` thêm `SeverityPill`.
  - Giữa, dòng 3 `type-caption`: loại cây · tên cây (nếu đã gắn) · thời gian `HH:mm, dd/MM/yyyy`.
  - Phải: độ tin cậy dạng số `type-num-md` kèm `%` (xác suất hạng 1 × 100, làm tròn).
  - Cuối hàng: nút icon `trash-2` (`aria-label` ✎ "Xoá lần tra cứu"), mở S3 cho một mục.
- **Chế độ chọn nhiều (BR-08):**
  - Bấm "Chọn": mỗi hàng hiện ô chọn ở đầu, ẩn nút xoá từng mục; bấm hàng thì chọn hoặc bỏ chọn thay vì mở S2. Nút "Chọn" đổi thành ✎ "Xong".
  - Thanh thao tác dính đáy (mobile: ngay trên dock; desktop: dính đáy vùng nội dung): ✎ "Đã chọn {n}", nút phụ ✎ "Chọn tất cả" (các mục đang hiện), nút chính "Xoá" (C4 5d), khoá khi chưa chọn mục nào.
  - Tối đa 100 mục mỗi lần xoá (TD-27). Chọn tới 100 thì các ô còn lại bị khoá, kèm dòng ✎ "Mỗi lần xoá được tối đa 100 lần tra cứu."
- **Bố cục mobile:** một cột. Ô tìm rộng hết; hai hàng chip cuộn ngang; hai ô ngày xếp cạnh nhau dưới chip. Mỗi mục: ảnh 64, chữ bên phải, độ tin cậy dưới tiêu đề nếu không đủ chỗ.
- **Hành vi:**
  - Gõ tìm: chờ 300 ms sau phím cuối mới gọi H1 (như thư viện). Đổi chip, đổi ngày thì gọi ngay. Đổi bộ lọc thì về trang 1 và bỏ mọi mục đang chọn.
  - Bộ lọc ghi lên URL ✎ (`/history?q=&crop=&result=&from=&to=`, ngày dạng `yyyy-MM-dd`) để quay lại từ S2 vẫn giữ.
  - "Từ ngày" lớn hơn "Đến ngày": báo dưới hai ô ✎ "Ngày bắt đầu phải trước ngày kết thúc" và không gọi API.
  - Nhóm thời gian theo giờ máy người dùng (OQ-42 ✎): "Hôm nay" = cùng ngày; "7 ngày qua" = 6 ngày liền trước; "Trước đó" = cũ hơn.
- **Xoá (BR-08):**
  1. Bấm nút xoá ở một mục, hoặc "Xoá" ở thanh thao tác → S3.
  2. Xác nhận → gọi H2 → các mục biến khỏi danh sách, `total` giảm; tắt chế độ chọn.
  3. Hiện thông báo nổi ✎ "Đã xoá {n} lần tra cứu" kèm nút "Hoàn tác" trong **5 giây** (C4 8d).
  4. Bấm "Hoàn tác" → gọi H3 → tải lại danh sách từ trang 1 với bộ lọc hiện tại, thông báo ✎ "Đã khôi phục {n} lần tra cứu".
  5. H2 hoặc H3 lỗi: thông báo nổi bằng `message` của lỗi; danh sách giữ nguyên.
- **Trạng thái:**

  | Trạng thái | Thể hiện | Câu |
  |---|---|---|
  | Đang tải lần đầu | `Skeleton` 1 card nhóm với 4 hàng | — |
  | Đang tải lại do đổi bộ lọc | Giữ danh sách cũ, làm mờ nhẹ; ô tìm, chip, ô ngày vẫn dùng được | — |
  | Đang tải thêm | Nút "Xem thêm" bị khoá | — |
  | Chưa có lượt nào (không có bộ lọc, `total = 0`) | `EmptyState` icon `history`, nút tới `/diagnose` (BR-10) | "Bạn chưa thực hiện chẩn đoán nào" · nút "Chẩn đoán ngay" |
  | Không có kết quả phù hợp (có bộ lọc, `total = 0`) | `EmptyState` icon `search-x`, nút xoá mọi bộ lọc (BR-11) | "Không tìm thấy lần tra cứu phù hợp" · nút "Xoá bộ lọc" |
  | Lỗi tải | `ErrorState` thay chỗ danh sách, giữ hàng lọc | `message` của lỗi |
  | Mất mạng | `OfflineBanner` | "Đang ngoại tuyến." |

## S2. Chi tiết lần tra cứu

- **Mục đích:** xem đủ thông tin một lượt theo Bảng 4.6 cột CT (BR-04, BR-05); chẩn đoán lại (BR-07).
- **Dữ liệu:** D2 `GET /diagnoses/:id` (đã có từ `diagnosis`, thêm trường `plant`).
- **Bố cục desktop:** thanh đầu trang: nút quay lại (về trang trước trong app; mở thẳng thì về `/history`), tiêu đề ✎ "Chi tiết tra cứu". Lưới 12 cột như `diagnosis` S5:
  - **Trái, 5 cột, dính khi cuộn:**
    - `.photo-card` vuông, mặc định là ảnh đã chỉnh, `ResultStatus` đè góc dưới trái.
    - Dưới ảnh là hai ảnh nhỏ để đổi qua lại: ✎ "Ảnh đã chỉnh", ✎ "Ảnh gốc" (Bảng 4.6: ảnh gốc chỉ ở CT). Nút có `aria-pressed`.
    - Card thông tin: các hàng ✎ "Loại cây", "Tên cây" (chỉ khi đã gắn), "Thời gian tra cứu" (`HH:mm, dd/MM/yyyy`). Với `DISEASE` thêm "Nhóm tác nhân" (Bảng 4.6; chữ theo `PATHOGEN_GROUP_LABEL` của thư viện).
  - **Phải, 7 cột:** các card kết quả **giống hệt** `diagnosis` S5 theo dạng kết quả (card chính có độ tin cậy, triệu chứng 4 dòng đầu, hướng xử lý, các khả năng khác hoặc các khả năng để tham khảo, gợi ý chăm sóc). Rồi dòng lưu ý "Kết quả chỉ mang tính tham khảo." (đã duyệt ở OQ-40). **Không** có dòng "Kết quả đã được lưu vào Lịch sử tra cứu."
  - **Hàng nút:**
    - `DISEASE`: nút chính "Xem chi tiết bệnh" (khi `detailAvailable`, liên kết tới trang chi tiết bệnh, Bảng 4.6), nút phụ "Chẩn đoán lại".
    - `HEALTHY`, `UNCERTAIN`: nút chính "Chẩn đoán lại" (C4 7c).
    - "Chẩn đoán lại" mở `/diagnose?cropId=<loại cây của lượt>` (BR-07).
- **Bố cục mobile:** một cột: ảnh → ảnh nhỏ → card thông tin → các card kết quả → nút. Nút chính dính đáy trên dock.
- **Trạng thái:**

  | Trạng thái | Thể hiện | Câu |
  |---|---|---|
  | Đang tải | `Skeleton` ảnh vuông + 2 card | — |
  | Không tìm thấy (404: id sai, đã xoá, của người khác) | `EmptyState` icon `history`, nút ✎ "Về lịch sử tra cứu" → `/history` | "Không tìm thấy dữ liệu" (OQ-29) |
  | Lỗi khác | `ErrorState`, nút "Thử lại" | `message` của lỗi |
  | Mất mạng | `OfflineBanner` | "Đang ngoại tuyến." |

## S3. Hộp thoại xác nhận xoá

- **Thể hiện:** desktop `.dialog` giữa màn, rộng tối đa 440, nền phủ; mobile `.sheet` trượt từ đáy (design/05). Tiêu điểm vào nút "Huỷ" khi mở; `Esc` hoặc bấm nền phủ thì đóng.
- **Nội dung ✎:**
  - Tiêu đề: một mục "Xoá lần tra cứu này?"; nhiều mục "Xoá {n} lần tra cứu?".
  - Nội dung: "Lần tra cứu sẽ bị xoá khỏi lịch sử. Bạn có thể hoàn tác ngay sau khi xoá." Có mục đã gắn cây thì thêm: "Lần tra cứu đã gắn cây cũng được gỡ khỏi dòng thời gian của cây." (C4 8d).
  - Nút phụ "Huỷ", nút nguy hiểm "Xoá" (`destructive`, design/05 `.btn--danger`). Đang gọi H2 thì khoá cả hai nút.

## Luồng màn hình

```
Dock "Lịch sử tra cứu" ──► S1 /history
S1 ── bấm một mục ──► S2 /history/detail?id=
S1 ── nút xoá một mục / "Chọn" → chọn → "Xoá" ──► S3 ── "Xoá" ──► S1 + thông báo "Hoàn tác" (5 giây)
S1 (rỗng) ── "Chẩn đoán ngay" ──► /diagnose
S2 ── "Xem chi tiết bệnh" ──► /library/detail?id=
S2 ── "Chẩn đoán lại" ──► /diagnose?cropId=
```

## Ghi chú khi code (23/11, build-first)

- Code: `frontend/components/history/` (`history-list-view.tsx`, `history-filters.tsx`, `history-row.tsx`, `history-detail-view.tsx`), `components/ds/confirm-dialog.tsx`, `notify()` có nút trong `components/ds/toast.tsx`. Khối kết quả của S2 dùng chung `components/diagnosis/result-cards.tsx` với màn kết quả chẩn đoán.
- Sau khi xoá hoặc hoàn tác: mục vừa xoá ẩn ngay, rồi danh sách tải lại từ trang 1 (các trang đã "Xem thêm" thu về trang 1), vì phân trang theo số trang sẽ lệch khi có mục bị xoá.
- Hộp thoại xoá dùng `Dialog` (không dùng `AlertDialog`) để bấm nền phủ đóng được, đúng mô tả S3.
- Thông báo có nút "Hoàn tác" được đọc ngay cho trình đọc màn hình (`priority: high`) để kịp bấm trong 5 giây.
- Ô ngày có `min`/`max` theo ô còn lại; gõ tay ngày bắt đầu sau ngày kết thúc thì hiện câu lỗi và không gọi API.
- Nhãn chỉ cho trình đọc màn hình (chờ Dương xem, ghi ở OQ-44): "Lọc theo dạng kết quả"; nút xoá từng mục đọc là "Xoá lần tra cứu: <tiêu đề mục>".

## Chữ Claude soạn (OQ-44, duyệt 23/11)

- **S1:** "Chọn" · "Xong" · "Tìm theo tên bệnh" (nhãn ẩn) · chip dạng kết quả "Tất cả", "Phát hiện bệnh", "Cây khoẻ mạnh", "Chưa xác định" · "Từ ngày" · "Đến ngày" · "Ngày bắt đầu phải trước ngày kết thúc" · "Xem thêm" · "Xoá lần tra cứu" (nhãn nút icon) · "Đã chọn {n}" · "Chọn tất cả" · "Mỗi lần xoá được tối đa 100 lần tra cứu." · "Đã xoá {n} lần tra cứu" · "Đã khôi phục {n} lần tra cứu" · tiêu đề mục `UNCERTAIN` "Chưa đủ chắc chắn để kết luận" (lấy từ Bảng 4.4, OQ-43)
- **S2:** "Chi tiết tra cứu" · "Ảnh đã chỉnh" · "Ảnh gốc" · "Loại cây" · "Tên cây" · "Thời gian tra cứu" · "Nhóm tác nhân" · "Về lịch sử tra cứu"
- **S3:** "Xoá lần tra cứu này?" · "Xoá {n} lần tra cứu?" · "Lần tra cứu sẽ bị xoá khỏi lịch sử. Bạn có thể hoàn tác ngay sau khi xoá." · "Lần tra cứu đã gắn cây cũng được gỡ khỏi dòng thời gian của cây." · "Huỷ"
- **Lấy từ C4, không phải soạn:** "Lịch sử tra cứu", "Hôm nay", "7 ngày qua", "Trước đó", "Xoá", "Hoàn tác", "Chẩn đoán lại", "Bạn chưa thực hiện chẩn đoán nào", "Chẩn đoán ngay", "Không tìm thấy lần tra cứu phù hợp", "Xoá bộ lọc"

## Checklist (design/README)

Áp cho S1 → S3: chỉ dùng token; tối đa một vùng oliu lớn; một nút đen mỗi khu vực (thanh thao tác chọn nhiều chỉ có "Xoá" là nút chính); dạng kết quả và mức độ nguy hại có cả màu lẫn chữ; không tràn ngang ở 360; nút chỉ có icon có `aria-label`; ô chọn và ô ngày dùng được bằng bàn phím; `:focus-visible` rõ; hộp thoại giữ tiêu điểm bên trong; nút dính đáy và thanh thao tác không bị dock che; chụp 1440 và 390 làm evidence.
