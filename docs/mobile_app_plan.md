# Kế hoạch bản app di động (PWA + bộ mobile)

> Trạng thái: **Đang làm (02/12/2026).** Dương chốt Q1 → Q5 theo đề xuất ngày 02/12 (mục 8); đã ghi TD-02 (PWA) vào `docs/_shared/open_questions.md` và DS2-33 (thay DS2-29) vào DS web mục 13. M1 → M4 xong; M5 xong phần kiểm tự động, còn thử trên máy thật; M6 chờ TD-07. Các file được bảo vệ chưa sửa, chờ Dương duyệt mục 10.
> Làm trước khi `i18n` xong P5, P6, theo yêu cầu của Dương. Đợt này chỉ đổi cách trình bày và cách đóng gói, không đổi nghiệp vụ, API hay CSDL.

## 1. Mục tiêu và phạm vi

- Người dùng chụp lá bằng điện thoại có một "app" mở từ màn hình chính. App chính là web app hiện tại, cài dạng PWA, cùng mã nguồn và cùng backend. Web trên máy tính vẫn là bản chính (C4 4.1: web app responsive, không code mobile thuần).
- Dưới 768 px, giao diện theo bộ mobile (`design_system/mobile/`, bản homai v1) ở mức **lớp da**: tông, hình khối, chiều sâu và vài dấu ấn nhận diện. Bố cục, luồng và câu chữ đã duyệt của từng màn giữ nguyên.
- Từ 768 px trở lên không đổi bố cục (đo bằng ảnh chụp trước và sau, mục 6).
- Tái dùng tối đa: mọi màn nghiệp vụ, `lib/api`, `lib/auth`, `lib/device`, `lib/i18n` giữ nguyên. Thay đổi thực tế: 1 file CSS mới (`styles/mobile.css`), 1 file manifest, 4 icon, 3 file `app/` (import CSS, metadata, nền trang chủ), 10 component dùng chung (`components/ui` 5, `components/ds` 4, `layout/page-shells`), 17 file màn và thẻ (phần lớn đổi 1 dòng: hằng `BUTTON_TOUCH_CLASS`, lớp seam/notch, bo ảnh).
- **Ngoài phạm vi:** thông báo đẩy (OQ-09), chạy offline có bộ nhớ đệm (service worker), đưa lên App Store hay Google Play, tối ưu khu quản trị cho điện thoại (chỉ cần xem được, không vỡ).

## 2. Hiện trạng trước đợt (khảo sát 01/12)

| Hạng mục | Hiện trạng | Nguồn |
|---|---|---|
| Tương thích đóng gói | 25 route tĩnh; trang chi tiết dùng query string (`/plants/detail?id=`); không Server Actions, không `cookies()`, không `proxy`; ảnh dùng thẻ `img` | TD-02, `fe-coding-rules.md` mục 3 |
| Lớp thiết bị | `lib/device`: `CameraService` (`getUserMedia`, camera sau), nén ảnh cạnh dài 1600 px, JPEG 0,85 | design/06 |
| Khung mobile | Thanh trên tối 56 + dock nổi ở đáy (mượn homai), `safe-area`, `min-h-dvh`, `viewport-fit=cover`, `theme-color` | DS web 6.2 |
| Chạm và nhập | Ô nhập 16 px dưới 768 (iOS không tự phóng to); vùng chạm ≥ 44; nút chính dính đáy ở 7 màn | `ui/input.tsx`, `ui/button.tsx` |
| Thành phần | Hộp thoại thành sheet đáy; camera là lớp phủ toàn màn; dải mất mạng | `ui/dialog.tsx`, `diagnosis/camera-view.tsx` |
| Còn thiếu | Manifest, icon app, metadata iOS; môi trường HTTPS (TD-07); giao diện bộ mobile | |

Hai bộ design system **không nạp chung được**: trùng tên token mà khác giá trị (`--olive-50` web `#F6F9E5`, mobile `#F4F7E4`; `--dur-base` 200 với 240 ms; lớp `rounded-sm` 6 với 12 px…). Đây là lý do frontend không chép `tokens.css` của homai.

## 3. Phương án đóng gói (**đã chốt A, 02/12**)

