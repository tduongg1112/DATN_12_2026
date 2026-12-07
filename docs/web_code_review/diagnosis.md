# W2 · `/review-code diagnosis` (05/12/2026)

> Phạm vi: `backend/src/modules/diagnosis/**` (trừ `history/`), `plants/notifications.service.ts` (nhánh nhãn lạ), `ai_service/app/**` + test, `frontend/app/(user)/diagnose/**`, `components/diagnosis/**`, `lib/diagnosis/**`, `lib/device/**`, `backend/test/diagnosis.e2e-spec.ts` và unit spec trong mô-đun. Review toàn bộ code của feature (nhánh `tduong-dev`, HEAD `b5b4156`), không theo diff.
> Căn cứ: `.claude/rules/**`, skill `review-code`, `docs/web_test_plan.md` mục 6.2, 6.4, specs/api/database_design của `diagnosis`, `design_system/screens/diagnosis.md`, `data_model.md`, `docs/image_gate_plan.md`, `ai_service/README.md`, `test_case_diagnosis.md`, `web_test_findings.md` mục 2–4, OQ-96 → OQ-101 (chốt 05/12 "Theo đề xuất").
>
> **Lệnh đã chạy (chỉ đọc, không đụng repo):**
> - `cd backend && npx vitest run src/modules/diagnosis src/common/storage`: 11 file, **97/97 pass**.
> - `cd ai_service && .venv/bin/python -m pytest -q`: **25 pass, 4 skip** (golden, ảnh lab, 2 ca `GATE_SAMPLES_DIR`).
> - `npx tsc --noEmit` ở `backend/` và `frontend/`: không lỗi.
> - Script Pillow trong scratchpad (không gọi AI service): PNG 12000 × 12000 chỉ **137 KB**, `Image.open` chỉ phát `DecompressionBombWarning` (xem A11).
> - Không chạy build, migration, e2e, không gọi AI service.
>
> **Tổng:** Chặn 0 · Quan trọng 6 (A11 + 5 việc theo OQ ở mục C) · Nhỏ 16 (9 ở mục A, 7 ở mục B) · Không phải lỗi 2.

## A. Nghi vấn W1

