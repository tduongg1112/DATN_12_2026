# Kết quả W1: chỗ lệch, chỗ mơ hồ và nghi vấn cho W2

> **Trạng thái:** Dương chốt 05/12/2026: OQ-90 → OQ-106 theo đề xuất, OQ-29 và OQ-30 giữ như đang có. **12/12/2026:** đã áp dụng trọn bộ mục 2.2 (đồng bộ tài liệu cũ khớp với code & quyết định hiện tại) theo duyệt của Dương. Nguồn: 7 file `docs/<f>/test_case_<f>.md` viết ở W1 (`docs/web_test_plan.md`). Cột "Truy vết" của test case ghi `LỆCH-n` theo số **riêng của từng file**; tra bảng mục 2 để biết `LỆCH-n` đó thành OQ nào hoặc được xử lý thế nào.
> Sau khi Dương chốt: đổi `LỆCH-n` trong test case thành mã OQ, sửa ca theo quyết định, rồi `/cross-check <f> docs`.

## 1. Số ca

| Feature | Số ca | Cao / TB / Thấp | Đã có test (đủ hoặc một phần) | Mới: Playwright | Mới: e2e | Tay | LỆCH |
|---|---|---|---|---|---|---|---|
| `auth` | 85 | 48 / 29 / 8 | 39 (8 cần thêm assert) | 32 | 7 (+4 unit) | 3 (Google thật) | 8 |
| `catalog` | 95 | 53 / 41 / 1 | 36 (14 cần mở rộng) | 39 | 19 chỉ mới (+1 unit) | 0 | 7 |
| `disease_library` | 62 | 26 / 30 / 6 | 20 (4 cần bổ sung) | 32 | 10 | 0 | 5 |
| `diagnosis` | 77 | 58 / 18 / 1 | 34 (8 cần thêm) | 36 (4 dùng AI thật) | 5 | 2 | 7 |
| `history` | 80 | 44 / 33 / 3 | 24 | 45 | 11 | 0 | 3 |
| `my_plants` | 108 | 46 / 54 / 8 | 56 (27 cần bổ sung) | 35 | 14 (+1 unit) | 2 | 5 |
| `dashboard` | 64 | 31 / 28 / 5 | 23 (9 cần thêm e2e) | 31 | 9 (+1 unit) | 0 | 6 |
| **Tổng** | **571** | **306 / 233 / 32** | | **≈ 250** | | **7** | **41** |

Cả 7 file đã qua kiểm bằng script: mọi dòng đủ 10 cột, mã liền số, 306 tên test ở cột "Kiểm bằng" đều có nguyên văn trong code.

## 2. Chỗ lệch và cách xử lý

### 2.1 Cần Dương quyết → OQ mới (ghi ở `docs/_shared/open_questions.md`)

