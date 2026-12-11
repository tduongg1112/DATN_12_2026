# Design — Chẩn đoán bệnh qua hình ảnh (`diagnosis`)

> **Trạng thái:** REVIEWED (build-first 22/11, review lại ở giai đoạn test). **Bố cục và thành phần cập nhật theo design system web v2 ngày 26/11 (U2), Dương duyệt cùng ngày.** Danh sách màn, câu chữ và hành vi không đổi.
> **v2.1 (30/11, DS2-20 → DS2-29, P1 → P5):** S1 đánh số hai bước (không khoá bước 2, DS2-26 phương án b, nên **hành vi không đổi**, specs không đổi); S5 chuyển nút vào card kết quả và bố trí lại cột (DS2-24). Làm ở phiên R2a. Các mục ghi "v2.1" thay mô tả v2 tương ứng.
> **v4 "Leafy" (11/12, bản chốt cuối; Figma U2, U2b, U2c, U2d, U3, U3b, U3c, M2, M2b, M2c, M2d, M3):** bố cục, màu, chữ, bo góc và kiểu nút theo `design_system/web/DESIGN_SYSTEM_WEB.md` (mục 7, 8) và khung Figma ở `docs/ui_v4_migration.md` mục 3; **phần này thắng mọi mô tả bố cục, màu, cỡ chữ, tên lớp ở dưới, kể cả mục "Cập nhật v3"**. Câu chữ, dữ liệu, trạng thái, hành vi và quyết định nghiệp vụ trong file giữ nguyên. Tên sản phẩm nay là Leafy. Các đường dẫn `docs/ui_v3/…`, `docs/ui_v3_migration.md`, `docs/ui_v2_migration.md`, `design_system/web/review_v2.1/…` nhắc ở dưới là hồ sơ các đợt cũ, đã xoá khỏi repo 11/12 (còn trong lịch sử git; mã DS2-xx, DS3-xx tra ở `docs/ui_v4_migration.md` mục 6).
>
> **v3 "Mầm" (10/12, V2 của `docs/ui_v3_migration.md`; Figma U2, U2b, U2c, U2d, U3, U3b, U3c, M2, M2b, M2d, M3):** bố cục đổi theo mục "Cập nhật v3" ở cuối file; **mục đó thắng các mô tả bố cục ở trên**. Câu chữ, dữ liệu, luồng và hành vi không đổi; chỉ vị trí nút ở S5 đổi theo DS3-07. **Chữ theo DS3-13 (10/12):** Google Sans Flex, độ đậm 400 / 500 / 600; tên lớp trong file đã đổi theo bảng quy đổi ở `docs/ui_v3_migration.md` mục 7.7, trừ các ghi chú lịch sử "(v2…)", "(bản 2.1…)".
> **Theo:** `design_system/web/DESIGN_SYSTEM_WEB.md` (gọi tắt DS; quyết định ở DS mục 13 thắng các mục khác). **Nơi đặt (DS2-05):** `design_system/screens/diagnosis.md`. Nguồn nghiệp vụ: `docs/diagnosis/specs_diagnosis.md` v0.3. API: `docs/diagnosis/api_diagnosis.md`.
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
| `PageHeader` | `ds/page-header.tsx` | S1 → S4: nút quay lại (về `/`) + "Chẩn đoán" + mô tả. S5: nút quay lại + "Kết quả chẩn đoán" + mô tả "Tra cứu lúc …"; **v2.1 không có hàng nút** (DS2-24 thay DS2-10) |
| `Card`, `CardHeader`, `CardTitle` | `ui/card.tsx` | Bo 12, padding 24 (mobile 16). **v2.1:** viền `border-line-card`, bóng `shadow-card`; tiêu đề card L2 `type-section` (card đứng riêng) hoặc L3 `type-subsection` (card trong nhóm). v2: viền `border-line-subtlest`, không bóng, tiêu đề `type-title` |
| `FilterChipGroup` | `ds/filter-chip.tsx` | Card "Loại cây": chip chọn một (DS 7.7; v2.1 cỡ lựa chọn 40, đang chọn tô `bg-chip-selected` có dấu tích), `aria-pressed`, mobile cuộn ngang. **Thêm prop `disabled`** để khoá hàng chip khi đang phân tích hoặc đang báo lỗi |
| `ImageDropzone` | `ds/image-dropzone.tsx` | Vùng tải ảnh DS 7.17. Kiểm tra JPG/PNG ≤ 10 MB ngay ở client (`lib/device`) |
| `CameraView` | `components/diagnosis/` | S2. Camera chỉ gọi qua `lib/device` |
| `ImageEditor`, `EditTools` | `components/diagnosis/` | S3: vùng ảnh vuông, thanh công cụ và thanh trượt dưới ảnh |
| Thanh trượt | `components/diagnosis/image-editor.tsx` | DS chưa có slider. Giữ `input type="range"` của trình duyệt (dùng được bằng bàn phím), màu theo token `control-on` |
| `Progress` | `ds/progress.tsx` | S4: thanh tiến trình DS 7.15, cao 4, đoạn 30% chạy lặp, không hiện phần trăm. Đứng yên khi bật giảm chuyển động |
| `Alert` | `ds/alert.tsx` | S4 lỗi: alert trong trang tone `danger` (DS 7.12) |
| `ResultStatus` | `ds/result-status.tsx` | Dạng kết quả bằng `StatusTag` (DS 7.6), cả màu lẫn chữ. Bảng tone ở dưới. **v2.1:** S5 không đặt tag trên ảnh nữa; dạng kết quả hiện ở dải đầu card kết quả (P3), cùng tone và chữ |
| `SeverityPill` | `ds/severity-pill.tsx` | Mức độ nguy hại (đã chuyển ở `disease_library`) |
| `ConfidenceMeter` | `ds/confidence-meter.tsx` | DS 7.16: cao 8, bo full, rãnh `bg-neutral`, phần đầy `bg-stripe-brand`, `role="meter"`. Cỡ `lg` (S5): nhãn "Độ tin cậy" bên trái, số `type-h4` bên phải, thanh ở dưới. Cỡ `sm` (danh sách lịch sử): số `type-body font-medium` bên phải thanh |
| `CoverImage` | `ds/cover-image.tsx` | Ảnh vuông S5. Lỗi hoặc hết hạn URL: minh hoạ `image-missing` (DS 5.3) |
| `EmptyState`, `ErrorState`, `Skeleton` | `ds/states/`, `ui/skeleton.tsx` | Minh hoạ theo DS 5.2 |
| `SaveToPlant` | `components/plants/save-to-plant.tsx` (`my_plants`) | Secondary Brand (DS2-10). **v2.1:** nằm trong hàng nút cuối card kết quả (DS2-24, P4) |

