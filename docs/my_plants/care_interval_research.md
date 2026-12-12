# Chu kỳ tưới, bón tham khảo cho 7 loại cây và lưu ý chăm sóc khi cây bệnh

> **Trạng thái:** đã áp vào dữ liệu ngày 12/12/2026 (OQ-120, Dương yêu cầu). Số ngày do Claude chọn từ tài liệu khuyến nông và đại học nêu dưới đây, **chờ nhóm AI hoặc người có chuyên môn xác nhận** (`docs/_shared/real_data_needed.md` B7).
> **Dùng ở đâu:** cột `crops.watering_interval_days`, `fertilizing_interval_days`; sheet References của `data/data_vie.xlsx`, `data_eng.xlsx` (cột "Chu kỳ tưới tham khảo (ngày)", "Chu kỳ bón phân tham khảo (ngày)"); migration `backend/src/database/migrations/1797062400000-crop-care-intervals.ts`. Hệ thống dùng hai số này để gợi ý nhắc tưới, bón lặp khi tạo cây (`specs_my_plants.md` BR-18).

## 1. Kết luận

| Loại cây | Tưới (ngày) | Bón (ngày) | Trước 12/12 (tưới / bón) |
|---|---|---|---|
| Lúa | 5 | 12 | trống / trống |
| Ngô | 5 | 15 | trống / trống |
| Ớt chuông | 3 | 28 | 7 / trống |
| Cà chua | 3 | 14 | 7 / trống |
| Khoai tây | 7 | 21 | 7 / 14 |
| Táo | 7 | 30 | 7 / trống |
| Nho | 7 | 30 | trống / trống |

Cả hai số là **mốc tham khảo cho mùa khô, không có mưa**. Mưa đủ thì bỏ lần tưới đó. Không tài liệu nào trong mục 3 cho một số ngày cố định áp mọi nơi: chu kỳ tưới thật phụ thuộc độ ẩm đất, loại đất, thời tiết và giai đoạn sinh trưởng; chu kỳ bón phụ thuộc giai đoạn và kết quả phân tích đất. Vì vậy app chỉ **gợi ý**, người dùng xác nhận mới tạo, và sửa hoặc xoá được lịch nhắc (BR-14a).

## 2. Cách chọn số cho từng cây