| # | Nghi vấn (findings mục 4) | Kết luận | Mức | file:dòng | Lý do |
|---|---|---|---|---|---|
| A1 | `play()` lỗi thì không dừng stream | Đúng lỗi | Nhỏ | `frontend/lib/device/web-camera.ts:45-48`; `components/diagnosis/camera-view.tsx:49-69` | `stream` đã cấp ở :38 nhưng `await video.play()` (:48) ném thì `start` ném theo, không `track.stop()`. `camera-view` bỏ qua lỗi khi `cancelled` và `sessionRef` còn `null`, nên không ai dừng track. Kịch bản: đóng lớp máy ảnh (X/Esc) ngay sau khi cấp quyền, lúc `play()` chưa xong (phần tử video bị gỡ → `AbortError`); hoặc ở dev, React StrictMode chạy effect hai lần trên cùng thẻ `<video>`, lần 2 gán `srcObject` mới làm `play()` lần 1 bị `AbortError` → stream 1 sống tới khi rời trang (đèn camera vẫn sáng). Sửa: `try { await video.play() } catch (e) { stream.getTracks().forEach(t => t.stop()); video.srcObject = null; throw toCameraError(e) }` |
| A2 | `?plantId=` lỗi hoặc cây người khác thì lặng lẽ chẩn đoán thường | Đúng một phần | Nhỏ | `components/diagnosis/diagnose-flow.tsx:104-112`, `:260-261` | 404 (cây người khác/đã xoá) → chẩn đoán thường là cố ý (JSDoc :87-89) nhưng `screens/diagnosis.md` và `screens/my_plants.md:24` chưa ghi. Phần sai: lỗi mạng hoặc 5xx khi tải cây cũng rơi vào nhánh này (`waitingPlant` = false khi có `error`), không báo lỗi, không "Thử lại", D1 gửi không có `plantId` nên kết quả không tự gắn cây (trái BR-24, fe-coding-rules mục 7 "đủ trạng thái lỗi"). Sửa: chỉ `error.status === 404` mới chẩn đoán thường; lỗi khác hiện câu lỗi + "Thử lại" (`plantRequest.reload`) trong card "Loại cây", chưa cho gửi |
| A3 | Cây có loại cây đang ẩn: kẹt ở "Vui lòng chọn loại cây" | Đúng lỗi | Nhỏ | `diagnose-flow.tsx:135-139`, `:230-236`; `diagnosis.service.ts:93-94`; `components/plants/plant-detail-view.tsx:221-229`, `:337-346` | Chi tiết cây luôn có "Chẩn đoán lại" kể cả khi loại cây bị ẩn. Ở `/diagnose?plantId=` chip khoá theo `plant.crop`; D1 trả 400 `CROP_NOT_FOUND` → hiện "Vui lòng chọn loại cây" dưới chip **đã chọn sẵn**, `crops.reload()` không đổi gì vì danh sách là `[plant.crop]` → ngõ cụt, câu sai ngữ cảnh. Specs (BR-07, BR-24, catalog BR-12) không định nghĩa ca này: cần Dương chốt (ẩn nút "Chẩn đoán lại" khi loại cây ẩn, hoặc câu riêng ✎ ở S1) |
| A4 | `PLANT_NOT_FOUND` bị coi là thử lại được | Đúng lỗi | Nhỏ | `diagnose-flow.tsx:238-242` | `retryable = !IMAGE_ERROR_CODES.has(code)` nên 404 `PLANT_NOT_FOUND` có nút "Thử lại" gửi lại đúng `plantId` cũ → 404 mãi. Kịch bản: mở `/diagnose?plantId=5`, xoá cây ở tab khác, bấm "Tiếp tục". Sửa: `retryable = !isApiError(error) \|\| error.status === 0 \|\| error.status >= 500` (xem D, fe-coding-rules mục 5) |
| A5 | Hết thời gian chờ khi đang đọc body bị xếp vào `invalid_response` | Đúng lỗi | Nhỏ | `backend/src/modules/diagnosis/ai/http-ai-client.ts:86-93` | `AbortSignal.timeout` (:57) vẫn hiệu lực khi đọc body; `res.json()` ném `TimeoutError` và bị `catch {}` đổi thành `invalid_response`. Người dùng vẫn thấy 503 [BẬN] (cùng mã), chỉ log ghi sai nguyên nhân ("AI trả sai hợp đồng"). Sửa: trong `catch (err)` kiểm `err.name === 'TimeoutError' \|\| 'AbortError'` → `timeout`. Thêm unit: body treo quá `timeoutMs` → `timeout` |
| A6 | AI trả 413 thì người dùng thấy "Hệ thống đang bận" | Không phải lỗi | — | `diagnosis.service.ts:104-105`; `ai_service/app/config.py:59`; `http-ai-client.ts:79-85` | Backend chặn ảnh > 10 MiB trước khi gọi AI và `MAX_IMAGE_BYTES` của AI mặc định cũng 10 MiB, nên 413 chỉ xảy ra khi cấu hình hai bên lệch. Khi đó OQ-96 chốt "lỗi khác của AI theo BR-10" = 503 [BẬN], đúng như code. Gợi ý ghi vào `ai_service/README.md:28`: `MAX_IMAGE_BYTES` phải ≥ `STORAGE_MAX_BYTES` của backend |
| A7 | Lượt đã COMPLETED mà `getOwn` lỗi thì client thử lại, tạo lượt trùng | Đúng lỗi (hiếm) | Nhỏ | `diagnosis.service.ts:211-212` | Giao dịch đã commit (lượt COMPLETED, đã áp vào cây, đã tạo/dời lịch RECHECK) rồi mới đọc lại; đọc lỗi (CSDL chập chờn, sau này `resolveUrl` của S3) → 500 → S4 cho "Thử lại" → lượt thứ hai, cây bị áp kết quả hai lần, lịch sử có hai dòng. Xác suất thấp (đọc ngay sau commit). Sửa nhẹ: bọc `getOwn` sau commit, lỗi thì thử đọc lại 1 lần rồi mới ném; ghi `diagnosisId` vào log |
| A8 | `markFailed` nuốt lỗi nên lượt có thể kẹt `PROCESSING` | Đúng lỗi | Nhỏ | `diagnosis.service.ts:321-337` | Nuốt lỗi là cố ý (giữ lỗi gốc cho client). Nhưng không có gì dọn lượt `PROCESSING` cũ: ngoài lúc `markFailed` lỗi, tiến trình backend chết giữa lúc chờ AI (`nest start --watch` khởi động lại mỗi lần sửa code) cũng để lại lượt `PROCESSING`, `completed_at` NULL mãi. Không lộ ra lịch sử/dashboard (chỉ đếm COMPLETED, OQ-23) nên chỉ sai dữ liệu thống kê. Sửa (cần Dương duyệt vì là hành vi mới): lúc khởi động (`onApplicationBootstrap`) đặt `FAILED, completed_at = now()` cho lượt `PROCESSING` có `created_at < now() - (AI_TIMEOUT_MS + 1 phút)` |
| A9 | Lượt DISEASE mà `disease` null thì hiện thân của UNCERTAIN | Không phải lỗi | — | `components/diagnosis/result-cards.tsx:230-262`; `diagnosis-result.ts:24-25`; `catalog/entities/model-label.entity.ts:38-41` | `resultType = DISEASE` chỉ khi nhãn hạng 1 có `label_type = DISEASE`, mà CHECK `ck_model_labels_disease_matches_type` + FK `disease_id` (data_model.md:113-114) bảo đảm có bệnh. Nhánh `else` chỉ là phòng thủ |
| A10 | ADMIN thêm sau không nhận thông báo nhãn lạ | Đúng lỗi (theo nghĩa "mọi ADMIN") | Nhỏ | `backend/src/modules/plants/notifications.service.ts:76-82` | `existsBy({ userId: In(mọi ADMIN hiện tại), content })`: chỉ cần một ADMIN đã nhận là cả hệ thống coi như đã gửi. ADMIN thêm sau không bao giờ được báo cho mã lạ đó, dù mọi lượt sau vẫn `FAILED`. BR-11/OQ-26 ghi "cho **mọi** ADMIN, không gửi trùng": "trùng" hiểu là gửi lại cho người đã nhận. Ngược lại, nếu ADMIN duy nhất đã nhận bị hạ xuống USER thì những ADMIN còn lại bị báo lại. Sửa: chống trùng theo từng người nhận: trong giao dịch + khoá tư vấn có sẵn, lấy ADMIN chưa có thông báo cùng `content` (`reminder_id IS NULL`) rồi chỉ chèn cho họ. Cần Dương xác nhận cách hiểu |
| A11 | PNG dưới 10 MB nhưng rất nhiều điểm ảnh vẫn được giải mã (bom giải nén) | **Đúng lỗi** | **Quan trọng** | `ai_service/app/preprocess.py:16-22`; `ai_service/app/main.py:108-118` | Đo cục bộ (Pillow 13.0.0, `MAX_IMAGE_PIXELS` = 89.478.485): PNG 12000 × 12000 xám chỉ 137 KB, `Image.open` chỉ cảnh báo (lỗi khi > 2 × MAX ≈ 179 triệu điểm ảnh). `convert("RGB")` cấp ≈ 432 MB + 144 MB ảnh gốc, `exif_transpose` có thể chép thêm; ảnh < 89 triệu điểm ảnh thì không có cả cảnh báo. Backend chỉ kiểm magic bytes và 10 MB, nên bất kỳ tài khoản đã đăng ký nào gọi thẳng D1 cũng gửi được; AI chạy trong threadpool (mặc định 40 luồng) → vài request song song làm AI service hết RAM, mọi lượt chẩn đoán 503. Frontend không bị vì đã nén về ≤ 1600 px. Sửa ở mục C (mục "Ngoài OQ, bắt buộc") |
| A12 | Upload giữ 2 × 20 MB trong bộ nhớ, không có throttler | Đúng (thiết kế đã biết) | Nhỏ | `backend/src/common/storage/image-upload.interceptor.ts:26`; `diagnosis-upload.interceptor.ts:15-23` | Multer lưu trong bộ nhớ, giới hạn cứng 20 MB/tệp → tới ~40 MB mỗi request trước khi kiểm 10 MB. Guard JWT chạy trước interceptor nên chỉ người đã đăng nhập; app chưa có throttler (6.4, nợ N2). Gợi ý: hạ giới hạn cứng về `STORAGE_MAX_BYTES` (busboy chỉ báo khi **vượt**, nên ảnh đúng 10 MB vẫn qua, ảnh 10 MB + 1 byte vẫn ra `IMAGE_TOO_LARGE` cùng câu); throttler cho D1 làm khi deploy |

