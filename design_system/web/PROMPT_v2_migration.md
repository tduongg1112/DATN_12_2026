# Prompt cho Claude Code: chuyển giao diện sang Design system Web v2

> **Hồ sơ đợt v2 (U0 → U3 xong 28/11/2026).** Đổi tên từ `design_system/PROMPT_claude_code.md` ngày 30/11/2026 (DS2-20). Đường dẫn trong file là đường dẫn lúc đó: `design_system/DESIGN_SYSTEM_WEB.md` nay là `design_system/web/DESIGN_SYSTEM_WEB.md`; bộ `../design/` nay chép vào `design_system/mobile/`. Prompt của đợt v2.1: `review_v2.1/PROMPT_v2.1.md`.
>
> Đi kèm `DESIGN_SYSTEM_WEB.md` · 26/11/2026.
> Viết theo cùng kiểu với `docs/build_prompts.md`: mỗi prompt chạy trong một **phiên Claude Code mới**, mở tại `code/` (thư mục gốc git). Phiên nào cũng phải lên kế hoạch trước và chờ Dương OK.

## Lộ trình

| Bước | Việc | Có sửa code? | Kết quả |
|---|---|---|---|
| **U0** | Nạp DS, phân tích khoảng cách, chốt kế hoạch, cập nhật tài liệu điều phối | Không (chỉ docs) | `docs/ui_v2_migration.md`, CLAUDE.md và rules trỏ sang DS v2 |
| **U1** | Nền móng: token, globals, component, khung app, trang `/dev/design-check` | Có | App chạy với khung mới, màn cũ chưa vỡ |
| **U2** | Chuyển từng feature (lặp lại prompt mẫu, mỗi feature 1 phiên) | Có | Từng feature theo DS v2, có ảnh chụp kiểm chứng |
| **U3** | Dọn phần cũ, bật chặn bảng màu mặc định, rà toàn bộ | Có | Không còn class/token của bản homai |

Thứ tự feature ở U2: `auth` → `disease_library` → `diagnosis` → `history` → `my_plants` → `catalog` → `dashboard`.

**Trước U0:**

- Kiểm tra `code/design_system/` có đủ `DESIGN_SYSTEM_WEB.md`, file này và `assets/empty-states/`.
- `ref/` là tài liệu nội bộ của công ty, không nên đưa vào git. U0 sẽ thêm thư mục này vào `.gitignore`.

---

## U0 · Nạp design system, phân tích, chốt kế hoạch (không sửa code)

