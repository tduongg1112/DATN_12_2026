---
paths:
  - "frontend/**"
---

# Quy tắc code frontend (Next.js)

> Nguồn: **[Repo]** cấu hình hiện có, **[DS]** design system web `design_system/web/DESIGN_SYSTEM_WEB.md` (**v4 "Leafy" từ 11/12, bản chốt cuối**; mã DS2-xx, DS3-xx của các bản trước tra ở `docs/ui_v4_migration.md` mục 6), **[D]** bộ homai `design_system/mobile/` (nguồn của các quy tắc hành vi ghi trước 26/11; phần giao diện không áp vào `frontend/`, DS3-10), **[C4]** Chương 4, **[FL]** Function List v0.2, **[OQ-xx] / [TD-xx]** quyết định ngày 20/11 (build-first) trong `docs/_shared/open_questions.md`, **[Next]** `node_modules/next/dist/docs/`. Quy tắc gắn **(đề xuất)** là mặc định chưa được duyệt. Quy tắc về giao diện: `ui-design-rules.md`.

## 1. Nền tảng

- **Đọc `frontend/AGENTS.md` trước.** Next.js 16.4.6 có thay đổi phá vỡ tương thích. Khi dùng API về routing, data fetching, caching, metadata, image hay font, đọc hướng dẫn trong `frontend/node_modules/next/dist/docs/` trước [Repo].
- React 19.3, App Router (thư mục `app/`), TypeScript strict, alias `@/*` [Repo].
- shadcn/ui style `base-nova` dựng trên **`@base-ui/react`, không phải Radix**. Props và cách ghép component khác Radix, nên phải mở file trong `components/ui/` để xem trước khi dùng [Repo].
- Prettier: không dấu chấm phẩy, nháy kép, `trailingComma: es5`, có plugin sắp xếp class Tailwind [Repo].
- Không thêm dependency khi chưa hỏi Dương.
- Frontend chạy cổng **3000**. URL backend lấy từ biến môi trường, ví dụ `NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1`, ghi vào `frontend/.env.example` [TD-05][TD-06].

## 2. Cấu trúc thư mục

| Thư mục | Chứa | Nguồn |
|---|---|---|
| `app/` | Route và layout | [Repo] |
| `components/ui/` | Component shadcn (registry `base-nova`), đã chỉnh theo DS mục 7 trước khi dùng | [Repo][DS 7, 10] |
| `components/ds/` | Component tự xây: `status-tag`, `page-header`, `icon-button`, `filter-chip`, `segmented`, `info-row`, `kpi`, `alert`, `logo`, `field`, `select-field`, `switch`, `sheet`, `confirm-dialog`… (wrapper tạm của bản cũ đã xoá ở U3, 28/11) | [DS 7, 10.4] |
| `styles/` | `tokens.css` (nguồn sự thật của mọi giá trị thiết kế, bản v4; khu quản trị dùng chung token, DS4-11), `mobile.css` (vài token cho màn chạm dưới 768). Bảng màu mặc định của Tailwind tắt trong `app/globals.css` | [DS 10] |
| `hooks/`, `lib/` | Hook và tiện ích dùng chung | [Repo] |
| `lib/api/` | **Lớp duy nhất gọi backend**, kể cả giữ token và tự refresh | [TD-02][TD-12] |
| `lib/device/` | Lớp bọc API thiết bị: camera, thông báo, lưu tệp | [D 06] |
| `components/<feature>/` | Component riêng của từng feature | [Repo] |
| `components/layout/` | Khung trang: `UserPageShell`, `AdminPageShell` (gắn `data-area`), `FormShell`; sidebar kính nổi (`sidebar.tsx`, `nav-link.tsx`; DS4-08), menu tài khoản ở đáy sidebar (`user-menu.tsx`), thanh trên mobile (`mobile-bar.tsx`), nút đổi ngôn ngữ và chuông đặt ở hàng tiêu đề trang. Không còn thanh trên vùng nội dung (`content-bar.tsx` xoá 10/12, DS3-05). Page header ở `components/ds/page-header.tsx` | Dựng 21/11, làm lại 26/11 (DS2-02), 10/12 (DS3-05) và 11/12 (DS4-08) |
| `components/ds/states/` | `EmptyState` (icon trong ô tròn, DS 5.2), `ErrorState`, `Skeleton`/`PageSkeleton`, `OfflineBanner` (DS 7.12–7.15) | Dựng 21/11, làm lại 26/11 và 11/12 |
| `lib/auth/` | `AuthProvider`/`useAuth`, `RequireAuth`, `postLoginRedirect`, `loginUrl` | Dựng 21/11 |
| `app/dev/` | Trang kiểm tra giao diện, đặt tên `page.dev.tsx`: chỉ có khi `next dev`, bản build production không chứa (`next.config.ts`) | Dựng 21/11 |