## B. Lỗi mới

| Mức | file:dòng | Vấn đề | Quy tắc/tài liệu vi phạm | Cách sửa |
|---|---|---|---|---|
| Nhỏ | `ai_service/app/gate.py:108-110` | `version` của lớp lọc chỉ băm trọng số, không băm câu mô tả. Sửa câu theo OQ-97 thì `/health` vẫn báo cùng phiên bản, không biết số đo nào ứng với bộ câu nào | `gate.py:21-22` ("đổi câu thì phải đo lại"); `image_gate_plan.md` mục 5 | `PROMPTS_DIGEST = sha256("\n".join(LEAF_PROMPTS + ("--",) + OTHER_PROMPTS))[:8]`, `version = f"clip-{arch}-{w12}-p{PROMPTS_DIGEST}"`; sửa regex `tests/test_gate.py:49-51` |
| Nhỏ | `frontend/components/diagnosis/crop-picker.tsx:76-90` | `crops = []` (không còn loại cây nào đang hiện) vẫn vẽ nhóm chip rỗng, không có trạng thái rỗng; bấm "Tiếp tục" chỉ ra "Vui lòng chọn loại cây" | fe-coding-rules mục 7 ("đủ loading, rỗng, lỗi"); DS 7.13 | `crops.length === 0` thì hiện câu rỗng ✎ (Dương duyệt câu) thay hàng chip |
| Nhỏ | `diagnose-flow.tsx:247-274`, `:347-366` | Trong lúc `exporting` (xuất ảnh 1600² + vòng lặp sáng/tương phản, chậm trên máy yếu), "Chụp lại", kéo ảnh, thanh trượt vẫn bấm được. Bấm "Chụp lại" lúc này: `photo` thành `null` nhưng `submit` vẫn chạy tiếp, gán `uploadRef` và `send()` → ảnh cũ vẫn được gửi, màn đang ở S1 rồi bị đẩy sang kết quả. Chỉnh thanh trượt lúc này thì ảnh gửi đi khác ảnh đang thấy | BR-03, BR-06; 6.4 "bấm 2 lần" | `ImageEditor`/`EditTools` nhận `disabled={!idle \|\| exporting}`; sau `await exportEdited` kiểm `photoRef.current === photo` rồi mới `send()` (xem D, fe-coding-rules mục 7) |
| Nhỏ | `backend/src/modules/diagnosis/diagnosis.service.ts:145-156`; `catalog/model-label.service.ts:61-73` | Tra nhãn chỉ theo `class_code`, không kiểm nhãn thuộc đúng loại cây đã chọn. `CROP_MODEL_MAP` của AI (`ai_service/app/config.py:50-51`, đọc từ env JSON) cấu hình sai → lượt `crop_id` = Cà chua nhưng lưu bệnh của cây khác, áp sai tình trạng vào cây, sai thống kê theo cây | BR-11 ("không tìm thấy thì coi là lỗi cấu hình"); BR-09 | `LabelMatch` thêm `cropId`; nhãn khác `crop.id` xử lý như nhãn lạ (FAILED, log ERROR, báo ADMIN) |
| Nhỏ | `frontend/lib/device/image.ts:77`; `diagnose-flow.tsx:157` | `compress` trả **tệp gốc** khi JPEG nén lại không nhỏ hơn; tệp gốc còn nguyên EXIF (có thể có toạ độ GPS) và được lưu làm "ảnh gốc", phục vụ ở `/uploads` (OQ-101). Ảnh điện thoại lớn thì bị nén nên mất EXIF; ảnh nhỏ đã nén sẵn thì không | be-coding-rules mục 10 (dữ liệu cá nhân) | Khi trả tệp gốc là JPEG thì vẫn vẽ lại qua canvas (bỏ EXIF), hoặc chấp nhận và ghi vào nợ kỹ thuật; kiểm ở W3 (mục E) |
| Nhỏ | `backend/src/modules/diagnosis/ai/http-ai-client.ts:72-85` | Nhánh 4xx/5xx không đọc hay huỷ body (kết nối undici giữ tới khi GC) và log không có `detail` của AI → không biết 422 là ảnh hỏng, loại cây hay lớp lọc | be-coding-rules mục 7 | Gộp vào việc sửa OQ-96 (mục C): luôn đọc body (`.catch(() => null)`), đưa `detail` dạng chuỗi vào `message` của `AiServiceError` |
| Nhỏ | `diagnosis.service.spec.ts:77-211`; `ai/http-ai-client.spec.ts:84-91` | Unit của service không có ca thành công (không kiểm dòng ghi trong giao dịch, `resultType`, `rankNo`); client không có ca hết giờ lúc đọc body (A5). Ca thành công chỉ có ở e2e, mà e2e dùng `FakeAiClient` nên không qua `parsePredictResponse` | testing-rules mục 1 (biên ngưỡng, Unit) | Thêm ca thành công có mock `manager.transaction` để kiểm `insert(DiagnosisPrediction, rows)`; cần cho OQ-98, OQ-100 ở mục C |

