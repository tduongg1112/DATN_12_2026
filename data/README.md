# Dữ liệu thật

> Thư mục này có trong git từ 07/12, trừ `backup/` (bản sao CSDL dev có email và mật khẩu băm của người thật) và `test_images/`. Cập nhật 26/11/2026; 01/12 điền cột `recheckDays` (sheet Disease, cả hai file) theo đề xuất của Claude, chờ nhóm xác nhận (`docs/_shared/real_data_needed.md` B4). Ghi chép đầy đủ: `docs/ai_real_data_plan.md`; theo dõi từng mục: `docs/_shared/real_data_needed.md`.

## Nội dung

```
data/
├── data_vie.xlsx                 ← NGUỒN DỮ LIỆU THẬT (bản tiếng Việt) do nhóm soạn; seed:real đọc file này
├── data_eng.xlsx                 ← bản tiếng Anh (nhóm AI, 01/12), cùng cấu trúc; seed:real đọc thêm để ghi cột *_en (TD-41)
├── real_data_template.xlsx       ← khung Claude soạn trước đó, KHÔNG còn dùng
├── images/
│   ├── crops/<mã cây trong file>.jpg       ← vd Rice.jpg, OtChuong.jpg (tải bằng npm run data:images)
│   └── diseases/<mã nhãn>.jpg              ← vd Rice_0.jpg, Tomato_3.jpg
├── test_images/                  ← (tuỳ chọn) ảnh lá thật để nghiệm thu mô hình
└── backup/
    ├── 20261126-before-real-data/      ← bản sao CSDL dev (datn_2026.sql) và ảnh upload trước khi dựng lại
    └── 20261201-before-recheck-days/   ← hai file xlsx trước khi Claude điền cột recheckDays của 26 bệnh (OQ-84)
```

## Bổ sung hoặc sửa dữ liệu

1. Sửa `data_vie.xlsx`, giữ nguyên cấu trúc sheet và tên cột. Sửa chữ thì sửa luôn dòng tương ứng ở `data_eng.xlsx`; mã, trạng thái, số ngày, link ảnh ở hai file phải trùng nhau, lệch thì `seed:real` báo lỗi theo file / sheet và không ghi gì.
2. Ảnh mới: thêm link vào sheet `DiseaseImage` / `Crop`, hoặc tự đặt file đúng tên vào `images/` (JPG/PNG ≤ 10 MB).
3. Chạy trong `backend/`:
   ```bash
   npm run data:images              # tải ảnh còn thiếu
   npm run seed:real -- --publish   # nạp lại; ô trống giữ nguyên giá trị đang có trong CSDL
   ```
   File sai thì lệnh báo từng lỗi theo sheet / dòng / cột và không ghi gì.

## Còn thiếu (OQ-74)

| # | Thiếu | Ở đâu trong file |
|---|---|---|
| 1 | Ảnh bệnh `Rice_1` (Cháy lá dạng vằn): link hiện tại là ảnh GIF 100×125 trong bài báo NCBI, không nạp được. Cần link JPG/PNG khác | `DiseaseImage` dòng `Rice_1`, `References` dòng `Rice_1` (tác giả, giấy phép) |
| 2 | ~~Số ngày nên kiểm tra lại sau khi phát hiện bệnh cho 26 bệnh~~ Đã điền 01/12 theo đề xuất của Claude (lịch nhắc mặc định, OQ-84); nhóm chỉ cần xác nhận hoặc sửa số | `Disease` cột `recheckDays` (cả hai file, phải trùng nhau) |
| 3 | Bệnh nổi bật trên trang chủ / thư viện | `Disease` cột `is_featured` (1 = nổi bật) |
| 4 | Chu kỳ tưới, bón cho lúa, ngô, nho; chu kỳ bón cho ớt chuông, cà chua, táo | `References` cột "Chu kỳ tưới/bón phân tham khảo (ngày)" |
| 5 | Mô tả 4 mục "Hướng dẫn chụp" ở màn chẩn đoán (một lá, rõ nét, đủ sáng, nền đơn giản) | Gửi Claude (chưa có sheet) |

## Phần nhóm AI cần gửi (TD-39)

Kiến trúc mô hình đang dùng do Claude dựng lại từ trọng số. Nhóm AI chạy mã gốc trên 3–5 ảnh mỗi cây, đặt ảnh và `golden.json` vào `model/golden/` theo hướng dẫn ở `ai_service/README.md`.
