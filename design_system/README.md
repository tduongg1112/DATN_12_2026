# Design system — bộ nào dùng khi nào

> Tách hai bộ ngày 30/11/2026 (DS2-20, DS2-29, Dương chốt). Từ 02/12 bộ mobile áp dưới 768 px cho bản app PWA (DS2-33, thay DS2-29). Người đọc chính là Claude Code và nhóm dev.

| Thư mục | Bộ | Dùng khi | Trạng thái |
|---|---|---|---|
| `web/` | **Web v2.1**: `web/DESIGN_SYSTEM_WEB.md` | **Mọi giao diện trong `code/frontend`** từ 768 px trở lên, và phần dưới 768 mà bộ mobile không ghi đè (thang chữ, màu chữ, màu trạng thái, bố cục màn) | 2.1 · đã áp dụng (tiến độ: `docs/ui_v2_migration.md` mục "Đợt v2.1") |
| `mobile/` | **Mobile v1** (bản homai): `mobile/DESIGN_SYSTEM_MOBILE.md` + `00`…`08-*.md`, `code/`, `reference/`, `preview/` | **Dưới 768 px** (trình duyệt điện thoại và bản app PWA), ở mức "lớp da": tông và chiều sâu, hình khối của component dùng chung, seam + notch, nền sage trang chủ (DS2-33). Bản chạy thật: `frontend/styles/mobile.css` + lớp `max-md:` trong `components/ui`, `components/ds`. Không chép `code/tokens.css` của bộ này vào frontend (trùng tên token khác giá trị) | Chép nguyên từ `../design/` ngày 30/11/2026; áp từ 02/12 theo `docs/mobile_app_plan.md` |
| `screens/` | Mô tả màn hình từng feature (`<feature>.md`) | Làm, review hoặc test một màn. Bố cục trong các file này là bố cục **web** | Dùng chung, giữ nguyên chỗ (DS2-05) |
| `assets/empty-states/` | 14 minh hoạ trạng thái rỗng (DS web 5.2) | Cần minh hoạ; khi cài chép sang `frontend/public/empty-states/` | Dùng chung (DS2-03) |
| `ref/` | Ảnh ref của công ty | Không mở khi code: mọi số liệu đã chép vào DS web | Không vào git (DS2-04) |

## Thứ tự đọc khi làm giao diện web

1. `web/DESIGN_SYSTEM_WEB.md`: mục 0 → 6, rồi mục 7 (component) và 8 (màn hình) khi cần; mục 10 là phần cài vào code. **Mục 13 thắng các mục khác.**
2. `screens/<feature>.md` của màn đang làm, kèm `docs/<feature>/specs_<feature>.md`.
3. `.claude/rules/frontend/ui-design-rules.md` (checklist bắt buộc).
4. Đang trong đợt v2.1: `docs/ui_v2_migration.md` mục "Đợt v2.1", `web/review_v2.1/UI_REVIEW_v2.1.md` (đề xuất gốc) và hình mẫu `web/review_v2.1/mockups/`.

## Hồ sơ

| File | Nội dung |
|---|---|
| `web/PROMPT_v2_migration.md` | Prompt của đợt chuyển sang web v2 (U0 → U3, 26–28/11). Đường dẫn trong file là đường dẫn lúc đó |
| `web/review_v2.1/` | Bản rà soát và đề xuất v2.1 (30/11), prompt R0 → R3, 6 hình mẫu 1440 px |