| Cây | Tưới | Bón |
|---|---|---|
| Lúa | Tưới ướt khô xen kẽ (AWD): cho nước lại khi mực nước trong ống quan sát xuống 15 cm dưới mặt ruộng, ngập lại 3–5 cm; IRRI không cho số ngày cố định, tuỳ đất. Chọn **5 ngày** làm mốc nhắc "kiểm tra, cho nước vào ruộng" ✎ | Bón thúc lần 1 khoảng 7–12 ngày sau sạ hoặc cấy, lần 2 khoảng 18–25 ngày, đón đòng khoảng 35–40 ngày: các lần cách nhau 10–15 ngày. Chọn **12 ngày** ✎. Không bón thừa đạm cuối vụ |
| Ngô | Nhu cầu nước cao nhất từ 10 ngày trước đến 20 ngày sau trổ cờ; độ ẩm đất cần khoảng 60–70%. Thí nghiệm của Đại học Cần Thơ thử tưới 2, 4, 6, 8 ngày một lần. Chọn **5 ngày** ✎ | Bón thúc khi ngô 3–4 lá và 8–9 (hoặc 9–10) lá, có nơi thêm một lần trước trổ: các lần cách nhau khoảng 15 ngày. Chọn **15 ngày** |
| Ớt chuông | Giữ ẩm đều; thiếu hoặc thừa nước làm rụng hoa, thối đuôi quả. Lượng nước như cà chua (2,5–5 cm mỗi tuần). Chọn **3 ngày** ✎ | Bón thúc sau khi đậu lứa quả đầu; lần sau cách 4–6 tuần (Mississippi State). Chọn **28 ngày** (4 tuần). Thừa đạm thì nhiều lá, ít quả |
| Cà chua | 2,5–5 cm nước mỗi tuần; giữa hè tưới 2–3 lần mỗi tuần, trời mát còn 1 lần. Chọn **3 ngày** | Bón thúc khi bắt đầu đậu quả, lặp lại mỗi 2–3 tuần (University of Missouri). Chọn **14 ngày** |
| Khoai tây | Tưới sâu, đều; tưới rãnh theo các lần bón thúc, ngừng tưới 15–20 ngày trước thu hoạch. Vụ đông mát nên chọn **7 ngày** ✎ | Bón thúc lần 1 khoảng 3 tuần sau trồng (cây cao 20 cm), lần 2 khoảng 6 tuần, kèm vun gốc. Chọn **21 ngày** |
| Táo | Cây non cần nước đều, tưới sâu thay vì tưới nhẹ thường xuyên; mưa khoảng 10 ngày một lần thì không cần tưới thêm. Chọn **7 ngày** | Cây ăn quả cần ít phân; bón đầu mùa sinh trưởng, ngừng bón từ giữa hè (WSU). Chọn **30 ngày** trong mùa sinh trưởng ✎ (theo cách chia lần như nho) |
| Nho | Cây non cần 1,3–2,5 cm nước mỗi tuần trong hai năm đầu; tưới nhỏ giọt khoảng mỗi tuần; cây đã lớn ở khí hậu ôn hoà 2–3 tuần một lần. Chọn **7 ngày** | Bón khi chồi mới nhú đầu xuân, nhắc lại sau khoảng một tháng, không bón sau giữa hè. Chọn **30 ngày** |

✎: số chọn trong khoảng nguồn cho phép, nguồn không nêu đúng số này.

**Giới hạn của nhắc lặp:** lịch nhắc tưới, bón lặp mãi tới khi người dùng xoá. Với lúa (ngừng bón sau đón đòng), táo và nho (ngừng bón từ giữa hè), người dùng cần tự xoá lịch bón khi hết giai đoạn bón. App chưa có lịch theo giai đoạn sinh trưởng (ngoài phạm vi).

## 3. Khi cây đang bệnh

Câu hiển thị trong hộp "Gợi ý lịch nhắc" khi lượt bệnh được áp vào cây (`design_system/screens/my_plants.md` H5): "Tưới vào gốc, vào buổi sáng, tránh làm ướt lá. Không bón thừa phân đạm cho đến khi cây khỏi."

- **Không đổi số ngày tưới, bón khi cây bệnh.** Tài liệu không cho số ngày riêng theo bệnh. Thứ thay đổi là cách tưới và loại phân, nên hệ thống giữ chu kỳ của loại cây và thêm lưu ý bằng chữ. Không thêm cột vào bảng `diseases`.
- **Tưới:** lá ướt lâu giúp bào tử nấm nảy mầm; tưới phun làm nước bắn mang mầm bệnh từ đất lên lá. Nên tưới vào gốc (tưới rãnh, nhỏ giọt), tưới buổi sáng để lá kịp khô (UW–Madison, University of Missouri, University of Nebraska).
- **Bón:** thừa đạm làm cây ra mô non mềm, dễ nhiễm bệnh hơn (UW–Madison, UC IPM); hướng dẫn trồng lúa của Hải Phòng ghi "không bón thừa đạm cuối vụ để hạn chế bệnh bạc lá, đốm sọc vi khuẩn".
- Câu này đúng chung cho 26 bệnh. Một số bệnh có lưu ý riêng ngược chiều: nhện đỏ phát mạnh khi cây thiếu nước và trời khô; đốm vòng sớm (Alternaria) nặng hơn khi cây yếu, thiếu dinh dưỡng. Lưu ý riêng từng bệnh nên ghi vào "Hướng xử lý" (`diseases.treatment`) khi nhóm AI cung cấp nội dung (`real_data_needed.md` C7).

