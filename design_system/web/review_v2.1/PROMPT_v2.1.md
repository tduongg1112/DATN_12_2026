# Prompt cho Claude Code: tách design system web/mobile và sửa giao diện web v2.1

> Đi kèm `UI_REVIEW_v2.1.md` (cùng thư mục) · 30/11/2026.
> Cách dùng giống đợt v2: mỗi prompt chạy trong một **phiên Claude Code mới**, mở tại `code/`. Phiên nào cũng lên kế hoạch trước và chờ Dương OK. Không commit khi Dương chưa bảo.

## Lộ trình

| Bước | Việc | Sửa code? |
|---|---|---|
| **R0** | Dương chốt mục 6 của review. Tách `design_system/` thành `web/` và `mobile/`. Cập nhật mọi chỗ trỏ tới. Đưa quy tắc v2.1 vào DS web. Sửa specs và screens cho các điểm đổi hành vi | Không (chỉ tài liệu) |
| **R1** | Nền móng v2.1: token, thang chữ, card, thanh trên, page header, sidebar, chip, bảng, sửa lỗi biểu đồ, `DateField`, trang `/dev/design-check` | Có |
| **R2** | Sửa từng nhóm màn (một phiên một nhóm): a. chẩn đoán + kết quả + chi tiết tra cứu · b. lịch sử · c. trang chủ + thư viện bệnh · d. cây trồng · e. dashboard · f. danh mục quản trị | Có |
| **R3** | Rà chéo, chụp màn, dọn phần cũ | Có |

**Trước R0, Dương tự làm:**

1. Chép thư mục `review_v2.1/` này vào `code/design_system/web/review_v2.1/`. Nếu Claude đã chép sẵn thì bỏ qua.
2. Xem 6 hình trong `mockups/` và đánh dấu lựa chọn cho bảng mục 6 của `UI_REVIEW_v2.1.md` (DS2-20 → DS2-29).
3. Phần dashboard đang sửa dở (chưa commit): làm xong rồi commit, hoặc `git stash`. R0 sẽ dừng nếu cây làm việc còn thay đổi lạ.

---

## R0 · Chốt đề xuất, tách design system, cập nhật tài liệu (không sửa code)

