# Design — Chẩn đoán bệnh qua hình ảnh (`diagnosis`)

> **Trạng thái:** REVIEWED (build-first 22/11, review lại ở giai đoạn test). **Bố cục và thành phần cập nhật theo design system web v2 ngày 26/11 (U2), Dương duyệt cùng ngày.** Danh sách màn, câu chữ và hành vi không đổi.
> **Theo:** `design_system/DESIGN_SYSTEM_WEB.md` (gọi tắt DS; quyết định ở DS mục 13 thắng các mục khác). **Nơi đặt (DS2-05):** `design_system/screens/diagnosis.md`. Nguồn nghiệp vụ: `docs/diagnosis/specs_diagnosis.md` v0.3. API: `docs/diagnosis/api_diagnosis.md`.
> **Ưu tiên máy tính (OQ-39):** bố cục desktop là bản chính, kiểm kỹ ở 1440. Từ 360 trở lên không vỡ, không tràn ngang.
> Chữ đánh dấu ✎ là câu Claude soạn (nguồn không có), Dương đã duyệt ngày 22/11 (OQ-40). Chữ không đánh dấu lấy từ specs.

## Danh sách màn hình

| # | Màn hình | Route | Khuôn trang (DS 6.6) | Vai trò | Phục vụ (US/BR) |
|---|---|---|---|---|---|
| S1 | Chọn ảnh | `/diagnose` (bước 1) | Tác vụ | USER, ADMIN | US-01, US-02, US-04 · BR-01, 04 |
| S2 | Máy ảnh | `/diagnose` (lớp phủ toàn màn) | Chụp ảnh (nền tối, không sidebar, không dock) | USER, ADMIN | US-01 · BR-02, 05 |
| S3 | Chỉnh ảnh và chọn loại cây | `/diagnose` (bước 2) | Tác vụ | USER, ADMIN | US-03, US-04 · BR-03, 06, 07 |
| S4 | Đang phân tích | `/diagnose` (trạng thái của S3) | Tác vụ | USER, ADMIN | BR-07, 08, 10 |
| S5 | Kết quả | `/diagnose/result?id=<id>` | Chi tiết | USER, ADMIN | US-05, US-08 · BR-12, 14 → 21 |

- S1 → S4 là các bước trong một trang. Ảnh nằm trong bộ nhớ trình duyệt và không đi qua URL, nên tải lại trang thì quay về S1.
- `?cropId=` trên `/diagnose` (từ trang bệnh, hồ sơ cây) chọn sẵn loại cây (OQ-05).
- Nút "Lưu vào cây trồng của tôi" ở S5 và chẩn đoán từ hồ sơ cây (`?plantId=`, BR-22 → BR-27) do `my_plants` làm (`components/plants/save-to-plant.tsx`, `design_system/screens/my_plants.md`). File này chỉ quy định vị trí của chúng trên màn.

**Thành phần:**