| OQ | Feature · LỆCH | Tóm tắt | Đề xuất |
|---|---|---|---|
| OQ-90 | `auth` · 1 | Đăng nhập sai thì code xoá ô mật khẩu (`login-view.tsx:94-96`, screens S1 ✎); specs mục 5 "không xoá dữ liệu đã nhập" | Giữ code, specs ghi ngoại lệ cho ô mật khẩu |
| OQ-91 | `catalog` · 1 | API bắt buộc `status` khi tạo bệnh (`admin-catalog.dto.ts:229-231`, unit khẳng định); specs BR-06 mặc định `DRAFT` | `status` tuỳ chọn, mặc định `DRAFT`; sửa DTO và unit |
| OQ-92 | `catalog` · 4, 5 | Backend nhận mọi mã lớp ≤ 100 ký tự, không kiểm có trong mô hình (BR-02); mã của loại cây khác chưa có dòng vẫn gán được (BR-16); giao diện không lọc mã theo loại cây | Lọc và kiểm mã theo mô hình của đúng loại cây (giao diện lọc, backend chặn); hỏi cùng nhóm AI |
| OQ-93 | `catalog` · 7 | M1 lỗi: code còn mục "Chưa gán" ở ô mã lớp; screens S2 chỉ còn mã đang gán | Giữ code (gỡ mã vẫn an toàn), sửa screens |
| OQ-94 | `disease_library` · 4 | Trang chủ có 2 loại tag nổi bật (tag hero + "Đang phổ biến"); screens "tối đa 1 loại" | Chấp nhận, sửa screens |
| OQ-95 | `disease_library` · 5 | Ghi công ảnh CC BY / CC BY-NC-SA (OQ-73) chỉ nằm trong `alt`, không hiện trên màn | Hiện chú thích nhỏ dưới ảnh chính S3; thêm vào BR-06 và screens |
| OQ-96 | `diagnosis` · 1 | Mọi 400/422 của AI thành `AI_IMAGE_REJECTED` ("chụp lại"), kể cả ảnh hỏng, loại cây chưa có mô hình; BR-10 chỉ lớp lọc mới dùng mã này | Chỉ lỗi của lớp lọc dùng `AI_IMAGE_REJECTED`; lỗi khác theo BR-10 |
| OQ-97 | `diagnosis` · 2 | Ảnh thân cây lọt lớp lọc (OQ-88 chốt chặn); `gate.py` không có câu mô tả thân; README ghi có chặn | Thêm mô tả thân, đo lại bộ ảnh; lọt thì ghi giới hạn. Dương + nhóm AI |
| OQ-98 | `diagnosis` · 3 | Làm tròn 4 chữ số rồi mới so ngưỡng: 0,89995 thành `DISEASE` | So trên giá trị gốc, chỉ làm tròn khi lưu và hiển thị |
| OQ-99 | `diagnosis` · 4 | Trình duyệt kiểm định dạng theo `file.type`: GIF/WebP đổi đuôi được nén thành JPEG và lọt; Android trả `type` rỗng thì ảnh hợp lệ bị từ chối | Kiểm theo chữ ký tệp (vài byte đầu) |
| OQ-100 | `diagnosis` · 5 | AI trả nhiều hơn `top_k` thì lưu hết; `AI_TOP_K` không giới hạn trên (BR-13 tối đa 3) | Cắt còn 3 dự đoán cao nhất; giới hạn `AI_TOP_K` 1–3 |
| OQ-101 | `diagnosis` · 6 | `/uploads` công khai, không hết hạn, không kiểm chủ sở hữu (bản lưu cục bộ); specs mục 6 ghi S3 + presigned URL | Bản dev chấp nhận; chốt cách bảo vệ ảnh khi deploy (TD-07). TC-DIAG-029 `BLOCKED` tới lúc đó |
| OQ-102 | `history` · 3 | "Hoàn tác trong 5 giây": toast dừng đếm khi rê chuột, focus, cửa sổ mất focus (Base UI) | Chấp nhận (WCAG 2.2.1), ghi vào BR-08 |
| OQ-103 | `my_plants` · 1, 2 (và dashboard `tz`) | "Hôm nay" chưa có múi giờ: API ngày trồng, ngày thực hiện nhận tới ngày mai (UTC + 1); `plant_logs.action_date` mặc định `CURRENT_DATE` theo UTC nên 00:00–06:59 giờ Việt Nam ghi ngày hôm qua | "Hôm nay" theo giờ Việt Nam (UTC+7); sửa DTO và cách ghi ngày |
| OQ-104 | `my_plants` · MH-1 | BR-16 (không tạo nhắc SYSTEM khi đã có nhắc cùng loại đang bật) mâu thuẫn BR-20/US-12 (luôn có lịch mặc định); code luôn tạo RECHECK SYSTEM | Theo BR-20; BR-16 chỉ áp cho gợi ý tưới, bón |
| OQ-105 | `dashboard` · 1 | Bấm bệnh ở bảng xếp hạng mở chi tiết gồm cả lượt "Chưa xác định" có hạng 1 là bệnh đó, nên số dòng nhiều hơn số trên bảng | Link thêm `result=DISEASE`; api doc ghi rõ |
| OQ-106 | `dashboard` · 3 | API nhận `to` sau hôm nay (OQ-61 chốt "không sau hôm nay"); chỉ chặn `from` | API chặn `to` sau 00:00 ngày mai theo `tz` |

Câu chữ còn "Chờ Dương duyệt" mà nhiều ca dựa vào: **OQ-29** (câu lỗi dự phòng của backend), **OQ-30** (câu lỗi mạng, không có quyền, 404 của frontend). Cần duyệt trước khi test case chuyển `REVIEWED`.

### 2.2 Tài liệu cũ, code đúng theo quyết định đã có → sửa tài liệu (chờ Dương cho phép sửa một lượt)

