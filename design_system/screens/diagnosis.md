# Design — Chẩn đoán bệnh qua hình ảnh (`diagnosis`)

> **Trạng thái:** REVIEWED (build-first 22/11, review lại ở giai đoạn test) · Theo design system `../design/` (xem `code/design_overview.md`).
> **Nơi đặt (TD-11):** `design/screens/diagnosis.md`, ngoài git. Nguồn nghiệp vụ: `code/docs/diagnosis/specs_diagnosis.md` v0.3. API: `code/docs/diagnosis/api_diagnosis.md`.
> **Ưu tiên máy tính (OQ-39):** bố cục desktop là bản chính, hoàn thiện ở 1440; ở 390 không được vỡ, không tràn ngang.
> Chữ đánh dấu ✎ là câu Claude soạn (nguồn không có), Dương đã duyệt ngày 22/11 (OQ-40). Chữ không đánh dấu lấy từ specs.

## Danh sách màn hình

| # | Màn hình | Route | Khuôn trang (design/06) | Vai trò | Phục vụ (US/BR) |
|---|---|---|---|---|---|
| S1 | Chọn ảnh | `/diagnose` (bước 1) | Chi tiết | USER, ADMIN | US-01, US-02 · BR-01, 04 |
| S2 | Máy ảnh | `/diagnose` (lớp phủ toàn màn) | Chụp ảnh (nền đen, không dock) | USER, ADMIN | US-01 · BR-02, 05 |
| S3 | Chỉnh ảnh và chọn loại cây | `/diagnose` (bước 2) | Chi tiết | USER, ADMIN | US-03, US-04 · BR-03, 06, 07 |
| S4 | Đang phân tích | `/diagnose` (trạng thái của S3) | Chi tiết | USER, ADMIN | BR-07, 08, 10 |
| S5 | Kết quả | `/diagnose/result?id=<id>` | Chi tiết | USER, ADMIN | US-05, US-08 · BR-12, 14 → 21 |

- S1 → S4 là các bước trong một trang. Ảnh nằm trong bộ nhớ trình duyệt và không đi qua URL, nên tải lại trang thì quay về S1.
- `?cropId=` trên `/diagnose` (từ trang bệnh, sau này từ hồ sơ cây) chọn sẵn loại cây ở S3 (OQ-05).
- **Chưa làm ở lần build này:** nút "Lưu vào cây trồng của tôi" ở S5 và chẩn đoán từ hồ sơ cây (BR-22 → BR-27). Hai phần này làm ở `my_plants`.

**Thành phần mới:**

| Thành phần | Đặt ở | Class (design/05) | Ghi chú |
|---|---|---|---|
| `ImageDropzone` | `components/ds/` | `.dropzone` | Bấm để chọn tệp (`accept="image/jpeg,image/png"`), kéo thả trên desktop. Kiểm tra JPG/PNG ≤ 10 MB ngay ở client (`lib/device`) |
| `CameraView` | `components/diagnosis/` | Màn chụp ảnh (design/05 "Nghiệp vụ") | Dùng `device.camera` (getUserMedia), khung ngắm vuông, nút chụp tròn trắng 64 có vòng viền |
| `ImageEditor` | `components/diagnosis/` | `.photo-card`, `.capsule`-style slider | Cắt vuông (kéo để dịch, thanh "Phóng to" ✎), xoay 90°, độ sáng, độ tương phản. Xuất ảnh bằng `canvas`. **Không thêm thư viện** |
| `ConfidenceMeter` | `components/ds/` | `.meter` | Thước sọc với `--value` = xác suất, kèm số `%` (design/05: "luôn có số đi kèm") |
| `ResultStatus` | `components/ds/` | `.status` | "Phát hiện bệnh" (`severe`), "Cây khoẻ mạnh" (`healthy`), "Chưa xác định" (`watch`) ✎ tông màu. Chữ theo Bảng 4.4 |

---

## S1. Chọn ảnh