| Thành phần | Nơi | Ghi chú |
|---|---|---|
| `PageHeader` | `ds/page-header.tsx` | S1 → S4: nút quay lại (về `/`) + "Chẩn đoán". S5: nút quay lại + "Kết quả chẩn đoán" + hàng nút (DS2-10). Hàng nút S5 phụ thuộc dữ liệu nên trang tự vẽ page header trong nội dung |
| `Card`, `CardHeader`, `CardTitle` | `ui/card.tsx` | Viền mảnh `border-line-subtlest`, bo 12, padding 24 (mobile 16), không bóng. Tiêu đề card `type-title` |
| `FilterChipGroup` | `ds/filter-chip.tsx` | Card "Loại cây": chip 32 chọn một (DS 7.7), `aria-pressed`, mobile cuộn ngang. **Thêm prop `disabled`** để khoá hàng chip khi đang phân tích hoặc đang báo lỗi |
| `ImageDropzone` | `ds/image-dropzone.tsx` | Vùng tải ảnh DS 7.17. Kiểm tra JPG/PNG ≤ 10 MB ngay ở client (`lib/device`) |
| `CameraView` | `components/diagnosis/` | S2. Camera chỉ gọi qua `lib/device` |
| `ImageEditor`, `EditTools` | `components/diagnosis/` | S3: vùng ảnh vuông, thanh công cụ và thanh trượt dưới ảnh |
| Thanh trượt | `components/diagnosis/image-editor.tsx` | DS chưa có slider. Giữ `input type="range"` của trình duyệt (dùng được bằng bàn phím), màu theo token `control-on` |
| `Progress` | `ds/progress.tsx` | S4: thanh tiến trình DS 7.15, cao 4, đoạn 30% chạy lặp, không hiện phần trăm. Đứng yên khi bật giảm chuyển động |
| `Alert` | `ds/alert.tsx` | S4 lỗi: alert trong trang tone `danger` (DS 7.12) |
| `ResultStatus` | `ds/result-status.tsx` | Dạng kết quả bằng `StatusTag` (DS 7.6), cả màu lẫn chữ. Bảng tone ở dưới. S5 đặt trên ảnh (tag có nền riêng, DS 5.3), không lặp trong card kết quả |
| `SeverityPill` | `ds/severity-pill.tsx` | Mức độ nguy hại (đã chuyển ở `disease_library`) |
| `ConfidenceMeter` | `ds/confidence-meter.tsx` | DS 7.16: cao 8, bo full, rãnh `bg-neutral`, phần đầy `bg-stripe-brand`, `role="meter"`. Cỡ `lg` (S5): nhãn "Độ tin cậy" bên trái, số `type-h4` bên phải, thanh ở dưới. Cỡ `sm` (danh sách lịch sử): số `type-body font-medium` bên phải thanh |
| `CoverImage` | `ds/cover-image.tsx` | Ảnh vuông S5. Lỗi hoặc hết hạn URL: minh hoạ `image-missing` (DS 5.3) |
| `EmptyState`, `ErrorState`, `Skeleton` | `ds/states/`, `ui/skeleton.tsx` | Minh hoạ theo DS 5.2 |
| `SaveToPlant` | `components/plants/save-to-plant.tsx` (`my_plants`) | Đặt trong hàng nút page header S5. Nút đổi sang Secondary Brand (DS2-10); phần còn lại để U2 `my_plants` |

**Dạng kết quả** (chữ Bảng 4.4; tone giữ ánh xạ OQ-40, đổi tên theo DS2-07):

| `resultType` | Chữ | Tone |
|---|---|---|
| `DISEASE` | "Phát hiện bệnh" | `danger` |
| `HEALTHY` | "Cây khoẻ mạnh" | `success` |
| `UNCERTAIN` | "Chưa xác định" | `warning` |

---

## S1. Chọn ảnh

- **Mục đích:** chọn loại cây (bắt buộc, OQ-05), chọn cách lấy ảnh, đọc hướng dẫn chụp (BR-01).
- **Bố cục desktop (≥ 1024, khuôn Tác vụ, DS 8):**
  - Page header: nút quay lại (về `/`), tiêu đề "Chẩn đoán". Không có hành động.
  - Lưới 12 cột, khoảng cách 24.
  - **Trái 8 cột**, hai card cách nhau 24:
    1. Card "Loại cây": hàng chip các loại cây (L1), chọn một. Lỗi hiện ngay dưới hàng chip, `type-footnote text-fg-danger`; khi có lỗi, viền các chip đổi `border-line-danger` (prop `invalid` của `FilterChipGroup`, thêm 27/11). Đang tải: 3 chip skeleton cao 32. Lỗi tải: câu lỗi và nút Secondary Gray S "Thử lại". Chẩn đoán từ hồ sơ cây: chỉ còn chip loại cây của cây đó, kèm dòng "Chẩn đoán cho cây {tên}" (`my_plants`) `type-footnote text-fg-subtlest` dưới tiêu đề.
    2. Card ảnh: `ImageDropzone` cao tối thiểu 320 (DS 7.17): minh hoạ `upload.png` 80, dòng "Kéo ảnh vào đây hoặc" ✎, nút Primary M "Tải ảnh lên" (BR-01), dòng "JPG, PNG, tối đa 10 MB" ✎ `type-footnote text-fg-subtlest`. Dưới khung, cách 16, căn giữa: nút Secondary Gray M "Chụp ảnh" (icon `Camera`) mở webcam (S2).
  - **Phải 4 cột:** card "Hướng dẫn chụp" ✎. 4 mục cách nhau 16, mỗi mục là icon 20 `text-icon-brand` trong ô tròn 40 nền `bg-brand-subtlest`, cạnh tiêu đề `type-body font-medium` và dòng mô tả `type-footnote text-fg-subtle` (DS 8). Tiêu đề: "Chụp một lá" ✎ (`Leaf`), "Ảnh rõ nét" ✎ (`Focus`), "Đủ sáng" ✎ (`SunMedium`), "Nền đơn giản" ✎ (`Image`). **Mô tả là chữ tạm** do Claude soạn (Dương bổ sung bản thật sau, ghi ở `docs/_shared/real_data_needed.md` C6), xem mục "Chữ Claude soạn".