## 4. Nguồn

Tra cứu ngày 12/12/2026.

**Tưới, bón theo cây**
- IRRI, tưới ướt khô xen kẽ (AWD): https://en.wikipedia.org/wiki/Alternate_wetting_and_drying, https://ricetoday.irri.org/?p=32436
- Khuyến nông Đà Nẵng, quy trình lúa sạ: https://khuyennong.danang.gov.vn/Portals/1/Tải về tại đây.doc
- Hải Phòng, hướng dẫn chăm sóc lúa mùa 2026: https://cdn.haiphong.gov.vn/gov-hpg/6768/tintuc/2026/7/tb-hd-13-cham-soc-lua-mua-gieo-cay.signed639197907113200733.pdf
- Bón phân NPK cho ngô (Ninh Bình): https://nongnghiepmoitruong.vn/bon-phan-npk-ninh-binh-cho-ngo-vu-dong-dat-nang-suat-cao-d245371.html
- Thí nghiệm tần suất tưới ngô, Đại học Cần Thơ: https://ctujsvn.ctu.edu.vn/index.php/ctujsvn/article/download/6689/4926/27147
- Yêu cầu nước của ngô: https://wikifarmer.com/library/vi/article/yeu-cau-ve-nuoc-va-he-thong-tuoi-tieu-cho-ngo
- Chicago Botanic Garden, tưới cà chua: https://www.chicagobotanic.org/tomatotalk_july11
- University of Missouri, bón thúc rau: https://ipm.missouri.edu/MEG/2019/6/sideDressing
- K-State, bón thúc cà chua: https://www.ksre.k-state.edu/news/stories/2020/06/horticulturist-warns-against-over-fertilizing-tomatoes.html
- Clemson HGIC, ớt: https://hgic.clemson.edu/factsheet/pepper/
- Utah State, ớt: https://extension.usu.edu/yardandgarden/research/peppers-in-the-garden.php
- Mississippi State, bón phân vườn rau: https://extension.msstate.edu/content/fertilizing
- Utah State, khoai tây: https://extension.usu.edu/yardandgarden/research/potatoes-in-the-garden.php
- Kỹ thuật trồng khoai tây vụ đông: https://thkimdong.dongtrieu.edu.vn/documents/10168/24604/K%E1%BB%B9%20thu%E1%BA%ADt+v%C3%A0%20ch%C4%83m+s%C3%B3c+Khoai+T%C3%A2y+v%E1%BB%A5%20%C4%91%C3%B4ng
- UC IPM, tưới cây ăn quả: https://ipm.ucanr.edu/home-and-landscape/watering-fruit-and-nut-trees/
- WSU, chăm sóc táo sau trồng: https://extension.wsu.edu/chelan-douglas/agriculture/treefruit/horticulture/plantingneworchards/after-plantingcare/
- Stark Bros, tưới táo: https://www.starkbros.com/growing-guide/how-to-grow/fruit-trees/apple-trees/watering
- UC IPM, tưới nho: https://ipm.ucanr.edu/home-and-landscape/watering-grapes/
- Wilson Bros, bón và tưới nho: https://wilsonbrosgardens.freshdesk.com/support/solutions/articles/44002560297-how-to-fertilize-and-water-grape-vines

**Lưu ý khi cây bệnh**
- UW–Madison PDDC, "Water, Water, Everywhere, but Never on the Leaves": https://hort.extension.wisc.edu/water-water-everywhere-but-never-on-the-leaves/
- University of Missouri G6203: https://extension.missouri.edu/publications/g6203
- University of Nebraska, nấm do tưới sai cách: https://water.unl.edu/article/lawns-gardens-landscapes/fungi-can-develop-improper-irrigation/
- UC IPM, thừa đạm: https://ipm.ucanr.edu/home-and-landscape/nitrogen-excess/