```text
/load-context

Bối cảnh: mình có design system mới cho web tại design_system/DESIGN_SYSTEM_WEB.md (v2, DRAFT). Nó thay bộ ../design/ (bản homai, làm cho mobile) khi làm giao diện. Các feature hiện đã chạy đúng luồng. Đợt này CHỈ đổi giao diện: không đổi nghiệp vụ, API, route, luồng, phân quyền hay câu chữ trong specs.

Phiên này KHÔNG sửa code trong frontend/.

1. Đọc toàn bộ design_system/DESIGN_SYSTEM_WEB.md. Không mở ảnh trong design_system/ref/: ảnh rất lớn và mọi số liệu đã có trong file md.

2. Rà frontend hiện tại, lập bảng khoảng cách:
   - styles/*.css, app/globals.css, app/layout.tsx so với mục 10 của DS.
   - components/ui, components/ds, components/layout: mỗi component cũ ứng với component mới nào (bảng ở mục 10.4). Component nào cần thêm bằng shadcn, và component nào kéo theo dependency mới.
   - Đếm (grep) số chỗ dùng class cũ trong bảng chuyển đổi mục 10.4, chia theo feature.
   - Các route trong app/ dùng khuôn trang nào (mục 6.6) và công thức nào (mục 8). Màn dùng chung (thông báo, hồ sơ, 404, lỗi) thuộc feature nào theo specs.

3. Đề xuất kế hoạch theo giai đoạn:
   - U1: nền móng.
   - U2: chuyển feature theo thứ tự auth → disease_library → diagnosis → history → my_plants → catalog → dashboard.
   - U3: dọn dẹp.
   Mỗi giai đoạn ghi rõ: file sẽ sửa, rủi ro, cách kiểm tra.

4. Liệt kê chỗ DS mâu thuẫn với specs, với ../design/screens/*.md hoặc với .claude/rules/. Hỏi mình, không tự quyết.

5. Hỏi mình các câu còn mở ở mục 13 của DS (DS2-01 … DS2-06).

Trình bày kết quả bước 2–5 rồi DỪNG, chờ mình trả lời.

Sau khi mình OK kế hoạch và trả lời câu hỏi, mình cho phép sửa các file dưới đây. Đây là ngoại lệ của quy tắc 9 trong CLAUDE.md, chỉ áp dụng cho phiên này.
- docs/ui_v2_migration.md (tạo mới): ghi bảng khoảng cách, kế hoạch đã chốt, và bảng tiến độ từng feature với các cột: trạng thái, phiên, ghi chú, wrapper tạm còn giữ. Các phiên sau sẽ đọc file này.
- CLAUDE.md: quy tắc 8 và phần trỏ tài liệu giao diện chuyển sang design_system/DESIGN_SYSTEM_WEB.md. Ghi rõ ../design/ là bản cũ, chỉ để tra lịch sử. Riêng ../design/screens/ vẫn là mô tả màn cho tới khi DS2-05 có quyết định.
- design_overview.md: đổi ánh xạ các mục khung sang các mục của DS v2.
- .claude/rules/frontend/ui-design-rules.md:
  - Viết lại checklist theo mục 11 và 12 của DS.
  - Giữ nguyên ánh xạ nhãn trạng thái đã chốt ngày 21/11, chỉ đổi sang tone mới theo mục 2.4.
  - Giữ quy tắc duration-[var(--dur-*)].
- frontend/CLAUDE.md: phần "Giao diện" trỏ sang DS v2.
- .gitignore: thêm design_system/ref/.
- design_system/DESIGN_SYSTEM_WEB.md: chỉ ghi quyết định mình vừa chốt vào mục 13 (trạng thái "Đã chốt" và ngày). Nếu mình nói "duyệt DS" thì đổi dòng trạng thái đầu file.

Không sửa file nào khác. Xong thì cho mình xem diff. Mình OK thì commit một commit "docs: chuyển design system sang bản web v2", không thêm dòng Co-Authored-By.
```

---

## U1 · Nền móng

```text
/load-context

Đọc design_system/DESIGN_SYSTEM_WEB.md (mục 2–7 và 10) và docs/ui_v2_migration.md. Phiên này làm phần U1 (nền móng) đúng như kế hoạch đã chốt.

Phạm vi:
1. Token và CSS:
   - Tạo styles/tokens.css theo mục 10.1, app/globals.css theo mục 10.2.
   - CHƯA bật khối @theme { --color-*: initial }.
   - Token và utility cũ chưa trùng tên thì gom sang styles/legacy.css, để các màn chưa chuyển vẫn chạy. Tên trùng (type-h1, rounded-xl, bg-surface…) thì theo giá trị mới.
2. Font và gốc trang: app/layout.tsx dùng font theo DS2-01 (mặc định Be Vietnam Pro 300–600, subsets latin + vietnamese, biến --font-be-vietnam), <html lang="vi">, khoá light mode.
3. Minh hoạ: chép design_system/assets/empty-states/*.png sang frontend/public/empty-states/.
4. components/ui (shadcn, dựng trên @base-ui/react):
   - button: 7 kiểu + Negative; size sm/md/lg; icon-sm/icon/icon-lg; trạng thái loading. Theo mục 7.1 và 4.3.
   - Thêm và chỉnh theo mục 7: input, textarea, select, checkbox, radio-group, switch, dropdown-menu, tooltip, popover, tabs, dialog, alert-dialog, sheet, table, card, skeleton.
   - Đọc file shadcn sinh ra trước khi sửa. Component nào kéo theo dependency mới thì DỪNG hỏi mình.
5. components/ds:
   - status-tag (prop tone) để health-status, result-status, severity-pill, publish-status dùng chung. Giữ ánh xạ nhãn trong từng file.
   - filter-chip, segmented, info-row, kpi, page-header, empty-state (có minh hoạ), spinner, progress, confidence-meter, pagination, search-field, alert.
   - toast: giữ API notify().
   - Giữ API cũ khi được. Component cũ đang dùng ở nhiều nơi thì giữ wrapper tạm và ghi vào docs/ui_v2_migration.md.
6. Khung app:
   - components/layout/top-nav.tsx, side-menu.tsx (khu quản trị), mobile-dock.tsx (< 768px). Theo mục 6.2 và 6.3.
   - page-shells.tsx: UserPageShell, AdminPageShell, FormShell dùng khung mới nhưng giữ props hiện có để trang chưa chuyển vẫn chạy.
   - Mục điều hướng lấy từ lib/navigation.ts, không thêm mục.
7. Trang /dev/design-check dựng lại để hiển thị đủ:
   - màu semantic, thang chữ;
   - nút: 7 kiểu × 3 cỡ × các trạng thái;
   - các control của form, dropdown, tooltip;
   - tag và trạng thái, chip, segmented, tabs;
   - card, bảng, modal, alert dialog, sheet;
   - alert, toast, trạng thái rỗng, loading, thanh độ tin cậy.

Trình tự: lên kế hoạch trước, gồm danh sách file tạo hoặc sửa và component shadcn sẽ thêm kèm dependency của chúng. Chờ mình OK rồi mới code.

Trước khi báo xong:
- Lint, typecheck, test, build (static export) đều qua.
- Đối chiếu /dev/design-check với DS từng mục. Chụp ở 1440 và 390 nếu có công cụ chụp; không có thì báo để mình tự xem.
- Mở các trang hiện có, kiểm tra khung app không vỡ ở 1440, 1024, 768, 390.
- Cập nhật docs/ui_v2_migration.md.

Không commit. Mình xem xong sẽ bảo.
```