| Tiêu chí | **A. PWA** | B. PWA + APK (TWA) | C. Capacitor | D. React Native / Flutter |
|---|---|---|---|---|
| Là gì | Web app cài lên màn hình chính, mở toàn màn như app | A, cộng một vỏ Android (Trusted Web Activity) tạo bằng PWABuilder hoặc Bubblewrap; bên trong vẫn là Chrome mở web | Vỏ app gốc chứa bản web tĩnh (`output: "export"`) chạy trong WebView | Viết lại giao diện bằng framework mobile |
| Sửa frontend | `app/manifest.ts`, icon, 2 khoá metadata | Như A + `public/.well-known/assetlinks.json` | Bản tĩnh; `lib/device` sang plugin; `token-store` sang bộ nhớ an toàn; thêm `android/`, `ios/` | Viết lại 25 màn |
| Sửa backend | Không | Không | CORS nhận `capacitor://localhost`; cookie refresh `SameSite=None` hoặc đổi cơ chế; endpoint nhận ID token Google | Như C |
| Thư viện mới | Không | Không (công cụ ngoài repo) | `@capacitor/*`, plugin đăng nhập Google | Cả một stack |
| Đăng nhập Google (TD-22) | Chạy như web | Chạy (TWA là Chrome thật) | **Bị chặn** trong WebView (403 `disallowed_useragent`) | Phải dùng SDK gốc |
| Cookie refresh (TD-12) | Giữ nguyên (cùng site) | Giữ nguyên | Thành cookie khác site | Phải đổi |
| Công cụ | Chỉ cần HTTPS | JDK + Android SDK (hoặc PWABuilder online), khoá ký | Android Studio, Xcode (máy Mac, tài khoản Apple) | Như C |
| Cập nhật | Deploy web là xong | Như A | Build lại app | Build lại app |

A làm chính. B là tuỳ chọn ở M6 nếu cần file APK để demo. C ghi là hướng phát triển (code vẫn giữ tương thích theo TD-02). D trái C4 4.1.

## 4. Áp bộ mobile vào code (đã làm, 02/12)

### 4.1 Khi nào giao diện mobile được dùng: **theo bề rộng dưới 768** (Q2)

Một điều kiện CSS `@media (width < 48rem)`, trùng lớp `max-md:` của Tailwind. Áp ở cả trình duyệt điện thoại lẫn bản PWA đã cài, cả khu người dùng lẫn khu quản trị (Q5). Không dò "đã cài app" (iOS có thể báo `display-mode: fullscreen` thay vì `standalone`, WebKit bug 264218). Giữ mốc 768 của DS web vì 296 chỗ `md:` đang dựa vào nó.

### 4.2 Lớp da 3 tầng

**Tầng 1 · `frontend/styles/mobile.css`** (nạp sau `tokens.css` trong `app/globals.css`). Toàn bộ giá trị của bộ mobile nằm trong file này:

- Token riêng, tên có `-m-`, component dùng qua lớp `max-md:`: `--size-m-control` 52, `--size-m-control-sm` 44, `--size-m-chip` 46, `--size-m-dock-btn` 54, `--radius-m-card` 32, `--radius-m-inner` 24, `--radius-m-thumb` 16, `--surface-hero` (sage `#E1E3D7`), và số đo khớp nối `--seam-h` 8, `--seam-neck` 130, `--notch-*`.
- Dưới 768 ghi đè 6 token ngữ nghĩa của DS web:

| Token DS web | Giá trị web | Dưới 768 | Theo bộ mobile |
|---|---|---|---|
| `--surface-canvas` | `#F4F4F4` | `#F7F7F7` (`--gray-75`) | 01, Gray Whisper |
| `--border-card` | gray-250 | `transparent` | 03, card không viền |
| `--elevation-card` | bóng rất nhẹ | `0 0 #0000` | 03, card không bóng |
| `--dur-fast` / `--dur-base` / `--dur-slow` | 120 / 200 / 320 ms | 150 / 240 / 400 ms | 07 |
| `--easing-standard` | `cubic-bezier(0.2, 0, 0, 1)` | `cubic-bezier(.2, .8, .2, 1)` | 07 |

- Khối `prefers-reduced-motion` lặp lại ở cuối file, nếu không thời lượng của bộ mobile thắng giá trị 0.

**Tầng 2 · component dùng chung** (thêm lớp `max-md:`; desktop giữ nguyên):