**Dạng kết quả** (chữ Bảng 4.4; tone giữ ánh xạ OQ-40, đổi tên theo DS2-07):

| `resultType` | Chữ | Tone |
|---|---|---|
| `DISEASE` | "Phát hiện bệnh" | `danger` |
| `HEALTHY` | "Cây khoẻ mạnh" | `success` |
| `UNCERTAIN` | "Chưa xác định" | `warning` |

---

## S1. Chọn ảnh

- **Mục đích:** chọn loại cây (bắt buộc, OQ-05), chọn cách lấy ảnh, đọc hướng dẫn chụp (BR-01).
- **Bố cục desktop (≥ 1024, khuôn Tác vụ, DS 8 bản 2.1; đổi 30/11, làm ở R2a; hình `design_system/web/review_v2.1/mockups/03-chan-doan.png`):**
  - Page header: nút quay lại (về `/`), tiêu đề L1 "Chẩn đoán", mô tả ✎ "Làm lần lượt hai bước dưới đây để nhận kết quả." Không có hành động.
  - Lưới 12 cột, khoảng cách 24.
  - **Trái 8 cột: hai bước đánh số**, hai card cách nhau 24. Ô số tròn 36, nền `surface-inverse`, chữ `text-fg-inverse` weight 600.
    1. **Card bước 1 "Loại cây"** (tiêu đề L2, câu đã chốt; hình mẫu ghi "Chọn loại cây", không dùng): header gồm ô số "1", tiêu đề và tag `danger` bo 6 ✎ "Bắt buộc"; mô tả ✎ "Chọn đúng loại cây giúp mô hình nhận diện chính xác hơn." `type-body text-fg-subtle` (căn cứ OQ-05). Hàng chip lựa chọn cao 40 (DS 7.7), lùi vào thẳng hàng tiêu đề (lề trái 52), chọn một (L1).
       - **Chưa chọn:** card nổi bật kiểu B (DS 7.8: viền `border-chip-selected` 1.5 px + vòng `shadow-card-highlight`).
       - **Đã chọn:** ô số thành dấu tích `Check` 20 trên nền `bg-chip-selected`; card về viền thường; góc phải header ✎ "Đã chọn: {tên}" (`type-body text-fg-subtle`, tên `font-semibold text-fg`).
       - Như v2: lỗi dưới hàng chip `type-footnote text-fg-danger`, viền chip `border-line-danger` (prop `invalid`); đang tải là 3 chip skeleton cao 40; lỗi tải là câu lỗi và nút Secondary Gray S "Thử lại"; chẩn đoán từ hồ sơ cây chỉ còn chip loại cây của cây đó, kèm dòng "Chẩn đoán cho cây {tên}" (`my_plants`) dưới tiêu đề.
       - `?cropId=` (trang bệnh, trang chủ) và `?plantId=` (hồ sơ cây) chọn sẵn loại cây, bước 1 ở trạng thái "đã chọn" ngay khi mở.
    2. **Card bước 2** ✎ "Tải ảnh lá cây" (ô số "2", tiêu đề L2, mô tả "JPG, PNG, tối đa 10 MB" ✎ `type-body text-fg-subtle` dưới tiêu đề): `ImageDropzone` theo DS 7.17 bản 2.1, cao tối thiểu 320: minh hoạ `upload.png` 80 (giữ như v2, Dương chốt 1/12), dòng "Kéo ảnh vào đây hoặc" ✎, nút Primary L "Tải ảnh lên" (BR-01) và Secondary Gray L "Chụp ảnh" (icon `Camera`, mở S2) nằm trong khung.
       - **Không khoá khi chưa chọn loại cây** (DS2-26, phương án b, Dương chốt 30/11): vẫn chỉ kiểm tra loại cây khi bấm "Tiếp tục" ở S3 (quyết định 1 bên dưới, C4 UC02 bước 7). Phần khoá bước 2 trong hình 03 không áp dụng.
  - **Phải 4 cột:** card "Hướng dẫn chụp" ✎ (tiêu đề L2), mô tả ✎ "Ảnh tốt giúp kết quả chính xác hơn." `type-body text-fg-subtle`, rồi đường chia `border-subtlest`. 4 mục cách nhau 20, mỗi mục: icon 20 `text-icon-brand` trong ô tròn 40 nền `bg-brand-subtle`, tiêu đề L3 `type-subsection`, mô tả `type-body text-fg-subtle`. Tiêu đề: "Chụp một lá" ✎ (`Leaf`), "Ảnh rõ nét" ✎ (`Focus`), "Đủ sáng" ✎ (`SunMedium`), "Nền đơn giản" ✎ (`Image`). **Mô tả là chữ tạm** do Claude soạn (Dương bổ sung bản thật sau, `docs/_shared/real_data_needed.md` C6).