- **Mục đích:** chọn cách lấy ảnh, đọc hướng dẫn chụp (BR-01).
- **Bố cục desktop (≥1024):** thanh đầu trang có nút quay lại (về `/`) và tiêu đề "Chẩn đoán". Lưới 12 cột:
  - **Trái, 7 cột:** card chứa `ImageDropzone` cao khoảng 360. Icon `upload`, dòng "Kéo ảnh vào đây hoặc" ✎, nút chính đen "Tải ảnh lên" (BR-01), dòng phụ "JPG, PNG, tối đa 10 MB" ✎. Dưới dropzone là nút phụ "Chụp ảnh" (BR-01, icon `camera`) để mở webcam (S2).
  - **Phải, 5 cột:** card "Hướng dẫn chụp" ✎ gồm 4 hàng `stat-row` có icon (FL DIAG-01): "Chụp một lá" ✎, "Ảnh rõ nét" ✎, "Đủ sáng" ✎, "Nền đơn giản" ✎.
- **Bố cục mobile:** một cột. Card hướng dẫn ở trên, rồi nút chính đen "Chụp ảnh" (design/05: trên điện thoại nút chính là chụp ảnh), rồi nút phụ "Tải ảnh lên".
- **Hành động:**
  - Chọn tệp hợp lệ → nén (TD-17) → S3. Tệp sai → báo dưới dropzone: "Chỉ hỗ trợ ảnh JPG, PNG, dung lượng tối đa 10 MB" (BR-04).
  - "Chụp ảnh" → S2.
- **Trạng thái:** rỗng, đang tải: không áp dụng. Mất mạng: `OfflineBanner`; vẫn chọn và chỉnh ảnh được, chỉ không gửi được.

## S2. Máy ảnh

- **Mục đích:** chụp lá bằng camera, có khung ngắm vuông (BR-02).
- **Bố cục** (giống nhau ở mọi bề rộng, phủ toàn màn hình, không có dock, design/05 "Màn chụp ảnh"):
  - Nền đen, video phủ kín.
  - Góc trên trái: nút tròn trắng đóng (`aria-label` ✎ "Đóng máy ảnh"). Giữa trên: tiêu đề trắng "Chụp ảnh".
  - Giữa: khung vuông viền trắng bo 32, cạnh bằng 80% cạnh ngắn của màn hình, kèm dòng ✎ "Đặt một lá vào giữa khung".
  - Dưới: nút chụp tròn trắng 64 có vòng viền (`aria-label` ✎ "Chụp"). Bên trái: nút tròn đen "Tải ảnh lên" (`aria-label`), để chuyển nhanh sang chọn tệp.
  - Desktop: khung video tối đa 720 × 720 ở giữa, nền đen phủ toàn trang.
- **Hành động:** "Chụp" → lấy khung hình (`CameraSession.capture`), tắt camera → S3. Đóng → S1.
- **Trạng thái:**

  | Trạng thái | Thể hiện | Câu |
  |---|---|---|
  | Đang mở camera | Nền đen, chữ trắng nhỏ | ✎ "Đang mở máy ảnh…" |
  | Từ chối quyền (BR-05) | Card trắng giữa màn, icon `camera-off`, nút "Tải ảnh lên", nút phụ "Đóng" | ✎ "Cần quyền máy ảnh để chụp lá. Hãy cho phép dùng máy ảnh trong cài đặt trình duyệt, hoặc chọn Tải ảnh lên." |
  | Không có camera, trình duyệt không hỗ trợ (BR-05) | Như trên | ✎ "Không mở được máy ảnh trên thiết bị này. Hãy chọn Tải ảnh lên." |

## S3. Chỉnh ảnh và chọn loại cây

- **Mục đích:** cắt vuông, xoay, chỉnh sáng và tương phản, hoặc chụp lại (BR-03); chọn loại cây, bắt buộc (US-04, OQ-05); gửi đi.
- **Bố cục desktop:** lưới 12 cột.
  - **Trái, 7 cột:** vùng ảnh vuông (`.photo-card`, tối đa 640). Ảnh nằm dưới khung vuông; kéo để dịch ảnh. Phần ngoài khung làm tối.
  - **Phải, 5 cột:** card "Chỉnh ảnh" ✎ gồm:
    - Nút "Xoay" (icon `rotate-cw`, xoay 90° mỗi lần).
    - 3 thanh trượt có nhãn và số: "Phóng to" ✎ (1×–3×), "Độ sáng" (50–150%), "Độ tương phản" (50–150%), mặc định 100%. Dùng `input type="range"` để dùng được bằng bàn phím.
    - Nút phụ "Chụp lại" (BR-03), về S1.

    Card "Loại cây" gồm `FilterChips` 5 loại cây từ L1, bắt buộc chọn. Cuối cột là nút chính đen "Tiếp tục" (C4 bước 8), rộng hết card.
