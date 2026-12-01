# Lớp lọc ảnh trước khi chẩn đoán

> Lập 01/12/2026 theo yêu cầu của Dương: thêm một lớp lọc chạy trước mô hình PlantXMamba, để ảnh không phải lá cây (ảnh người, đồ vật, con vật…) không ra kết quả bệnh. Người duyệt: Nguyễn Tùng Dương; phần đụng tới mô hình và AI service cần nhóm AI (Phan Lê Huy, Nguyễn Chí Hiếu) xem.
> **Trạng thái: đã cài 02/12 (chỉ lớp 1, CLIP).** Dương chốt 02/12: OQ-86 phương án A, không dùng Gemini; OQ-87 dùng câu `AI_IMAGE_REJECTED` có sẵn; OQ-88 chặn quả, thân, hoa; OQ-89 bỏ; TD-43 theo đề xuất. Cài đặt ở `ai_service/` (mục 5), specs `diagnosis` BR-28. Phần Gemini ở mục 3.2 chỉ còn giá trị tham khảo.
> Số liệu ở mục 1 và 3 đo ngày 01/12 trên 7 mô hình thật (`model/Path/`) và bộ ảnh ở mục 2.

## 1. Vấn đề: ngưỡng 0.9 không chặn được ảnh linh tinh

Mô hình là bộ phân loại đóng: luôn chọn 1 trong N lớp, kể cả khi ảnh không phải lá (specs `diagnosis` mục 1). Hiện chỉ có ngưỡng 0.9 (BR-12, OQ-68) để đưa ảnh lạ về `UNCERTAIN`. Đo thực tế, cho mỗi ảnh chạy qua cả 7 mô hình:

| Nhóm ảnh | Lượt (ảnh × mô hình) | Xác suất hạng 1 ≥ 0.9, tức hệ thống vẫn kết luận bệnh hoặc khoẻ |
|---|---|---|
| Lá đúng cây, gửi đúng mô hình | 78 | 63 (81%) |
| Lá trong 7 cây nhưng chọn nhầm cây | 468 | 308 (66%) |
| Lá của cây khác (dâu tây, đào, đậu tương…) | 238 | 171 (72%) |
| Hoa, xương rồng | 70 | 47 (67%) |
| **Không phải cây** (người, thú, đồ vật, phòng…) | 441 | **280 (63%)** |

Ví dụ: ảnh chim cánh cụt, loại cây Ớt chuông → "Đốm vi khuẩn" 0.9988. Ảnh tia sét, loại cây Cà chua → "Virus khảm" 0.9988. Ảnh nền thiền, loại cây Cà chua → "Khoẻ mạnh" 0.9996. Tỉ lệ lọt với ảnh không phải cây theo mô hình: Táo 81%, Ớt chuông 81%, Nho 71%, Ngô 68%, Khoai tây 68%, Cà chua 67%, Lúa 8%.

**Nâng ngưỡng không giải quyết được.** Ngưỡng tăng thì kết quả đúng mất nhanh hơn ảnh rác bị chặn:

| Ngưỡng | Lá đúng cây còn ra kết luận | Ảnh không phải cây vẫn ra kết luận |
|---|---|---|
| 0.9 (hiện tại) | 81% | 63% |
| 0.95 | 73% | 54% |
| 0.99 | 51% | 26% |
| 0.999 | 9% | 0% |

**Tín hiệu bên trong mô hình cũng không dùng được.** Đã thử max-softmax, energy, max-logit để tách "lá đúng cây" khỏi "không phải cây": AUROC từ 0,36 đến 0,84 tuỳ cây (0,5 là đoán ngẫu nhiên, cần > 0,95 mới dùng được). Kết luận: cần một bộ lọc riêng, độc lập với mô hình bệnh.

## 2. Bộ ảnh thử (185 ảnh)

| Nhóm | Số ảnh | Nguồn |
|---|---|---|
| Lá đúng 7 cây | 78 | 54 ảnh PlantVillage (27 lớp của 6 cây × 2; PlantVillage không có lúa) + 24 ảnh minh hoạ bệnh trong `data/images/diseases/` (có lúa). Trong 24 ảnh này có **2 ảnh quả** (táo bị ghẻ, cà chua bị mốc sương) và **1 ảnh thân ngô** |
| Lá của cây khác | 34 | PlantVillage: dâu tây, anh đào, đào, đậu tương, bí, cam, mâm xôi, việt quất; 1 ảnh lá mẫu của macOS |
| Cây nhưng không phải lá | 10 | 9 ảnh hoa, 1 xương rồng (ảnh mẫu macOS) |
| Không phải cây | 63 | 31 ảnh COCO val2017 (người, thú, đồ vật, phòng, xe, đồ ăn) + 32 ảnh mẫu macOS (thú, nhạc cụ, đồ thể thao, hình trừu tượng) |