- **Tablet (768–1023):** một cột: card "Loại cây", card ảnh (có dropzone), card hướng dẫn (4 mục chia 2 cột).
- **Mobile (< 768):** một cột, cách 16: card bước 1 "Loại cây" (có ô số; chip cỡ 40 cuộn ngang), card hướng dẫn, nút Primary L "Chụp ảnh" rộng hết (DS2-15: trên điện thoại nút chính là chụp ảnh), nút Secondary Gray L "Tải ảnh lên" rộng hết, dòng lỗi. Không có dropzone. Có dock, nội dung chừa 88 ở đáy.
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
- **Bố cục desktop (≥ 1024, khuôn Tác vụ):** giữ lưới và vị trí của S1. Card bước 1 "Loại cây" ở nguyên chỗ (bố cục không nhảy), card bước 2 giữ ô số và tiêu đề nhưng vùng tải ảnh được thay bằng trình chỉnh ảnh dưới đây, card "Hướng dẫn chụp" giữ ở cột phải. v2.1: chỉ áp thang chữ, card và chip mới.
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
- **Bố cục desktop (≥ 1024, khuôn Chi tiết, DS 8 bản 2.1; đổi 30/11 theo DS2-24, P1 → P5; làm ở R2a; hình `design_system/web/review_v2.1/mockups/04-chi-tiet-tra-cuu.png`):** dùng chung `ResultCards` với `history` S2.
  - Thanh trên: breadcrumb "Chẩn đoán › Kết quả chẩn đoán".
  - Page header: nút quay lại (về trang trước trong app; mở thẳng thì về `/diagnose`), tiêu đề L1 ✎ "Kết quả chẩn đoán", mô tả ✎ "Tra cứu lúc {HH:mm, dd/MM/yyyy}". **Không có nút** (DS2-24, thay DS2-10).
  - Lưới 12 cột, khoảng cách 24, **7 + 5**:
    - **Trái 7 cột:** card ảnh (padding 16): ảnh đã chỉnh **khung vuông** bo 8 (P1, giữ quyết định 4), `alt` ✎ "Ảnh lá đã gửi chẩn đoán". **Không** đặt `ResultStatus` trên ảnh (dạng kết quả nằm ở dải đầu card kết quả, P3) và **không** có gợi ý phóng to (P2). Dưới card ảnh, cách 24, là các card đọc dài của dạng kết quả (bảng dưới), tiêu đề L2, nội dung `type-body-lg`.
    - **Phải 5 cột:** card kết quả, card các khả năng, card ✎ "Thông tin lượt tra cứu", lưu ý; các khối cách nhau 24. Cả cột dính khi cuộn (cách thanh trên 24) **chỉ khi vừa khung nhìn**; cao hơn (vd lượt `DISEASE` ở 1440 × 960 cao khoảng 1.070) thì cuộn cùng trang (DS 6.5, Dương chốt 30/11).
      1. **Card kết quả**, card nổi bật kiểu A (DS 7.8): dải đầu cao 48 theo tone của dạng kết quả (`danger` / `success` / `warning`), gồm icon 20 (`CircleAlert`, `CircleCheck`, `CircleHelp`), chữ của `ResultStatus` weight 600, bên phải ✎ "Kết quả chẩn đoán" `type-body text-fg-subtlest`. `HEALTHY` vì vậy hiện "Cây khoẻ mạnh" ở cả dải đầu lẫn tiêu đề (P3 chấp nhận). Thân padding 24, các phần cách nhau 20; cuối thân là đường chia rồi hàng nút (bảng "Nút" dưới).
      2. **Card các khả năng** (tiêu đề L3): mỗi dòng tên (hoặc "Cây khoẻ mạnh") `type-body` bên trái, % `type-body font-semibold` bên phải, thanh mảnh cao 6 bên dưới (DS 7.16). Không có thì ẩn card.
      3. **Card ✎ "Thông tin lượt tra cứu"** (tiêu đề L3, info row DS 7.9 bản 2.1): "Loại cây", "Tên cây" (chỉ khi lượt đã gắn cây; giữ nhãn Bảng 4.6, P5), "Thời gian tra cứu" (`dd/MM/yyyy HH:mm`), với `DISEASE` thêm "Nhóm tác nhân".
      4. **Lưu ý** `type-footnote text-fg-subtlest`: "Kết quả chỉ mang tính tham khảo." (BR-20) và "Kết quả đã được lưu vào Lịch sử tra cứu." (BR-14; chỉ ở S5, không có ở `history` S2).