- **Tablet (768–1023):** một cột: card "Loại cây", card ảnh (có dropzone), card hướng dẫn (4 mục chia 2 cột).
- **Mobile (< 768):** một cột, cách 16: card "Loại cây" (chip cuộn ngang), card hướng dẫn, nút Primary L "Chụp ảnh" rộng hết (DS2-15: trên điện thoại nút chính là chụp ảnh), nút Secondary Gray L "Tải ảnh lên" rộng hết, dòng lỗi. Không có dropzone. Có dock, nội dung chừa 88 ở đáy.
- **Hành động:**
  - Chọn tệp hợp lệ → nén (TD-17) → S3. Tệp sai → viền dropzone `border-line-danger`, câu dưới dropzone (mobile: dưới hai nút): "Chỉ hỗ trợ ảnh JPG, PNG, dung lượng tối đa 10 MB" (BR-04).
  - "Chụp ảnh" → S2.
  - Trong lúc đọc và nén ảnh: dropzone và các nút tạm khoá.
- **Trạng thái:** rỗng và đang tải trang: không áp dụng. Mất mạng: `OfflineBanner` chung của app; vẫn chọn và chỉnh ảnh được, chỉ không gửi được.

## S2. Máy ảnh

- **Mục đích:** chụp lá bằng camera, có khung ngắm vuông (BR-02).
- **Bố cục** (khuôn Chụp ảnh, giữ như bản cũ theo DS 6.6; giống nhau ở mọi bề rộng):
  - Lớp phủ toàn màn trên mọi lớp khác (`z-modal`), nền `surface-inverse`, video phủ kín. Không thấy sidebar, thanh trên, dock.
  - Góc trên trái: nút tròn 44 nền `surface`, icon `X` 24, `aria-label` và tooltip ✎ "Đóng máy ảnh". Giữa trên: "Chụp ảnh" `type-title text-fg-inverse`.
  - Giữa: khung ngắm vuông viền 2px trắng, bo 12 (bỏ bo 32 của bản cũ, DS 12), cạnh bằng 80% cạnh ngắn của màn. Dưới khung: ✎ "Đặt một lá vào giữa khung" `type-body text-fg-inverse`.
  - Dưới: nút chụp tròn trắng 64 có vòng viền (`aria-label` ✎ "Chụp"). Bên trái: nút tròn 48 nền `surface-inverse-hover`, icon `Upload` 20 `text-icon-inverse`, `aria-label` và tooltip "Tải ảnh lên", để chuyển nhanh sang chọn tệp.
  - Desktop (≥ 1024): khung video tối đa 720 × 720 bo 12 ở giữa, khung ngắm tối đa 576.
