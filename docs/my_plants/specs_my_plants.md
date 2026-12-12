# Specs — Quản lý cây trồng của tôi (`my_plants`)

> **Trạng thái:** VERIFIED (build-first 20/11, review lại ở giai đoạn test). Các điểm mở được Dương chốt ngày 20/11 (`docs/_shared/open_questions.md`). Chưa chạy `/cross-check specs`.
> **CR 01/12 (Dương yêu cầu, v0.4; chốt lại 02/12, v0.5):** "Đặt lịch nhắc" có loại, ngày giờ, ghi chú (OQ-83) thay "Nhắc tôi kiểm tra lại"; lịch nhắc mặc định theo `recheck_days` của bệnh, tự tạo (OQ-84); "Bị bệnh lại" cho cây đã khỏi (OQ-85). Kênh gửi **chỉ thông báo trong ứng dụng** (02/12 bỏ email, OQ-82). Sửa US-05, US-09, US-11; thêm US-12; sửa BR-04, BR-05, BR-08, BR-14, BR-16, BR-18; thêm BR-20.
> **CR 10/12 (Dương yêu cầu, v0.7):** sửa, xoá lịch nhắc và ghi chú chăm sóc ở chi tiết cây (OQ-117; thêm US-14, US-15, BR-09a, BR-14a); thông báo là cửa sổ bật ra từ chuông, mỗi thông báo một thẻ có icon, bỏ trang riêng (OQ-118; sửa BR-19); số ngày "Kiểm tra lại" theo mức độ nguy hại của bệnh (OQ-116; sửa BR-20). Mã US-13 đã dùng cho email (bỏ 02/12) nên không dùng lại.
> **CR 12/12 (Dương yêu cầu, v0.8; OQ-120):** hộp "Gợi ý lịch nhắc" khi lượt bệnh được áp vào cây hiện thêm dòng chỉ xem "Kiểm tra lại cây sau {n} ngày" (lịch mặc định vừa tự tạo, BR-20) và lưu ý chăm sóc khi cây bệnh; chu kỳ tưới, bón của cả 7 loại cây (nguồn ở `care_interval_research.md`). Khi cây bệnh **không đổi** số ngày tưới, bón: vẫn lấy theo loại cây. Sửa US-11, US-12, BR-18, BR-20.
> **UC:** UC04 · **Mã chức năng:** PLANT-01..04 (Must), PLANT-05 (Should), PLANT-06 (Could) · NOTI-01..03 (Should), NOTI-04 (Could). Phần NOTI gắn vào đây theo OQ-16 (chốt 20/11: thêm luồng "Xem thông báo" vào UC04).
> **Nguồn:** C4 = Chương 4 v0.2 Bảng 4.7, 4.8 · ERD = Phân tích Class & CSDL 3.2, 4.6–4.9, 6.5 · FL = Function List v0.2

## 1. Context
- Người dùng tạo và quản lý hồ sơ các cây mình đang trồng, theo dõi sức khoẻ từng cây qua các lần chẩn đoán, cập nhật tình trạng điều trị và ghi chú chăm sóc. **Một hồ sơ có thể là một cây, hoặc một khu trồng cùng loại.** *(C4 Bảng 4.7)*
- Vai trò: `USER`, và `ADMIN` vì ADMIN kế thừa chức năng USER (OQ-22). Mỗi người chỉ thao tác trên cây của mình.
- Phụ thuộc: `auth`, `catalog` (loại cây), `diagnosis` (dòng thời gian, chẩn đoán lại).