```text
/load-context

Bối cảnh: mình đã rà giao diện web sau đợt v2 và có bản đề xuất v2.1 tại design_system/web/review_v2.1/UI_REVIEW_v2.1.md, kèm 6 hình mẫu trong mockups/ (1440 px). Mình cũng muốn tách design system thành hai bộ: web (v2 hiện tại, nâng lên v2.1) và mobile (nguyên bộ v1 homai ở ../design/).

Phiên này KHÔNG sửa code trong frontend/.

1. Chạy git status. File đã theo dõi (tracked) còn thay đổi chưa commit thì DỪNG và báo mình. Thư mục chưa theo dõi design_system/web/review_v2.1/ là bình thường; Temp/ thì bỏ qua.
2. Đọc toàn bộ UI_REVIEW_v2.1.md và xem 6 hình trong mockups/. Đọc thêm:
   - design_system/DESIGN_SYSTEM_WEB.md: mục 2, 3, 4, 6, 7, 8, 10, 13;
   - docs/ui_v2_migration.md, mục 1;
   - các file screens/specs mà review nhắc tới.
3. Đối chiếu review với code và tài liệu hiện có. Báo:
   - chỗ nào review nói sai so với code;
   - chỗ nào đụng quyết định cũ (DS2-xx, M-xx, OQ-xx) mà review chưa nêu;
   - chỗ nào cần API mới (review khẳng định là không cần, kiểm lại giúp mình).
4. Hỏi mình các câu DS2-20 → DS2-29 ở mục 6 của review mà mình chưa trả lời trong tin nhắn này.
Trình bày bước 3–4 rồi DỪNG, chờ mình trả lời.

Sau khi mình trả lời, mình cho phép làm các việc dưới đây. Đây là ngoại lệ của quy tắc 9 trong CLAUDE.md, chỉ áp dụng cho phiên này.

A. Tách thư mục (dùng git mv để giữ lịch sử):
   - design_system/DESIGN_SYSTEM_WEB.md → design_system/web/DESIGN_SYSTEM_WEB.md
   - design_system/PROMPT_claude_code.md → design_system/web/PROMPT_v2_migration.md
   - Tạo design_system/mobile/ bằng cách chép nguyên từ ../design/: README.md (đổi tên thành DESIGN_SYSTEM_MOBILE.md), 00…08-*.md, code/, reference/, preview/. Không chép screens/ (đã chuyển từ trước).
     Đầu DESIGN_SYSTEM_MOBILE.md và đầu 08-nextjs-shadcn.md thêm khối "Phạm vi" theo quyết định DS2-29. Nội dung còn lại giữ nguyên.
   - Tạo design_system/README.md ngắn: bộ nào dùng khi nào, thứ tự đọc, chỗ của screens/ và assets/.
   - screens/, assets/, ref/ giữ nguyên chỗ.
B. Cập nhật mọi chỗ trỏ tới đường dẫn cũ:
   - grep -rn "DESIGN_SYSTEM_WEB\|PROMPT_claude_code\|design_system/\|\.\./design/" --exclude-dir=node_modules --exclude-dir=.git
   - Các file thường gặp: CLAUDE.md, design_overview.md, project_overview.md, technical_overview.md, frontend/CLAUDE.md, .claude/rules/**, .claude/skills/**, docs/README.md, docs/build_prompts.md, docs/_templates/*, docs/ui_v2_migration.md, design_system/screens/*.md.
   - Nhãn nguồn cũ dạng "design/xx" trong các quyết định đã chốt thì giữ nguyên để truy vết.
C. Đưa quy tắc v2.1 vào design_system/web/DESIGN_SYSTEM_WEB.md theo quyết định mình vừa chốt:
   - Mục 3 review → DS 2.3, 3.2, 3.3, 4.4, 6.5, 7.7, 7.8, 7.10, 7.19, 10.1, 10.2, 10.3.
   - Mục 5 review → DS 8, phần bố cục từng màn.
   - DS2-20 → DS2-29 vào mục 13, ghi ngày.
   - DS2-10 và M4 đổi trạng thái thành "Thay bởi DS2-24".
   - Dòng phiên bản đầu file: "2.1 · DRAFT tới khi R3 xong".
   - Phương án mình không chọn thì không đưa vào DS.
D. Cập nhật .claude/rules/frontend/ui-design-rules.md theo checklist mới:
   - thang chữ 4 cấp;
   - căn cột bảng;
   - vị trí nút ở màn chi tiết;
   - chip đang chọn;
   - không đặt sr-only lên <table>;
   - meta 14, footnote chỉ dùng cho các trường hợp ở review 3.1.
E. Specs và screens cho các điểm đổi hành vi hoặc thêm nội dung (chỉ những điểm mình chốt):
   - Trang chủ mới: docs/disease_library/specs_disease_library.md và design_system/screens/disease_library.md S1.
   - Khoá bước tải ảnh: docs/diagnosis/specs_diagnosis.md và screens/diagnosis.md S1.
   - DateField: screens/history.md, screens/dashboard.md.
   - Cột "Mức độ nguy hại" và đổi tên cột: screens/history.md S1.
   - Câu chữ ✎ mình duyệt: ghi vào phần "Chữ Claude soạn" của từng file screens, kèm ngày.
F. docs/ui_v2_migration.md: thêm mục "Đợt v2.1" gồm bảng tiến độ R1, R2a → R2f, R3 (trạng thái, phiên, ghi chú), để các phiên sau đọc.

Không sửa file nào khác. Xong thì chạy lại grep ở bước B để chứng minh không còn đường dẫn cũ, rồi cho mình xem diff.
Mình OK thì commit một commit "docs: tách design system web/mobile và cập nhật web v2.1" (không thêm dòng Co-Authored-By).
```

---

## R1 · Nền móng v2.1