- **Hành động:** "Chụp" → lấy khung hình (`CameraSession.capture`), tắt camera → S3. Đóng hoặc phím Esc → S1.
- **Trạng thái:**

  | Trạng thái | Thể hiện | Câu |
  |---|---|---|
  | Đang mở camera | Nền tối, chữ `text-fg-inverse` thay câu dưới khung | ✎ "Đang mở máy ảnh…" |
  | Từ chối quyền (BR-05) | Card rộng tối đa 400 giữa màn (nền `surface`, bo 12, padding 24): icon `CameraOff` 24 trong ô tròn 64 nền `bg-neutral-subtlest` (kiểu dự phòng DS 5.2), câu, nút Primary L "Tải ảnh lên" và Secondary Gray L "Đóng" rộng hết | ✎ "Cần quyền máy ảnh để chụp lá. Hãy cho phép dùng máy ảnh trong cài đặt trình duyệt, hoặc chọn Tải ảnh lên." |
  | Không có camera, trình duyệt không hỗ trợ (BR-05) | Như trên | ✎ "Không mở được máy ảnh trên thiết bị này. Hãy chọn Tải ảnh lên." |

## S3. Chỉnh ảnh và chọn loại cây

- **Mục đích:** cắt vuông, xoay, chỉnh sáng và tương phản, hoặc chụp lại (BR-03); chọn loại cây (bắt buộc, US-04, OQ-05); gửi đi.
- **Bố cục desktop (≥ 1024, khuôn Tác vụ):** giữ lưới và vị trí của S1. Card "Loại cây" ở nguyên chỗ (bố cục không nhảy), card ảnh thay cho vùng tải ảnh, card "Hướng dẫn chụp" giữ ở cột phải.
  - **Card ảnh:**
    - Vùng ảnh vuông cạnh tối đa 448, căn giữa card (cả card và nút "Tiếp tục" nằm gọn trong màn 1440 × 960). Ảnh nằm dưới khung cắt vuông (cách mép 8%), phần ngoài khung phủ tối. Kéo để dịch ảnh, phím mũi tên dịch 5% khung. Focus bàn phím: `ring-focus-brand`.
    - Dưới ảnh, cách 16, là thanh công cụ (DS 8; `role="group"`, tên cho trình đọc màn hình ✎ "Chỉnh ảnh". Không dùng `role="toolbar"` vì vai trò này đòi di chuyển giữa các nút bằng phím mũi tên, mà ở đây chỉ có 2 nút dùng phím Tab): nút Tertiary Gray S "Xoay" (icon `RotateCw`, xoay 90° mỗi lần) bên trái, nút Tertiary Gray S "Chụp lại" (icon `Camera`, BR-03, về S1) bên phải.
    - Dưới thanh công cụ, cách 16, là 3 thanh trượt chia 3 cột: "Phóng to" ✎ (1×–3×), "Độ sáng" (50–150%), "Độ tương phản" (50–150%), mặc định 100%. Mỗi thanh có nhãn `type-body font-medium` bên trái, số `type-body text-fg-subtle` bên phải, thanh `input type="range"` cao 44 (vùng chạm).
    - Footer card (cách thân 24, căn phải): nút Primary M "Tiếp tục" (C4 bước 8).
- **Tablet (768–1023):** một cột như S1; 3 thanh trượt vẫn chia 3 cột.
- **Mobile (< 768):** một cột: card "Loại cây", card ảnh (vùng ảnh rộng hết, nút công cụ cỡ L, 3 thanh trượt xếp dọc, không có footer), card hướng dẫn. Nút Primary L "Tiếp tục" rộng hết, dính đáy ngay trên dock (cách đáy 84 + safe-area); nội dung chừa chỗ để nút không che.
- **Kiểm tra trước khi gửi:** chưa chọn loại cây thì báo dưới hàng chip và không gửi: ✎ "Vui lòng chọn loại cây" (OQ-05). Card "Loại cây" nằm trên ảnh, có thể đã cuộn khỏi màn, nên khi báo lỗi thì cuộn tới card và đưa focus vào chip đầu tiên (hành vi phụ ✎, Dương duyệt 26/11).
- **Xuất ảnh:**
  - Ảnh gốc là ảnh đã chọn hoặc chụp, đã nén (TD-17).
  - Ảnh đã chỉnh là vùng vuông sau khi xoay, áp độ sáng và tương phản bằng `canvas`, xuất JPEG, cạnh tối đa 1600.
  - Gửi cả hai lên D1 (BR-06).