## C. Việc code theo OQ đã chốt

### C1. OQ-96 · Quan trọng · chỉ lớp lọc dùng `AI_IMAGE_REJECTED`

Backend phân biệt được vì AI service đã trả mã máy: lớp lọc chặn → `422 {"detail": {"code": "NOT_A_LEAF", "message": …, "leaf_score": …}}` (`ai_service/app/main.py:123-128`); các 422 khác có `detail` là **chuỗi** (`main.py:100, 105, 120, 122`) hoặc mảng lỗi validation của FastAPI. AI service không cần sửa.

| file:dòng | Thay đổi |
|---|---|
| `backend/src/modules/diagnosis/ai/ai-client.ts:27-35` | Thêm kind `'image_rejected'` ("lớp lọc của AI chặn ảnh: 422 `detail.code = NOT_A_LEAF`, BR-28"); sửa chú thích `bad_request` thành "400/422 khác: ảnh hỏng, loại cây không có mô hình, `top_k` sai" |
| `ai/http-ai-client.ts:72-78` | `export const AI_NOT_A_LEAF = 'NOT_A_LEAF'`. Nhánh 400/422: `const body = await res.json().catch(() => null); const detail = (body as { detail?: unknown } \| null)?.detail;` → `res.status === 422 && isObject(detail) && detail.code === AI_NOT_A_LEAF` thì `new AiServiceError('image_rejected', 'Lớp lọc của AI chặn ảnh', 422)`; còn lại `bad_request` kèm `detail` chuỗi trong `message` (để log). Nhánh `!res.ok` (:79-85): `await res.body?.cancel().catch(() => undefined)` trước khi ném |
| `diagnosis-errors.ts:86-98` | `error.kind === 'image_rejected'` → 422 `AI_IMAGE_REJECTED`; mọi kind khác (kể cả `bad_request`) → `aiUnavailable()` 503. Sửa JSDoc |
| `ai/mock-ai-client.ts:61-67`, `:93-98` | Kịch bản `invalid_image` ném `image_rejected` 422 ("như lớp lọc chặn"); nhánh loại cây không có nhãn (:109-115) giữ `bad_request` (nay ra 503) |
| Frontend | Không đổi code (`IMAGE_ERROR_CODES` vẫn đúng). Hệ quả cần biết: ảnh hỏng, loại cây chưa có mô hình nay hiện [BẬN] kèm "Thử lại", bấm lại vẫn lỗi (đúng BR-10 theo quyết định) |

Test cần sửa/thêm:
- `ai/http-ai-client.spec.ts:74-82`: giữ 400/422 body `{}` → `bad_request`; thêm 422 `{detail:{code:"NOT_A_LEAF",…}}` → `image_rejected`; 422 `{detail:"Ảnh hỏng hoặc sai định dạng"}` → `bad_request`; 422 body không phải JSON → `bad_request`; 400 có `NOT_A_LEAF` → `bad_request`.
- `diagnosis-errors.spec.ts:14-35`: thêm `bad_request` vào `it.each` 503; đổi ca :28 thành "lớp lọc chặn (image_rejected) → 422 AI_IMAGE_REJECTED".
- `ai/mock-ai-client.spec.ts:93-96`: kỳ vọng `kind: 'image_rejected'`.
- `backend/test/diagnosis.e2e-spec.ts:492-497`: đổi `['bad_request', 422, 'AI_IMAGE_REJECTED', MSG.REJECTED]` thành `['bad_request', 503, 'AI_UNAVAILABLE', MSG.BUSY]` (TC-DIAG-017) và thêm `['image_rejected', 422, 'AI_IMAGE_REJECTED', MSG.REJECTED]` (TC-DIAG-018). Đây là đổi kỳ vọng theo quyết định OQ-96, không phải "sửa cho dễ pass".
- `test_case_diagnosis.md` TC-DIAG-017, 018: cột "Kiểm bằng" đổi theo tên test mới.

Tài liệu: `api_diagnosis.md:119-120` (422 chỉ còn lớp lọc; 503 thêm "AI từ chối vì lý do khác lớp lọc (400/422)"), `:148` (bảng ánh xạ), `:149` (mock `invalid_image` = lớp lọc), thêm dòng lịch sử; `technical_overview.md:114` (thêm `422 detail.code = NOT_A_LEAF` → backend 422, lỗi khác → 503); `design_system/screens/diagnosis.md:124` ("AI từ chối ảnh (422)" → "Lớp lọc chặn ảnh (422)"); `backend/.env.example:51` (chú thích `invalid_image`).

### C2. OQ-97 · Quan trọng (cần nhóm AI) · thân cây lọt lớp lọc

Xác nhận trong code: `OTHER_PROMPTS` (`ai_service/app/gate.py:31-56`) có quả (:44), hoa (:49), xương rồng (:55), không có thân; chính docstring `gate.py:5-6` chỉ kể "quả, hoa, xương rồng"; `image_gate_plan.md:52` tính ảnh thân ngô vào 76 "lá thật" cho qua; `ai_service/README.md:61` lại ghi "Quả, thân, hoa … cũng bị chặn".

Đề xuất sửa (chưa chạy mô hình):
- `gate.py:31-56`: thêm vào `OTHER_PROMPTS` các câu ứng viên, thử từng bộ: `"a photo of a plant stem"`, `"a photo of a corn stalk"`, `"a photo of a tree trunk or branch"`. Không đổi `LEAF_PROMPTS`.
- `gate.py:108-110`: `version` gồm băm câu mô tả (mục B dòng 1) để `/health` phân biệt bộ câu.
- `gate.py:21-22`: ghi ngày đo mới và số ảnh.