| Component | Dưới 768 |
|---|---|
| `ui/button.tsx` (50 file dùng) | `md`, `lg`: viên thuốc cao 52, padding 24; `icon`, `icon-lg`: tròn 44; nhấn `scale(.98)`. Hằng `BUTTON_TOUCH_CLASS` cho nút `sm` hiện dưới 768, thay chuỗi lớp chép tay ở 10 chỗ |
| `ui/input.tsx` (kéo theo `field`, `search-field`, `select-field`, `date-field`, `time-field`, `ui/select`) | Viên thuốc cao 52, nền `surface-sunken`, viền trong suốt; focus nền trắng viền `border-line-focus`; lỗi viền đỏ |
| `ui/textarea.tsx` | Bo 24, padding 12 16 |
| `ui/card.tsx` (27 file) | Bo 32, padding 20 (viền, bóng tắt bằng tầng 1); `CardBand` theo padding và bo mới |
| `ds/filter-chip.tsx` | Cao 46, padding 20; đang chọn nền `surface-inverse`, chữ trắng, giữ dấu tích |
| `ds/segmented.tsx` | Rãnh và mục bo tròn, mục cao 44 |
| `ui/dialog.tsx` (sheet đáy, kéo theo `ds/sheet`, `ui/alert-dialog`) | Bo trên 32, padding 20, thanh nắm 84 × 5 |
| `ds/toast.tsx` | Khối `surface-inverse` bo 24, chữ trắng, nút hành động màu `highlight` |
| `ds/mobile-dock.tsx` | Nút 54, padding 5, cách 4, không bóng |
| `layout/page-shells.tsx` | Card đăng nhập/đăng ký bo 32; prop `tone="hero"` cho nền sage |
| Ảnh lớn | Ảnh chính chi tiết bệnh bo 32; ảnh bìa thẻ bệnh, thẻ cây, ảnh trong card kết quả bo 16 (bo đồng tâm) |

**Tầng 3 · dấu ấn nhận diện** (khai báo ở `styles/mobile.css`):

- `card-notch`: vết lõm và thanh nắm ở mép trên card đầu cụm, chép từ `.card--notch` của bộ mobile.
- `seam-before`: gắn vào card cần nối với card phía trên; cổ nối trắng 130 px vẽ bằng `::before` trong khe 8 px, hai bên khoét nửa vòng tròn bằng `mask` nên không cần biết màu nền. Cách này thay `<div class="seam">` của bộ mobile để không phải chèn phần tử giữa các card (lưới kết quả xếp lại bằng CSS `order`).
- Áp ở 3 cụm: kết quả chẩn đoán và chi tiết tra cứu (`ResultDetail`, đúng mẫu "Thẻ kết quả" của bộ mobile 05), chi tiết bệnh, "Cách hoạt động" ở trang chủ. Trang chủ có nền sage (khuôn "Trung tâm").

**Cách viết lớp mobile (để không đổi desktop):**

1. Lớp mặc định đã có cặp `md:` (vd `h-10 md:h-8`, `p-4 md:p-6`): đổi giá trị mặc định, vì nó chỉ còn tác dụng dưới 768.
2. Lớp không có cặp `md:` (vd `rounded-xl`): thêm lớp `max-md:`.
3. Token viết dạng `(--token)`, vd `max-md:rounded-(--radius-m-card)`. Hàm `cn` gộp đúng dạng này với lớp cùng loại; tên tự đặt kiểu `rounded-m-card` thì không gộp (đã thử).

**Lệch có chủ ý so với bộ mobile:**

| Chỗ | Bộ mobile | Giữ | Lý do |
|---|---|---|---|
| Thang chữ | Thân 16, tiêu đề lớn hơn | DS web | Q4: đổi 137 chỗ `type-body` làm chữ xuống dòng khắp nơi |
| Padding ngang ô nhập | 20 | 12 | Icon trong ô tìm kiếm, ngày, giờ, mật khẩu căn theo padding này |
| Mép trang | 10 | 16 | 7 nút dính đáy và thanh trên căn theo 16 |
| Chip chưa chọn | Trắng, không viền | Giữ viền | Chip nằm cả trên card trắng |
| Seam | Phần tử riêng, tô màu nền | `::before` + `mask` | Không phải chèn phần tử, không cần biết màu nền |
| Dial, capsule, action pill, biểu đồ cột homai | Có | Không làm | Khu người dùng không có dữ liệu tương ứng (Q3) |

**Đối chiếu 10 dấu ấn** (bộ mobile 00 yêu cầu ≥ 6): đạt 8/10. Gồm dock đen nổi, số to mảnh, sọc chéo ở thanh độ tin cậy, bảng màu kiệm, xếp lớp tông, bo lớn viên thuốc, ảnh bo lớn, khớp nối. Không có: dial, nút tròn hào quang.