- **Bố cục mobile:** một cột: vùng ảnh vuông rộng hết màn → hàng nút công cụ → 3 thanh trượt → chip loại cây (cuộn ngang) → nút "Tiếp tục" dính đáy trên dock.
- **Kiểm tra trước khi gửi:** chưa chọn loại cây thì báo dưới hàng chip và không gửi: ✎ "Vui lòng chọn loại cây" (OQ-05).
- **Xuất ảnh:**
  - Ảnh gốc là ảnh đã chọn hoặc chụp, đã nén (TD-17).
  - Ảnh đã chỉnh là vùng vuông sau khi xoay, áp độ sáng và tương phản bằng `canvas`, xuất JPEG, cạnh tối đa 1600.
  - Gửi cả hai lên D1 (BR-06).

## S4. Đang phân tích

- **Thể hiện** (design/07 "Trạng thái phân tích ảnh"): giữ ảnh đã chỉnh trên màn; vùng công cụ thay bằng card trạng thái.
  - Card có `.meter` sọc chạy chậm (không hiện phần trăm giả) và chữ "Đang phân tích..." (C4 bước 8).
  - Quá 10 giây thì thêm ✎ "Vẫn đang phân tích, vui lòng chờ thêm một chút." và nút phụ ✎ "Huỷ". Huỷ thì ngừng chờ, quay lại S3, giữ ảnh và lựa chọn.
- **Kết quả:**

  | Tình huống | Thể hiện | Câu |
  |---|---|---|
  | Thành công | Chuyển sang S5 `/diagnose/result?id=` | — |
  | AI bận, quá 15 giây, lỗi nhãn (503, BR-10, BR-11) | Card lỗi ngay chỗ trạng thái, giữ ảnh; nút chính "Thử lại" (gửi lại cùng ảnh, TD-26), nút phụ "Chụp lại" | "Hệ thống đang bận, vui lòng thử lại sau" |
  | Mất kết nối khi tải ảnh (BR-08) | Như trên | "Không kết nối được máy chủ. Kiểm tra mạng và thử lại." (OQ-30) |
  | AI từ chối ảnh (422) | Card lỗi; nút chính "Chụp lại" | ✎ "Ảnh chưa phân tích được. Hãy chụp lại một lá rõ nét, đủ sáng." |
  | Ảnh sai định dạng hoặc quá lớn (400) | Card lỗi; nút chính "Chụp lại" | "Chỉ hỗ trợ ảnh JPG, PNG, dung lượng tối đa 10 MB" |
  | Loại cây không hợp lệ (400) | Dưới hàng chip | ✎ "Vui lòng chọn loại cây" |

## S5. Kết quả

- **Mục đích:** hiện kết quả theo Bảng 4.4 (BR-15 → BR-21).
- **Bố cục desktop:** thanh đầu trang: nút quay lại (về trang trước trong app; mở thẳng thì về `/diagnose`) và tiêu đề ✎ "Kết quả chẩn đoán". Lưới 12 cột:
  - **Trái, 5 cột, dính khi cuộn:** `.photo-card` vuông chứa ảnh đã chỉnh, `ResultStatus` đè góc dưới trái (design/05 "Thẻ kết quả"). Dưới ảnh: tên loại cây và thời gian chẩn đoán (`HH:mm, dd/MM/yyyy`).
  - **Phải, 7 cột:** cụm card theo dạng kết quả (bảng dưới), rồi lưu ý, rồi hàng nút.
