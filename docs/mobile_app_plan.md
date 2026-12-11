# Kế hoạch bản app di động (PWA + bộ mobile)

> Trạng thái: **Đang làm (cập nhật 07/12/2026, sau khi có server).** M1 → M4 xong và **đang chạy trên production `https://mambatonic.site`** từ 07/12 (PR #5; CI/CD PR #6; TD-07). Dương chốt Q1 → Q5 ngày 02/12 và Q6 → Q10 ngày 07/12 (mục 8): `main` đã merge vào `tduong-dev`, thử iPhone vòng 1 ngày 08–09/12, đăng nhập Google trong app đã cài trên iOS chấp nhận là giới hạn, dữ liệu thử trên production xoá trước buổi bảo vệ. Còn: thử máy thật, sửa lỗi, bằng chứng cho quyển, đóng băng trước buổi bảo vệ (mục 7). Các file được bảo vệ chưa sửa, chờ Dương duyệt mục 10.
> Làm trước khi `i18n` xong P5, P6, theo yêu cầu của Dương; từ 07/12 làm trên `tduong-dev`, song song đợt nghiệm thu web (`web_test_plan.md` mục 7). Đợt này chỉ đổi cách trình bày và cách đóng gói, không đổi nghiệp vụ, API hay CSDL.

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

A làm chính. B là tuỳ chọn ở M6 nếu cần file APK để demo; **07/12:** đã có HTTPS nên B làm được, nhưng cả nhóm dùng iPhone, không có máy Android để demo, nên đề xuất không làm và ghi là hướng phát triển. C ghi là hướng phát triển (code vẫn giữ tương thích theo TD-02). D trái C4 4.1.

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
| T5 | Camera cần HTTPS | **Đã có HTTPS** (`mambatonic.site`, 07/12). Chờ thử trên iPhone (vòng 1). Trong app đã cài, iOS có thể hỏi lại quyền camera mỗi lần mở app (WebKit bug 215884): phiền, không chặn việc chụp |
| T6 | Ảnh HEIC của iPhone | **Chờ máy thật.** Dự đoán đạt: ô chọn ảnh chỉ nhận JPEG, PNG (`IMAGE_RULES`) nên iOS tự đổi HEIC sang JPEG khi chọn từ thư viện Ảnh (WebKit bug 292350); ảnh gửi đi còn được nén về 1600 px |
| T7 | Ảnh điện thoại nặng | Đạt (nén còn 1600 px) |
| T8 | App đã cài trên iOS không có nút Back | Page header có nút quay lại; **chờ rà đủ ở M5** |
| T9 | Không kéo để tải lại được | Trạng thái lỗi có "Thử lại"; **chờ rà đủ ở M5** |
| T10 | Đăng nhập Google trong app đã cài trên iOS | **Dương chốt 07/12: chấp nhận giới hạn** (Q8), chỉ cần vòng 1 xác nhận. Dự đoán hỏng: iOS mở trang Google trong một lớp Safari có kho cookie riêng với app đã cài, nên cookie `state` đặt lúc bắt đầu (`auth.controller.ts`, route `google`) không về tới callback. App đã cài dùng đăng nhập email; Google dùng trong Safari. Ghi vào quyển như giới hạn đã biết của iOS; sửa hẳn (cửa sổ bật lên, hoặc giữ trạng thái ở server qua Redis) là hướng phát triển |
| T11 | Tràn ngang | **Đạt:** 0 tràn ở 76 lượt (19 route × 390, 360 × 2 ngôn ngữ) |
| T12 | Giảm chuyển động | Đạt |
| T13 | Lớp proxy DNS của iNET đứng trước server (header `x-osh-dp`) | HTML trang tĩnh gửi `Cache-Control: s-maxage=31536000` (mặc định của Next). Kiểm 07/12: proxy chưa cache (không có `Age`, `Date` đổi mỗi lần gọi). Nếu proxy cache, sau deploy điện thoại sẽ nhận HTML cũ trỏ tới file JS đã xoá, ra trang trắng. Xác nhận ngay sau một lần deploy (mục 12, S2) |
| T14 | App đã cài nhận bản mới sau deploy | Không có service worker nên lần mở sau tải bản mới. Chờ thử (mục 12, S1) |
| Thêm | Lỗi có từ trước, phát hiện khi kiểm | **Đã sửa:** trang chủ tràn 361 px ở 360 (ô ảnh hero có `aspect-ratio` suy bề rộng từ `min-h-60`; thêm `max-md:w-full`). Tiêu đề "Bệnh đang mắc" ở chi tiết cây bị bóp thành 3 dòng (cho link xuống dòng dưới 640). **Để lại:** segmented ở Lịch sử cuộn ngang, chữ mục cuối bị che một phần ở 360; ô ngày hai cột ở 360 cắt mất ký tự cuối của gợi ý "dd/mm/yyyy" |

## 6. Kết quả kiểm tra (02/12, 07/12)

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

**Kiểm 07/12, sau khi có server:**

| Kiểm | Kết quả |
|---|---|
| Production `https://mambatonic.site` | `/manifest.webmanifest` 200 (`application/manifest+json`, đúng nội dung `app/manifest.ts`); 4 icon 200 (`image/png`); `/api/v1/health` 200 cùng tên miền; HSTS bật |
| Đăng nhập Google trên production | `/api/v1/auth/google` trả 302 tới Google, `redirect_uri` = `https://mambatonic.site/api/v1/auth/google/callback` |
| Ảnh gửi chẩn đoán qua proxy | Cả ảnh gốc lẫn ảnh đã chỉnh đều nén còn cạnh dài 1600 px, JPEG 0,85 (`diagnose-flow.tsx`, `lib/device/image.ts`), nên giới hạn dung lượng của lớp proxy không chạm luồng chính |
| `tduong-dev` sau khi merge `main` | `npm run lint`, `typecheck`, `check:i18n` (0), `build` (mọi route tĩnh, có `/manifest.webmanifest`); Playwright `e2e/smoke.spec.ts` 4/4 ở cả khổ `desktop` 1440 lẫn `mobile` 390 |

## 7. Lộ trình và tiến độ

| Giai đoạn | Việc | Trạng thái |
|---|---|---|
| **M0** · Chốt | Q1 → Q5; TD-02, DS2-33; cập nhật `design_system/README.md`, khối "Phạm vi" của bộ mobile, DS web (phạm vi, mục 13), `docs/README.md` | **Xong phần không bảo vệ (02/12).** File được bảo vệ chờ duyệt mục 10 |
| **M1** · Nền PWA | `app/manifest.ts`, `public/icons/` (192, 512, maskable 512, apple-touch 180, sinh từ `LogoGlyph`), `appleWebApp` + `icons.apple` ở `app/layout.tsx` | **Xong** |
| **M2** · Token | `styles/mobile.css` tầng 1 | **Xong** |
| **M3** · Component dùng chung | Tầng 2 | **Xong** |
| **M4** · Dấu ấn | `seam-before`, `card-notch`, nền sage | **Xong** |
| **M5** · Kiểm tự động | Mục 6 | **Xong** (02/12; kiểm lại sau merge 07/12) |
| **Đồng bộ nhánh** | Gỡ commit lỡ thêm `HANDOFF_CHUYEN_MAY_CLAUDE_CODE.md`; merge `main` vào `tduong-dev`; kiểm lại; ghi TD-07, TD-01, kế hoạch này, `web_test_plan.md` mục 6.1 và 7 | **Xong 07/12** (chưa push) |
| **M5a** · iPhone vòng 1 | Cả nhóm thử trên production theo mục 12, ghi đời máy và bản iOS. Chưa sửa gì; lỗi ghi vào bảng kết quả ở mục 12 | 08–09/12, song song W2 (Q9) |
| **M5b** · Sửa lỗi | B1, B2 và V1 → V10 (`web_test_plan.md` mục 7) cùng lỗi tìm được ở vòng 1; chốt V9. Gộp chung đợt sửa W2/W3 trên `tduong-dev`. Mỗi lần đưa lên `main`: CI, tự deploy, rồi xem lại trên iPhone | 09–12/12 |
| **M7** · Rules và review | Dương duyệt R1 → R16 (mục 10), gấp vì rule đang cấm đúng những thứ code production dùng; `/review-code` phần mobile | Trước 13/12 |
| **M6a** · Bằng chứng cho quyển | Ảnh trên iPhone thật (icon ở màn hình chính, app mở toàn màn, camera, kết quả có seam và notch), video luồng chính; kết quả M5a vào chương kiểm thử | Trước 14/12 (nộp quyển 10–17/12) |
| **M5c** · iPhone vòng 2 | Thử lại toàn bộ mục 12 sau khi sửa xong | 18–20/12 |
| **M6** · Triển khai, demo | Server, HTTPS, CI/CD: **xong 07/12** (TD-07). Còn: xoá dữ liệu thử trên production (Q10); từ 21/12 không merge vào `main` trừ sửa gấp, tạm tắt `DEPLOY_ENABLED` trong tuần bảo vệ; diễn tập demo trên iPhone, có video và 4G dự phòng | 21–22/12 |

## 8. Quyết định

| # | Câu hỏi | Quyết định |
|---|---|---|
| Q1 | Cách đóng gói (TD-02) | **PWA** (02/12) |
| Q2 | Bộ mobile áp khi nào (thay DS2-29) | **Theo bề rộng dưới 768** (02/12, DS2-33) |
| Q3 | Mức áp | **Lớp da 3 tầng** (02/12) |
| Q4 | Thang chữ dưới 768 | **Giữ thang web** (02/12) |
| Q5 | Khu quản trị dưới 768 | **Dùng chung lớp da** (02/12) |
| Q6 | Môi trường HTTPS (TD-07) | **Đã có (07/12):** production `https://mambatonic.site`, một tên miền cho cả frontend và API, CI/CD tự deploy từ `main` |
| Q7 | Nhánh làm tiếp | **Merge `main` vào `tduong-dev`** (07/12), làm mobile trên `tduong-dev` cùng đợt nghiệm thu web; `mobile-pwa` không dùng nữa |
| Q8 | Đăng nhập Google trong app đã cài trên iOS (T10) | **Chấp nhận giới hạn** (07/12): app đã cài dùng email, Google dùng trong Safari; ghi vào quyển. Không thêm dòng hướng dẫn, không sửa luồng OAuth |
| Q9 | Lịch thử iPhone | **Vòng 1 ngày 08–09/12, song song W2** (07/12) |
| Q10 | Dữ liệu thử trên production | **Xoá trước buổi bảo vệ** (07/12) |

## 9. Rủi ro còn lại

- **Chỉ biết khi thử máy thật:** bàn phím ảo trên iOS, ảnh HEIC, đăng nhập Google trong app đã cài trên iOS (đã chốt chấp nhận nếu hỏng, Q8).
- **Mọi commit vào `main` tự deploy.** Sửa lỗi mobile đi qua PR, CI, deploy. Trong 1–3 phút build frontend trang có thể lỗi tạm: báo nhóm trước khi merge nếu đang có người thử. Lỡ hỏng thì revert, hoặc tắt `DEPLOY_ENABLED` (`deploy/README.md`).
- **Không có staging:** thử trên điện thoại là thử trên production. Dữ liệu thử cộng vào số liệu Dashboard (xoá trước buổi bảo vệ, Q10). Muốn thử một bản sửa trên iPhone trước khi merge thì mở đường hầm từ máy dev (mục 12).
- **Không có service worker:** mất mạng thì app đã cài không mở được (ngoài phạm vi, mục 1). Ngày bảo vệ mang 4G dự phòng.
- **Proxy DNS của iNET** có thể cache HTML (T13): kiểm lại sau mỗi lần deploy trước buổi bảo vệ.
- **Component mới sau đợt này** phải theo cách viết lớp ở mục 4.2. Sai cách (vd thêm `md:rounded-xl` để "trả lại" desktop) có thể làm đổi desktop khi nơi dùng truyền lớp đè. Cách bắt: so ảnh 1440/1024/768 trước và sau như mục 6.
- **Rule hiện hành mâu thuẫn với code đang chạy production** cho tới khi duyệt mục 10: `ui-design-rules.md` mục 4 vẫn cấm card bo 32, nút 52, seam, notch, nền sage.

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
| R15 | `technical_overview.md`: bảng "Môi trường" (dòng 133), bảng quyết định dòng TD-07 (dòng 204), đoạn AI service (dòng 83) | "Chỉ có môi trường dev local: … Staging và production chưa định nghĩa (TD-07)"; TD-07 "Chưa chốt"; "Chưa có trong docker-compose (chờ TD-07)." | "Dev local như cũ. Production `https://mambatonic.site` (TD-07, 07/12): VPS, Caddy gom một tên miền (`/api`, `/uploads` vào backend), PostgreSQL và Redis bằng Docker Compose, backend, frontend, AI service bằng systemd; commit vào `main` tự deploy (`deploy/README.md`). Không có staging."; TD-07 "Production `mambatonic.site`, CI/CD · Đã chốt (07/12)"; "Production chạy bằng systemd (`datn-ai`), chưa có trong docker-compose." |
| R16 | `technical_overview.md`: sơ đồ (dòng 15), bảng cấu hình "Lưu ảnh" (dòng 75), "Backend ↔ lưu ảnh" (dòng 92), TD-01 (dòng 198) | "AWS S3 (deploy)"; "Deploy: AWS S3, bucket riêng tư, presigned URL ngắn hạn" | "đĩa local (dev và production, 07/12); S3 là hướng phát triển (TD-01)"; "Production (07/12): đĩa VPS, `STORAGE_DRIVER=local`, ảnh ở `/uploads` cùng tên miền. S3 (bucket riêng tư, presigned URL) chưa làm" |
| R14 | `design_overview.md`, dòng "Bộ mobile" và "Cách đóng gói app" | "…chỉ là tài liệu cho bản app sau này, không áp vào `frontend/` (DS2-29)"; "Hoãn chọn công cụ (TD-02)…" | "Áp dưới 768 px ở mức lớp da (DS2-33), `frontend/styles/mobile.css`"; "PWA (TD-02, 02/12), kế hoạch `docs/mobile_app_plan.md`" |

## 11. Lập luận khi bảo vệ

1. **Vì sao PWA?** Đề cương yêu cầu web responsive, đóng gói app, không code mobile thuần (C4 4.1). PWA là chuẩn web: một mã nguồn, cài từ trình duyệt, không qua cửa hàng ứng dụng; cập nhật web là app cập nhật. Next.js 16 hỗ trợ sẵn manifest, không thêm thư viện.
2. **Vì sao không React Native hay Flutter?** Phải viết lại 25 màn hình và giữ hai mã nguồn cho cùng một nghiệp vụ.
3. **Vì sao chưa dùng Capacitor?** Google chặn đăng nhập OAuth trong WebView từ 2021, cookie phiên thành khác site, cần thêm Xcode và Android Studio. Code vẫn giữ tương thích (route tĩnh, gọi API phía client, lớp `lib/device`), nên chuyển sau được.
4. **Hai design system cùng tồn tại thế nào?** Một mã nguồn, một điều kiện bề rộng. Component đọc token ngữ nghĩa; dưới 768, file `styles/mobile.css` đổi giá trị vài token và các component dùng chung thêm lớp `max-md:`. Bằng chứng: 57 cặp ảnh desktop trước và sau giống nhau về bố cục; mobile đạt 8/10 dấu ấn của bộ mobile; 0 tràn ngang ở 76 lượt.
5. **Ảnh từ điện thoại xử lý thế nào?** Chụp qua lớp `lib/device` (camera sau, xin quyền, báo lỗi khi bị từ chối), nén còn cạnh dài 1600 px trước khi gửi; AI service tự đưa về 224 × 224.
6. **Hội đồng cài thử thế nào?** Mở `mambatonic.site` trên điện thoại, Chia sẻ → "Thêm vào MH chính". Không qua cửa hàng ứng dụng, không cài file.
7. **Cập nhật app ra sao?** Commit vào `main` → GitHub Actions kiểm tra → tự deploy; app đã cài nhận bản mới ở lần mở sau (mục 12, S1). Không phải build lại hay chờ duyệt như app gốc.
8. **Vì sao một tên miền cho cả frontend và API?** Cookie refresh token (httpOnly, TD-12) là cookie cùng site. Tách frontend và backend sang hai tên miền khác site thì cookie thành cookie bên thứ ba, Safari chặn hẳn, iPhone mất phiên mỗi lần tải lại.
9. **Giới hạn đã biết:** đăng nhập Google trong app đã cài trên iOS (T10, chấp nhận theo Q8: iOS tách kho cookie của app đã cài với lớp Safari mở trang Google); không chạy offline (không service worker); iOS có thể hỏi lại quyền camera mỗi lần mở app đã cài.

## 12. Thử trên điện thoại (production, từ 07/12)

Thử thẳng trên `https://mambatonic.site`. Đã có HTTPS và một tên miền cho cả frontend lẫn API, nên camera, cài app và đăng nhập Google đều thử được, không cần cáp, không sửa `.env`. Cách thử bằng Android cắm cáp và iPhone chung Wi-Fi của bản 02/12 bỏ.

**Cách thử (mỗi người, mỗi máy):**

1. Safari mở `https://mambatonic.site`, đăng nhập bằng tài khoản thử của mình, chạy hết bảng kịch bản.
2. Chia sẻ → "Thêm vào MH chính", mở từ icon, chạy lại bảng. Phải đăng nhập lại là bình thường: app đã cài giữ cookie riêng với Safari.
3. Gặp lỗi: chụp hoặc quay màn hình, ghi vào bảng kết quả. Chưa sửa gì trong vòng 1.

**Tài khoản thử:** mỗi người tự đăng ký một tài khoản email trên production, tên dễ nhận ra (có chữ "Thử"). Danh sách email giữ trong nhóm, **không ghi vào repo** (repo public), để xoá cùng dữ liệu thử trước buổi bảo vệ (Q10, bước M6). Khu quản trị dưới 768 (Q5) thử bằng tài khoản ADMIN của Dương.

**Xem lỗi trên máy thật:** iPhone: Cài đặt → Safari → Nâng cao → bật Web Inspector. Cắm cáp vào Mac; Safari trên Mac: Cài đặt → Nâng cao → bật tính năng cho nhà phát triển web (Show features for web developers); menu Phát triển (Develop) → tên iPhone → chọn trang. Xem được cả app đã cài.

**Kịch bản:**

| # | Thử | Đạt khi |
|---|---|---|
| 1 | Cài app: iPhone Safari → Chia sẻ → "Thêm vào MH chính" (Android nếu có: Chrome ⋮ → "Cài đặt ứng dụng"). Mở từ icon | Icon logo Leafy nền kem (Oat), tên Leafy (từ 11/12; trước là nền olive, tên Mambotanic), không có thanh địa chỉ |
| 2 | Đăng nhập email trong Safari và trong app đã cài; đăng nhập Google trong Safari, rồi trong app đã cài (T10) | Email: vào trang chủ, đóng mở lại app vẫn còn phiên. Google: chạy trong Safari; trong app đã cài nếu hỏng thì ghi "hỏng như dự đoán" (Q8), không tính là lỗi mới |
| 3 | Chọn loại cây → chụp lá bằng camera → cắt, xoay → gửi (T5). Lần khác từ chối quyền camera | Mở camera sau, có kết quả trong khoảng 15 giây (BR-10); bị từ chối thì có hướng dẫn cấp quyền và gợi ý "Tải ảnh lên" |
| 4 | "Tải ảnh lên" từ thư viện Ảnh, chọn ảnh chụp bằng iPhone (HEIC) (T6) | Nhận ảnh và có kết quả, hoặc báo đúng câu "Chỉ hỗ trợ ảnh JPG, PNG, dung lượng tối đa 10 MB" |
| 5 | Gõ ở màn đăng nhập, ô tìm kiếm thư viện, sheet "Thêm ghi chú", sheet "Đặt lịch nhắc", form sửa cây (T2, T3, V7); ưu tiên iPhone màn nhỏ (SE, mini) nếu nhóm có | Ô đang gõ không bị dock hay nút dính đáy che; tới được nút cuối khi bàn phím mở; trang không tự phóng to |
| 6 | Đi qua mọi màn trong app đã cài, chỉ dùng nút trong giao diện (T8); tài khoản ADMIN xem cả khu quản trị (Q5) | Màn nào cũng có đường quay lại; vuốt mép trái để quay lại cũng chạy |
| 7 | Bật chế độ máy bay ở một màn có dữ liệu, rồi tắt (T9) | Có báo mất mạng hoặc lỗi kèm "Thử lại"; bấm lại thì tải được |
| 8 | So giao diện với ảnh ở `docs/mobile_app/evidence/` | Nút viên thuốc, card bo lớn không viền, chip đang chọn nền đen, sheet đáy, toast đen; seam, notch ở kết quả chẩn đoán, chi tiết bệnh, "Cách hoạt động" |
| 9 | Đổi sang tiếng Anh; xoay ngang máy | Không tràn ngang, không chữ bị cắt; xoay ngang mà rộng từ 768 thì chuyển sang bố cục web là đúng |
| 10 | Nhìn vùng tai thỏ (Dynamic Island) và thanh home | Không che thanh trên, dock, nút chụp của camera, sheet đáy |
| S1 | Sau một lần deploy mới (báo trong nhóm), mở lại app đã cài (T14) | Thấy thay đổi mới, không phải cài lại |
| S2 | Ngay sau lần deploy đó, mở cả Safari lẫn app đã cài (T13) | Không có trang trắng, không lỗi tải trang |
| S3 | Tắt Wi-Fi, mở trang lần đầu bằng 4G | Trang chủ dùng được; ghi số giây để đưa vào quyển |

**Bảng kết quả vòng 1 (08–09/12):** ghi "Đạt" hoặc mô tả lỗi kèm tên ảnh chụp. Tổng hợp vào mục 5 (T2, T5, T6, T8 → T10, T13, T14) và mục 7.

| Mục | Dương | Huy | Hiếu |
|---|---|---|---|
| Đời máy · bản iOS | | | |
| 1 Cài app | | | |
| 2 Đăng nhập | | | |
| 3 Camera | | | |
| 4 Ảnh HEIC | | | |
| 5 Bàn phím | | | |
| 6 Quay lại | | | |
| 7 Mất mạng | | | |
| 8 Giao diện | | | |
| 9 Tiếng Anh, xoay ngang | | | |
| 10 Tai thỏ, thanh home | | | |
| S1 Cập nhật sau deploy | | | |
| S2 Không trang trắng | | | |
| S3 Mở bằng 4G (giây) | | | |

**Thử một bản sửa trên iPhone trước khi merge (tuỳ chọn, thường không cần):** kiểm khổ 390 bằng Playwright là đủ để merge, rồi xem trên production sau deploy. Khi thật cần, mở đường hầm HTTPS từ máy dev tới bản chạy local:

- ngrok gói miễn phí chỉ có một địa chỉ và không chia đường được, nên cần Caddy trên máy dev gom về cổng 8080 (`/api/*`, `/uploads/*` vào 4000, còn lại vào 3000) rồi `ngrok http 8080`. Trang cảnh báo của ngrok gói miễn phí có báo cáo làm hỏng tải JS trên iOS.
- Cloudflare Tunnel bản nhanh (`cloudflared tunnel --url http://localhost:8080`) không có trang cảnh báo, nhưng đổi địa chỉ mỗi lần chạy.
- Địa chỉ đường hầm truyền bằng biến môi trường trên dòng lệnh, không sửa `.env`: `NEXT_PUBLIC_API_URL` khi build frontend (`npm run build` rồi `npm run start`, không dùng bản dev); `FRONTEND_URL`, `STORAGE_PUBLIC_BASE_URL`, `GOOGLE_CALLBACK_URL` khi chạy backend.

## 13. Nguồn

- Next.js 16 (tài liệu đi kèm gói): `node_modules/next/dist/docs/01-app/02-guides/progressive-web-apps.md` (cài được khi có manifest và HTTPS, không bắt buộc service worker), `03-api-reference/03-file-conventions/01-metadata/manifest.md`, `02-guides/static-exports.md`. Kiểu `appleWebApp`, `interactiveWidget`: `node_modules/next/dist/lib/metadata/types/extra-types.d.ts`.
- iOS báo sai `display-mode`: [WebKit bug 264218](https://bugs.webkit.org/show_bug.cgi?id=264218); ghi chú PWA trên iOS: [firt.dev](https://firt.dev/notes/pwa-ios/).
- Google chặn OAuth trong WebView: [Google Developers Blog, 2021](https://developers.googleblog.com/upcoming-security-changes-to-googles-oauth-20-authorization-endpoint-in-embedded-webviews/).
- Trusted Web Activity: [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap), [web.dev: dùng PWA trong app Android](https://web.dev/articles/using-a-pwa-in-your-android-app).
- App đã cài trên iOS giữ cookie riêng với lớp Safari mở trang OAuth (T10): [Netguru](https://www.netguru.com/blog/how-to-share-session-cookie-or-state-between-pwa-in-standalone-mode-and-safari-on-ios), [PR #663](https://github.com/warren-wyn-dev/wynteam/pull/663), [issue #1267](https://github.com/bulwarkmail/webmail/issues/1267).
- Quyền camera trong app đã cài trên iOS: [WebKit bug 215884](https://bugs.webkit.org/show_bug.cgi?id=215884). iOS đổi HEIC sang JPEG khi `accept` không có HEIC: [WebKit bug 292350](https://bugs.webkit.org/show_bug.cgi?id=292350).
- ngrok gói miễn phí: [hạn mức](https://ngrok.com/docs/pricing-limits/free-plan-limits), [internal endpoints chỉ ở gói Pay-as-you-go](https://ngrok.com/docs/universal-gateway/internal-endpoints), [trang cảnh báo (ERR_NGROK_6024)](https://ngrok.com/docs/errors/err_ngrok_6024), [báo cáo trang cảnh báo làm hỏng tải JS trên iOS](https://ktaka-ccmp.github.io/oauth2-passkey/compatibility/ios-safari.html).
- Next.js 16: `allowedDevOrigins` (`node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/allowedDevOrigins.md`), thứ tự nạp biến môi trường (`01-app/02-guides/environment-variables.md`, `process.env` trước `.env.local`).