## 5. Chạy mượt trên điện thoại

| # | Vấn đề | Kết quả |
|---|---|---|
| T1 | Thanh trạng thái iOS khi mở app đã cài | **Đã làm:** `appleWebApp` (`capable`, `title`, `statusBarStyle: "black"`) và `icons.apple`. Chọn `black` thay `black-translucent`: nội dung bắt đầu dưới thanh trạng thái nên khung từ 768 (chưa chừa safe-area trên) không bị đè khi cài trên iPad |
| T2 | Bàn phím ảo che ô nhập | **Quyết định:** không đặt `interactiveWidget: "resizes-content"`. Giá trị đó làm dock và nút dính đáy trồi lên trên bàn phím, che ô đang nhập; mặc định `resizes-visual` để chúng nằm sau bàn phím. Chờ thử trên máy thật (M5) |
| T3 | iOS tự phóng to ô nhập | **Đạt:** chữ ô nhập giữ 16 px dưới 768 |
| T4 | Tai thỏ, thanh home | **Đạt:** thanh trên, dock, màn đăng nhập, camera (trên và dưới), sheet đáy đều cộng `safe-area` |
| T5 | Camera cần HTTPS | Thử trên Android: mục 12. iPhone cần HTTPS (M6) |
| T6 | Ảnh HEIC của iPhone | **Chờ máy thật** |
| T7 | Ảnh điện thoại nặng | Đạt (nén còn 1600 px) |
| T8 | App đã cài trên iOS không có nút Back | Page header có nút quay lại; **chờ rà đủ ở M5** |
| T9 | Không kéo để tải lại được | Trạng thái lỗi có "Thử lại"; **chờ rà đủ ở M5** |
| T10 | Đăng nhập Google trong app đã cài trên iOS | **Chờ máy thật.** Không được thì ghi giới hạn; đăng nhập email vẫn chạy |
| T11 | Tràn ngang | **Đạt:** 0 tràn ở 76 lượt (19 route × 390, 360 × 2 ngôn ngữ) |
| T12 | Giảm chuyển động | Đạt |
| Thêm | Lỗi có từ trước, phát hiện khi kiểm | **Đã sửa:** trang chủ tràn 361 px ở 360 (ô ảnh hero có `aspect-ratio` suy bề rộng từ `min-h-60`; thêm `max-md:w-full`). Tiêu đề "Bệnh đang mắc" ở chi tiết cây bị bóp thành 3 dòng (cho link xuống dòng dưới 640). **Để lại:** segmented ở Lịch sử cuộn ngang, chữ mục cuối bị che một phần ở 360; ô ngày hai cột ở 360 cắt mất ký tự cuối của gợi ý "dd/mm/yyyy" |

## 6. Kết quả kiểm tra (02/12)

Môi trường: frontend `next dev`, backend `nest start --watch`, AI service thật; Chrome trên macOS qua Playwright (`playwright-core` cài trong thư mục tạm, không thêm vào repo). Dữ liệu: tài khoản QA `qa.mobile+…@example.test` trong CSDL dev (5 lượt chẩn đoán qua AI thật, 2 cây, 2 ghi chú), có thể xoá khi không cần.

| Kiểm | Cách | Kết quả |
|---|---|---|
| Desktop không đổi | Chụp 19 route ở 1440, 1024, 768 trước khi sửa và sau khi sửa (57 cặp), so từng điểm ảnh | Bố cục giống hệt. Khác biệt còn lại không do code: ảnh tải lười chưa về ở một lần chụp (`library`, `library-detail`), con trỏ nhấp nháy (`plants-edit`, 2–4 điểm ảnh), dòng thời gian thêm một ghi chú do lúc kiểm toast đã thêm (`plants-detail`) |
| Tràn ngang mobile | `scrollWidth` 19 route × 390, 360 × tiếng Việt, tiếng Anh | 0/76 |
| Dock và nút dính đáy | Cuộn tới đáy 13 màn × 390, 360; tìm nút, link, ô nhập bị đè | 0 chỗ bị đè; nút dính đáy cách dock 8 px |
| Lớp nổi | Sheet "Thêm ghi chú", hộp xác nhận xoá, toast, camera (camera giả của Chrome) | Đúng kiểu bộ mobile (ảnh 09 → 12) |
| Cài app | `Page.getInstallabilityErrors` của Chrome DevTools; `Page.getAppManifest` | Không lỗi; manifest không lỗi |
| Lệnh dự án | `npm run lint`, `typecheck`, `build`, `check:i18n`; Prettier trên file đã sửa | Đều qua. Build: mọi route vẫn tĩnh (○), thêm `/manifest.webmanifest` |

