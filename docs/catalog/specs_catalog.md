# Specs — Quản lý danh mục cây trồng & bệnh (`catalog`)

> **Trạng thái:** VERIFIED (build-first 20/11, review lại ở giai đoạn test). Các điểm mở được Dương chốt ngày 20/11 (`docs/_shared/open_questions.md`). Chưa chạy `/cross-check specs`. **Cần nhóm AI duyệt** phần nhãn mô hình [AI].
> **UC:** UC06 · **Mã chức năng:** ADM-01, ADM-02 (Must) · ADM-07 (Could)
> **Nguồn:** C4 = Chương 4 v0.2 Bảng 4.10 và đoạn sau bảng · ERD = Phân tích Class & CSDL 4.2–4.5, 6.2, 6.5, 7.2, C2 · FL = Function List v0.2

## 1. Context
- Quản trị viên thêm, sửa, ẩn hoặc hiện loại cây và bệnh cây; quản lý toàn bộ nội dung bệnh hiển thị cho người dùng; gán mã lớp tương ứng với nhãn đầu ra của mô hình AI; chọn bệnh nổi bật trên trang chủ. *(C4 Bảng 4.10)*
- Vai trò: `ADMIN`.
- Đây là dữ liệu bắt buộc cho `diagnosis` (ánh xạ nhãn), `disease_library` (nội dung) và nhắc việc (`recheck_days`). *(FL, UC08 đề xuất)*

## 2. User stories
| Mã | User story | Nguồn | Ưu tiên |
|---|---|---|---|
| US-01 | Là quản trị viên, tôi muốn xem danh sách bệnh, tìm kiếm và lọc theo loại cây, trạng thái | C4 bước 1–2 | ADM-02 Must |
| US-02 | Là quản trị viên, tôi muốn thêm bệnh mới với đủ nội dung và mã lớp mô hình | C4 bước 3–7 | ADM-02 Must |
| US-03 | Là quản trị viên, tôi muốn chỉnh sửa bệnh | C4 3a–5a | ADM-02 Must |
| US-04 | Là quản trị viên, tôi muốn xem trước trang bệnh đúng như người dùng sẽ thấy | C4 5b | ADM-02 Must |
| US-05 | Là quản trị viên, tôi muốn chuyển bệnh qua lại giữa "Công khai" và "Ẩn" | C4 3c–4c | ADM-02 Must |
| US-06 | Là quản trị viên, tôi muốn xem, thêm, sửa, ẩn loại cây | C4 1d–3d | ADM-01 Must |
| US-07 | [AI] Là quản trị viên, tôi muốn ánh xạ mọi nhãn đầu ra của mô hình (gồm nhãn khoẻ mạnh của từng loại cây) vào danh mục, để khi đổi mô hình chỉ cần cập nhật ánh xạ | C4 sau Bảng 4.10; ERD 4.5 | ADM-02 Must |

## 3. Business rules

**Bệnh**
| Mã | Quy tắc | Nguồn |
|---|---|---|
| BR-01 | Danh sách bệnh gồm: tên bệnh, loại cây, mã lớp, trạng thái, nổi bật, ngày cập nhật. Có tìm kiếm, lọc theo loại cây và trạng thái | C4 bước 2 |
| BR-02 | Form bệnh gồm: loại cây, tên bệnh, tác nhân gây bệnh, nhóm tác nhân, **mã lớp mô hình** (chọn từ danh sách nhãn của mô hình đang dùng), mức độ nguy hại, mô tả ngắn (`summary`), triệu chứng, nguyên nhân và điều kiện phát sinh, biện pháp phòng ngừa, biện pháp xử lý, số ngày gợi ý kiểm tra lại (`recheck_days`), ảnh minh hoạ, đánh dấu nổi bật, trạng thái (Nháp hoặc Công khai). **Không có** trường nguồn tham khảo (DC-04) | C4 bước 4; DC-03, DC-04, OQ-15 |
| BR-03 | Kiểm tra trường bắt buộc, và mã lớp chưa gán cho bệnh khác. Thiếu trường: đánh dấu và thông báo "Vui lòng nhập đầy đủ thông tin bắt buộc". Mã lớp đã gán: "Mã lớp này đã được gán cho bệnh [tên bệnh]" | C4 bước 6, 6.1, 6.2 |
| BR-04 | Thành công: "Thêm bệnh thành công" khi thêm, "Cập nhật thành công" khi sửa | C4 bước 7, 5a |
| BR-05 | Tên bệnh không được trùng trong cùng một loại cây | ERD 6.2 |
| BR-06 | Bệnh mới có `status = DRAFT`, `is_featured = false`, trừ khi quản trị viên chọn "Công khai" (và "Nổi bật") ngay trong form thêm (C4 bước 4 "Nháp hoặc Công khai", OQ-54). **Chỉ được chuyển sang Công khai khi đã có** mô tả ngắn (`summary`), triệu chứng, biện pháp xử lý. Lần công khai đầu tiên thì đặt `published_at` | ERD 4.3, 6.5 |
| BR-07 | "Xem trước": hiển thị trang bệnh đúng như người dùng sẽ thấy | C4 5b |
| BR-08 | Ẩn hoặc hiện: chuyển giữa "Công khai" và "Ẩn". Bệnh bị ẩn không còn trong thư viện nhưng vẫn được giữ trong lịch sử tra cứu của người dùng | C4 3c–4c |
| BR-09 | Bệnh đã có dữ liệu chẩn đoán: **không cho xoá vĩnh viễn**, chỉ cho ẩn | C4 3c1; ERD 6.3 |
| BR-10 | Tạo bệnh và tạo hoặc cập nhật nhãn mô hình tương ứng trong **cùng giao dịch**. Xoá bệnh thì ảnh minh hoạ bị xoá theo | ERD 4.3 |