```text
/load-context

Đọc design_system/web/DESIGN_SYSTEM_WEB.md (bản 2.1, đã gộp ở R0), mục "Đợt v2.1" trong docs/ui_v2_migration.md, design_system/web/review_v2.1/UI_REVIEW_v2.1.md mục 3–4 và các hình trong mockups/. Phiên này làm nền móng v2.1. Chưa sửa bố cục từng màn: phần đó để R2.

Phạm vi:
1. Token, class:
   - styles/tokens.css, app/globals.css theo DS 10.1, 10.2 (bản 2.1): canvas gray-100, viền card, bóng card, token chip, --size-topbar.
   - 5 utility chữ mới: type-display, type-page-title, type-section, type-subsection, type-body-lg.
   - Kiểm tra tên mới không trùng biến của Tailwind hoặc shadcn. Ví dụ --color-card đã là nền card; viền card dùng --color-line-card.
2. components/ui/card.tsx:
   - Card: viền border-line-card, shadow-card; hover của card bấm được theo DS 7.8.
   - CardTitle nhận prop level: "section" (L2, mặc định) | "subsection" (L3).
   - CardDescription dùng type-body text-fg-subtle.
3. Khung:
   - layout/content-bar.tsx: cao 64, nền surface, viền dưới border-subtlest. Có chỗ cho breadcrumb bên trái; khung nhận breadcrumb qua prop của UserPageShell, AdminPageShell.
   - ds/page-header.tsx: tiêu đề type-page-title; cách thanh trên 32; nhóm nút căn giữa theo chiều dọc; nút quay lại 40.
   - layout/sidebar.tsx: cột sidebar kéo hết chiều cao trang, phần trong sticky top-0 h-dvh (review 3.8).
4. Chip:
   - ds/filter-chip.tsx: trạng thái đang chọn theo DS 7.7 bản 2.1 (nền bg-chip-selected, viền border-line-chip-selected, chữ 600, icon Check 16).
   - Thêm cỡ "choice" cao 40 cho FilterChipGroup ở các ô chọn bắt buộc (chẩn đoán, form cây, form bệnh).
   - Chip sổ FilterChipSelect tô giống khi đã chọn.
5. Bảng:
   - components/ui/table.tsx: TableHead, TableCell nhận prop align; header cao 48, chữ 14 weight 600 text-fg-control.
   - Dòng có ảnh cao 72.
   - Có thể thêm helper để khai báo cột một lần, dùng chung cho header và ô.
6. Biểu đồ: ds/line-chart.tsx, ds/donut-chart.tsx, ds/bar-chart.tsx bọc bảng dự phòng bằng <div className="sr-only">, không đặt sr-only lên <table>. Grep toàn bộ frontend xem còn chỗ nào giống vậy không.
7. DateField (nếu DS2-28 chọn tự làm), đặt ở components/ds/date-field.tsx:
   - ô chữ có mặt nạ dd/mm/yyyy, kiểm tra ngày hợp lệ;
   - nút lịch gọi showPicker() của input type="date" ẩn;
   - giá trị ra ngoài vẫn là yyyy-MM-dd.
   Không thêm thư viện.
8. /dev/design-check cập nhật đủ: thang chữ 4 cấp, card thường và card nổi bật (hai kiểu), chip (nghỉ, hover, đang chọn, vô hiệu; cỡ 32 và 40), bảng có căn cột, DateField, page header có và không có nút, thanh trên có breadcrumb.

Trình tự: lên kế hoạch (danh sách file sửa, API component đổi những gì, nơi đang dùng bị ảnh hưởng), chờ mình OK rồi mới code.

Đổi giao diện chung sẽ làm mọi màn đổi theo. Ghi lại màn nào đang vỡ hoặc lệch sau R1 vào docs/ui_v2_migration.md để R2 xử lý. Không sửa bố cục từng màn trong phiên này.

Trước khi báo xong:
- npm run lint, typecheck, build đều qua.
- Đối chiếu /dev/design-check với DS từng mục.
- Mở mọi route ở 1440 và 390, liệt kê chỗ hỏng.
- Grep: không còn mã màu thô, không còn type-h3 ở page header, không còn sr-only trên <table>.
- Cập nhật tiến độ R1.

Không commit, mình xem xong sẽ bảo.
```

---

## R2 · Sửa một nhóm màn (prompt mẫu)