Evidence: `docs/mobile_app/evidence/` (13 ảnh 390 × 844, tiếng Việt). **Chưa kiểm:** máy thật Android và iPhone, Safari/WebKit (máy chưa có bản WebKit của Playwright).

## 7. Lộ trình và tiến độ

| Giai đoạn | Việc | Trạng thái |
|---|---|---|
| **M0** · Chốt | Q1 → Q5; TD-02, DS2-33; cập nhật `design_system/README.md`, khối "Phạm vi" của bộ mobile, DS web (phạm vi, mục 13), `docs/README.md` | **Xong phần không bảo vệ (02/12).** File được bảo vệ chờ duyệt mục 10 |
| **M1** · Nền PWA | `app/manifest.ts`, `public/icons/` (192, 512, maskable 512, apple-touch 180, sinh từ `LogoGlyph`), `appleWebApp` + `icons.apple` ở `app/layout.tsx` | **Xong** |
| **M2** · Token | `styles/mobile.css` tầng 1 | **Xong** |
| **M3** · Component dùng chung | Tầng 2 | **Xong** |
| **M4** · Dấu ấn | `seam-before`, `card-notch`, nền sage | **Xong** |
| **M5** · Kiểm | Tự động (mục 6) | **Xong phần tự động.** Còn máy thật: T2, T5, T6, T8 → T10 |
| **M6** · Triển khai, demo | Môi trường HTTPS (TD-07); cài lên hai máy; tuỳ chọn APK qua PWABuilder + `assetlinks.json` | Chờ TD-07 |
| **M7** · Nghiệm thu | `/review-code`, cập nhật ghi chú bảo vệ | Chưa |

## 8. Quyết định

| # | Câu hỏi | Quyết định |
|---|---|---|
| Q1 | Cách đóng gói (TD-02) | **PWA** (02/12) |
| Q2 | Bộ mobile áp khi nào (thay DS2-29) | **Theo bề rộng dưới 768** (02/12, DS2-33) |
| Q3 | Mức áp | **Lớp da 3 tầng** (02/12) |
| Q4 | Thang chữ dưới 768 | **Giữ thang web** (02/12) |
| Q5 | Khu quản trị dưới 768 | **Dùng chung lớp da** (02/12) |
| Q6 | Môi trường HTTPS (TD-07) | **Còn mở.** Cần trước M6 và để thử trên iPhone |

## 9. Rủi ro còn lại

- **Chỉ biết khi thử máy thật:** bàn phím ảo trên iOS, ảnh HEIC, đăng nhập Google trong app đã cài trên iOS.
- **TD-07 chưa chốt** thì chưa cài được lên iPhone, chưa có APK.
- **Component mới sau đợt này** phải theo cách viết lớp ở mục 4.2. Sai cách (vd thêm `md:rounded-xl` để "trả lại" desktop) có thể làm đổi desktop khi nơi dùng truyền lớp đè. Cách bắt: so ảnh 1440/1024/768 trước và sau như mục 6.
- **Rule hiện hành mâu thuẫn với code** cho tới khi duyệt mục 10: `ui-design-rules.md` mục 4 vẫn cấm card bo 32, nút 52, seam, notch, nền sage.

## 10. Sửa file được bảo vệ (CLAUDE.md luật 9; đề xuất, chờ Dương duyệt)