| Feature · LỆCH | Sửa ở | Nội dung |
|---|---|---|
| `auth` · 2 | specs mục 6 | Route công khai thêm `/auth/refresh`, `/auth/logout`, `/auth/google` |
| `auth` · 3 | specs BR-05 | Mật khẩu tối đa 72 ký tự (OQ-32) |
| `auth` · 4; `catalog` · 6; `diagnosis` · 6 (phần nơi lưu); `my_plants` · 5 | specs mục 6/7 các feature | Bản dev lưu đĩa cục bộ (TD-01 sửa 21/11), S3 khi deploy |
| `auth` · 5 | specs mục 5 | Khuôn "Xác thực", nền `canvas` |
| `auth` · 7 | `api_auth.md` A4 | Chỉ xoá phiên khi token là token hiện hành |
| `auth` · 8 | `screens/auth.md` | Tiêu đề `type-page-title`, email trong menu `type-body` (DS2-22) |
| `catalog` · 2 | specs BR-12 | Ẩn loại cây chỉ ẩn bệnh đang công khai; bệnh nháp giữ nguyên (OQ-54) |
| `catalog` · 3 | specs BR-18 | Nhãn tạo khi chọn mã ở form hoặc khi `seed:real`; M1 chỉ đối chiếu |
| `disease_library` · 1; `history` · 2 | `api_*.md`, `database_design_*.md` | Ô tìm khớp cả tên tiếng Anh (`specs_i18n` BR-12) |
| `disease_library` · 2 | `api_disease_library.md`, `database_design_disease_library.md` | Số cũ: trang chủ 4 thẻ, 26 bệnh, 7 loại cây, specs 0.6 |
| `disease_library` · 3 | specs mục 5; chú thích `app/(user)/page.tsx:10`, `disease-card.tsx:20` | Trang chủ hướng A |
| `disease_library` · 4 | `screens/disease_library.md` | Bỏ luồng "S1 rỗng", câu "Thư viện bệnh đang được cập nhật.", sửa ghi chú BR-14 |
| `diagnosis` · 7 | specs BR-18, BR-22 | Nhãn "Nguy hại thấp/trung bình/cao" (OQ-38), nút "Lưu vào cây trồng" (đã duyệt ở screens) |
| `history` · 1 | `api_history.md`, `database_design_history.md`, `screens/history.md` | "Lưu vào cây trồng" đã nối (`plant` có giá trị); specs 0.4 |
| `my_plants` · 3 | `api_my_plants.md` mục phạm vi | Lịch kiểm tra lại mặc định theo `recheck_days`; R2 không còn gợi ý RECHECK (OQ-84) |
| `my_plants` · 4 | `database_design_my_plants.md` Q10 | Job lặp `LIMIT 1` mỗi giao dịch, tối đa 100 lần |
| `dashboard` · 2 | `api_dashboard.md` bảng kiểm | Giới hạn 366 ngày có dung sai 1 giờ |
| `dashboard` · 4, 5, 6 | specs Bảng 4.12, US-01, mục 5 | Hai chỉ số là dòng trong card "Chất lượng mô hình"; 4 nhóm chỉ số; sidebar tối thay "dock dọc" |

### 2.3 Lỗi code rõ, sửa ở W2

- `auth` · 6: bấm Back ở trang chọn tài khoản Google ra trang lỗi `app/error.tsx` thay vì màn đăng nhập (mở từ 02/12). Nghi `google-button.tsx:43-49`, `auth-provider.tsx:98-108` (bfcache).
- `my_plants` · 2: `plant_logs.action_date DEFAULT CURRENT_DATE` theo UTC (sửa theo OQ-103).

## 3. Chỗ specs mơ hồ (W1 đã chọn cách viết ca, Dương xem khi duyệt)

- **`auth`:**
  - BR-03: USER có `next` trỏ `/admin`, `/login`, `/register` thì code đưa về `/`.
  - BR-08: đăng nhập Google có đưa bộ đếm sai về 0 không (ca theo api A6: không).
  - BR-12: đăng xuất khi mất mạng.
  - BR-09: coi Back là huỷ.
  - BR-04: Google khác nhưng cùng email.
  - BR-13: `ADMIN_EMAIL` đã là USER.
  - BR-16: định dạng ảnh chỉ có ở OQ-33.
- **`catalog`:**
  - BR-13: không có route xoá loại cây.
  - BR-15: còn mã chưa gán.
  - BR-08: lịch sử của bệnh đã ẩn.
  - BR-09: "dữ liệu chẩn đoán" gồm những gì.
  - BR-06: bệnh nháp có được nổi bật không.
  - BR-07: tiêu chí "đúng như người dùng thấy".
  - BR-01: cột "Loại cây".
  - BR-19: ngừng dùng nhãn bằng tay hay tự động.
  - BR-05: khoảng trắng ở giữa tên.