## S4. Đang phân tích

- **Thể hiện:** giữ ảnh đã chỉnh trong card ảnh, không che ảnh (DS 8). Thanh công cụ, thanh trượt và footer được thay bằng khối trạng thái cách ảnh 16 (`aria-live="polite"`):
  - Thanh `Progress` chạy lặp (không hiện phần trăm giả), dưới là "Đang phân tích..." (C4 bước 8) `type-body font-medium`.
  - Quá 10 giây thì thêm ✎ "Vẫn đang phân tích, vui lòng chờ thêm một chút." `type-body text-fg-subtle` và nút Secondary Gray ✎ "Huỷ" (M; mobile L). Huỷ thì ngừng chờ, quay lại S3, giữ ảnh và lựa chọn.
  - Card "Loại cây" khoá (chip vô hiệu), vùng ảnh không kéo được. Mobile: không còn nút dính đáy.
- **Kết quả:** lỗi hiện bằng `Alert` tone `danger` ngay chỗ khối trạng thái, ảnh giữ nguyên, card "Loại cây" vẫn khoá. Hàng nút dưới alert, cách 16 (mobile: nút L rộng hết).

  | Tình huống | Thể hiện | Câu |
  |---|---|---|
  | Thành công | Chuyển sang S5 `/diagnose/result?id=` | — |
  | AI bận, quá 15 giây, lỗi nhãn (503, BR-10, BR-11) | Alert; Primary "Thử lại" (gửi lại cùng ảnh, TD-26), Secondary Gray "Chụp lại" | "Hệ thống đang bận, vui lòng thử lại sau" |
  | Mất kết nối khi tải ảnh (BR-08) | Như trên | "Không kết nối được máy chủ. Kiểm tra mạng và thử lại." (OQ-30) |
  | AI từ chối ảnh (422) | Alert; Primary "Chụp lại" | ✎ "Ảnh chưa phân tích được. Hãy chụp lại một lá rõ nét, đủ sáng." |
  | Ảnh sai định dạng hoặc quá lớn (400) | Alert; Primary "Chụp lại" | "Chỉ hỗ trợ ảnh JPG, PNG, dung lượng tối đa 10 MB" |
  | Loại cây không hợp lệ (400) | Về S3, mở khoá card "Loại cây", câu dưới hàng chip | ✎ "Vui lòng chọn loại cây" |

## S5. Kết quả

- **Mục đích:** hiện kết quả theo Bảng 4.4 (BR-15 → BR-21).
- **Bố cục desktop (≥ 1024, khuôn Chi tiết, DS 8):**
  - Page header: nút quay lại (về trang trước trong app; mở thẳng thì về `/diagnose`), tiêu đề ✎ "Kết quả chẩn đoán". Bên phải là hàng nút cách nhau 8, Primary đứng ngoài cùng bên phải (DS 6.5, DS2-10): Secondary Brand "Lưu vào cây trồng của tôi" (`my_plants`), Secondary Gray "Chẩn đoán lại" (chỉ `DISEASE`), Primary theo dạng kết quả (bảng dưới). Lượt đã gắn cây thì thay nút Secondary Brand bằng dòng "Đã lưu vào hồ sơ cây {tên}" có liên kết (`my_plants`).
  - Lưới 12 cột, khoảng cách 24, **7 + 5** (DS 6.4: ảnh + kết quả):
    - **Trái 7 cột, dính khi cuộn (cách đỉnh 80):** ảnh đã chỉnh, **khung vuông** bo 12 (Dương chốt 26/11: ảnh gửi đi luôn vuông nên không dùng 4:3 của DS 5.3). `ResultStatus` đặt ở góc dưới trái ảnh, cách mép 12. `alt` ✎ "Ảnh lá đã gửi chẩn đoán".
    - **Phải 5 cột:** card kết quả, các card nội dung, rồi lưu ý. Các khối cách nhau 24.