Mô tả màn hình của từng feature ở `design_system/screens/<feature>.md` [DS2-05, thay TD-11 từ 26/11].

## 3. Lấy dữ liệu và tương thích đóng gói [TD-02]

Chưa chọn PWA hay Capacitor (hoãn). Code phải **chạy được ở cả hai**, tức là không phụ thuộc vào server Next.js khi chạy, để sau này build được bản tĩnh (`output: "export"`) bọc Capacitor.

- Mọi lời gọi backend đi qua `lib/api/`, chạy **phía client**. Không gọi backend rải rác trong component.
- **Không dùng** các tính năng mà bản tĩnh không hỗ trợ [Next `01-app/02-guides/static-exports.md`, mục Unsupported Features]:
  - Server Actions; Server Components lấy dữ liệu động; Route Handlers đọc `Request`.
  - `cookies()`, `rewrites`, `redirects`, `headers` trong `next.config`, `proxy`.
  - Dynamic route (`[id]`) không có `generateStaticParams()`. Trang chi tiết theo id dùng query string, ví dụ `/plants/detail?id=12`, đọc bằng `useSearchParams` và **bọc trong `<Suspense>`** (thiếu thì `next build` lỗi). URL viết tiếng Anh (Dương chốt 21/11, theo CLAUDE.md luật 10).
  - `next/image` với loader mặc định. Dùng `unoptimized` hoặc thẻ `img` (ảnh từ presigned URL của S3).
- Bảo vệ route bằng kiểm tra phía client (layout hoặc hook kiểm tra phiên), không dùng `proxy`.
- Kiểu dữ liệu của response viết tay theo `docs/<feature>/api_<feature>.md`, không đoán.

## 4. Xác thực và điều hướng [C4 UC01]

- Mọi trang trừ đăng nhập và đăng ký đều yêu cầu đã đăng nhập. Chưa đăng nhập thì chuyển tới màn đăng nhập và nhớ trang đang định vào. Dùng sẵn: layout `app/(user)` và `app/admin` bọc `RequireAuth`; trang mới đặt trong đúng nhóm là được bảo vệ.
- Sau khi đăng nhập, gọi `useAuth().signIn(accessToken)` rồi điều hướng tới `postLoginRedirect(role, next)`. Hợp đồng refresh/logout đang là giả định trong `lib/api/auth-endpoints.ts`, feature `auth` chốt.
- Sau khi đăng nhập: `USER` quay về trang đã định vào (mặc định là trang chủ). `ADMIN` vào Dashboard [C4 5a].
- ADMIN dùng được mọi trang của USER [OQ-22]. Giao diện có đường chuyển giữa khu quản trị và khu người dùng. Trang quản trị chặn `USER`.
- **Giữ token [TD-12]:**
  - Access token chỉ giữ **trong bộ nhớ** (biến trong `lib/api/`). Không ghi vào `localStorage`, `sessionStorage` hay cookie do JS đặt.
  - Refresh token do backend đặt trong cookie httpOnly. Gọi các route `/auth/*` với `credentials: "include"`.
  - Mở lại app hoặc tải lại trang: gọi refresh để lấy access token mới. Gặp `401`: refresh một lần rồi gửi lại request; vẫn lỗi thì về màn đăng nhập.
  - Khi đóng gói Capacitor, chỉ đổi cách lưu trong `lib/api/` (sang secure storage), không đổi chỗ khác.
- Google OAuth làm ngay trong feature `auth` [TD-13].
- Mục đổi mật khẩu ẩn với tài khoản không có mật khẩu (chỉ dùng Google) [OQ-27].

## 5. Xử lý lỗi từ API [TD-05]

- Lỗi có dạng `{ statusCode, code, message, errors? }`. Hiển thị `message` (backend đã trả theo ngôn ngữ đang chọn, TD-05 sửa 01/12). Có `errors[]` thì hiển thị từng `message` ngay dưới trường `field` tương ứng, giữ nguyên dữ liệu đã nhập [C4 UC01 6b2].
- Rẽ nhánh xử lý theo `code`, không theo nội dung `message`.
- Danh sách phân trang có dạng `{ items, page, pageSize, total }`.

## 6. Ảnh và camera