## 2. User stories
| Mã | User story | Nguồn | Ưu tiên |
|---|---|---|---|
| US-01 | Là người dùng, tôi muốn xem danh sách cây dạng thẻ kèm tình trạng sức khoẻ, cây đang có bệnh xếp lên đầu | C4 bước 1–2 | PLANT-02 Must |
| US-02 | Là người dùng, tôi muốn thêm cây: tên gọi, loại cây, ngày trồng, ảnh đại diện, vị trí hoặc ghi chú | C4 bước 3–6 | PLANT-01 Must |
| US-03 | Là người dùng, tôi muốn xem chi tiết cây: thông tin chung, tình trạng, bệnh đang mắc kèm hướng xử lý, dòng thời gian chẩn đoán, ghi chú chăm sóc | C4 bước 7–8 | PLANT-03 Must |
| US-04 | Là người dùng, tôi muốn chẩn đoán lại một cây | C4 9a | PLANT-03 Must |
| US-05 | Là người dùng, tôi muốn cập nhật tình trạng điều trị: "Đang điều trị" hoặc "Đã khỏi"; cây đã khỏi mà bị lại thì chọn "Bị bệnh lại" | C4 9b–10b; OQ-85 | PLANT-05 Should |
| US-06 | Là người dùng, tôi muốn thêm ghi chú chăm sóc: nội dung, ngày thực hiện, ảnh tuỳ chọn | C4 9c–10c | PLANT-06 Could |
| US-07 | Là người dùng, tôi muốn sửa thông tin cây | C4 9d–10d | PLANT-04 Must |
| US-08 | Là người dùng, tôi muốn xoá cây | C4 9e–11e | PLANT-04 Must |
| US-09 | Là người dùng, tôi muốn đặt lịch nhắc cho cây: chọn loại việc (tưới nước, bón phân, phun hoặc bôi thuốc, kiểm tra lại, việc khác), ngày và giờ cụ thể, kèm ghi chú nếu cần | C4 9f–10f; OQ-09, OQ-83 | NOTI Should |
| US-10 | Là người dùng, tôi muốn xem thông báo và đánh dấu đã đọc | ERD C1; FL NOTI-03; OQ-16 | NOTI-03 Should |
| US-11 | Là người dùng, tôi muốn hệ thống gợi ý lịch nhắc tưới, bón khi tạo cây; tôi xác nhận thì mới tạo. Cây tạo từ kết quả có bệnh thì cùng hộp gợi ý cho tôi thấy lịch kiểm tra lại đã được đặt và lưu ý chăm sóc khi cây bệnh | OQ-15, OQ-120; ERD 4.8 | NOTI Should |
| US-12 | Là người dùng, tôi muốn mỗi cây được chẩn đoán ra bệnh luôn có sẵn lịch nhắc kiểm tra lại theo bệnh đó, hiện trong hồ sơ cây, và được báo ngay lúc lưu là lịch đó đặt vào ngày nào | OQ-84, OQ-120 | NOTI Should |
| US-14 | Là người dùng, tôi muốn sửa hoặc xoá một lịch nhắc của cây (kể cả lịch nhắc kiểm tra lại do hệ thống tạo) | Dương yêu cầu 10/12; OQ-117 | NOTI Should |
| US-15 | Là người dùng, tôi muốn sửa hoặc xoá một ghi chú chăm sóc trên dòng thời gian của cây | Dương yêu cầu 10/12; OQ-117 | PLANT-06 Could |

## 3. Business rules