- **Tablet (768–1023):** một cột: ảnh vuông (tối đa 480, căn trái), card kết quả, card nội dung, lưu ý. Hàng nút ở page header như desktop.
- **Mobile (< 768):** một cột, cách 16: ảnh vuông rộng hết, card kết quả, card nội dung, lưu ý. Page header: các nút phụ xuống dòng dưới tiêu đề (DS 6.5); nút Primary L rộng hết dính đáy ngay trên dock (cách đáy 84 + safe-area), nội dung chừa chỗ.
- **Nội dung theo dạng kết quả:**

  | Khối | `DISEASE` (BR-15, 18, 19) | `HEALTHY` (BR-16) | `UNCERTAIN` (BR-17) |
  |---|---|---|---|
  | Card kết quả | Dòng ✎ "Có khả năng là" `type-body text-fg-subtle` (BR-20), tên bệnh `type-h3`. Dòng meta `type-footnote text-fg-subtlest`: loại cây · thời gian chẩn đoán (`HH:mm, dd/MM/yyyy`). `SeverityPill`. `ConfidenceMeter` cỡ `lg` với nhãn "Độ tin cậy" ✎. Mô tả ngắn của bệnh `type-body`. Mục ✎ "Các khả năng khác" (tiêu đề `type-body font-medium`): hạng 2–3, mỗi dòng tên (hoặc "Cây khoẻ mạnh") `type-body` bên trái, % `type-body font-medium` bên phải, không kẻ viền giữa các dòng. Không có thì ẩn mục | "Cây khoẻ mạnh" `type-h3`. Dòng meta. `ConfidenceMeter` "Độ tin cậy". Mục "Các khả năng khác" như cột `DISEASE` | "Chưa đủ chắc chắn để kết luận" `type-h3`. Dòng meta. Hướng dẫn chụp lại, danh sách chấm `type-body`: ✎ "Chụp gần lá hơn", "Chụp ở nơi đủ sáng", "Chỉ chụp một lá" (C4 12d) |
  | Card 2 | ✎ "Triệu chứng": tối đa 4 dòng đầu của `symptoms`, danh sách chấm | ✎ "Gợi ý chăm sóc phòng bệnh": `crop.careGuide`. Trống thì ẩn card | ✎ "Các khả năng để tham khảo": mọi dự đoán (tên + %) như mục "Các khả năng khác", cuối card có dòng ✎ "Chỉ để tham khảo, chưa phải kết luận." `type-footnote text-fg-subtlest`. Không đưa tên bệnh lên làm tiêu đề |
  | Card 3 | ✎ "Hướng xử lý": danh sách đánh số (DS 8), mỗi dòng của `treatment` là một mục: số trong ô tròn 24 nền `bg-neutral` `type-footnote font-medium`, chữ `type-body`; các mục cách nhau bằng đường liền `border-line-subtlest` | — | — |
  | Nút Primary | "Xem chi tiết bệnh" (C4 12e) → `/library/detail?id=` (chỉ khi `detailAvailable`) | ✎ "Chẩn đoán lại" → `/diagnose?cropId=` | "Chụp lại" (C4 12d) → `/diagnose?cropId=` |
  | Nút Secondary Gray | ✎ "Chẩn đoán lại" | — | — |

  Card nội dung có tiêu đề `CardTitle` (`type-title`). "Lưu vào cây trồng của tôi" (Secondary Brand) có ở cả 3 dạng.