**Loại cây**
| Mã | Quy tắc | Nguồn |
|---|---|---|
| BR-11 | Danh sách loại cây: tên, ảnh, số bệnh, trạng thái. Thêm, sửa hoặc ẩn loại cây (tên, ảnh, mô tả, chu kỳ tưới và chu kỳ bón tính bằng ngày, **mã lớp khoẻ mạnh**) rồi lưu | C4 1d–3d; DC-02, OQ-15, OQ-17 |
| BR-12 | Ẩn loại cây còn bệnh đang công khai: yêu cầu xác nhận, rồi ẩn kèm các bệnh đang công khai thuộc loại cây đó (bệnh nháp giữ nguyên). Khi bật lại loại cây (`ACTIVE`), tự công khai lại các bệnh đang ẩn đã từng công khai (`published_at IS NOT NULL`) và đủ nội dung bắt buộc (BR-06); bệnh nháp và nháp đã ẩn giữ nguyên *(đổi 12/12, OQ-56)* | C4 3d1; OQ-56 |
| BR-13 | Loại cây đã có bệnh, nhãn, cây trồng hoặc lượt chẩn đoán tham chiếu thì không xoá được, chỉ ẩn | ERD 4.2 |
| BR-14 | Seed 7 loại cây: `RICE` Lúa, `CORN` Ngô, `TOMATO` Cà chua, `CHILI` Ớt chuông, `POTATO` Khoai tây, `APPLE` Táo, `GRAPE` Nho. *Đổi 26/11 (OQ-66, OQ-67): trước đó 5 cây, `CHILI` là "Ớt"* | ERD 4.2, 7.2; OQ-66, OQ-67 |

**Nhãn mô hình [AI]**
| Mã | Quy tắc | Nguồn |
|---|---|---|
| BR-15 | **Mỗi lớp đầu ra của mô hình, kể cả lớp "khoẻ mạnh" của từng loại cây, phải được gán cho đúng một mục trong danh mục trước khi mô hình được đưa vào dùng.** Danh sách nhãn do nhóm AI cung cấp | C4 sau Bảng 4.10 |
| BR-16 | Nhãn `HEALTHY` trỏ tới một loại cây, không trỏ tới bệnh. Nhãn `DISEASE` trỏ tới một loại cây và một bệnh **cùng loại cây đó**. `class_code` là duy nhất | ERD 4.5, 6.2 |
| BR-17 | Mỗi bệnh có tối đa một nhãn đang dùng. Mỗi loại cây có tối đa một nhãn khoẻ mạnh đang dùng | ERD 6.2 |
| BR-18 | Nhãn được tạo khi quản trị viên chọn mã lớp trong form bệnh (nhãn `DISEASE`), form loại cây (nhãn `HEALTHY`, OQ-17), hoặc khi nạp dữ liệu bằng `seed:real`. Endpoint M1 (`GET /admin/labels/model`) chỉ đối chiếu danh sách nhãn của mô hình AI với bảng `model_labels`, không tự tạo dòng nhãn | ERD 4.5 |
| BR-19 | Mô hình mới không còn nhãn nào đó: đặt `is_active = false`. Nhãn đã có dự đoán tham chiếu thì không xoá được | ERD 4.5 |

## 4. Data requirements
- Bảng: `crops`, `diseases`, `disease_images`, `model_labels`.
- Đã chốt 20/11: giữ `summary` (DC-03), bỏ `source_refs` (DC-04), giữ `watering_interval_days`, `fertilizing_interval_days` (DC-02), `model_labels` theo `data_model.md` (DC-05).
- `pathogen_group` có thêm giá trị `PEST` so với C4 *(ERD D15)*, và `OOMYCETE` (nấm noãn), `NEMATODE` (tuyến trùng) cho dữ liệu thật của nhóm AI *(26/11, OQ-71)*.