Đổi `<NHÓM>` và dán thêm dòng tương ứng ở bảng dưới vào cuối prompt.

```text
/load-context

Nhóm: <NHÓM>

Sửa giao diện nhóm màn này theo Design system Web v2.1. Chỉ làm đúng những gì DS, screens và specs đã chốt ở R0. Giữ nguyên API, route, state, phân quyền và câu chữ đã duyệt.

Đọc:
- design_system/web/DESIGN_SYSTEM_WEB.md: mục 3, 6, 7, 8, 11, 12 và 13 (DS2-20 → DS2-29)
- design_system/web/review_v2.1/UI_REVIEW_v2.1.md, mục 5 của nhóm này, và hình mẫu tương ứng trong mockups/
- design_system/screens/<feature>.md, docs/<feature>/specs_<feature>.md
- mục "Đợt v2.1" trong docs/ui_v2_migration.md (chỗ R1 ghi lại cần sửa)
- code của nhóm màn

Bước 1. Kế hoạch (chưa code):
- Liệt kê từng màn: chỗ sẽ đổi, component dùng hoặc cần thêm, chỗ DS hoặc screens chưa nói rõ.
- So với hình mẫu, nêu chỗ nào sẽ làm khác hình và lý do (ví dụ dữ liệu thật khác dữ liệu mẫu).
DỪNG, chờ mình OK.

Bước 2. Code (sau khi mình OK):
- Áp thang chữ 4 cấp, card, khoảng cách theo DS 3 và 7.
- Nút ở màn chi tiết đặt trong card cột phải (DS2-24).
- Bảng khai báo căn cột một lần.
- Đủ trạng thái: đang tải (skeleton đúng hình mới), rỗng, lỗi, mất mạng.
- Kiểm ở 1440, 1280, 1024, 768, 390, 360. Mobile không bị dock che.
- Không sửa ngoài nhóm. Thiếu component dùng chung thì thêm và ghi rõ.

Bước 3. Kiểm tra:
- npm run lint, typecheck, build. Chạy /review-code.
- Đi qua checklist DS mục 11 (bản 2.1), báo từng dòng: đạt hay chưa.
- Chụp các màn chính ở 1440 và 390, lưu docs/<feature>/evidence/ui-v2.1/. Màn cần đăng nhập mà chưa chụp được thì báo để mình tự chụp.
- Cập nhật tiến độ trong docs/ui_v2_migration.md.

Không commit, mình xem xong sẽ bảo.
```