- **Luôn có:** ✎ "Kết quả chỉ mang tính tham khảo." (BR-20) và ✎ "Kết quả đã được lưu vào Lịch sử tra cứu." (BR-14), `type-footnote text-fg-subtlest`, cuối cột phải.
- **Định dạng:** độ tin cậy là `xác suất × 100` làm tròn **xuống** đến số nguyên, kèm `%`, không cách (DS 9.2). Làm tròn xuống để lượt dưới ngưỡng (vd 0,895 với ngưỡng 0,9, BR-12) không hiện "90%" trùng số với lượt đạt ngưỡng (sửa 29/11 sau cross-check).
- **Dữ liệu:** vừa chẩn đoán xong thì dùng ngay kết quả của D1 (giữ trong bộ nhớ), không gọi lại. Mở lại hoặc tải lại trang thì gọi D2.
- **Trạng thái:** page header chỉ có nút quay lại và tiêu đề, không có hàng nút.

  | Trạng thái | Thể hiện | Câu |
  |---|---|---|
  | Đang tải (D2) | Skeleton đúng hình: ảnh vuông, card kết quả (tiêu đề, dòng meta, thanh), một card nội dung | — |
  | Không tìm thấy (404, id sai) | `EmptyState` trong card, minh hoạ `not-found.png` (như `disease_library` S3), nút Secondary Gray "Chẩn đoán" ✎ → `/diagnose` | "Không tìm thấy dữ liệu" (OQ-29) |
  | Lỗi khác | `ErrorState`, nút "Thử lại" | `message` của lỗi |
  | Mất mạng | `OfflineBanner` | "Đang ngoại tuyến." |

## Luồng màn hình