- **Bố cục mobile:** một cột theo thứ tự ảnh → card → nút. Nút chính dính đáy trên dock.
- **Nội dung theo dạng kết quả:**

  | Khối | `DISEASE` (BR-15, 18, 19) | `HEALTHY` (BR-16) | `UNCERTAIN` (BR-17) |
  |---|---|---|---|
  | Card chính (`notch`) | Dòng nhỏ ✎ "Có khả năng là" (BR-20) + tên bệnh `type-h2`. "Độ tin cậy" ✎ + `ConfidenceMeter`. `SeverityPill` mức độ nguy hại. Mô tả ngắn của bệnh | "Cây khoẻ mạnh" `type-h2`. "Độ tin cậy" + `ConfidenceMeter` | "Chưa đủ chắc chắn để kết luận" `type-h2`. Hướng dẫn chụp lại: ✎ "Chụp gần lá hơn", "Chụp ở nơi đủ sáng", "Chỉ chụp một lá" (C4 12d) |
  | Card 2 | "Triệu chứng" ✎ (tối đa 4 dòng đầu của `symptoms`) | ✎ "Gợi ý chăm sóc phòng bệnh": `crop.careGuide`. Trống thì ẩn card | ✎ "Các khả năng để tham khảo": mọi dự đoán (tên + %), có dòng ✎ "Chỉ để tham khảo, chưa phải kết luận." Không đưa tên bệnh lên làm tiêu đề |
  | Card 3 | ✎ "Hướng xử lý": mỗi dòng của `treatment` là một `.list-row` (design/05 "Thẻ kết quả") | — | — |
  | Card 4 | ✎ "Các khả năng khác": hạng 2–3 (tên hoặc "Cây khoẻ mạnh", %). Không có thì ẩn | Như cột `DISEASE` | — |
  | Nút chính (đen, một nút) | "Xem chi tiết bệnh" (C4 12e) → `/library/detail?id=` (chỉ khi `detailAvailable`) | ✎ "Chẩn đoán lại" → `/diagnose?cropId=` | "Chụp lại" (C4 12d) → `/diagnose?cropId=` |
  | Nút phụ | ✎ "Chẩn đoán lại" | — | — |

- **Luôn có:** ✎ "Kết quả chỉ mang tính tham khảo." (BR-20). Và ✎ "Kết quả đã được lưu vào Lịch sử tra cứu." (BR-14), `type-caption`.
- **Định dạng:** độ tin cậy là `xác suất × 100` làm tròn đến số nguyên, kèm `%`.
- **Dữ liệu:** vừa chẩn đoán xong thì dùng ngay kết quả của D1 (giữ trong bộ nhớ), không gọi lại. Mở lại hoặc tải lại trang thì gọi D2.
- **Trạng thái:**

  | Trạng thái | Thể hiện | Câu |
  |---|---|---|
  | Đang tải (D2) | `Skeleton` ảnh vuông + 2 card | — |
  | Không tìm thấy (404, id sai) | `EmptyState` icon `scan-search`, nút "Chẩn đoán" ✎ → `/diagnose` | "Không tìm thấy dữ liệu" (OQ-29) |
  | Lỗi khác | `ErrorState`, nút "Thử lại" | `message` của lỗi |
  | Mất mạng | `OfflineBanner` | "Đang ngoại tuyến." |

## Luồng màn hình

```
Dock "Chẩn đoán" / trang bệnh "Chẩn đoán cây của bạn" (?cropId) ──► S1 /diagnose
S1 ── "Tải ảnh lên" (chọn tệp) ──► S3
S1 ── "Chụp ảnh" ──► S2 ── "Chụp" ──► S3        S2 ── từ chối quyền ──► "Tải ảnh lên"
S3 ── "Chụp lại" ──► S1
S3 ── "Tiếp tục" ──► S4 ── thành công ──► S5 /diagnose/result?id=
                        └─ lỗi ──► "Thử lại" (S4) | "Chụp lại" (S1)
S5 ── "Xem chi tiết bệnh" ──► /library/detail?id= (disease_library S3)
S5 ── "Chẩn đoán lại" / "Chụp lại" ──► S1 (giữ loại cây)
```

## Chữ Claude soạn (OQ-40, duyệt 22/11)