Quy trình đo (nhóm AI chạy, cần trọng số CLIP và ảnh thật, `data/` ngoài git):
1. Chia bộ 185 ảnh cũ thành thư mục: `leaf/` (76 lá, **bỏ** `Maize_3` thân ngô), `nonplant/` (63), `flower/` (10, gồm xương rồng), `fruit/` (2). Thêm `stem/`: `Maize_3` + ≥ 15 ảnh thân, gốc, cành của 7 cây (thân ngô, gốc lúa, thân cà chua, thân ớt, thân khoai tây, cành táo, cành nho), có cả thân bị bệnh. Thêm `leaf_hard/`: lá lúa và lá ngô dài hẹp (dễ giống thân), lá có cuống dài, tay cầm lá.
2. Đo gốc với câu hiện tại: `.venv/bin/python scripts/eval_gate.py --leaf leaf leaf_hard --other nonplant flower fruit stem`; ghi số qua/chặn từng thư mục, điểm lá thấp nhất (theo từng cây, nhất là lúa, ngô), điểm "khác" cao nhất.
3. Thêm từng bộ câu thân, đo lại đúng lệnh trên.
4. Tiêu chí nhận: `leaf/` qua 100% (như 01/12), `leaf_hard/` ≥ 95%, điểm lá thấp nhất vẫn cách ngưỡng 0.5 (đề xuất ≥ 0.6); `stem/` bị chặn ≥ 95%; không nhóm "khác" nào kém đi; thời gian một ảnh vẫn ~30 ms.
5. Đạt: giữ bộ câu, cập nhật số ở `image_gate_plan.md` mục 3.1, 5; `README.md:59-61` (số câu "6 … 24"); chạy `pytest tests/test_gate.py` với `GATE_SAMPLES_DIR` có thân trong `other/`.
6. Không đạt (thân vẫn lọt, hoặc lá lúa/ngô bị chặn): giữ câu cũ; ghi giới hạn ("ảnh thân cây có thể lọt, đo ngày …: x/y") vào `README.md:61`, docstring `gate.py:5-6`, specs BR-28, `image_gate_plan.md`; TC-DIAG-074 đổi kỳ vọng cho ảnh thân (Dương duyệt).

### C3. OQ-98 · Quan trọng · so ngưỡng trên giá trị gốc

| file:dòng | Thay đổi |
|---|---|
| `diagnosis.service.ts:167-171` | `classifyResult({ probability: predictions[0].probability, labelType: top.labelType }, this.threshold)`: dùng xác suất gốc AI trả, không dùng `rows[0].probability` (đã làm tròn). `rows` vẫn `roundProbability` khi lưu (:164) |
| `diagnosis-result.ts:5-12` | Sửa chú thích: "Chỉ làm tròn khi lưu (DECIMAL(5,4)) và hiển thị; dạng kết quả so trên giá trị gốc (OQ-98)" |

Test: `diagnosis-result.spec.ts:41` đổi tên ca ("làm tròn 4 chữ số khi lưu"), giữ các giá trị; `diagnosis.e2e-spec.ts:467-469` đổi chú thích và ca thành `[label.pub, 0.59996, 'UNCERTAIN', 0.6]` (TC-DIAG-005 đã sửa theo), thêm `[label.healthy, 0.59996, 'UNCERTAIN', 0.6]`; unit service mới: AI 0.59996, ngưỡng 0.6 → `resultType` `UNCERTAIN`, dòng ghi `probability` 0.6.
Tài liệu: `api_diagnosis.md:37` viết lại ("AI trả 0.59996 thì lưu 0.6000 nhưng là `UNCERTAIN`"), dòng lịch sử `:198` giữ, thêm dòng mới. Hệ quả hiển thị (chấp nhận theo quyết định): ngưỡng 0.9 mà AI trả 0.89995 thì lưu 0.9000, màn "Các khả năng để tham khảo" hiện 90% (`formatPercent` lấy phần nguyên) trong khi kết quả "Chưa xác định".

### C4. OQ-99 · Quan trọng · kiểm định dạng ảnh bằng chữ ký tệp (dùng chung)

Hiện trạng: `frontend/lib/device/image.ts:21-26` kiểm `file.type`; `:77` trả tệp gốc nếu nén không nhỏ hơn. 4 nơi gọi: `components/diagnosis/diagnose-flow.tsx:198-205` (chẩn đoán), `components/ds/image-picker.tsx:59-63` (ảnh cây, ghi chú cây, ảnh loại cây ở `crop-form`), `components/catalog/image-gallery.tsx:55-59` (ảnh bệnh), `components/profile/profile-view.tsx:81-85` (ảnh đại diện).

API helper đề xuất (`lib/device/image.ts`, export qua `lib/device/index.ts`):

```ts
export type ImageFormat = "image/jpeg" | "image/png"
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] as const

/** JPG/PNG theo 8 byte đầu, giống `detectImageType` của backend; không tin `type` hay đuôi tệp (OQ-99). */
export async function detectImageFormat(blob: Blob): Promise<ImageFormat | null> {
  const h = new Uint8Array(await blob.slice(0, 8).arrayBuffer())
  if (h.length >= 3 && h[0] === 0xff && h[1] === 0xd8 && h[2] === 0xff) return "image/jpeg"
  if (h.length >= 8 && PNG_SIGNATURE.every((b, i) => h[i] === b)) return "image/png"
  return null
}

export type ImageCheck =
  | { ok: true; image: Blob } // cùng byte, `type` sửa theo chữ ký (Android có thể trả type rỗng)
  | { ok: false; message: string } // câu BR-04 theo ngôn ngữ đang dùng

/** BR-04: JPG/PNG theo chữ ký tệp, 0 < size ≤ 10 MB. */
export async function checkImageFile(file: Blob): Promise<ImageCheck> {
  const fail = { ok: false as const, message: pickText(DEVICE_TEXT).INVALID_IMAGE }
  if (file.size === 0 || file.size > IMAGE_RULES.maxBytes) return fail
  const format = await detectImageFormat(file).catch(() => null)
  if (!format) return fail
  return { ok: true, image: file.type === format ? file : new Blob([file], { type: format }) }
}
```