```
Dock "Chẩn đoán" / trang bệnh "Chẩn đoán cây của bạn" (?cropId) / hồ sơ cây (?plantId) ──► S1 /diagnose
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
- **S1, mô tả hướng dẫn chụp (chữ tạm, 26/11; Dương thay sau, `real_data_needed.md` C6):** "Chỉ để một lá trong khung, lá chiếm phần lớn ảnh." · "Giữ máy yên và lấy nét vào chỗ bị bệnh." · "Chụp nơi có ánh sáng tự nhiên, tránh bóng đổ." · "Đặt lá trên nền trơn, ít chi tiết."
- **S2:** "Đóng máy ảnh" · "Đặt một lá vào giữa khung" · "Chụp" · "Đang mở máy ảnh…" · "Cần quyền máy ảnh để chụp lá. Hãy cho phép dùng máy ảnh trong cài đặt trình duyệt, hoặc chọn Tải ảnh lên." · "Không mở được máy ảnh trên thiết bị này. Hãy chọn Tải ảnh lên."
- **S3:** "Chỉnh ảnh" · "Phóng to" · "Vui lòng chọn loại cây"
- **S4:** "Vẫn đang phân tích, vui lòng chờ thêm một chút." · "Huỷ" · "Ảnh chưa phân tích được. Hãy chụp lại một lá rõ nét, đủ sáng."
- **S5:** "Kết quả chẩn đoán" · "Có khả năng là" · "Độ tin cậy" · "Triệu chứng" · "Hướng xử lý" · "Các khả năng khác" · "Gợi ý chăm sóc phòng bệnh" · "Các khả năng để tham khảo" · "Chỉ để tham khảo, chưa phải kết luận." · "Chụp gần lá hơn" · "Chụp ở nơi đủ sáng" · "Chỉ chụp một lá" · "Chẩn đoán lại" · "Kết quả chỉ mang tính tham khảo." · "Kết quả đã được lưu vào Lịch sử tra cứu." · nút "Chẩn đoán" khi không tìm thấy
- **Tông màu dạng kết quả** (OQ-40; tên tone theo DS2-07): "Phát hiện bệnh" `danger`, "Cây khoẻ mạnh" `success`, "Chưa xác định" `warning`
- **Thông báo gửi ADMIN** (BR-11): xem `api_diagnosis.md` D1

## Ghi chú khi code

- Khối kết quả S5 (`components/diagnosis/result-cards.tsx`) dùng chung với `history` S2. Đổi giao diện ở đây thì chi tiết lịch sử đổi theo; phần còn lại của `history` S2 (ảnh gốc/ảnh đã chỉnh, info row) làm ở U2 `history`.
- Code: `frontend/components/diagnosis/` (`diagnose-flow.tsx` điều khiển S1 → S4, `pick-photo.tsx`, `crop-picker.tsx`, `camera-view.tsx`, `image-editor.tsx`, `analysis-status.tsx`, `diagnosis-result-view.tsx`, `result-cards.tsx`), `components/ds/` (`image-dropzone.tsx`, `confidence-meter.tsx`, `result-status.tsx`), chữ ở `lib/diagnosis/text.ts`.
- S3 vùng ảnh: ngoài kéo bằng chuột hoặc tay, dùng được phím mũi tên (mỗi lần 5% khung). Xoay thì vùng cắt về giữa ảnh. Ảnh xem trước dùng bộ lọc CSS; ảnh gửi đi tự tính độ sáng, tương phản theo cùng công thức (chạy được trên Safari cũ).
- S4: thanh tiến trình chạy bằng `transform` (`animate-progress` trong `app/globals.css`), đứng yên khi bật giảm chuyển động.
- S5 `DISEASE`: bệnh không mở được trang chi tiết (`detailAvailable = false`) thì không có nút Primary, chỉ còn "Chẩn đoán lại" (Secondary Gray) và "Lưu vào cây trồng của tôi".
- Nhãn chỉ cho trình đọc màn hình (chờ Dương xem, ghi ở OQ-40): "Vùng ảnh. Kéo hoặc dùng phím mũi tên để dịch ảnh", "Ảnh lá đã gửi chẩn đoán".

## Checklist (DS mục 11)

Áp cho S1 → S5:

- Chỉ dùng token Semantic.
- Tối đa 1 nút Primary mỗi màn: S1 desktop là "Tải ảnh lên", mobile là "Chụp ảnh"; S2 chỉ có Primary ở card lỗi quyền; S3 là "Tiếp tục"; S4 là "Thử lại" hoặc "Chụp lại" khi lỗi; S5 theo dạng kết quả.
- Card viền mảnh, không bóng ở trạng thái nghỉ.
- Dạng kết quả và mức độ nguy hại có cả màu lẫn chữ.
- Icon button có `aria-label` và tooltip; thanh trượt dùng được bằng bàn phím; focus nhìn thấy được.
- Có đủ loading, rỗng (không tìm thấy), lỗi, mất mạng.
- Giảm chuyển động: thanh tiến trình đứng yên.
- Không vỡ ở 1440, 1280, 1024, 768, 390, 360 (hàng chip cuộn ngang).
- Nút dính đáy (S3 "Tiếp tục", S5 Primary) không bị dock che; S2 không có dock.
- Chụp 1440 và 390 vào `docs/diagnosis/evidence/ui-v2/`.

## Quyết định khi chuyển sang DS v2 (Dương chốt 26/11)

1. **Card "Loại cây"** chuyển lên S1, nằm cố định đầu cột trái từ S1 tới S4. Vẫn chỉ kiểm tra khi bấm "Tiếp tục".
2. **Công cụ S3:** hàng nút Tertiary Gray S chỉ có "Xoay" và "Chụp lại"; 3 thanh trượt luôn hiện dưới hàng nút.
3. **"Tiếp tục"** ở footer card ảnh (mobile: dính đáy trên dock).
4. **Ảnh S5:** khung vuông ở mọi bề rộng, không dùng 4:3.
5. **Không thêm "bấm để phóng to"** ảnh S5 ở đợt này.
6. **Tag dạng kết quả** đặt trên ảnh, không lặp trong card kết quả (tránh "Cây khoẻ mạnh" hai lần).
7. **Mô tả hướng dẫn chụp:** dùng chữ tạm, Dương bổ sung bản thật sau (`real_data_needed.md` C6).
8. **Lỗi "Vui lòng chọn loại cây"** cuộn tới card "Loại cây" và focus vào chip đầu.
9. **`SaveToPlant`** (`my_plants`): được đổi nút sang Secondary Brand trong U2 này.