**Hồ sơ cây**
| Mã | Quy tắc | Nguồn |
|---|---|---|
| BR-01 | Danh sách dạng thẻ: ảnh đại diện, tên gọi, loại cây, tình trạng sức khoẻ (nhãn màu), ngày chẩn đoán gần nhất. Cây đang có bệnh xếp lên đầu | C4 bước 2 |
| BR-02 | Thêm cây: form gồm tên gọi, loại cây, ngày trồng, ảnh đại diện, vị trí hoặc ghi chú. **Bắt buộc tên gọi và loại cây.** Thiếu thì đánh dấu trường và thông báo "Vui lòng nhập tên gọi và chọn loại cây" | C4 bước 4–6, 6.1 |
| BR-03 | Thêm thủ công: tạo hồ sơ với tình trạng "Chưa chẩn đoán" (`NOT_DIAGNOSED`) và thông báo "Đã thêm cây". Tạo từ kết quả chẩn đoán: tình trạng theo kết quả | C4 bước 6; ERD 4.6 |
| BR-04 | **Tình trạng sức khoẻ** theo Bảng 4.8: <br>• Chưa chẩn đoán: cây mới thêm thủ công <br>• Khoẻ mạnh: chẩn đoán gần nhất cho "Cây khoẻ mạnh" <br>• Đang có bệnh: chẩn đoán gần nhất cho "Phát hiện bệnh", **hoặc** người dùng chọn "Bị bệnh lại" khi cây đã khỏi (OQ-85) <br>• Đang điều trị: người dùng cập nhật <br>• Đã khỏi: người dùng cập nhật, **hoặc** cây đang có bệnh được chẩn đoán lại ra "Cây khoẻ mạnh" (hệ thống gợi ý, người dùng xác nhận) <br>Kết quả "Chưa xác định" không làm đổi tình trạng. Xoá mềm hoặc hoàn tác một lượt chẩn đoán cũng không làm đổi tình trạng | C4 Bảng 4.8; OQ-24 |
| BR-05 | Chi tiết cây: thông tin chung, tình trạng hiện tại, bệnh đang mắc kèm mức độ nguy hại (tag cùng dòng với tên bệnh, Dương yêu cầu 01/12) và hướng xử lý, lịch nhắc đang bật, dòng thời gian các lần chẩn đoán (ảnh, kết quả, ngày) và ghi chú chăm sóc, nút "Chẩn đoán lại" | C4 bước 8 |
| BR-06 | "Bệnh đang mắc" là lượt `DISEASE` gần nhất của cây. "Ngày chẩn đoán gần nhất" là `MAX(created_at)` của các lượt còn hiệu lực. Cả hai đều **không lưu** thành cột | ERD 3.2, D8 |
| BR-07 | "Chẩn đoán lại": mở luồng UC02 với loại cây chọn sẵn. Kết quả tự gắn vào cây và xuất hiện trên dòng thời gian | C4 9a |
| BR-08 | "Cập nhật tình trạng": chọn "Đang điều trị" hoặc "Đã khỏi"; cây "Đã khỏi" có lựa chọn ✎ "Bị bệnh lại" (về "Đang có bệnh", OQ-85). Hệ thống cập nhật nhãn tình trạng và ghi mốc thay đổi lên dòng thời gian (một `plant_logs` loại `STATUS_CHANGE` **trong cùng giao dịch**). "Bị bệnh lại" thì đặt lịch nhắc mặc định (BR-20) trong cùng giao dịch | C4 9b–10b; ERD 6.5; OQ-47, OQ-85 |
| BR-09 | "Thêm ghi chú": nội dung (ví dụ "Phun thuốc lần 1"), ngày thực hiện, ảnh tuỳ chọn. Lưu thành `plant_logs` loại `CARE_NOTE` (nội dung bắt buộc; ngày mặc định là hôm nay) và hiển thị trên dòng thời gian | C4 9c–10c; ERD 4.7 |
| BR-09a | **Sửa, xoá ghi chú chăm sóc** (CR 10/12): mỗi ghi chú trên dòng thời gian có nút ✎ "⋯" gồm "Sửa", "Xoá". "Sửa" mở lại form "Thêm ghi chú" với giá trị đang có (tiêu đề ✎ "Sửa ghi chú"; quy tắc như BR-09): đổi nội dung, ngày thực hiện; chọn ảnh mới thì thay ảnh cũ, ✎ "Xoá ảnh" thì bỏ ảnh. Lưu thì báo ✎ "Đã cập nhật ghi chú". "Xoá" hỏi lại ✎ "Xoá ghi chú chăm sóc?" (✎ "Ghi chú và ảnh kèm theo sẽ bị xoá khỏi dòng thời gian."), đồng ý thì xoá hẳn ghi chú cùng ảnh, báo ✎ "Đã xoá ghi chú". **Chỉ ghi chú chăm sóc** sửa, xoá được; dòng cập nhật tình trạng và lượt chẩn đoán là lịch sử của cây, không sửa, xoá ở đây ✎ | Dương yêu cầu 10/12; OQ-117 |
| BR-10 | "Chỉnh sửa": cập nhật thông tin và nhấn "Lưu". Thông báo "Đã cập nhật" | C4 9d–10d |
| BR-11 | "Xoá cây": hộp thoại xác nhận nêu rõ các lần chẩn đoán của cây **vẫn được giữ** trong lịch sử tra cứu. Xác nhận thì xoá hồ sơ cây; nhật ký và lịch nhắc bị xoá theo; lượt chẩn đoán được gỡ liên kết (`plant_id = NULL`); thông báo đã gửi vẫn còn (`reminder_id = NULL`). Hiển thị "Đã xoá cây" | C4 9e–11e; ERD 4.6, 6.3 |
| BR-12 | Chưa có cây nào: "Bạn chưa thêm cây nào" cùng hai lựa chọn "Thêm cây" và "Chẩn đoán ngay" | C4 2.1 |
| BR-13 | Chỉ đọc và sửa cây có `user_id` của chính mình | ERD 6.5 |