- **S1:** "Kéo ảnh vào đây hoặc" · "JPG, PNG, tối đa 10 MB" · "Hướng dẫn chụp" · "Chụp một lá" · "Ảnh rõ nét" · "Đủ sáng" · "Nền đơn giản"
- **S2:** "Đóng máy ảnh" · "Đặt một lá vào giữa khung" · "Chụp" · "Đang mở máy ảnh…" · "Cần quyền máy ảnh để chụp lá. Hãy cho phép dùng máy ảnh trong cài đặt trình duyệt, hoặc chọn Tải ảnh lên." · "Không mở được máy ảnh trên thiết bị này. Hãy chọn Tải ảnh lên."
- **S3:** "Chỉnh ảnh" · "Phóng to" · "Vui lòng chọn loại cây"
- **S4:** "Vẫn đang phân tích, vui lòng chờ thêm một chút." · "Huỷ" · "Ảnh chưa phân tích được. Hãy chụp lại một lá rõ nét, đủ sáng."
- **S5:** "Kết quả chẩn đoán" · "Có khả năng là" · "Độ tin cậy" · "Triệu chứng" · "Hướng xử lý" · "Các khả năng khác" · "Gợi ý chăm sóc phòng bệnh" · "Các khả năng để tham khảo" · "Chỉ để tham khảo, chưa phải kết luận." · "Chụp gần lá hơn" · "Chụp ở nơi đủ sáng" · "Chỉ chụp một lá" · "Chẩn đoán lại" · "Kết quả chỉ mang tính tham khảo." · "Kết quả đã được lưu vào Lịch sử tra cứu." · nút "Chẩn đoán" khi không tìm thấy
- **Tông màu dạng kết quả:** "Phát hiện bệnh" `severe`, "Cây khoẻ mạnh" `healthy`, "Chưa xác định" `watch`
- **Thông báo gửi ADMIN** (BR-11): xem `api_diagnosis.md` D1

## Ghi chú khi code (23/11, build-first)

- Khối kết quả S5 (cụm card và hàng nút) tách thành `components/diagnosis/result-cards.tsx` ngày 23/11 để `history` S2 dùng chung; giao diện S5 không đổi.
- Code: `frontend/components/diagnosis/` (`diagnose-flow.tsx` điều khiển S1 → S4, `camera-view.tsx`, `image-editor.tsx`, `crop-picker.tsx`, `analysis-status.tsx`, `diagnosis-result-view.tsx`), `components/ds/` (`image-dropzone.tsx`, `confidence-meter.tsx`, `result-status.tsx`), chữ ở `lib/diagnosis/text.ts`.
- S3 vùng ảnh: ngoài kéo bằng chuột hoặc tay, dùng được phím mũi tên (mỗi lần 5% khung). Xoay thì vùng cắt về giữa ảnh. Ảnh xem trước dùng bộ lọc CSS; ảnh gửi đi tự tính độ sáng, tương phản theo cùng công thức (chạy được trên Safari cũ).
- S3 mobile: hàng công cụ gồm "Xoay" và "Chụp lại"; desktop: "Xoay" ở đầu card, "Chụp lại" ở cuối card.
- S4: thước sọc chạy bằng `transform` (lớp `.meter--running` trong `app/globals.css`), đứng yên khi bật giảm chuyển động.
- S5 `DISEASE`: bệnh không mở được trang chi tiết (`detailAvailable = false`) thì không có nút chính, chỉ còn nút phụ "Chẩn đoán lại".
- Nhãn chỉ cho trình đọc màn hình (chờ Dương xem, ghi ở OQ-40): "Vùng ảnh. Kéo hoặc dùng phím mũi tên để dịch ảnh", "Ảnh lá đã gửi chẩn đoán".

## Checklist (design/README)

Áp cho S1 → S5: chỉ dùng token; tối đa một vùng oliu lớn; một nút đen mỗi khu vực; dạng kết quả và mức độ nguy hại có cả màu lẫn chữ; không tràn ngang ở 360; nút chỉ có icon có `aria-label`; thanh trượt dùng được bằng bàn phím; `:focus-visible` rõ; `prefers-reduced-motion` tắt sọc chạy của `.meter`; nút dính đáy không bị dock che; S2 không có dock; chụp 1440 và 390 làm evidence.
