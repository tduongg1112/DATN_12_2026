# Design system — đọc gì, ở đâu

> Từ 11/12/2026 `frontend/` theo **bản v4 "Leafy"** ở mọi bề rộng (bản chốt cuối, Dương chốt 11/12). Người đọc chính là Claude Code và nhóm dev.

| Thư mục | Nội dung | Dùng khi | Trạng thái |
|---|---|---|---|
| `web/` | **Design system v4 "Leafy"**: `web/DESIGN_SYSTEM_WEB.md` | **Mọi giao diện trong `frontend/`, cả máy tính lẫn điện thoại** | Đang áp dụng |
| `screens/` | Mô tả màn hình từng feature (`<feature>.md`): dữ liệu, trạng thái, câu chữ, hành vi | Làm, review hoặc test một màn. Bố cục lấy theo `web/DESIGN_SYSTEM_WEB.md` mục 8 và khung Figma | Đang áp dụng |
| `mobile/` | Bộ homai v1: `mobile/DESIGN_SYSTEM_MOBILE.md` + `00`…`08-*.md`, `code/`, `reference/`, `preview/` | **Không áp vào `frontend/`.** Hồ sơ của bản app đầu tiên, tham khảo hành vi màn chạm | Hồ sơ |
| `Design Mock/` | Ảnh tham khảo (hệ Roofroot, logo Leafy), bản thử và bộ công cụ vẽ Figma | Không mở khi code: mọi số đo đã có trong design system và khung Figma | Không vào git |

## Thứ tự đọc khi làm giao diện

1. `web/DESIGN_SYSTEM_WEB.md`: **mục 0.1 trước**, rồi mục 1 → 6; mục 7 (thành phần) và 8 (màn hình) khi cần; mục 10 là phần cài vào code.
2. `docs/ui_v4_migration.md`: quyết định DS4-xx, bản đồ route → khung Figma, chỗ lệch bản vẽ.
3. `screens/<feature>.md` của màn đang làm, kèm `docs/<feature>/specs_<feature>.md`.
4. `.claude/rules/frontend/ui-design-rules.md` (checklist bắt buộc).

Giá trị chạy thật: `frontend/styles/tokens.css`. Hình: Figma file Planning, Section "ĐATN · Leafy · Chốt theo hướng Roofroot - tduong" (`3331:93543`).