**Nhắc việc và thông báo (OQ-09, OQ-15, OQ-16 đã chốt 20/11; sửa theo CR 01/12: OQ-83, OQ-84)**
| Mã | Quy tắc | Nguồn |
|---|---|---|
| BR-14 | "Đặt lịch nhắc" (thay "Nhắc tôi kiểm tra lại" của C4 9f, Dương đổi 01/12): chọn **loại** ✎ (Tưới nước · Bón phân · Phun, bôi thuốc · Kiểm tra lại cây · Việc khác), **ngày và giờ** cụ thể (sau thời điểm hiện tại, trong 365 ngày tới ✎), **ghi chú** không bắt buộc (tối đa 500 ký tự ✎). Tạo `reminders` với `source = USER`, `reminder_type` theo loại, `note` là ghi chú, nhắc một lần đúng thời điểm đã chọn | C4 9f; ERD 4.8; OQ-83 |
| BR-14a | **Sửa, xoá lịch nhắc** (CR 10/12; trước đó card "Lịch nhắc" chỉ xem, OQ-49): mỗi lịch nhắc đang bật có nút ✎ "⋯" gồm "Sửa", "Xoá", kể cả lịch nhắc mặc định "Kiểm tra lại cây" ✎. "Sửa" mở lại form "Đặt lịch nhắc" với giá trị đang có (tiêu đề ✎ "Sửa lịch nhắc"; quy tắc như BR-14): đổi loại, ngày giờ, ghi chú; nhắc lặp giữ chu kỳ, nguồn (`USER`/`SYSTEM`) giữ nguyên ✎. Lưu thì báo ✎ "Đã cập nhật lịch nhắc". "Xoá" hỏi lại ✎ "Xoá lịch nhắc "{tiêu đề}"?" (✎ "Lịch nhắc sẽ không còn gửi thông báo. Các thông báo đã nhận vẫn được giữ."), đồng ý thì xoá hẳn, báo ✎ "Đã xoá lịch nhắc"; thông báo đã gửi vẫn còn (BR-17). Xoá lịch nhắc mặc định thì lần áp bệnh sau hệ thống tạo lại (BR-20) ✎ | Dương yêu cầu 10/12; OQ-117 |
| BR-15 | Đến hạn thì hệ thống gửi thông báo nhắc người dùng (nhắc kiểm tra lại: chụp lại cây để theo dõi tiến triển); có ghi chú thì kèm ghi chú. Job định kỳ: nhắc có `is_active` và `next_remind_at <= now()` thì tạo `notifications` và đặt `last_sent_at`. Nhắc lặp thì cộng `repeat_days`; nhắc một lần thì `is_active = false`. **Kênh: chỉ thông báo trong ứng dụng**, không email, không đẩy, không khung giờ gửi | C4 10f; ERD 4.8; OQ-09, OQ-82 (chốt lại 02/12) |
| BR-16 | Cây chuyển `RECOVERED` thì tắt các nhắc `RECHECK` của cây. Gợi ý nhắc tưới, bón (`SYSTEM`, BR-18) không tạo trùng khi cây đã có nhắc cùng loại đang bật. Lịch nhắc mặc định (BR-20) luôn tạo, kể cả khi cây đã có nhắc "Kiểm tra lại cây" do người dùng tự đặt; cây đã có lịch mặc định đang bật thì dời mốc | ERD 4.8, 6.5; OQ-104 |
| BR-17 | Thông báo trong ứng dụng có `is_read`. Không có chức năng xoá thông báo | ERD 4.9 |
| BR-18 | Gợi ý nhắc tưới, bón: khi tạo cây (thủ công hoặc từ kết quả chẩn đoán), nếu loại cây có `watering_interval_days` hoặc `fertilizing_interval_days` thì gợi ý nhắc `WATERING` hoặc `FERTILIZING` lặp với `repeat_days` bằng chu kỳ đó. Người dùng xác nhận thì mới tạo, với `source = SYSTEM`. Nhắc kiểm tra lại theo bệnh không còn là gợi ý: BR-20. **Cây bệnh dùng cùng chu kỳ của loại cây** (Dương chốt 12/12, OQ-120): không có số ngày tưới, bón riêng theo bệnh; tạo cây từ kết quả có bệnh thì hộp gợi ý hiện thêm dòng chỉ xem của BR-20 và lưu ý ✎ "Khi cây đang bệnh": "Tưới vào gốc, vào buổi sáng, tránh làm ướt lá. Không bón thừa phân đạm cho đến khi cây khỏi." Chu kỳ của 7 loại cây: `care_interval_research.md` | OQ-15, OQ-120; DC-02; ERD 4.8 |
| BR-20 | **Lịch nhắc mặc định:** mỗi khi một lượt "Phát hiện bệnh" được áp vào cây (gắn từ kết quả hoặc lịch sử, tạo cây từ kết quả, chẩn đoán từ hồ sơ cây; chỉ lượt mới nhất của cây, OQ-48) hoặc người dùng chọn "Bị bệnh lại", hệ thống **tự tạo** nhắc "Kiểm tra lại cây" (`RECHECK`, `source = SYSTEM`), một lần, sau `diseases.recheck_days` ngày của bệnh, **không cần xác nhận**, hiện trong card "Lịch nhắc" của hồ sơ cây. Cây đã có lịch nhắc mặc định đang bật thì dời mốc theo lần mới; nhắc người dùng tự đặt giữ nguyên. **Số ngày theo mức độ nguy hại của bệnh** (Dương chốt 10/12, OQ-116): dữ liệu thật đặt `recheck_days` trong khoảng nguy hại cao 1–3 ngày, trung bình 2–4, thấp 5–7 (bệnh lây nhanh lấy đầu thấp) ✎; bệnh chưa có số ngày thì lấy theo mức độ: cao 2, trung bình 3, thấp 5 ✎ (trước 10/12: 7 ngày chung). **Báo ngay lúc lưu** (Dương chốt 12/12, OQ-120): khi gắn lượt bệnh hoặc tạo cây từ lượt bệnh (A1, A2, D1), hệ thống trả số ngày và mốc vừa đặt; giao diện hiện dòng chỉ xem ✎ "Kiểm tra lại cây sau {n} ngày" / ✎ "Hệ thống đã tự đặt · {HH:mm, dd/MM/yyyy}" kèm lưu ý chăm sóc của BR-18. Tạo cây mới thì dòng này đứng đầu hộp "Gợi ý lịch nhắc"; gắn vào cây đã có (A1, D1, không gợi ý tưới, bón) thì hộp tiêu đề ✎ "Lịch kiểm tra lại cây", chỉ có nút ✎ "Đã hiểu" | OQ-84, OQ-116, OQ-120; specs_diagnosis BR-26 |
| BR-19 | Xem thông báo: biểu tượng chuông hiển thị số thông báo chưa đọc. **Bấm chuông mở cửa sổ bật ra** (không có trang thông báo riêng, CR 10/12) gồm danh sách thông báo của chính mình, mới nhất ở trên. Mỗi thông báo là một thẻ hiện đầy đủ: icon theo loại việc của lịch nhắc (thông báo không gắn lịch nhắc dùng icon chuông), dấu chưa đọc, tiêu đề, toàn bộ nội dung, tên cây và thời gian. Có thể đánh dấu đã đọc từng thông báo hoặc tất cả. Bấm vào thẻ thì đánh dấu đã đọc; thông báo gắn với cây thì mở trang chi tiết cây tương ứng | OQ-16, OQ-118; FL NOTI-03; ERD 4.9 |