- **Tablet (768–1023):** một cột: card ảnh (ảnh vuông tối đa 480, căn trái), card kết quả (có hàng nút), card các khả năng, card đọc dài, card thông tin, lưu ý.
- **Mobile (< 768):** một cột, cách 16, cùng thứ tự tablet, ảnh rộng hết. Nút Primary L rộng hết dính đáy ngay trên dock (cách đáy 84 + safe-area), không lặp trong card; các nút phụ nằm trong card kết quả; nội dung chừa chỗ.
- *(Bố cục v2, thay bởi đoạn trên: page header có hàng nút; ảnh vuông dính bên trái có `ResultStatus` ở góc; cột phải gồm card kết quả, các card nội dung và lưu ý.)*
- **Nội dung theo dạng kết quả (v2.1):**

  | Khối | `DISEASE` (BR-15, 18, 19) | `HEALTHY` (BR-16) | `UNCERTAIN` (BR-17) |
  |---|---|---|---|
  | Thân card kết quả (cột phải) | ✎ "Có khả năng là" `type-body text-fg-subtle` (BR-20); tên bệnh `type-h2 font-semibold`; hàng tag: loại cây (tag trung tính) + `SeverityPill`; hộp độ tin cậy (DS 7.16: nhãn "Độ tin cậy" ✎, số `type-h3 font-semibold`, thanh); mô tả ngắn của bệnh `type-body-lg` | "Cây khoẻ mạnh" `type-h2 font-semibold`; tag loại cây; hộp độ tin cậy | "Chưa đủ chắc chắn để kết luận" `type-h2 font-semibold`; tag loại cây; hướng dẫn chụp lại, danh sách chấm `type-body-lg`: ✎ "Chụp gần lá hơn", "Chụp ở nơi đủ sáng", "Chỉ chụp một lá" (C4 12d) |
  | Card các khả năng (cột phải, L3) | ✎ "Các khả năng khác": hạng 2–3 | ✎ "Các khả năng khác": hạng 2–3 | ✎ "Các khả năng để tham khảo": mọi dự đoán, cuối card dòng ✎ "Chỉ để tham khảo, chưa phải kết luận." `type-footnote text-fg-subtlest`. Không đưa tên bệnh lên làm tiêu đề |
  | Card đọc dài (cột trái, L2) | ✎ "Triệu chứng": tối đa 4 dòng đầu của `symptoms`, danh sách chấm `type-body-lg`. ✎ "Hướng xử lý": danh sách đánh số, mỗi dòng của `treatment` là một mục, số trong ô tròn 28 nền `bg-neutral`, chữ `type-body-lg`, các mục cách nhau 16 | ✎ "Gợi ý chăm sóc phòng bệnh": `crop.careGuide`, `type-body-lg`. Trống thì ẩn card | — |

  **Nút** (cuối card kết quả, sau đường chia; P4, Dương chốt 30/11). Hàng phụ dùng Secondary Brand ✎ "Lưu vào cây trồng" (bản rút gọn của "Lưu vào cây trồng của tôi" khi nút chỉ rộng nửa card; rộng hết thì dùng câu đầy đủ):

  | Dạng | Primary L rộng hết | Hàng dưới |
  |---|---|---|
  | `DISEASE` | "Xem chi tiết bệnh" (C4 12e) → `/library/detail?id=` (chỉ khi `detailAvailable`; không có thì bỏ nút này) | Secondary Brand "Lưu vào cây trồng" + Secondary Gray ✎ "Chẩn đoán lại" → `/diagnose?cropId=`, chia đôi |
  | `HEALTHY` | ✎ "Chẩn đoán lại" → `/diagnose?cropId=` | Secondary Brand "Lưu vào cây trồng của tôi", rộng hết |
  | `UNCERTAIN` | "Chụp lại" (C4 12d) → `/diagnose?cropId=` | Secondary Brand "Lưu vào cây trồng của tôi", rộng hết |

  Lượt đã gắn cây: thay nút Secondary Brand bằng dòng "Đã lưu vào hồ sơ cây {tên}" có liên kết (`my_plants`). Dưới 768: Primary dính đáy, không lặp trong card.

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
- **v2.1 (Dương duyệt 30/11 theo đề xuất review v2.1 mục 7):** "Làm lần lượt hai bước dưới đây để nhận kết quả." · "Bắt buộc" · "Chọn đúng loại cây giúp mô hình nhận diện chính xác hơn." · "Đã chọn: {tên}" · "Tải ảnh lá cây" · "Ảnh tốt giúp kết quả chính xác hơn." · "Tra cứu lúc {HH:mm, dd/MM/yyyy}" · "Kết quả chẩn đoán" (dải đầu) · "Thông tin lượt tra cứu" · "Lưu vào cây trồng" (bản rút gọn). **Không dùng** (theo quyết định): vế "Bạn cần chọn trước khi tải ảnh." và "Chọn loại cây ở bước 1 để tải ảnh lên" (DS2-26 b, không khoá), "Bấm vào ảnh để phóng to" (P2), "Cây trồng đã gắn", "Chưa gắn" (P5)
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
- **R2a, bản 2.1 (30/11):**
  - Khung bước đánh số: `components/diagnosis/step-card.tsx` (`StepLayout`, `RequiredTag`), dùng ở card bước 1 (`crop-picker.tsx`), card bước 2 ở S1 (`pick-photo.tsx`) và card ảnh ở S3, S4 (`diagnose-flow.tsx`). Thân bước thẳng hàng tiêu đề từ 768 (lưới 36 + 16), dưới 768 rộng hết.
  - Dòng "Chẩn đoán cho cây {tên}" (chẩn đoán từ hồ sơ cây) nằm dưới câu mô tả của bước 1.
  - `ds/image-dropzone.tsx` bản 2.1: thêm `browseIcon`, `secondaryAction` (nút "Chụp ảnh" trong khung, chặn mở hộp chọn tệp), `hint` thành tuỳ chọn; giữ minh hoạ `upload.png` 80 (Dương chốt 1/12, sau khi xem bản icon trong ô tròn 56).
  - S5 và `history` S2 dùng chung `ResultDetail` trong `result-cards.tsx`: hai cột dùng `display: contents` + `order` dưới 1024; cột phải đo chiều cao (`useElementSize`) và chỉ dính khi vừa khung nhìn (thanh trên 64 + cách 24 + chừa 24). Hai nút phụ chia đôi khi khung nút rộng từ 384 (`@container`), hẹp hơn thì xếp dọc (vd ở 1280 khi sidebar mở).
  - `ConfidenceMeter` cỡ `lg` là hộp phụ trong card; số làm tròn xuống như `formatPercent` (trước đó làm tròn thường, lệch 1% với danh sách).
  - `NumberedList` (ô số 28, `type-body-lg`, cách nhau 16, không kẻ đường) dùng chung với "Bệnh đang mắc" ở `my_plants` S3 nên màn đó đổi theo.
  - `SaveToPlant` thêm `label`, `size`, `className` cho hàng nút của card kết quả.