---

## U2 · Chuyển một feature (prompt mẫu, mỗi feature một phiên)

Đổi `<FEATURE>` rồi dán. Lưu ý riêng của từng feature nằm ở bảng ngay dưới prompt; dán thêm dòng tương ứng vào cuối prompt.

```text
/load-context

Feature: <FEATURE>

Chuyển giao diện feature này sang Design system Web v2. Chỉ đổi giao diện. Giữ nguyên route, gọi API, state, luồng, phân quyền và câu chữ trong specs.

Đọc:
- design_system/DESIGN_SYSTEM_WEB.md, mục 6, 7, 8, 9, 11, 12
- docs/ui_v2_migration.md
- specs trong docs/<FEATURE>/
- ../design/screens/<FEATURE>.md (hoặc vị trí mới nếu DS2-05 đã chuyển)
- code của feature và các component nó đang dùng

Bước 1. Cập nhật mô tả màn (chưa code)
- Sửa file screens của feature: phần bố cục desktop/mobile và cột class/component, theo DS v2 và công thức ở mục 8.
- Không đổi danh sách màn, nội dung, câu chữ hay hành vi. Câu chữ mới (chỉ khi bắt buộc) thì đánh dấu ✎.
- Liệt kê:
  - component sẽ dùng;
  - component còn thiếu (sẽ thêm vào components/ds hoặc components/ui);
  - chỗ DS không nói rõ.
Cho mình xem diff file screens rồi DỪNG, chờ OK.

Bước 2. Code (sau khi mình OK)
- Thay class và component cũ theo bảng 10.4. Trong file của feature không còn class cũ (dùng grep để chứng minh).
- Đủ trạng thái: loading (skeleton), rỗng (minh hoạ đúng file ở mục 5.2), lỗi, mất mạng, không có quyền.
- Đúng ở 1440, 1280, 1024, 768, 390, 360. Mobile dùng control L và dock không che nội dung.
- Không sửa ngoài phạm vi feature. Ngoại lệ duy nhất là thêm component dùng chung còn thiếu; ghi rõ khi làm.

Bước 3. Kiểm tra
- Lint, typecheck, test, build.
- /review-code.
- Đi qua checklist mục 11 của DS, báo từng dòng: đạt hay chưa.
- Chụp các màn chính ở 1440 và 390, lưu vào docs/<FEATURE>/evidence/ui-v2/.
- Cập nhật tiến độ trong docs/ui_v2_migration.md.

Không commit. Mình xem xong sẽ bảo.
```