| # | File · chỗ | Hiện tại | Đề xuất |
|---|---|---|---|
| R1 | `CLAUDE.md` mục 1, dòng 2 | "Web app responsive chạy trên máy tính và điện thoại. Sau này đóng gói thành app, không code mobile thuần." | "Web app responsive chạy trên máy tính và điện thoại, cài lên điện thoại dạng PWA (TD-02, 02/12), không code mobile thuần." |
| R2 | `CLAUDE.md` mục 2 (cây thư mục và đoạn "Nguồn gốc") | "mobile/ (bộ homai v1, chỉ cho app sau này)"; "…chỉ dùng khi làm bản app" | "mobile/ (bộ homai v1, áp dưới 768 cho bản app PWA, DS2-33)"; "…áp dưới 768 px (DS2-33)" |
| R3 | `CLAUDE.md` mục 4, luật 8, câu thứ hai | "Bộ `design_system/mobile/` chỉ dành cho bản app sau này, không áp vào `frontend/` (DS2-29)." | "Dưới 768 px áp thêm lớp da của bộ `design_system/mobile/` (DS2-33): giá trị ở `frontend/styles/mobile.css`, component dùng chung dùng lớp `max-md:`; từ 768 không đổi." |
| R4 | `frontend/CLAUDE.md`, dòng cuối | "../design_system/mobile/ (bộ homai v1) chỉ dành cho bản app sau này, không áp vào thư mục này (DS2-29)." | "Dưới 768 áp lớp da của ../design_system/mobile/ (DS2-33): giá trị ở styles/mobile.css, cách viết lớp ở ../docs/mobile_app_plan.md mục 4.2." |
| R5 | `.claude/rules/frontend/ui-design-rules.md`, khối trích dẫn đầu file | "Bộ homai nay là bộ mobile `design_system/mobile/`, chỉ dành cho bản app, **không áp vào `frontend/`** (DS2-29)." | "Bộ homai (`design_system/mobile/`) áp dưới 768 px ở mức lớp da (DS2-33, thay DS2-29): `styles/mobile.css` + lớp `max-md:` trong component dùng chung." |
| R6 | `ui-design-rules.md` mục 2, dòng "Control" | "…Mobile (< 768) dùng L… dưới 768 phải nâng lên L bằng lớp `max-md:` (`max-md:h-10 max-md:px-4 max-md:type-title`)… Đúng: `<Button size="sm" className="max-md:h-10 max-md:px-4 max-md:type-title">`." | "…Dưới 768 nút `md`, `lg` là viên thuốc cao 52, nút chỉ có icon tròn 44 (DS2-33). `Button size="sm"` (24) chỉ dùng từ 768; hiện dưới 768 thì thêm `BUTTON_TOUCH_CLASS` (`components/ui/button.tsx`). Sai: `<Button size="sm">Xoá</Button>`. Đúng: `<Button size="sm" className={BUTTON_TOUCH_CLASS}>`." |
| R7 | `ui-design-rules.md` mục 2, dòng "Card [v2.1]" | — | Thêm: "Dưới 768 card bo 32, padding 20, viền và bóng tắt bằng token (DS2-33); không thêm lại viền hay bóng." |
| R8 | `ui-design-rules.md` mục 2, dòng "Chip đang chọn [v2.1]" | — | Thêm: "Dưới 768 chip cao 46, đang chọn nền `surface-inverse` chữ trắng (DS2-33), đã có trong `FilterChip`." |
| R9 | `ui-design-rules.md` mục 2 (thêm dòng) | — | "**Lớp mobile (DS2-33):** lớp mặc định có cặp `md:` thì đổi giá trị mặc định; không có cặp thì thêm `max-md:`. Không thêm `md:` để trả lại giá trị desktop. Token viết dạng `(--token)` để `cn` gộp đúng. Sai: `rounded-m-card`, `md:rounded-xl`. Đúng: `max-md:rounded-(--radius-m-card)`. Sửa component dùng chung thì so ảnh 1440, 1024, 768 trước và sau." |
| R10 | `ui-design-rules.md` mục 4, dòng thứ hai | "Không dùng card bo 32, nút viên thuốc cao 52, `seam`, `notch`, nền sage. Đó là ngôn ngữ của bản mobile cũ." | "Từ 768 không dùng card bo 32, nút viên thuốc cao 52, `seam`, `notch`, nền sage. Dưới 768 chỉ dùng qua token và lớp có sẵn ở `styles/mobile.css` (DS2-33), không viết giá trị thô." |
| R11 | `.claude/rules/frontend/fe-coding-rules.md` mục 3, câu đầu | "Chưa chọn PWA hay Capacitor (hoãn). Code phải **chạy được ở cả hai**…" | "Đã chốt PWA (TD-02, 02/12): manifest ở `app/manifest.ts`, icon ở `public/icons/`. Vẫn giữ các ràng buộc dưới đây để còn chuyển sang Capacitor được…" |
| R12 | `fe-coding-rules.md` mục 2, dòng `styles/` | "`tokens.css` (bản chạy thật của DS 10.1)…" | Thêm: "`mobile.css` (bộ mobile dưới 768, DS2-33)." |
| R13 | `technical_overview.md` mục 1 (sơ đồ) và mục 10 dòng TD-02 | "tương thích PWA và Capacitor (TD-02)"; TD-02 "Hoãn" | "cài dạng PWA (TD-02)"; TD-02 "PWA: `app/manifest.ts`, icon, `appleWebApp`; code vẫn tương thích Capacitor · Đã chốt (02/12)" |
| R14 | `design_overview.md`, dòng "Bộ mobile" và "Cách đóng gói app" | "…chỉ là tài liệu cho bản app sau này, không áp vào `frontend/` (DS2-29)"; "Hoãn chọn công cụ (TD-02)…" | "Áp dưới 768 px ở mức lớp da (DS2-33), `frontend/styles/mobile.css`"; "PWA (TD-02, 02/12), kế hoạch `docs/mobile_app_plan.md`" |

