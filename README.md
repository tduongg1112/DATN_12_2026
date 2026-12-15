# Leafy: chẩn đoán bệnh cây trồng qua ảnh lá

> Đồ án tốt nghiệp đại học, Học viện Công nghệ Bưu chính Viễn thông (PTIT), năm 2026.
>
> Đề tài: "Nghiên cứu và xây dựng hệ thống hỗ trợ quản lý sức khỏe cây trồng ứng dụng trí tuệ nhân tạo cho một số cây trồng phổ biến tại Việt Nam".

Bản chạy thật: https://mambatonic.site (cần đăng ký tài khoản).

![Trang chủ, màn hình chẩn đoán và kết quả chẩn đoán trên điện thoại](docs/assets/readme/leafy-chan-doan.jpg)

## Hệ thống làm gì

Người trồng chọn loại cây và chụp một ảnh lá. Hệ thống trả về tên bệnh, độ tin cậy và hướng xử lý, rồi giúp theo dõi cây sau khi xử lý.

| Chức năng | Nội dung |
|---|---|
| Chẩn đoán qua ảnh | Chụp hoặc tải ảnh lá, cắt ảnh, nhận tên bệnh, độ tin cậy, mức độ nguy hại và hướng xử lý |
| Lịch sử tra cứu | Xem lại các lượt chẩn đoán, lọc theo bệnh, loại cây, ngày |
| Cây trồng của tôi | Hồ sơ từng cây, bệnh đang mắc, lịch nhắc chăm sóc, ghi chú |
| Thư viện bệnh | 26 bài bệnh với triệu chứng, nguyên nhân, cách phòng và xử lý |
| Quản trị | Danh mục cây và bệnh, gán nhãn mô hình, dashboard thống kê |

Hệ thống hỗ trợ 7 loại cây: lúa, ngô, cà chua, ớt chuông, khoai tây, táo và nho. Giao diện có tiếng Việt và tiếng Anh, dùng được trên máy tính và cài lên điện thoại như một ứng dụng (PWA).

![Lịch sử tra cứu, chi tiết cây và thư viện bệnh trên điện thoại](docs/assets/readme/leafy-theo-doi.jpg)

## Mô hình nhận diện

Phần nghiên cứu của đồ án là PlantXMamba, mô hình lai CNN–Mamba do nhóm đề xuất trong bài báo "A Hybrid CNN–State Space Model with Systematic Design Analysis for Efficient Plant Disease Recognition" (tạp chí JIHMSP). Mô hình có 0,47 triệu tham số, nặng 1,79 MB và chạy được trên CPU.

Mỗi loại cây dùng một mô hình riêng, tổng cộng 32 lớp gồm 26 bệnh và 6 lớp khoẻ mạnh. Trước khi vào mô hình bệnh, ảnh đi qua một lớp lọc CLIP để loại ảnh không phải lá cây. Khi độ tin cậy thấp hơn ngưỡng, hệ thống trả kết quả "Chưa xác định".

## Kiến trúc

```mermaid
flowchart LR
    U["Trình duyệt / PWA"] --> FE["frontend<br/>Next.js 16"]
    FE -->|REST /api/v1| BE["backend<br/>NestJS 12"]
    BE --> DB[("PostgreSQL 18")]
    BE --> R[("Redis 7")]
    BE -->|POST /predict| AI["ai_service<br/>FastAPI + PyTorch"]
    AI --> G["Lớp lọc CLIP"] --> M["7 mô hình PlantXMamba"]
```

| Thư mục | Vai trò | Công nghệ |
|---|---|---|
| `frontend/` | Giao diện web | Next.js 16, React 19, Tailwind CSS 4, shadcn/ui |
| `backend/` | API nghiệp vụ | NestJS 12, TypeORM, PostgreSQL 18, Redis 7 |
| `ai_service/` | Suy luận mô hình | FastAPI, PyTorch, OpenCLIP |
| `model/` | Trọng số 7 mô hình | |
| `data/` | Danh mục cây, bệnh và ảnh minh hoạ | |
| `deploy/` | Triển khai tự động | GitHub Actions |
| `docs/` | Đặc tả, thiết kế và báo cáo kiểm thử theo từng chức năng | |

## Chạy trên máy

Cần Node.js, Python 3.11 và Docker. Ở mỗi thư mục, chép `.env.example` thành `.env` (với `frontend/` là `.env.local`) rồi điền giá trị.

```bash
# 1. Cơ sở dữ liệu và API (cổng 4000)
cd backend
docker compose up -d
npm install
npm run migration:run
npm run seed
npm run seed:real -- --publish
npm run dev

# 2. AI service (cổng 8000)
cd ai_service
python3 -m venv .venv
.venv/bin/pip install -r requirements-dev.txt
.venv/bin/python scripts/fetch_gate_weights.py
.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000

# 3. Giao diện (cổng 3000)
cd frontend
npm install
npm run dev
```

Mở http://localhost:3000. Mặc định backend dùng kết quả giả lập (`AI_MODE=mock`); đặt `AI_MODE=http` trong `backend/.env` để gọi mô hình thật, khi đó mới cần bước 2. Chi tiết về AI service ở [ai_service/README.md](ai_service/README.md).

## Kiểm thử

Lượt chạy ngày 12/12/2026: 426 ca kiểm thử đơn vị và 259 ca kiểm thử API của backend đều đạt, 44 ca kiểm thử giao diện bằng Playwright đạt, AI service đạt 25 ca. Báo cáo đầy đủ ở [docs/web_test_report.md](docs/web_test_report.md).

## Nhóm thực hiện

| Thành viên | Phụ trách |
|---|---|
| Nguyễn Tùng Dương | Phần mềm: phân tích nghiệp vụ, giao diện, backend, frontend, kiểm thử |
| Phan Lê Huy | Mô hình AI: tối ưu và triển khai suy luận |
| Nguyễn Chí Hiếu | Mô hình AI: dữ liệu, độ bền trên ảnh thực địa, độ tin cậy |

## Tài liệu

- [project_overview.md](project_overview.md): nghiệp vụ và phạm vi
- [technical_overview.md](technical_overview.md): kiến trúc và quyết định kỹ thuật
- [design_system/](design_system/): hệ thống thiết kế giao diện
- [deploy/README.md](deploy/README.md): quy trình triển khai
- [docs/README.md](docs/README.md): quy trình phát triển và trạng thái từng chức năng
