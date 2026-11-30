# Design system — bộ nào dùng khi nào

> Tách hai bộ ngày 30/11/2026 (DS2-20, DS2-29, Dương chốt). Người đọc chính là Claude Code và nhóm dev.

| Thư mục | Bộ | Dùng khi | Trạng thái |
|---|---|---|---|
| `web/` | **Web v2.1**: `web/DESIGN_SYSTEM_WEB.md` | **Mọi giao diện trong `code/frontend`**, ở mọi bề rộng (kể cả dưới 768 px). Đây là nguồn sự thật duy nhất cho code hiện nay | 2.1 · DRAFT tới khi R3 xong (tiến độ: `docs/ui_v2_migration.md` mục "Đợt v2.1") |
| `mobile/` | **Mobile v1** (bản homai): `mobile/DESIGN_SYSTEM_MOBILE.md` + `00`…`08-*.md`, `code/`, `reference/`, `preview/` | Chỉ để tham khảo khi làm **bản app di động** sau này. Đợt này không áp vào code (DS2-29) | Chép nguyên từ `../design/` (thư mục cha của repo) ngày 30/11/2026 |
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