- `IMAGE_RULES` thêm `accept: "image/jpeg,image/png,.jpg,.jpeg,.png"` dùng cho `<input accept>` (`diagnose-flow.tsx:288`, `image-picker.tsx:122`, `image-gallery.tsx:191`, input của `profile-view`), để máy Android trả MIME rỗng vẫn chọn được tệp.
- **Xoá** `validateImageFile` (đồng bộ) thay vì đổi thành async cùng tên: 4 nơi gọi sẽ lỗi biên dịch và phải sửa sang `const check = await checkImageFile(file); if (!check.ok) { setError(check.message); return }`, rồi nén `check.image`. Ở `diagnose-flow.tsx:198-205`, `handleFile` thành `async` và đặt `setPreparing(true)` trước khi đọc byte.
- `webImageProcessor.compress` (`image.ts:77`) giữ nguyên: đầu vào đã qua chữ ký nên trả tệp gốc là an toàn.
- Test: frontend chưa có unit runner → Playwright TC-DIAG-046 (GIF đổi tên `.jpg`, WebP đổi tên `.png` → [ẢNH] ở S1, không có POST `/diagnoses`) và thêm ca PNG thật với `mimeType: ""` (`setInputFiles({ name, mimeType: "", buffer })`) phải được nhận; ca tương ứng ở `test_case_auth` (ảnh đại diện), `test_case_catalog` (ảnh bệnh, ảnh loại cây), `test_case_my_plants` (ảnh cây, ảnh ghi chú).
- Tài liệu: fe-coding-rules mục 6 (mục D); findings `auth` (`profile-view.tsx:81-87`) và `catalog` (`image.ts:21-26`) được đóng cùng việc này.

### C5. OQ-100 · Quan trọng · giữ tối đa 3 dự đoán cao nhất, `AI_TOP_K` 1–3

| file:dòng | Thay đổi |
|---|---|
| `backend/src/config/env.validation.ts:148-150` | Thêm `@Max(3)`, chú thích "BR-13, OQ-100: 1–3" |
| `backend/src/modules/diagnosis/diagnosis.service.ts:145`, `:161-167` | Ngay sau khi nhận kết quả: `const predictions = [...result.predictions].sort((a, b) => b.probability - a.probability).slice(0, this.topK)`; dùng `predictions` cho `codes`, tra nhãn, `rows`, hạng 1 và `classifyResult` (C3). Nhãn lạ nằm ở phần bị cắt không làm lượt `FAILED` (không lưu, không hiện); nêu rõ trong api doc để Dương thấy |
| `ai/http-ai-client.ts:107-136` | Không bắt buộc đổi (đã kiểm giảm dần, không trùng). Không ném lỗi khi thừa, vì quyết định là "cắt" chứ không "từ chối" |
| `backend/.env.example:46-47` | Chú thích "1–3 (BR-13, OQ-100)" |

Test: `backend/src/config/env.validation.spec.ts:26-34` **đang dùng `AI_TOP_K: '5'`** → sẽ fail sau `@Max(3)`; đổi sang `'2'` (đổi theo OQ-100) và thêm ca `'4'`, `'0'` ném `/AI_TOP_K/`. Unit service: AI trả 4 dự đoán → `insert` 3 dòng `rankNo` 1..3 đúng 3 xác suất cao nhất; AI trả 4 dự đoán, mã lạ ở hạng 4 → vẫn COMPLETED, không báo ADMIN. e2e mới TC-DIAG-022 (`FakeAiClient.returns` 4 dự đoán → 201, 3 dòng, response 3 phần tử).
Tài liệu: `api_diagnosis.md:39` ("lưu tối đa `AI_TOP_K` (≤ 3) dự đoán cao nhất; AI trả thừa thì bỏ phần thừa"), `:157` (`AI_TOP_K` 1–3); be-coding-rules mục 3 (:48) và mục 6 (:83) (mục D).

### C6. OQ-101 · không phải lỗi

`/uploads` công khai được chấp nhận cho dev (chốt bảo vệ ảnh khi deploy, TD-07). Không báo lỗi; TC-DIAG-029 giữ `BLOCKED`.

### C7. Ngoài OQ, bắt buộc · Quan trọng · giới hạn số điểm ảnh ở AI service (A11)

| file:dòng | Thay đổi |
|---|---|
| `ai_service/app/config.py:22-31`, `:56-66` | Thêm `max_image_pixels` đọc `MAX_IMAGE_PIXELS`, mặc định 16.777.216 (4096²; frontend chỉ gửi ≤ 1600²); ghi vào `.env.example`, README :28 |
| `ai_service/app/preprocess.py:16-22` | `decode_image(data, max_pixels)`: sau `Image.open` (chỉ đọc header) kiểm `img.width * img.height > max_pixels` → `InvalidImageError`, **trước** `exif_transpose`/`convert`. Đặt thêm `Image.MAX_IMAGE_PIXELS = max_pixels` để Pillow tự chặn khi vượt gấp đôi |
| `ai_service/app/main.py:110`; `scripts/eval_gate.py`, `scripts/predict_images.py` | Truyền giới hạn vào `decode_image` |

Test: `tests/test_api.py` thêm ca dùng `make_settings(max_image_pixels=100)` gửi ảnh 20 × 20 → 422 `detail` chuỗi (không cần sinh ảnh 144 triệu điểm ảnh). Mã trả: 422 không phải lớp lọc, nên sau C1 backend ra 503 [BẬN] (đúng OQ-96). Cập nhật README :39-41 (thứ tự kiểm, lỗi).

## D. Đề xuất sửa rules (chờ Dương duyệt, chưa ghi)

`.claude/rules/backend/be-coding-rules.md`