Ghi chú: Function List v0.2 còn có: gửi đẩy qua FCM trong khung 6:00–20:00 (NOTI-02), bật/tắt nhắc cho từng cây (NOTI-04, Could), và quy tắc không gửi nhắc cho cây đã khỏi hoặc đã bị xoá (NOTI-02). Theo OQ-09 (chốt 20/11, Dương giữ lại 02/12 ở OQ-82): chỉ thông báo trong ứng dụng, không email, không đẩy FCM, không khung giờ, NOTI-04 hoãn. Cây bị xoá thì nhắc bị xoá theo (BR-11), cây đã khỏi thì tắt nhắc `RECHECK` (BR-16).

## 4. Data requirements
- Bảng: `plants`, `plant_logs`, `reminders`, `notifications`. Đọc thêm: `diagnoses` + `diagnosis_predictions` (dòng thời gian), `crops`, `diseases`.
- Thứ tự dòng thời gian: gộp lượt chẩn đoán còn hiệu lực và `plant_logs`, sắp theo thời gian. *(C4 bước 8; ERD 4.7)*
- Đã chốt 20/11: `plant_logs.plant_id` NOT NULL, CASCADE (DC-07); giữ `status_after`, `image_url` (DC-08) và `planted_date` (DC-09); cột vị trí hoặc ghi chú tên là `plants.note` (DC-10).