| Feature | Dán thêm vào cuối prompt |
|---|---|
| `auth` | `Màn: đăng nhập, đăng ký (khuôn Xác thực, mục 6.6). Ô nhập cỡ L, Primary L rộng hết, nút Google là Tertiary Gray L. Kiểm tra top nav và menu người dùng sau khi đăng nhập.` |
| `disease_library` | `Màn: trang chủ "/" (bệnh cây hay gặp: lưới 7 + 5, tag nổi bật "Đang phổ biến"), /library (lưới thẻ 4/3/2/1 cột), chi tiết bệnh (8 + 4).` |
| `diagnosis` | `Màn: chọn cây + tải ảnh (khuôn Tác vụ 8 + 4, vùng tải ảnh mục 7.17), chỉnh ảnh, đang phân tích (thanh tiến trình chạy lặp, không che ảnh), kết quả (7 + 5, thanh độ tin cậy mục 7.16). Màn camera giữ toàn màn đen. Camera vẫn gọi qua lib/device/.` |
| `history` | `Màn: danh sách (bảng, hàng tiêu đề nhóm thời gian, toolbar gồm tìm kiếm + chip loại cây + segmented kết quả + khoảng ngày; mobile là danh sách thẻ), chế độ "Chọn" nhiều, chi tiết lượt tra cứu. Toast "Hoàn tác" tồn tại 5 giây (BR-08).` |
| `my_plants` | `Màn: danh sách cây (lưới 3 cột), chi tiết cây (tabs gạch chân), thêm/sửa cây (khuôn Biểu mẫu 720), nhắc việc. Màn dùng chung chưa có chủ trong kế hoạch U0 (thông báo, hồ sơ) thì làm ở phiên này.` |
| `catalog` | `Khung quản trị (top nav + menu trái 240, mục 6.3). Màn: danh sách (toolbar + bảng + phân trang), thêm/sửa (giữ route hiện có), xoá bằng alert dialog Negative.` |
| `dashboard` | Docs đang DRAFT, chưa build. Không dùng prompt chuyển đổi này. Khi docs được duyệt thì chạy prompt build feature trong `docs/build_prompts.md` và thay `../design/` bằng `design_system/DESIGN_SYSTEM_WEB.md` (khuôn Tổng quan trong khung quản trị, KPI mục 7.18, biểu đồ mục 7.19). |

---

## U3 · Dọn dẹp và rà soát

```text
/load-context

Theo docs/ui_v2_migration.md, mọi feature đã chuyển sang DS v2. Phiên này dọn phần cũ.

1. Grep toàn bộ frontend/app, frontend/components và frontend/lib. Không được còn:
   - class hoặc token trong cột "Cũ" của bảng 10.4;
   - các class .seam, .card--notch, .action-pill, .dial, .capsule;
   - class màu mặc định của Tailwind (text-gray-*, bg-green-*…) và mã màu thô trong .tsx;
   - font-semibold, cỡ chữ 11 hoặc 13, rounded-lg trong code tự viết.
   Báo kết quả grep trước khi xoá.
2. Xoá styles/legacy.css, styles/components.css cũ, các wrapper tạm ghi trong migration doc, và component ds cũ không còn nơi dùng.
3. Bật khối @theme { --color-*: initial; … } trong app/globals.css. Build lại và sửa những chỗ hỏng.
4. Lint, typecheck, test, build. Chạy /review-code và /cross-check.
5. Chụp lại các màn chính ở 1440 và 390.
6. Ghi docs/ui_v2_migration.md là hoàn tất. Đổi dòng trạng thái DS thành "v2.0 · đã áp dụng".

Lên kế hoạch trước (danh sách file sẽ xoá hoặc sửa), chờ mình OK. Không commit. Mình xem xong sẽ bảo.
```

---

## Prompt ngắn dùng giữa chừng

**Claude Code tự đặt ra quy tắc không có trong DS:**

```text
Dừng. Chỗ này DS không nói. Ghi vào mục 13 của design_system/DESIGN_SYSTEM_WEB.md, đề xuất 2 phương án kèm ưu nhược, chờ mình chọn.
```

**Một màn trông lệch so với DS:**

```text
So màn <route> với design_system/DESIGN_SYSTEM_WEB.md (mục <x>). Liệt kê chỗ lệch thành bảng: vị trí | hiện tại | đúng theo DS. Chưa sửa, chờ mình OK.
```

**Muốn đổi một token** (màu, bo góc…):

```text
Đổi token <tên> từ <cũ> sang <mới>. Sửa trong DS (mục 2/4 và khối 10.1) và trong styles/tokens.css cho khớp nhau. Kiểm tra lại bảng tương phản 2.6 nếu là màu. Không sửa component.
```