## Checklist (DS mục 11)

Áp cho S1 → S5:

- Chỉ dùng token Semantic.
- Tối đa 1 nút Primary mỗi màn: S1 desktop là "Tải ảnh lên", mobile là "Chụp ảnh"; S2 chỉ có Primary ở card lỗi quyền; S3 là "Tiếp tục"; S4 là "Thử lại" hoặc "Chụp lại" khi lỗi; S5 theo dạng kết quả.
- Card theo DS 7.8 bản 2.1: viền `border-line-card`, bóng `shadow-card` khi nghỉ (DS2-23; v2: viền mảnh, không bóng).
- Dạng kết quả và mức độ nguy hại có cả màu lẫn chữ.
- Icon button có `aria-label` và tooltip; thanh trượt dùng được bằng bàn phím; focus nhìn thấy được.
- Có đủ loading, rỗng (không tìm thấy), lỗi, mất mạng.
- Giảm chuyển động: thanh tiến trình đứng yên.
- Không vỡ ở 1440, 1280, 1024, 768, 390, 360 (hàng chip cuộn ngang).
- Nút dính đáy (S3 "Tiếp tục", S5 Primary) không bị dock che; S2 không có dock.
- Chụp 1440 và 390 vào `docs/diagnosis/evidence/ui-v2/`.