## 5. UI/UX requirements
- Danh sách: khuôn "Danh sách", thành phần "Thẻ cây". Chi tiết cây: khuôn "Chi tiết". Form thêm/sửa: khuôn "Biểu mẫu" (DS 8). Bố cục từng màn ở `design_system/screens/my_plants.md` *(trước 26/11 theo bộ homai `05, 06`, nay ở `design_system/mobile/`)*.
- Nhãn tình trạng có **cả màu lẫn chữ**, theo DS 2.4 và bảng tone ở `ui-design-rules` (trước 26/11 theo bộ homai `01-color.md`, nay ở `design_system/mobile/`). Chữ dùng đúng tên ở Bảng 4.8.
- Hộp thoại xác nhận khi xoá (BR-11, BR-09a, BR-14a).

## 6. Technical requirements
- Job nhắc việc dùng `@nestjs/schedule`. Tần suất: TD-28 (mặc định mỗi 1 phút từ 01/12, vì lịch nhắc đặt theo giờ phút).
- Kênh gửi thông báo: chỉ trong ứng dụng (OQ-09, OQ-82). Lưu ảnh đại diện cây và ảnh ghi chú: qua `StorageService` (TD-01; dev và production hiện dùng đĩa local, AWS S3 là hướng phát triển).
- Giao dịch: BR-08, BR-11.

## 7. Điểm chưa chốt và quyết định (build-first 20/11)
| Mã | Quyết định / trạng thái | Ảnh hưởng |
|---|---|---|
| OQ-09 | Đã chốt: giữ nhắc, chỉ thông báo trong ứng dụng, không khung giờ; NOTI-04 hoãn. Giữ nguyên sau OQ-82 (02/12) | BR-14 → BR-17 |
| OQ-15 | Đã chốt: gợi ý tưới, bón; người dùng xác nhận. Sửa 01/12 (OQ-84): `RECHECK` tự tạo | US-11, BR-16, BR-18 |
| OQ-83 → OQ-85 | Đã chốt 01/12 (CR): "Đặt lịch nhắc"; lịch nhắc mặc định; "Bị bệnh lại" | US-05, US-09, US-12; BR-04, BR-08, BR-14, BR-16, BR-18, BR-20 |
| OQ-82, TD-42 | 01/12 thêm email; **02/12 Dương bỏ**: chỉ thông báo trong ứng dụng, đã gỡ code email | BR-15 |
| OQ-16 | Đã chốt: thêm luồng xem thông báo vào UC04. 10/12 (OQ-118): cửa sổ bật ra, bỏ trang riêng | US-10, BR-19 |
| OQ-116 | Dãy `recheck_days` mới và "theo mức độ nguy hại" Dương chốt 10/12; số ngày mặc định theo mức độ chờ duyệt | BR-20 |
| OQ-117 | Sửa, xoá lịch nhắc và ghi chú: yêu cầu Dương chốt 10/12; phạm vi (sửa cả lịch mặc định, chỉ ghi chú chăm sóc, xoá hẳn) chờ duyệt | US-14, US-15, BR-09a, BR-14a |
| OQ-120 | Đã chốt 12/12: cây bệnh giữ chu kỳ tưới, bón của loại cây; hộp gợi ý hiện lịch kiểm tra lại (chỉ xem) và lưu ý khi cây bệnh; chu kỳ 7 loại cây do Claude chọn từ tài liệu, chờ nhóm xác nhận | US-11, US-12, BR-18, BR-20 |
| OQ-22 | Đã chốt: ADMIN dùng được "Cây trồng của tôi" | Mục 1 |
| OQ-24 | Đã chốt: xoá mềm lượt chẩn đoán không đổi tình trạng cây | BR-04 |
| DC-07 → DC-10 | Đã chốt, xem mục 4 | Mục 4 |
| TD-01 | Đã chốt: `StorageService` (đĩa local cho dev & production; AWS S3 là hướng phát triển) | US-02, US-06 |