**Hạn chế:** bộ ảnh nhỏ. Ảnh lá phần lớn chụp trong phòng thí nghiệm, nền đơn sắc. Chưa có ảnh khó: tay cầm lá, xà lách, giấy màu xanh, tranh vẽ lá, ảnh mờ, ảnh chụp màn hình có lá. Trước khi chốt ngưỡng cho bản nghiệm thu, nên thử thêm trên ảnh nhóm tự chụp.

## 3. Các phương án đã thử

### 3.1 CLIP zero-shot, chạy cục bộ

CLIP là mô hình ảnh – chữ huấn luyện sẵn, so được ảnh với câu mô tả mà không cần huấn luyện thêm. Cách làm: so ảnh với 6 câu mô tả lá cây ("a close-up photo of a plant leaf", "a photo of a diseased leaf with spots"…) và 24 câu mô tả thứ khác ("a photo of a person", "a photo of a flower", "a screenshot", "a photo of a fruit"…). P(lá) là tổng xác suất của nhóm câu "lá"; P(lá) < 0.5 thì chặn.

| Chỉ số | ViT-B-32 (LAION-2B) | ViT-B-16 (DFN-2B) |
|---|---|---|
| Chặn ảnh không phải lá (63 không phải cây + 10 hoa + 2 ảnh quả) | **75/75** | 74/75 (lọt ảnh quả táo) |
| Cho qua lá thật (76 ảnh, gồm ảnh thân ngô) | **76/76** | 76/76 |
| Khoảng cách điểm | lá thấp nhất 0,88; ảnh khác cao nhất 0,23 | lá thấp nhất 0,99; quả táo 0,72 |
| Nhận đúng loại cây (top-1 trong 7 cây) | 28% | 46% |
| Thời gian một ảnh (CPU máy dev, 4 luồng) | ~26 ms | ~59 ms |
| Trọng số | ~600 MB | ~600 MB |

CLIP lọc rất tốt câu hỏi "có phải lá cây không", nhưng **không nhận ra được lá của cây nào**. Vì vậy nó không chặn lá của cây ngoài 7 cây (0/34) và không phát hiện chọn nhầm loại cây.

### 3.2 Gemini 3.5 Flash-Lite (key nhóm đã cấp)

Ảnh thu nhỏ còn cạnh 512 px, trả JSON theo schema, `temperature = 0`. Thử 2 cách viết prompt:

- **(a) Nói loại cây người dùng chọn:** "người dùng nói đây là lá X, có đúng không". Gemini hay chiều theo: chỉ phát hiện 79% lượt chọn nhầm cây.
- **(b) Prompt "mù":** không nói loại cây đã chọn. Gemini tự đoán tối đa 2 loại trong 7 cây (hoặc `OTHER`), code tự so sánh. Cách này tốt hơn hẳn.

| Chỉ số | Kết quả |
|---|---|
| Chặn ảnh không phải lá (75 ảnh như 3.1) | **75/75** |
| Cho qua lá thật | 75/76 (chặn ảnh thân ngô, ghi là "không phải lá") |
| Nhận đúng loại cây, prompt (b) | top-1 89%, top-2 97% |
| Phát hiện chọn nhầm cây, prompt (b), chỉ chặn khi cây đã chọn không nằm trong top-2 | 90%; chặn nhầm 3% lượt chọn đúng |
| Nhận ra lá của cây ngoài 7 cây | 41% (prompt b) đến 65% (prompt a) |
| Độ trễ | trung vị 2,4 s; p90 4,2 s; p99 18 s; **6/263 lượt quá 15 s** (thời gian chờ AI hiện tại, BR-10) |
| Token một lượt | ~1.360 vào, ~60 ra |
| Chi phí | Gói miễn phí: 0 đồng. Gói trả phí: $0,30 / 1 triệu token vào, $2,50 / 1 triệu token ra, tức khoảng **0,6 USD cho 1.000 lượt** |

**Ràng buộc của key hiện tại.** Key đang ở **gói miễn phí**: tối đa **15 lượt/phút** cho mỗi model, và có cả hạn mức theo ngày. Khi đo, 40/263 lượt bị trả 429 ("quota exceeded"). Theo bảng giá của Google, dữ liệu gửi qua gói miễn phí **được dùng để cải thiện sản phẩm của Google**; gói trả phí thì không. Ảnh người dùng chụp có thể dính mặt người hoặc nhà cửa.

### 3.3 So sánh