- **`disease_library`:**
  - BR-08: chiều sắp xếp.
  - BR-04: phá hoà, cửa sổ 30 ngày, ngưỡng, có đếm lượt đã xoá không.
  - BR-05: tìm không dấu, chuẩn Unicode, độ dài tối đa.
  - BR-06: câu "chỉ mang tính tham khảo", ẩn mục rỗng, câu lỗi 404.
  - BR-11: câu rỗng khi chỉ lọc loại cây.
  - BR-12: số liệu 0 hoặc lỗi.
- **`diagnosis`:**
  - BR-10: giữ ảnh ở đâu.
  - BR-27: cây tạo từ lượt chưa xác định mang tình trạng `NOT_DIAGNOSED`.
  - BR-28: chưa có tiêu chí tỉ lệ chặn.
  - AI thật chưa có tiêu chí độ đúng (ngưỡng 0,9 tạm, golden test TD-39).
  - Tốc độ 3 s / 1 s chưa chốt.
  - Nút "Huỷ" không dừng máy chủ (N4).
  - TD-17: "ảnh gốc" thực ra đã nén.
- **`history`:**
  - BR-09: chưa kiểm được (chưa có chức năng xuất dữ liệu).
  - Biên đúng 5,000 giây.
  - Ô ngày tương lai hoặc sai.
  - Loại cây đã ẩn ở bộ lọc và ở "Chẩn đoán lại".
  - "—" cho lượt khoẻ mạnh hoặc chưa xác định (OQ-43).
  - Xoá lượt đã gắn cây.
- **`my_plants`:**
  - MH-2: cây tạo từ lượt chưa xác định.
  - MH-4: "Đã khỏi" chọn từ "Khoẻ mạnh".
  - MH-5: "Để sau" ở H6.
  - MH-6: xoá lượt bệnh gần nhất làm mất card "Bệnh đang mắc".
  - MH-7: "Bị bệnh lại" khi chưa có lượt bệnh.
  - MH-8: 365 ngày tính theo ngày lịch hay 365 × 24 giờ.
- **`dashboard`:**
  - "Lượt mới nhất" theo `completed_at`.
  - Hoà thì theo tên tiếng Việt hay tiếng Anh, thứ tự chữ có dấu.
  - Trang vượt số trang ở API.
  - Khoảng thời gian trên URL sai thì về 30 ngày.

## 4. Nghi vấn cho W2 (review code), theo feature

**`auth`**
- `auth.service.ts:134-138`: gắn Google theo email ghi đè `google_id` cũ.
- Callback nhận `?code=a&code=b` thì trả 400 JSON thay vì 302 (`dto/auth.dto.ts:62-74`).
- Refresh không nguyên tử: 2 lần refresh đồng thời cùng token đều qua (`session.service.ts:86-131`). `JSON.parse` không bắt lỗi (`:124`).
- Đăng xuất khi mất mạng chỉ xoá phía client (`auth-provider.tsx:118-126`); access token còn dùng được 30 phút.
- Tài khoản đang khoá trả 423 mà không chạy bcrypt, nên đo thời gian phản hồi biết được tài khoản đang khoá (nhỏ).
- `base-seed.ts:36`: `ADMIN_EMAIL` đã là USER thì seed bỏ qua, không báo gì.
- `profile-view.tsx:81-87`: GIF đổi đuôi `.jpg` thành JPEG.
- Đăng nhập lại không thu hồi phiên cũ (`auth.controller.ts:169-180`).
- `.slice(0, 100)` cắt đôi emoji (`auth.service.ts:142-145`); giới hạn 72 ký tự so với 72 byte của bcrypt.
- Regex email ở frontend lỏng hơn backend (`validation.ts:14`); `?error=google` còn trên URL nên tải lại vẫn hiện lỗi.

**`catalog`**
- `disease-list-view.tsx:134-182`: ẩn/hiện khi đang lọc làm trang vượt số trang ("21–20 trên 20").
- `admin-diseases.service.ts`:
  - `:244-250`, `:453-458`: đọc ảnh cũ ngoài khoá, mất ảnh khi có yêu cầu đồng thời.
  - `:348-354`: tệp mồ côi.
  - `:388-399`: tên trùng khác hoa thường đều qua khi gửi song song.
  - `:330-331`, `:348-377`: bệnh nháp đã có dữ liệu không xoá được mà cũng không ẩn được.