- Chỉ nhận JPG, PNG, tối đa 10 MB. Báo lỗi bằng đúng câu "Chỉ hỗ trợ ảnh JPG, PNG, dung lượng tối đa 10 MB" [C4 UC02].
- Cho cắt khung vuông, xoay, chỉnh sáng và tương phản trên app. **Không resize về 224×224 ở client**, việc đó thuộc AI service [FL DIAG-02].
- Nén ảnh ở trình duyệt trước khi tải lên [D 06]. Gửi cả ảnh gốc lẫn ảnh đã chỉnh lên backend (multipart), cả hai đều được lưu, xem `specs_diagnosis.md`.
- Ảnh hiển thị bằng presigned URL do API trả về, có hạn ngắn [TD-01]. Không lưu URL này lâu dài phía client; hết hạn thì gọi lại API.
- Chọn loại cây trước khi chẩn đoán là **bắt buộc**: chưa chọn thì không cho gửi. Mở chẩn đoán từ hồ sơ cây hoặc trang bệnh thì chọn sẵn loại cây [OQ-05, chốt 22/11].
- Camera chỉ được gọi qua `lib/device/`. Người dùng từ chối quyền camera thì hướng dẫn cách cấp quyền và gợi ý chuyển sang "Tải ảnh lên" [C4 UC02 ngoại lệ 4.1].

## 7. Nội dung và trạng thái

- `<html lang>` theo ngôn ngữ đang chọn (`lib/i18n`). Mọi chữ hiển thị (kể cả `aria-label`, `placeholder`, `title`, tiêu đề trang) nằm trong file chữ của feature (`lib/<feature>/text.ts`) với hai bản `vi`, `en` cùng kiểu; component lấy qua `useText`, code ngoài React qua `pickText`. Không viết chữ thẳng trong component; `npm run check:i18n` phải ra 0. Số và ngày định dạng qua `lib/i18n/format.ts`, không ghi cứng `vi-VN`. Câu tiếng Việt **chép đúng từ specs**, không tự viết lại [C4, TD-40].
- Mỗi màn có đủ các trạng thái loading, rỗng, lỗi, mất mạng [DS 7.12–7.15]. Câu cho trạng thái rỗng và lỗi lấy từ phần ngoại lệ của UC.
- Luôn có nút quay lại trong giao diện, vì app sau khi đóng gói không có nút Back của trình duyệt [D 06].
- Form dùng đúng `type`, `inputmode`, `autocomplete` [D 06].
- Thông báo chỉ hiển thị trong ứng dụng (biểu tượng chuông, danh sách), không dùng thông báo đẩy hay Notification API của trình duyệt [OQ-09][OQ-16].
- **Ngày giờ người dùng chọn** (vd "Đặt lịch nhắc"): ghép ngày (`yyyy-MM-dd`) và giờ (`HH:mm`) theo giờ máy thành `Date`, kiểm "sau hiện tại" ở client rồi gửi `toISOString()` (có múi giờ); không gửi chuỗi ngày giờ không có múi giờ. *(Thêm 01/12, CR `my_plants`.)*
- **Focus sau khi đổi state:** muốn focus hoặc cuộn tới phần tử mà state vừa đổi sẽ mở khoá, hiện ra hay thay nội dung thì làm trong `useEffect` chạy sau render, không gọi `focus()` ngay sau `setState` (lúc đó DOM còn là bản cũ, phần tử có thể đang `disabled` hoặc chưa có). Sai: `setLocked(false); chipRef.current?.focus()`. Đúng: `setLocked(false); setFocusRequest((n) => n + 1)` rồi `useEffect(() => { … .focus() }, [focusRequest])`. *(Thêm 26/11 sau review `diagnosis` U2.)*
- **Giá trị nhập bị chuẩn hoá trước khi áp dụng** (cắt về `max`/`min` của ô ngày, cắt độ dài chuỗi tìm kiếm…): chuẩn hoá trước, kiểm lỗi trên giá trị đã chuẩn hoá, rồi ghi giá trị đó lại vào ô. Ô nhập không được hiện giá trị khác với giá trị đang áp dụng. Sai: `setDraft(next); if (error(next)) return; onChange({ ...next, to: min(next.to, today) })`. Đúng: `const fixed = { ...next, to: min(next.to, today) }; setDraft(fixed); if (error(fixed)) return; onChange(fixed)`. *(Thêm 30/11 sau review `dashboard`.)*

## 8. Kiểm tra trước khi báo xong

```bash
cd frontend && npm run lint && npm run typecheck && npm run build && npm run check:i18n
```

`check:i18n` báo chữ tiếng Việt viết cứng trong `components/`, `app/`; giai đoạn chuyển chữ (P4 của `docs/i18n_plan.md`) chưa xong thì chỉ ghi con số, không chặn.

Feature có giao diện thì chụp màn hình ở 1440px và 390px, đi qua checklist DS mục 11 và so với `/dev/design-check` [DS 11].