```diff
@@ mục 3. Cấu hình
-  - AI: `AI_MODE` (`mock` hoặc `http`) [TD-04], URL AI service, thời gian chờ (15 giây [C4]), `top_k` = 3 [ERD], **một ngưỡng độ tin cậy chung** [OQ-06].
+  - AI: `AI_MODE` (`mock` hoặc `http`) [TD-04], URL AI service, thời gian chờ (15 giây [C4]), `top_k` = 3, giới hạn 1–3 [ERD][OQ-100], **một ngưỡng độ tin cậy chung** [OQ-06].
+- Biến env có giới hạn nghiệp vụ khai báo đủ `@Min` và `@Max` trong `env.validation.ts`. Sai: `@Min(1) AI_TOP_K`. Đúng: `@Min(1) @Max(3) AI_TOP_K` [OQ-100].
@@ mục 6. Giao dịch và quy tắc nhiều bảng
-- Chuyển lượt chẩn đoán sang `COMPLETED`, đồng thời ghi đủ `top_k` dòng `diagnosis_predictions`.
+- Chuyển lượt chẩn đoán sang `COMPLETED`, đồng thời ghi các dự đoán đã cắt theo `AI_TOP_K` (1 → 3 dòng; cây ít lớp hơn thì ít dòng hơn) [OQ-69][OQ-100].
@@ mục 7. Gọi AI service
 - Ghi lượt chẩn đoán `PROCESSING` **trước** khi gọi AI. Quá thời gian chờ hoặc lỗi thì chuyển `FAILED` và ghi `completed_at` [ERD 7.4].
+- **Đổi lỗi AI ra lỗi API theo mã máy trong body, không theo HTTP status [OQ-96]:** chỉ `422` có `detail.code = "NOT_A_LEAF"` (lớp lọc, BR-28) thành `422 AI_IMAGE_REJECTED`; mọi lỗi khác (400/422 khác, 413, 5xx, quá giờ, sai hợp đồng) thành `503 AI_UNAVAILABLE` (BR-10). Sai: `if (res.status === 422) throw rejected`. Đúng: đọc body, `detail?.code === 'NOT_A_LEAF'` mới là `image_rejected`.
+- **Dữ liệu AI trả qua giới hạn nghiệp vụ trước khi dùng [OQ-100]:** sắp giảm dần, giữ `AI_TOP_K` dự đoán đầu rồi mới tra nhãn và lưu.
+- **So ngưỡng trên giá trị gốc [OQ-98]:** chỉ làm tròn khi ghi `DECIMAL(5,4)` và khi hiển thị. Sai: `classifyResult({ probability: roundProbability(p) })`. Đúng: `classifyResult({ probability: p })`, lưu `roundProbability(p)`.
```

`.claude/rules/frontend/fe-coding-rules.md`

```diff
@@ mục 5. Xử lý lỗi từ API
 - Rẽ nhánh xử lý theo `code`, không theo nội dung `message`.
+- **"Thử lại" chỉ cho lỗi tạm thời** (mất mạng `status` 0, `5xx`). Lỗi `4xx` (400, 404, 409, 422) không gửi lại cùng dữ liệu: hiện câu lỗi kèm hành động khác (quay lại, chọn lại, chụp lại). Sai: `retryable: !IMAGE_ERROR_CODES.has(code)`. Đúng: `retryable: error.status === 0 || error.status >= 500`. *(Review `diagnosis` W2.)*
@@ mục 6. Ảnh và camera
-- Chỉ nhận JPG, PNG, tối đa 10 MB. Báo lỗi bằng đúng câu "Chỉ hỗ trợ ảnh JPG, PNG, dung lượng tối đa 10 MB" [C4 UC02].
+- Chỉ nhận JPG, PNG, tối đa 10 MB. Báo lỗi bằng đúng câu "Chỉ hỗ trợ ảnh JPG, PNG, dung lượng tối đa 10 MB" [C4 UC02]. **Kiểm định dạng bằng chữ ký tệp** qua `checkImageFile` của `lib/device/image.ts`, dùng chung cho chẩn đoán, ảnh đại diện, ảnh danh mục, ảnh cây; không dựa vào `file.type` hay đuôi tệp [OQ-99]. Sai: `["image/jpeg", "image/png"].includes(file.type)`. Đúng: `const check = await checkImageFile(file); if (!check.ok) …`. `<input accept>` dùng `IMAGE_RULES.accept` (có cả đuôi tệp).
+- **Lớp bọc thiết bị tự giải phóng tài nguyên ở mọi nhánh lỗi** sau khi đã cấp phát: `start()` của camera lỗi sau `getUserMedia` thì dừng track trước khi ném. Sai: `video.srcObject = stream; await video.play()`. Đúng: `try { await video.play() } catch (e) { stream.getTracks().forEach((t) => t.stop()); throw … }`. *(Review `diagnosis` W2.)*
@@ mục 7. Nội dung và trạng thái
+- **Chờ một bước bất đồng bộ trước khi gửi** (xuất ảnh, nén, đọc tệp): khoá mọi điều khiển làm đổi dữ liệu sẽ gửi (chỉnh ảnh, "Chụp lại", chọn lại), và sau `await` kiểm dữ liệu vẫn là bản đang xử lý rồi mới gửi. Sai: `const blob = await exportEdited(…); send(blob)` khi "Chụp lại" vẫn bấm được. Đúng: `disabled={exporting}` cho công cụ chỉnh, `if (photoRef.current !== photo) return` trước `send`. *(Review `diagnosis` W2.)*
```

Mới: `.claude/rules/ai/ai-service-rules.md` (paths `ai_service/**`; hiện `ai_service` chưa có rule nào tự nạp)