## Quyết định khi chuyển sang DS v2 (Dương chốt 26/11)

1. **Card "Loại cây"** chuyển lên S1, nằm cố định đầu cột trái từ S1 tới S4. Vẫn chỉ kiểm tra khi bấm "Tiếp tục". *(Giữ ở v2.1: DS2-26 phương án b, chỉ thêm số bước.)*
2. **Công cụ S3:** hàng nút Tertiary Gray S chỉ có "Xoay" và "Chụp lại"; 3 thanh trượt luôn hiện dưới hàng nút.
3. **"Tiếp tục"** ở footer card ảnh (mobile: dính đáy trên dock).
4. **Ảnh S5:** khung vuông ở mọi bề rộng, không dùng 4:3. *(Giữ ở v2.1, P1.)*
5. **Không thêm "bấm để phóng to"** ảnh S5 ở đợt này. *(Giữ ở v2.1, P2.)*
6. ~~**Tag dạng kết quả** đặt trên ảnh, không lặp trong card kết quả (tránh "Cây khoẻ mạnh" hai lần).~~ **Thay bởi P3 (30/11):** dạng kết quả ở dải đầu card kết quả, bỏ tag trên ảnh; chấp nhận "Cây khoẻ mạnh" hai lần.
7. **Mô tả hướng dẫn chụp:** dùng chữ tạm, Dương bổ sung bản thật sau (`real_data_needed.md` C6).
8. **Lỗi "Vui lòng chọn loại cây"** cuộn tới card "Loại cây" và focus vào chip đầu.
9. **`SaveToPlant`** (`my_plants`): được đổi nút sang Secondary Brand trong U2 này.

## Quyết định đợt v2.1 (Dương chốt 30/11)