- Upload giữ trong bộ nhớ tới khoảng 200 MB mỗi request, không có throttler (`catalog-upload.interceptor.ts:21-27`). Gửi sai tên trường thì câu lỗi gây hiểu nhầm.
- GIF đổi đuôi được nhận; nén không nhỏ hơn thì gửi ảnh gốc và nhận 400 (`lib/device/image.ts:21-26`).
- `model-label.service.ts:83` và `:128` sắp xếp không thống nhất.
- Sửa mã loại cây tự do được nên có thể làm sai `crop_code` gửi AI (`admin-crops.service.ts:177-185`).
- `label-assignment.ts:97-123`: gán lại nhãn đã tắt nhưng đã có dự đoán thì đổi lịch sử, trái BR-09.
- Test e2e:
  - `:367-375` có tên "C1 … đang ẩn" nhưng không có loại cây ẩn nào;
  - `:288-291` chỉ kiểm 401 trên 1 route.

**`disease_library`**
- `q` chứa `%00` (NUL): nghi trả 500 (`library.dto.ts:37-42`); các ô tìm khác có thể cũng vậy.
- Không chuẩn hoá Unicode: từ khoá dạng NFD không khớp tên lưu dạng NFC (cả `history.service.ts:85-91`).
- Test thiếu:
  - chưa có test top N trên CSDL;
  - e2e 404 không kiểm `code`.
- S2:
  - Quay lại từ S3 thì mất trang 2 trở đi và vị trí cuộn (`library-list-view.tsx:121-123`).
  - L1 lỗi: chip rỗng, không báo lỗi, không có "Thử lại".
  - `?crop=` lạ thì tự về "Tất cả".
  - "Xem thêm" không truyền AbortSignal nên kẹt `loadingMore` (`:137`).
- S3: `key={image.url}` trùng khi hai ảnh cùng URL.
- "Đang phổ biến" không có cache.
- Ngoài feature: TC-I18N-013 ghi sai thứ tự loại cây (Tomato id 3 đứng trước Bell pepper id 4).

**`diagnosis`**
- `web-camera.ts:45-48`: `play()` lỗi thì không dừng stream, camera vẫn bật.
- `diagnose-flow.tsx`:
  - `?plantId=` lỗi hoặc là cây của người khác thì lặng lẽ chẩn đoán thường.
  - Cây có loại cây đang ẩn: người dùng kẹt ở lỗi "Vui lòng chọn loại cây".
  - `PLANT_NOT_FOUND` bị coi là thử lại được nên "Thử lại" lặp mãi (`:232-243`).
- `http-ai-client.ts`:
  - Hết thời gian chờ khi đang đọc body bị xếp vào `invalid_response` (`:86-93`).
  - AI trả 413 thì người dùng thấy "Hệ thống đang bận".
- `diagnosis.service.ts`:
  - `:212`: lượt đã COMPLETED mà `getOwn` lỗi thì client thử lại và tạo lượt trùng.
  - `:321-337`: `markFailed` nuốt lỗi nên lượt có thể kẹt `PROCESSING`.
- `result-cards.tsx:230-262`: lượt DISEASE mà `disease` null thì hiện phần thân của UNCERTAIN.
- `notifications.service.ts:76-82`: ADMIN thêm sau không nhận thông báo nhãn lạ.
- `ai_service/app/preprocess.py:16-22`: PNG dưới 10 MB nhưng rất nhiều điểm ảnh vẫn được giải mã (bom giải nén).
- Upload giữ 2 × 20 MB trong bộ nhớ mỗi request, không có throttler.

**`history`**
- Xoá gặp 404 (lượt đã xoá ở tab khác) chỉ báo toast, danh sách không tải lại (`history-list-view.tsx:309-312`).
- `?q=` dài hơn 100 ký tự từ URL thì ra màn lỗi (`:65`).
- `?crop=` là id ẩn hoặc không tồn tại: chip có thể hiện id thô.
- Nhóm "Hôm nay" không đổi khi trang mở qua nửa đêm (`:318`).
- `page` lớn tới `MAX_SAFE_INTEGER`: cần thử xem có ra 500 không.
- "Chọn tất cả" thay lựa chọn cũ thay vì gộp thêm.
- Xoá lượt DISEASE mới nhất của cây: tình trạng giữ nguyên nhưng "Bệnh đang mắc" mất.

