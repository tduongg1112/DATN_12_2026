# Design system — bộ nào dùng khi nào

> Tách hai bộ ngày 30/11/2026 (DS2-20, Dương chốt). **Từ 10/12/2026 `frontend/` theo bản web v3 "Mầm" ở mọi bề rộng** (DS3-01 → DS3-12, Dương chốt 09/12; font Google Sans Flex DS3-13, chốt 10/12); lớp da homai dưới 768 (DS2-33) đã bỏ (DS3-10). Người đọc chính là Claude Code và nhóm dev.

| Thư mục | Bộ | Dùng khi | Trạng thái |
|---|---|---|---|
| `web/` | **Web v3 "Mầm"**: `web/DESIGN_SYSTEM_WEB.md` (mục 0.1 và DS3-xx ở mục 13 thắng các mục chưa viết lại) | **Mọi giao diện trong `code/frontend`, ở mọi bề rộng** | v3 · đang áp dụng (tiến độ: `docs/ui_v3_migration.md`). Bản 2.1 đã áp dụng 01/12 (`docs/ui_v2_migration.md`) |
| `mobile/` | **Mobile v1** (bản homai): `mobile/DESIGN_SYSTEM_MOBILE.md` + `00`…`08-*.md`, `code/`, `reference/`, `preview/` | **Không áp vào `frontend/`** từ v3 (DS3-10). Giữ làm hồ sơ của bản app trước 10/12 và nguồn tham khảo hành vi màn chạm (vùng chạm 44, safe-area) | Hồ sơ |
| `screens/` | Mô tả màn hình từng feature (`<feature>.md`) | Làm, review hoặc test một màn. Bố cục trong các file này là bố cục **web** | Dùng chung, giữ nguyên chỗ (DS2-05) |
| `assets/empty-states/` | 14 minh hoạ trạng thái rỗng (DS web 5.2) | Cần minh hoạ; khi cài chép sang `frontend/public/empty-states/` | Dùng chung (DS2-03) |
| `ref/` | Ảnh ref của công ty | Không mở khi code: mọi số liệu đã chép vào DS web | Không vào git (DS2-04) |

## Thứ tự đọc khi làm giao diện web

1. `web/DESIGN_SYSTEM_WEB.md`: **mục 0.1 (bản v3) trước**, rồi mục 0 → 6, mục 7 (component) và 8 (màn hình) khi cần; mục 10 là phần cài vào code. **Mục 0.1 và mục 13 thắng các mục khác.**
2. `screens/<feature>.md` của màn đang làm, kèm `docs/<feature>/specs_<feature>.md`.
3. `.claude/rules/frontend/ui-design-rules.md` (checklist bắt buộc).
4. Đang trong đợt v3: `docs/ui_v3_migration.md` (quyết định, bản đồ route → khung Figma, tiến độ, chỗ lệch bản vẽ). Hồ sơ đợt trước: `docs/ui_v2_migration.md`, `web/review_v2.1/`.

## Hồ sơ

| File | Nội dung |
|---|---|
| `web/PROMPT_v2_migration.md` | Prompt của đợt chuyển sang web v2 (U0 → U3, 26–28/11). Đường dẫn trong file là đường dẫn lúc đó |
| `web/review_v2.1/` | Bản rà soát và đề xuất v2.1 (30/11), prompt R0 → R3, 6 hình mẫu 1440 px |