| Nhóm | Dán thêm vào cuối prompt |
|---|---|
| **R2a** `diagnosis` + `history` (chi tiết) | `Màn: /diagnose (hai bước đánh số, khoá bước 2 tới khi chọn loại cây nếu DS2-26 đã chốt; ?cropId= mở sẵn bước 2), "Hướng dẫn chụp" theo review 5.2; chỉnh ảnh và đang phân tích (áp chữ và card mới); /diagnose/result và /history/detail dùng chung ResultCards theo review 5.4: cột trái là ảnh + "Triệu chứng" + "Hướng xử lý", cột phải dính gồm card kết quả có dải đầu theo tone, "Các khả năng khác", "Thông tin lượt tra cứu". Nút nằm trong card kết quả. Bỏ tag trên ảnh. Hình: mockups/03-chan-doan.png, mockups/04-chi-tiet-tra-cuu.png.` |
| **R2b** `history` (danh sách) | `Màn: /history theo review 5.3. Nút "Chọn" xuống hàng công cụ; cột "Dạng kết quả", "Mức độ nguy hại" (mới), "Độ tin cậy" căn giữa; tên 16, meta 14; hàng nhóm; DateField cho "Từ ngày", "Đến ngày". Dưới 1024 danh sách thẻ áp chữ mới. Hình: mockups/05-lich-su-tra-cuu.png.` |
| **R2c** `disease_library` | `Màn: trang chủ "/" theo hướng mình chốt ở DS2-21 (review 5.1; chỉ dùng API L1, L2, H1, P1; mỗi khối có trạng thái đang tải, rỗng, lỗi riêng; giữ BR-10); /library (thẻ tile theo review 5.8, tag mức độ ghim đáy); /library/detail (breadcrumb, tên bệnh type-h2 font-bold, 4 mục nội dung type-body-lg, nút trong card thông tin). Hình: mockups/01-trang-chu-huong-A.png hoặc 02-trang-chu-huong-C.png.` |
| **R2d** `my_plants` | `Màn: /plants (tên cây L2, meta 14), /plants/detail (page header chỉ còn quay lại + tên + tag; "Chẩn đoán lại", "Chỉnh sửa" chuyển vào card thông tin cột phải theo review 5.5; mobile giữ "Chẩn đoán lại" dính đáy), /plants/new, /plants/edit (chip loại cây cỡ 40), /notifications, /profile (áp chữ mới).` |
| **R2e** `dashboard` | `Màn: /admin theo review 5.6 (4 nhóm có tiêu đề L2, card L3, KPI cùng cấu trúc căn đỉnh, hàng cuối items-start, Chất lượng mô hình dạng info row), /admin/diagnoses (bảng theo DS 7.10). Kiểm tra lại biểu đồ không còn chữ đè (lỗi caption đã sửa ở R1) trên Chrome và Firefox nếu máy có. Hình: mockups/06-dashboard.png.` |
| **R2f** `catalog` | `Màn: /admin/catalog (danh mục bệnh), /admin/catalog/crops, /admin/catalog/labels theo review 5.7: page header có mô tả số lượng, nút Primary L cách thanh trên 32, bảng căn cột, thao tác có tooltip; form bệnh và form loại cây áp chữ và chip mới; xem trước bệnh dùng lại trang thông tin bệnh đã sửa ở R2c.` |

`auth` (đăng nhập, đăng ký) không có góp ý riêng. R1 đổi tiêu đề sang `type-page-title`; R3 kiểm lại.

---

## R3 · Rà chéo, chụp màn, dọn dẹp

```text
/load-context

Theo docs/ui_v2_migration.md, R1 và R2a → R2f đã xong. Phiên này rà toàn bộ và dọn phần cũ.

1. Grep toàn frontend. Không được còn:
   - type-h3 làm tiêu đề trang;
   - CardTitle không có cấp;
   - type-footnote dùng cho meta (tên loại cây, tên cây, thời gian dưới tên);
   - sr-only đặt trên <table>;
   - TableHead và TableCell của cùng một cột căn khác nhau;
   - nút ở page header của màn chi tiết;
   - chip đang chọn còn dùng bg-item-selected;
   - input type="date" hiện trực tiếp (nếu đã có DateField).
   Báo kết quả trước khi sửa.
2. Xoá utility, token, component không còn dùng sau v2.1 (ví dụ type-h0 nếu không còn chỗ dùng). Liệt kê trước khi xoá.
3. Đi qua mọi route ở 1440, 1280, 1024, 768, 390, 360, so với DS 2.1 và hình mẫu. Trang chủ, kết quả, lịch sử, dashboard kiểm thêm trên Firefox nếu máy có.
4. Chạy npm run lint, typecheck, build. Chạy /review-code và /cross-check.
5. Chụp lại các màn chính ở 1440 và 390.
6. Đổi dòng phiên bản DS thành "2.1 · đã áp dụng" và ghi mục "Đợt v2.1" trong docs/ui_v2_migration.md là hoàn tất.

Lên kế hoạch trước, chờ mình OK. Không commit, mình xem xong sẽ bảo.
```

---

## Prompt ngắn dùng giữa chừng

**Màn trông lệch so với hình mẫu:**

```text
So màn <route> với design_system/web/review_v2.1/mockups/<hình>.png và DS 2.1 mục <x>. Liệt kê chỗ lệch thành bảng: vị trí | hiện tại | đúng theo DS. Chưa sửa, chờ mình OK.
```

**Claude Code tự đặt ra quy tắc không có trong DS:**

```text
Dừng. Chỗ này DS 2.1 không nói. Ghi vào mục 13 của design_system/web/DESIGN_SYSTEM_WEB.md, đề xuất 2 phương án kèm ưu nhược, chờ mình chọn.
```