**`my_plants`**
- `fit()` cắt chuỗi theo UTF-16 nên tách đôi emoji (`reminder-rules.ts:115-117`); `maxLength` của textarea đếm emoji là 2.
- `changeStatus` đọc `diagnosesOf` ngoài giao dịch (`plants.service.ts:306`).
- D1 ghi `created_at` trước khi gọi AI: nếu người dùng đổi tình trạng trong lúc chờ AI thì lượt mới không còn là "mới nhất", nên không áp tình trạng và không đặt lịch mặc định.
- `upsertDefaultRecheck` chỉ dời dòng đầu; các dòng RECHECK SYSTEM trùng từ trước 01/12 không được dọn (`:586-599`).
- R1 kiểm body trước khi kiểm chủ cây, nên gửi body sai vào cây người khác nhận 400 thay vì 404 (`plants.controller.ts:119-126`).
- `today` của form ghi chú đóng băng lúc mở (`plant-sheets.tsx:108`).
- Lỗi theo trường hiện 2 lần: dưới ô và ở FormError (`plant-sheets.tsx:139-140`, `plant-form.tsx:147-150`).
- e2e A1 dùng `recheck_days` = 7, trùng giá trị mặc định nên không bắt được lỗi dùng sai giá trị dự phòng; ca 084 nên dùng bệnh 5 ngày.

**`dashboard`**
- e2e `dashboard.e2e-spec.ts:420-426` so phiên bản mô hình bằng lượt mới nhất toàn hệ thống. Đây có thể là nguyên nhân test fail khi chạy song song.
- Hoà ở vị trí thứ 5 cho kết quả khác nhau giữa tiếng Việt và tiếng Anh.
- `model_version` NULL thì màn hiện "—".
- Tên múi giờ mà Node biết nhưng PostgreSQL không biết thì ra 500 (`dto :38-54`).
- Một số truy vấn không nối dự đoán hạng 1 (`service :246-255`, `:291-322`).
- Mốc "hiện tại" chốt lúc mở trang.
- Câu đếm và câu lấy trang chạy song song: trang rỗng mà `total` > 0 thì màn có thể kẹt ở khung chờ.

## 5. Ghi chú dữ liệu và cách chạy cho W3

- **`auth`:** tạo ADMIN và dọn dữ liệu cho Playwright qua `docker exec postgres_db psql` (frontend không có `pg`, không đọc `.env`); 3 ca Google thật chạy tay.
- **`catalog`:** S6 và trạng thái lỗi giả lập M1/M2 bằng `page.route`. **Không gọi M2 thật** vì nó tắt nhãn trên toàn bộ CSDL dev.
- **`disease_library`:** dùng 26 bệnh thật; trạng thái rỗng và lỗi giả lập bằng `page.route`. TC-LIB-060 sẽ FAIL tới khi sửa lỗi tràn ngang ở 360 (`web_test_plan.md` mục 6.1).
- **`diagnosis`:**
  - Ảnh lá 7 loại cây có ở `data/images/diseases/`; `Apple_3`, `Tomato_3`, `Maize_3` là ảnh quả hoặc thân. Thư mục `data/` không vào git.
  - Còn thiếu: ảnh không phải lá, ảnh hoa, tệp sai định dạng hoặc giả đuôi, `model/golden/` (TD-39). Bộ ảnh mẫu cho test tự động phải đặt ở chỗ có trong git (vd `backend/test/fixtures/`, `frontend/e2e/fixtures/`), hỏi Dương trước khi thêm ảnh vào repo.
  - Ảnh 10 MB sinh ngay trong test.
- **`history`:** USER A với 25 lượt quanh mốc T; USER B, C, D, E; ADMIN; 3 cây (`test_plan_history.md` mục 4).
- **`my_plants`:**
  - Job nhắc của backend dev dùng chung CSDL với test, có thể gửi trước những nhắc mà test tạo ra (cách tránh ở test plan).
  - Ca chờ job cần `test.setTimeout` dài hơn 60 giây.
  - TC-PLANT-059 phải chạy trong khung 00:00–06:59 giờ Việt Nam.
- **`dashboard`:** chỉ số theo khoảng dùng các khoảng năm 2000–2001 (CSDL dev trống ở đó; kiểm còn rỗng trước khi seed). Phiên bản mô hình và số bệnh công khai so phần chênh trước/sau; chạy riêng file.