- **DS2-24:** S5 không có nút ở page header; nút nằm cuối card kết quả theo dạng kết quả (P4). Thay DS2-10 (hàng nút ở page header).
- **DS2-26, phương án b:** S1 đánh số hai bước, bước 1 là card nổi bật khi chưa chọn; bước 2 **không khoá**. Giữ thứ tự C4 UC02 (chọn loại cây ở bước 7) và quyết định 1; specs không đổi.
- **P1, P2:** ảnh vuông, không phóng to (giữ quyết định 4, 5). **P3:** thay quyết định 6. **P5:** card "Thông tin lượt tra cứu" dùng nhãn "Tên cây" (Bảng 4.6).

## Cập nhật v3 (10/12, thắng các mô tả bố cục ở trên)

Khung Figma: S1 U2 / M2, S3 U2b / M2b, S4 U2c / M2c, S2 U2d / M2d, S5 U3 (`DISEASE`), U3b (`HEALTHY`), U3c (`UNCERTAIN`) / M3. Ảnh chụp ở `docs/ui_v3/diagnosis/`.

### S1 → S4 (`/diagnose`)

- **Lưới:** từ 1024 hai cột tỉ lệ 1 : 0,44 (772 + 340 ở 1440), cách 16 (thay lưới 8 + 4 cách 24). Cột trái: card "Loại cây" rồi card bước 2; cột phải: card "Hướng dẫn chụp" **cao hết cột**. Dưới 1024 một cột theo thứ tự loại cây → bước 2 → hướng dẫn (bản 2.1 đặt hướng dẫn trước hai nút trên mobile).
- **Khung bước (`StepLayout`):** ô số 36 cách tiêu đề 12; mô tả thẳng hàng tiêu đề từ 768, dưới 768 rộng hết card; **thân bước rộng hết card ở mọi bề rộng** (bản 2.1 lùi thân thẳng hàng tiêu đề). Ô số bước đã xong: dấu tích trên nền `bg-highlight`.
- **Bước 1 "Loại cây":** vẫn là hàng chip lựa chọn 40 (chip đang chọn nền tối, DS 7.7 v3), **xuống dòng ở mọi bề rộng** (dưới 768 không cuộn ngang nữa, để thấy đủ 7 loại như M2). Chưa chọn: card viền olive (`Card highlight`). "Đã chọn: {tên}" ở góc phải từ 768; dưới 768 nằm dưới hàng chip. Bản vẽ dùng ô ảnh cho từng loại cây, nhưng L1 `GET /crops` không trả ảnh nên **giữ chip** (`docs/ui_v3_migration.md` 7.2).
- **Bước 2, chưa có ảnh:**
  - Từ 768: mô tả "JPG, PNG, tối đa 10 MB" dưới tiêu đề; vùng tải ảnh DS 7.17 rộng hết card, bo 20, chữ "Kéo ảnh vào đây hoặc" `type-body text-fg-subtle`, nút Primary L "Tải ảnh lên" và **Tertiary Gray** L "Chụp ảnh" (trắng có viền). Giữ minh hoạ `upload.png` (Dương chốt 1/12) thay ô tròn có icon của bản vẽ.
  - Dưới 768 (M2): bước 2 cũng là card có ô số; bên trong là khung nét đứt cùng kiểu vùng tải ảnh (bo 20, padding 16) gồm minh hoạ 64, Primary L "Chụp ảnh" rộng hết, Tertiary Gray L "Tải ảnh lên" rộng hết, dòng "JPG, PNG, tối đa 10 MB" `type-footnote`. Vẫn không kéo thả.
- **Bước 2, đã có ảnh (S3, U2b):** vùng ảnh 448 căn giữa, bo 20. Hàng "Xoay" (trái) và "Chụp lại" (phải) là **nút kiểu chữ** (`variant="text"`), rộng bằng ảnh, chữ thẳng mép ảnh. Ba thanh trượt rộng hết card, từ 768 chia 3 cột; thanh màu `brand-bold` (tối). "Tiếp tục" căn phải cuối card; dưới 768 vẫn dính đáy trên dock (DS3-07, bản vẽ M2b đặt trong card).
- **S4 (U2c):** hàng công cụ và thanh trượt **vẫn hiện nhưng khoá** (mờ) khi đang phân tích hoặc báo lỗi; khối "Đang phân tích…" và khối lỗi nằm dưới như cũ.
- **Card "Hướng dẫn chụp":** icon 20 `icon` (tối) trong ô tròn 40 nền `surface-sunken` (thay `bg-brand-subtle` + `icon-brand`).
- **S2 máy ảnh (U2d, M2d):** giữ bố cục; khung video từ 1024 bo 20, khung ngắm bo 10.