## 11. Lập luận khi bảo vệ

1. **Vì sao PWA?** Đề cương yêu cầu web responsive, đóng gói app, không code mobile thuần (C4 4.1). PWA là chuẩn web: một mã nguồn, cài từ trình duyệt, không qua cửa hàng ứng dụng; cập nhật web là app cập nhật. Next.js 16 hỗ trợ sẵn manifest, không thêm thư viện.
2. **Vì sao không React Native hay Flutter?** Phải viết lại 25 màn hình và giữ hai mã nguồn cho cùng một nghiệp vụ.
3. **Vì sao chưa dùng Capacitor?** Google chặn đăng nhập OAuth trong WebView từ 2021, cookie phiên thành khác site, cần thêm Xcode và Android Studio. Code vẫn giữ tương thích (route tĩnh, gọi API phía client, lớp `lib/device`), nên chuyển sau được.
4. **Hai design system cùng tồn tại thế nào?** Một mã nguồn, một điều kiện bề rộng. Component đọc token ngữ nghĩa; dưới 768, file `styles/mobile.css` đổi giá trị vài token và các component dùng chung thêm lớp `max-md:`. Bằng chứng: 57 cặp ảnh desktop trước và sau giống nhau về bố cục; mobile đạt 8/10 dấu ấn của bộ mobile; 0 tràn ngang ở 76 lượt.
5. **Ảnh từ điện thoại xử lý thế nào?** Chụp qua lớp `lib/device` (camera sau, xin quyền, báo lỗi khi bị từ chối), nén còn cạnh dài 1600 px trước khi gửi; AI service tự đưa về 224 × 224.

## 12. Thử trên điện thoại

**Chuẩn bị trên Mac:** Postgres và Redis chạy (`backend/docker-compose.yml`); `backend`: `npm run dev`; `ai_service`: `.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000`; `frontend`: `npm run dev`.

**Android, cắm cáp USB (cách chính: không cần HTTPS, không sửa `.env`):**

1. Điện thoại: Cài đặt → Thông tin điện thoại → bấm 7 lần vào "Số hiệu bản tạo" để mở Tuỳ chọn nhà phát triển, bật "Gỡ lỗi USB". Cắm cáp, chọn "Cho phép" khi máy hỏi.
2. Mac: Chrome mở `chrome://inspect/#devices`, thấy tên điện thoại. Bấm "Port forwarding…", thêm `3000` → `localhost:3000` và `4000` → `localhost:4000`, tick "Enable port forwarding", Done. Giữ tab này mở trong lúc thử. Chrome có sẵn adb nên không cần cài Android SDK; đã có adb thì dùng `adb reverse tcp:3000 tcp:3000` và `adb reverse tcp:4000 tcp:4000` cũng được.
3. Điện thoại: Chrome mở `http://localhost:3000`. `localhost` được tính là an toàn nên camera chạy, cookie vẫn cùng site, đăng nhập Google quay về đúng `localhost:4000`. Cổng 4000 phải chuyển cùng vì frontend gọi API và tải ảnh ở đó.
4. Xem console và lỗi mạng: nút "inspect" dưới tab đó trên `chrome://inspect`.

**iPhone, cùng Wi-Fi (tạm thời, khi chưa có HTTPS):** thử được giao diện trên Safari thật, bàn phím, ảnh HEIC (qua "Tải ảnh lên"), cài lên màn hình chính và đăng nhập email. **Không** thử được camera trực tiếp (Safari chỉ mở camera trên HTTPS hoặc `localhost`) và đăng nhập Google (Google không nhận địa chỉ IP nội bộ làm callback). Kết quả cài app trên iPhone vẫn phải thử lại khi có HTTPS (TD-07).