| Tiêu chí | CLIP ViT-B-32 cục bộ | Gemini 3.5 Flash-Lite |
|---|---|---|
| Chặn ảnh linh tinh (mục tiêu chính) | 75/75 | 75/75 |
| Cho qua lá thật | 76/76 | 75/76 |
| Phát hiện chọn nhầm loại cây | Không làm được | 90% (prompt b) |
| Thời gian thêm vào một lượt chẩn đoán | ~26 ms | trung vị 2,4 s, đôi khi > 15 s |
| Chi phí | 0 | Miễn phí nhưng 15 lượt/phút; trả phí ~0,6 USD / 1.000 lượt |
| Ảnh người dùng | Ở lại server | Gửi sang Google |
| Khi mất mạng hoặc dịch vụ ngoài lỗi | Không ảnh hưởng | Phải chọn cho qua hay chặn |
| Test tự động | Chạy được trong pytest | Phải giả lập |
| Thêm vào dự án | Thư viện `open_clip_torch` (kéo theo `torchvision`, `timm`, `huggingface_hub`, `ftfy`, `regex`, `tiktoken`) và ~600 MB trọng số | Không thêm thư viện (gọi REST), cần API key trong `.env` |

### 3.4 Các hướng đã loại

- Nâng ngưỡng, dùng energy hoặc max-logit: số liệu ở mục 1.
- Huấn luyện thêm lớp "không phải lá" hoặc một bộ phân loại lá/không lá riêng: cần dữ liệu và thời gian của nhóm AI, trong khi CLIP zero-shot đã đạt kết quả trên. Có thể làm sau nếu gặp ảnh khó: huấn luyện một lớp tuyến tính trên đặc trưng CLIP.

## 4. Đề xuất (Claude) và quyết định

> **Dương chốt 02/12: chỉ làm lớp 1.** Lớp 2 (Gemini) không làm.

**Hai lớp. Lớp 2 tuỳ chọn.**

1. **Lớp 1, bắt buộc: cổng "có phải lá cây không" bằng CLIP ViT-B-32, chạy trong `ai_service`, trước mô hình bệnh.** Lớp này giải quyết đúng vấn đề đặt ra, không tốn tiền, không gửi ảnh ra ngoài, chỉ thêm khoảng 26 ms và test tự động được. Cần Dương duyệt thêm thư viện (CLAUDE.md luật 4) và nhóm AI xem.
2. **Lớp 2, tuỳ chọn, tắt mặc định: Gemini đoán loại cây (prompt "mù") để phát hiện chọn nhầm cây.** Chỉ nên bật khi dùng gói trả phí. Lớp này chỉ gợi ý ("Ảnh giống lá cà chua hơn"), không chặn. Gemini lỗi hoặc quá 5 giây thì bỏ qua. Gọi song song với mô hình bệnh để không cộng dồn thời gian chờ.

Nếu nhóm không muốn thêm thư viện nặng thì dùng **phương án B: Gemini làm lớp 1**. Khi đó phải chấp nhận giới hạn 15 lượt/phút (gói miễn phí), ảnh gửi sang Google, và phải chốt cách xử lý khi Gemini lỗi (OQ-89).

## 5. Thiết kế tích hợp (đã cài 02/12, bản tối thiểu)

```
Frontend ──ảnh đã chỉnh──▶ Backend (D1) ──POST /predict──▶ ai_service
                                                           ├─ [Lớp 1] CLIP: P(lá) < GATE_THRESHOLD → 422 {code: NOT_A_LEAF}
                                                           ├─ [Lớp 2, tuỳ chọn] Gemini đoán loại cây, chạy song song
                                                           └─ PlantXMamba → predictions (+ crop_check nếu bật lớp 2)
```

**Bản tối thiểu chỉ sửa `ai_service`.** Backend đã đổi 400/422 của AI service thành `422 AI_IMAGE_REJECTED`: lượt chuyển `FAILED` và không vào lịch sử. Frontend đã coi mã này là lỗi ảnh và chỉ cho chụp lại (`frontend/components/diagnosis/diagnose-flow.tsx`, `IMAGE_ERROR_CODES`). Người dùng sẽ thấy câu có sẵn "Ảnh chưa phân tích được. Hãy chụp lại một lá rõ nét, đủ sáng."

**Bản đầy đủ (OQ-87 phương án b, không chọn):** thêm mã lỗi `IMAGE_NOT_LEAF` với câu riêng, kèm bản tiếng Anh. Cần sửa `HttpAiClient` (đọc `detail.code`), `diagnosis-errors.ts`, `IMAGE_ERROR_CODES` ở frontend, `api_diagnosis.md` và specs `diagnosis`.

Phần việc ở `ai_service`:

| Mục | Nội dung |
|---|---|
| `app/gate.py` | `LeafGate`: nạp CLIP một lần khi khởi động, tính sẵn embedding của các câu mô tả; `check(image) -> (is_leaf, score)` |
| `app/main.py` | `/predict` gọi cổng trước mô hình bệnh; chặn thì trả `422 {"detail": {"code": "NOT_A_LEAF", "message": …, "leaf_score": …}}`. `/health` báo trạng thái cổng |
| Cấu hình (`.env.example`) | `GATE_ENABLED` (mặc định `true`), `GATE_WEIGHTS` (đường dẫn file trọng số, ngoài git như `model/Path`), `GATE_THRESHOLD` (mặc định 0.5) |
| Trọng số | Tải một lần vào `model/gate/` và nạp từ file, để lúc chạy không phải tải qua mạng |
| Thư viện | `open_clip_torch` 4.2.2, `torchvision` 0.29.2 (khớp `torch==2.15.0`) và 16 gói kéo theo, đều ghim bản đã ra trước 18/11 |
| Test | `test_api.py`: cổng giả (cho qua / chặn / tắt / thiếu trọng số). `test_gate.py`: cổng thật với ảnh tự sinh, và `GATE_SAMPLES_DIR` cho ảnh thật; bỏ qua khi không có trọng số |
| Script | `scripts/fetch_gate_weights.py` (tải trọng số, ghim commit, kiểm tra sha256), `scripts/eval_gate.py` (đo trên thư mục ảnh) |
| Đo lại sau khi cài | Chạy `eval_gate.py` trên bộ 185 ảnh: kết quả giống hệt mục 3.1 (75/75 chặn, 110/110 lá qua), ~31 ms/ảnh. RAM service 1,1 GB (0,5 GB khi tắt cổng) |

Lớp 2 (không làm, để tham khảo): `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-3.5-flash-lite`, `CROP_CHECK_TIMEOUT_MS=5000` nằm trong `.env` của `ai_service`. Response `/predict` thêm trường tuỳ chọn `crop_check: {guesses, confidence}`; backend quyết định hiện gợi ý (đổi hợp đồng ở `technical_overview.md` mục 5, cần duyệt).

## 6. Quyết định (Dương chốt 02/12)

| Mã | Câu hỏi | Claude đề xuất | Quyết định |
|---|---|---|---|
| OQ-86 | Dùng phương án nào cho lớp lọc | Lớp 1 CLIP cục bộ ngay; lớp 2 Gemini để sau, chỉ bật khi có gói trả phí | **Chỉ lớp 1 CLIP**, không dùng Gemini |
| OQ-87 | Ảnh bị chặn hiện câu gì | (b) Mã và câu riêng ✎ "Ảnh này không giống lá cây. Hãy chụp cận một lá của cây đã chọn." (bản tối thiểu dùng câu `AI_IMAGE_REJECTED` có sẵn) | **(a)** Dùng câu `AI_IMAGE_REJECTED` có sẵn |
| OQ-88 | Ảnh quả, thân, hoa của đúng loại cây có bị chặn không | Chặn, vì 7 mô hình chỉ học ảnh lá | **Chặn** |
| OQ-89 | Nếu bật Gemini: chọn nhầm cây thì chặn hay gợi ý; Gemini lỗi thì cho qua hay chặn | Chỉ gợi ý; lỗi hoặc quá 5 giây thì cho qua | Bỏ (không dùng Gemini) |
| TD-43 | Cách cài đặt (mục 5), thêm `open_clip_torch` và trọng số ~600 MB | Như mục 5 | Theo đề xuất, bỏ phần Gemini |

## 7. Lưu ý về API key

- Key Gemini đã được dán vào khung chat. Chỉ để key trong `.env` (đã gitignore), không ghi vào mã hay tài liệu. Nên tạo key riêng cho dự án và thu hồi key này khi chuyển sang dùng thật.
- Key hiện thuộc gói miễn phí (xem 3.2). Muốn ảnh người dùng không bị dùng để cải thiện sản phẩm của Google thì phải bật thanh toán cho project.

## 8. Tái lập thực nghiệm

Đo lớp lọc: `ai_service/scripts/eval_gate.py --leaf <thư mục ảnh lá> --other <thư mục ảnh khác>`. Ảnh thử (PlantVillage, COCO, ảnh mẫu macOS) không đưa vào git; muốn tạo lại bộ ảnh thì lấy theo bảng mục 2. Các phép đo mô hình bệnh và Gemini ở mục 1, 3.2 chạy bằng script tạm, không giữ trong repo.

Nguồn giá và chính sách dữ liệu của Gemini (tra ngày 01/12/2026): [bảng giá Gemini API](https://ai.google.dev/gemini-api/docs/pricing), [trang mô hình Gemini 3.5 Flash-Lite](https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite), [chính sách ghi log và chia sẻ dữ liệu](https://ai.google.dev/gemini-api/docs/logs-policy).