### S5 (`/diagnose/result`) và `history` S2 (dùng chung `ResultDetail`)

- **Page header (DS3-07):** nút quay lại, "Kết quả chẩn đoán", "Tra cứu lúc …", và **"Chẩn đoán lại"** (Tertiary Gray, icon máy ảnh, `ResultAgainAction`) ở bên phải với `DISEASE`, `HEALTHY` (lịch sử: cả `UNCERTAIN`). Lượt `UNCERTAIN` ở S5 không có nút này vì nút trong card là "Chụp lại" cùng đích (U3c). Dưới 768 nút nằm dưới tiêu đề.
- **Lưới từ 1024:** hai cột 0,56 : 1 (400 + 712 ở 1440), cách 16.
  - **Trái:** card ảnh (padding 12, ảnh vuông bo 20; lịch sử có `Segmented` đổi ảnh dưới ảnh), card "Thông tin lượt tra cứu" (tiêu đề L2; lưới hai cột, nhãn trên giá trị; vẫn đủ "Loại cây", "Tên cây" khi đã gắn, "Thời gian tra cứu", "Nhóm tác nhân" với `DISEASE`), rồi lưu ý (icon `Info` + `type-footnote text-fg-subtlest`). Cột trái dính khi cuộn chỉ khi vừa khung nhìn (giữ quyết định 30/11, nay áp cho cột ảnh).
  - **Phải:** card kết quả **nền tối** (DS3-08), rồi các card nội dung (tiêu đề L2): `DISEASE` có "Triệu chứng" và "Các khả năng khác" chia đôi từ 768 (thiếu một thì card còn lại rộng hết), "Hướng xử lý" rộng hết; `HEALTHY` có "Gợi ý chăm sóc phòng bệnh" rồi "Các khả năng khác"; `UNCERTAIN` có "Các khả năng để tham khảo".
- **Card kết quả nền tối** (thay dải đầu theo tone của P3): hàng tag `ResultStatus` (+ `SeverityPill` với `DISEASE`); "Có khả năng là" `text-fg-inverse-subtle`; tên `type-h2 font-semibold text-fg-inverse`; độ tin cậy `ConfidenceMeter tone="inverse"` (số `type-h2 font-semibold type-num` màu `accent-bold` bên trái, nhãn và thanh bên phải); mô tả ngắn của bệnh `type-body-lg text-fg-inverse-subtle`; `UNCERTAIN` có danh sách chấm hướng dẫn chụp lại (chấm màu nhấn). Bỏ tag loại cây trong card (loại cây đã có ở "Thông tin lượt tra cứu").
- **Nút trong card** (không còn đường chia và hàng chia đôi của P4):

  | Dạng | Nút chính `accent` | Nút `inverse` | Hàng tiêu đề |
  |---|---|---|---|
  | `DISEASE` | "Xem chi tiết bệnh" + mũi tên (chỉ khi `detailAvailable`) | "Lưu vào cây trồng của tôi" (icon `Sprout`) | "Chẩn đoán lại" |
  | `HEALTHY` | — | "Lưu vào cây trồng của tôi" | "Chẩn đoán lại" |
  | `UNCERTAIN` (S5) | "Chụp lại" + icon máy ảnh | "Lưu vào cây trồng của tôi" | — |
  | `UNCERTAIN` (lịch sử) | — | "Lưu vào cây trồng của tôi" | "Chẩn đoán lại" |

  Lượt đã gắn cây: nút `inverse` "Đã lưu vào hồ sơ cây {tên}" dẫn sang hồ sơ cây (icon tích). Dưới 768: nút chính dính đáy trên dock (kiểu Primary), không lặp trong card; nút `inverse` rộng hết.
- **"Hướng xử lý":** số trong ô tròn 28 nền `accent-bold`, chữ `text-fg-on-accent`; từ 768 mỗi mục là khối chìm bo 20 (`bg-surface-sunken`, padding 12/16). "Bệnh đang mắc" ở chi tiết cây dùng cùng ô số, không có khối chìm.
- **Dưới 1024 (M3):** một cột: card ảnh **gộp** với thông tin lượt tra cứu (tiêu đề chỉ cho trình đọc màn hình; 768–1023 ảnh và thông tin chia đôi), card kết quả, các card nội dung, lưu ý. Ảnh **vẫn vuông** (quyết định 4, P1), không theo khung ngang của M3.
- **Skeleton:** cùng lưới 0,56 : 1.