Còn mở: câu chữ ✎ của CR 01/12 và CR 10/12 chờ Dương duyệt. Số ngày `recheck_days` của 26 bệnh: Dương giao dãy mới 10/12 (OQ-116), thay đề xuất cũ của Claude.

Ghi chú ưu tiên: FL xếp PLANT-06 (ghi chú chăm sóc) là Could, nhưng C4 đưa thành luồng 9c của UC04.

## 8. Checklist verify (bước 5)
- [ ] BA: US và BR đúng nguồn, đủ luồng thay thế và ngoại lệ, câu chữ đúng nguyên văn
- [ ] Tester: mỗi chuyển trạng thái trong Bảng 4.8 có điều kiện kiểm thử được
- [ ] Dev: đủ rõ để code, dữ liệu khớp `data_model.md` (sau khi chốt DC-07 → DC-10)
- [ ] `/cross-check my_plants specs` cho kết quả PASS hoặc PASS CÓ ĐIỀU KIỆN

## Lịch sử thay đổi
| Ngày | Phiên bản | Nội dung | Người |
|---|---|---|---|
| 20/11/2026 | 0.1 | Tách từ C4 v0.2, ERD-doc, FL v0.2 khi dựng workflow | Claude (chờ Dương duyệt) |
| 20/11/2026 | 0.2 | Build-first: áp OQ-09, 15, 16, 22, 24, DC-07 → DC-10, TD-01. Thêm US-11, BR-18, BR-19; sửa BR-04, BR-15, BR-16. Chuyển VERIFIED | Claude theo quyết định của Dương |
| 30/11/2026 | 0.3 | Mục giao diện trỏ `design_system/` thay design cũ (cross-check 28/11) | Claude |
| 01/12/2026 | 0.4 | CR của Dương: "Đặt lịch nhắc" (loại, ngày giờ, ghi chú), lịch nhắc mặc định theo `recheck_days`, email nhắc việc, "Bị bệnh lại", tag mức độ nguy hại cùng dòng tên bệnh. OQ-82 → OQ-85, TD-42 | Claude theo yêu cầu của Dương |
| 02/12/2026 | 0.5 | Dương chốt lại: bỏ email, chỉ thông báo trong ứng dụng (OQ-82). Bỏ US-13, BR-15 về như cũ (thêm ghi chú trong thông báo) | Claude theo yêu cầu của Dương |
| 05/12/2026 | 0.6 | Nghiệm thu web W1: BR-16 chỉ chặn trùng cho gợi ý tưới, bón; lịch nhắc mặc định theo BR-20 (OQ-104) | Claude theo quyết định của Dương |
| 10/12/2026 | 0.7 | CR của Dương: thêm US-14, US-15, BR-09a, BR-14a (sửa, xoá lịch nhắc và ghi chú, OQ-117); BR-19 cửa sổ thông báo dạng thẻ (OQ-118); BR-20 số ngày theo mức độ nguy hại (OQ-116) | Claude theo yêu cầu của Dương |
| 12/12/2026 | 0.8 | CR của Dương (OQ-120): hộp "Gợi ý lịch nhắc" của cây bệnh hiện lịch kiểm tra lại chỉ xem và lưu ý chăm sóc; cây bệnh giữ chu kỳ tưới, bón của loại cây. Sửa US-11, US-12, BR-18, BR-20 | Claude theo yêu cầu của Dương |