```diff
+---
+paths:
+  - "ai_service/**"
+---
+# Quy tắc AI service (FastAPI, PyTorch)
+- Ảnh đầu vào: sau `Image.open` (chỉ đọc header) kiểm `width × height ≤ MAX_IMAGE_PIXELS` trước `load`, `convert`, `exif_transpose`. Không dựa vào `DecompressionBombWarning` mặc định của Pillow (89 triệu điểm ảnh mới cảnh báo, gấp đôi mới lỗi). *(Review `diagnosis` W2: PNG 137 KB = 144 triệu điểm ảnh.)*
+- Lỗi mà backend cần phân biệt thì `detail` là object có `code` máy `UPPER_SNAKE` (vd `NOT_A_LEAF`); backend không đọc câu chữ.
+- Đổi câu mô tả hoặc ngưỡng của lớp lọc: đo lại bằng `scripts/eval_gate.py` trên đủ các nhóm (lá, lá khó, không phải cây, hoa, quả, thân), ghi số vào `docs/image_gate_plan.md`; `version` của lớp lọc phải đổi theo (gồm băm câu mô tả).
+- `MAX_IMAGE_BYTES` ≥ `STORAGE_MAX_BYTES` của backend.
```

`.claude/rules/tester/testing-rules.md`

```diff
@@ mục 1
-- Mã test case **(đề xuất)**: `TC-<MÃ>-<NNN>`.
+- Mã test case: `TC-<MÃ>-<NNN>`.   (bỏ nhãn: đã dùng ổn định ở 7 file test case W1)
@@ mục 3
-- Ngưỡng độ tin cậy: giá trị thật chưa có (OQ-06). Test biên đặt giá trị ngưỡng riêng trong cấu hình test, rồi kiểm tra ở ngay dưới, bằng và ngay trên giá trị đó.
+- Ngưỡng độ tin cậy: giá trị thật chưa có (OQ-06). Test biên đặt giá trị ngưỡng riêng trong cấu hình test, rồi kiểm tra ở ngay dưới, bằng và ngay trên giá trị đó, **và một giá trị chỉ chạm ngưỡng sau khi làm tròn** (ngưỡng 0.6, AI trả 0.59996 → `UNCERTAIN`, lưu 0.6000; OQ-98).
+- Lời gọi dịch vụ ngoài: mỗi nhánh đổi lỗi có test cho từng dạng body (vd 422 `detail.code = NOT_A_LEAF`, 422 `detail` chuỗi, 422 không phải JSON), không chỉ theo status code; có ca hết giờ khi **đang đọc body**.
```

## E. Ghi chú cho W3

- **Camera (A1):** chạy dev (StrictMode), mở S2 rồi đóng ngay sau khi cấp quyền; xem đèn camera hoặc `chrome://media-internals` còn track sống không. Playwright khó thấy (không truy được stream rò), nên kiểm tay, ghi evidence.
- **`?plantId=` (A2, A3, A4):** (a) chặn `GET **/plants/*` bằng `page.route` trả lỗi mạng → sau khi sửa phải thấy lỗi + "Thử lại", không gửi D1; (b) cây của loại cây đang ẩn: dùng loại cây riêng của test, không ẩn loại cây thật trên CSDL dev; (c) mở `/diagnose?plantId=`, xoá cây ở tab khác rồi "Tiếp tục" → không có "Thử lại" vô hạn.
- **OQ-96:** e2e `FakeAiClient.fails('bad_request')` → 503, `fails('image_rejected')` → 422. Với AI thật: ảnh JPEG cắt cụt (đầu `FF D8 FF`, thân hỏng) → 503 [BẬN]; ảnh không phải lá → 422 [TỪ CHỐI] (TC-DIAG-017, 018, 073).
- **OQ-98:** e2e ngưỡng 0.6 với 0.59996 → `UNCERTAIN`, lưu 0.6 (TC-DIAG-005).
- **OQ-100:** e2e 4 dự đoán → 3 dòng (TC-DIAG-022); unit env `AI_TOP_K=4` → backend không khởi động.
- **OQ-99:** Playwright TC-DIAG-046 + PNG `mimeType: ""`; lặp lại cho ảnh đại diện, ảnh bệnh, ảnh loại cây, ảnh cây/ghi chú.
- **OQ-97:** chỉ chạy TC-DIAG-074 phần thân sau khi nhóm AI đo xong (C2); trước đó ghi `BLOCKED` hoặc kỳ vọng theo giới hạn đã ghi.
- **Bom giải nén (A11):** kiểm bằng pytest của `ai_service` (TestClient, giới hạn nhỏ), **không** gửi ảnh 144 triệu điểm ảnh vào AI service đang chạy của Dương.
- **AI chậm/tắt:** ca 15 giây dùng `AI_MOCK_SCENARIO=timeout` hoặc tắt `ai_service` theo kế hoạch (6.3); tắt service đang chạy thì báo Dương trước. Kiểm thêm: backend bỏ chờ ở 15 s nhưng AI vẫn chạy tiếp trong threadpool, bấm "Thử lại" liên tục có làm AI chậm dần không (không có throttler, A12).
- **Bấm 2 lần / race (B3):** Playwright đếm số POST `/diagnoses` khi bấm đúp "Tiếp tục" và "Thử lại" (phải là 1); giả lập CPU chậm (CDP `Emulation.setCPUThrottlingRate` 6) rồi bấm "Tiếp tục" và ngay "Chụp lại" → không được có POST.
- **Nhãn lạ đồng thời:** 2 D1 song song cùng mã lạ → mỗi ADMIN đúng 1 thông báo (khoá tư vấn). Nếu sửa A10: thêm ADMIN mới rồi gửi lại cùng mã → ADMIN mới nhận 1, ADMIN cũ không nhận thêm.
- **EXIF (B5):** JPEG nhỏ, nén sẵn, có GPS trong EXIF → sau khi gửi, đọc tệp "ảnh gốc" trong thư mục upload xem còn GPS không.
- **10 MB:** e2e hiện chỉ kiểm ảnh gốc đúng 10 MB; nên thêm ảnh đã chỉnh đúng 10 MB và 10 MB + 1 byte qua đường hard limit nếu hạ giới hạn cứng (A12).
- **Dữ liệu:** ảnh lá thật ở `data/images/diseases/` (ngoài git); ảnh thân, hoa, ảnh giả đuôi phải chuẩn bị mới, đưa vào repo thì hỏi Dương trước (6.3).