1. Lấy IP của Mac: `ipconfig getifaddr en0`. Đổi tạm 3 giá trị: `frontend/.env.local` `NEXT_PUBLIC_API_URL=http://<IP>:4000/api/v1`; `backend/.env` `FRONTEND_URL=http://<IP>:3000` và `STORAGE_PUBLIC_BASE_URL=http://<IP>:4000/uploads`.
2. Chạy lại backend. Frontend chạy `npm run dev -- -H <IP>`: dev server của Next chặn tài nguyên dev khi trang mở từ host lạ, trừ host nó được bật cùng. macOS hỏi cho `node` nhận kết nối thì chọn Cho phép.
3. Safari mở `http://<IP>:3000`. Thử xong thì trả 3 giá trị về `localhost` và chạy lại như cũ.

**Kịch bản** (ghi kết quả vào mục 5 và dòng M5 ở mục 7):

| # | Thử | Đạt khi |
|---|---|---|
| 1 | Cài app: Android Chrome ⋮ → "Cài đặt ứng dụng" (hoặc "Thêm vào màn hình chính"); iPhone Safari → Chia sẻ → "Thêm vào MH chính". Mở từ icon | Icon logo nền olive, tên Mambotanic, không có thanh địa chỉ |
| 2 | Đăng nhập email, rồi Google trong app đã cài (T10) | Vào trang chủ; đóng mở lại app vẫn còn phiên |
| 3 | Chọn loại cây → chụp lá bằng camera → cắt, xoay → gửi (T5). Lần khác từ chối quyền camera | Mở camera sau, có kết quả; bị từ chối thì có hướng dẫn cấp quyền và gợi ý "Tải ảnh lên" |
| 4 | "Tải ảnh lên" từ thư viện ảnh; trên iPhone chọn ảnh chụp bằng máy (HEIC) (T6) | Nhận ảnh, hoặc báo đúng câu "Chỉ hỗ trợ ảnh JPG, PNG, dung lượng tối đa 10 MB" |
| 5 | Gõ ở màn đăng nhập, ô tìm kiếm thư viện, sheet "Thêm ghi chú", form sửa cây (T2, T3) | Ô đang gõ không bị dock hay nút dính đáy che; trang không tự phóng to |
| 6 | Đi qua mọi màn trong app đã cài, chỉ dùng nút trong giao diện (T8); có tài khoản ADMIN thì xem cả khu quản trị (Q5) | Màn nào cũng có đường quay lại; nút Back của Android cũng chạy |
| 7 | Bật chế độ máy bay ở một màn có dữ liệu, rồi tắt (T9) | Có báo mất mạng hoặc lỗi kèm "Thử lại"; bấm lại thì tải được |
| 8 | So giao diện với ảnh ở `docs/mobile_app/evidence/` | Nút viên thuốc, card bo lớn không viền, chip đang chọn nền đen, sheet đáy, toast đen; seam, notch ở kết quả chẩn đoán, chi tiết bệnh, "Cách hoạt động" |
| 9 | Đổi sang tiếng Anh; xoay ngang máy | Không tràn ngang, không chữ bị cắt; xoay ngang mà rộng từ 768 thì chuyển sang bố cục web là đúng |
| 10 | Nhìn vùng tai thỏ và thanh home | Không che thanh trên, dock, nút chụp của camera, sheet đáy |

## 13. Nguồn

- Next.js 16 (tài liệu đi kèm gói): `node_modules/next/dist/docs/01-app/02-guides/progressive-web-apps.md` (cài được khi có manifest và HTTPS, không bắt buộc service worker), `03-api-reference/03-file-conventions/01-metadata/manifest.md`, `02-guides/static-exports.md`. Kiểu `appleWebApp`, `interactiveWidget`: `node_modules/next/dist/lib/metadata/types/extra-types.d.ts`.
- iOS báo sai `display-mode`: [WebKit bug 264218](https://bugs.webkit.org/show_bug.cgi?id=264218); ghi chú PWA trên iOS: [firt.dev](https://firt.dev/notes/pwa-ios/).
- Google chặn OAuth trong WebView: [Google Developers Blog, 2021](https://developers.googleblog.com/upcoming-security-changes-to-googles-oauth-20-authorization-endpoint-in-embedded-webviews/).
- Trusted Web Activity: [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap), [web.dev: dùng PWA trong app Android](https://web.dev/articles/using-a-pwa-in-your-android-app).