## 5. UI/UX requirements
- Khuôn "Danh sách" có bảng (DS 8), thiết kế cho desktop trước, vẫn phải xem được trên mobile; điều hướng bằng sidebar trái (DS2-02). Bố cục từng màn ở `design_system/screens/catalog.md` *(trước 26/11 theo bộ homai `05, 06`, nay ở `design_system/mobile/`)*.
- Form bệnh dài, nên chia nhóm trường. Nút "Xem trước".
- Hộp thoại xác nhận khi ẩn loại cây (BR-12).

## 6. Technical requirements
- Mọi route ghi chỉ dành cho `ADMIN`.
- Import nhãn từ AI service: `GET /labels` (`technical_overview.md` mục 5).
- Upload ảnh minh hoạ bệnh và ảnh loại cây: qua `StorageService` (TD-01; dev và production hiện dùng đĩa local, AWS S3 là hướng phát triển).

## 7. Điểm chưa chốt và quyết định (build-first 20/11)
| Mã | Quyết định / trạng thái | Ảnh hưởng |
|---|---|---|
| OQ-17 | Đã chốt: form loại cây có trường "Mã lớp khoẻ mạnh" | BR-11, BR-18 |
| OQ-15 | Đã chốt: hệ thống gợi ý nhắc theo `recheck_days` và chu kỳ tưới, bón, nên hai form có các trường này | BR-02, BR-11 |
| DC-02 → DC-05 | Đã chốt, xem mục 4 | BR-02, BR-06, mục 4 |
| OQ-05 [AI] | Đã chốt 22/11: người dùng bắt buộc chọn loại cây, AI service luôn nhận `crop_code`. Cách ánh xạ nhãn không đổi | BR-15 → BR-19 |
| TD-01 | Đã chốt: `StorageService` (đĩa local cho dev & production; AWS S3 là hướng phát triển) | BR-02, BR-11 |
| OQ-19 | **Chưa chốt**: nguồn nội dung phòng trị. Không chặn code | Dữ liệu nhập |

Ghi chú:
- FL ADM-02 có trường "mẫu nhắc chăm sóc" trong form bệnh. ERD-doc đã thay bằng `diseases.recheck_days`, nay được đưa vào form theo OQ-15.
- FL ADM-07 (quản lý phiên bản mô hình, Could) nằm ngoài phạm vi specs này. Hiện mỗi lượt chẩn đoán lưu `model_version` dạng chuỗi.

## 8. Checklist verify (bước 5)
- [ ] BA: US và BR đúng nguồn, đủ luồng thay thế và ngoại lệ, câu chữ đúng nguyên văn
- [ ] Tester: mỗi ràng buộc nhãn (BR-16, BR-17) có ca vi phạm để kiểm thử
- [ ] Dev: đủ rõ để code, dữ liệu khớp `data_model.md`
- [ ] **Nhóm AI**: danh sách nhãn, quy ước `class_code`, nhãn khoẻ mạnh theo từng loại cây, nhãn cho ớt
- [ ] `/cross-check catalog specs` cho kết quả PASS hoặc PASS CÓ ĐIỀU KIỆN

## Lịch sử thay đổi
| Ngày | Phiên bản | Nội dung | Người |
|---|---|---|---|
| 20/11/2026 | 0.1 | Tách từ C4 v0.2, ERD-doc, FL v0.2 khi dựng workflow | Claude (chờ Dương duyệt) |
| 20/11/2026 | 0.2 | Build-first: áp DC-02 → DC-05, OQ-05, OQ-15, OQ-17, TD-01. Form bệnh thêm `summary`, `recheck_days`, bỏ nguồn tham khảo; form loại cây thêm chu kỳ tưới/bón, mã lớp khoẻ mạnh. Chuyển VERIFIED | Claude theo quyết định của Dương |
| 30/11/2026 | 0.3 | 26/11 (`cea1a47`): BR-14 đổi sang 7 loại cây (OQ-66, OQ-67), thêm nhóm tác nhân `OOMYCETE`, `NEMATODE` (OQ-71). 30/11: BR-06 ghi ngoại lệ tạo thẳng bệnh Công khai (OQ-54); mục giao diện trỏ `design_system/` | Claude theo quyết định của Dương |
| 12/12/2026 | 0.4 | BR-12: cập nhật hành vi bật lại loại cây tự công khai lại các bệnh đã từng công khai và đủ nội dung bắt buộc (đổi OQ-56) | Antigravity theo quyết định của Dương |
