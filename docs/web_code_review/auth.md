# W2 · Review code feature `auth` (và hạ tầng dùng chung)

Ngày 05/12/2026 · nhánh `tduong-dev` · chỉ đọc, không sửa repo.

Phạm vi đã đọc toàn bộ:

- Backend: `backend/src/modules/accounts/**`, `backend/src/common/**`, `backend/src/config/**`, `configure-app.ts`, `main.ts`, `database/seeds/base-seed.ts`.
- Frontend: `app/(auth)/**`, `app/(user)/profile/**`, `components/auth/**`, `components/profile/**`, `lib/auth/**`, `lib/api/**`, `app/error.tsx`, `app/not-found.tsx`, `components/layout/page-shells.tsx` (FormShell), `lib/device/image.ts`.
- Test: `backend/test/auth.e2e-spec.ts` (đọc, không chạy) và các unit spec của accounts.

Đã chạy:

- Unit test backend `src/modules/accounts`, `src/common`, `src/config`: 14 tệp, 130/130 đạt.
- `npx tsc --noEmit`: backend và frontend đều 0 lỗi.
- `npm audit --omit=dev` ở cả hai phía.
- Vài GET công khai tới `http://localhost:4000/api/v1`: `/health`, `/auth/google`, `/auth/google/callback` với tham số lặp, `/users/me` không token, thử CORS với Origin lạ.

Tổng: **Chặn 0 · Quan trọng 3 · Nhỏ 19** (A: 9 Nhỏ, 3 không phải lỗi; B: 8 Nhỏ; C: 1 Quan trọng; D: 1 Quan trọng, 2 Nhỏ).

---

## A. Nghi vấn W1

| # | Nghi vấn | Kết luận | Mức | file:dòng | Lý do |
|---|---|---|---|---|---|
| A1 | Đăng nhập Google bằng email đã gắn một Google khác thì ghi đè `google_id` | Đúng lỗi | Nhỏ | `backend/src/modules/accounts/auth.service.ts:134-138` | `byEmail` có `googleId` khác `profile.sub` vẫn bị `update(byEmail.id, { googleId: profile.sub })`. Tình huống: Google Workspace xoá rồi tạo lại tài khoản cùng email thì `sub` mới thay `sub` cũ, nên tài khoản Google cũ không đăng nhập được nữa. Không chiếm được tài khoản, vì Google bắt buộc `email_verified`. BR-04 không nói rõ trường hợp này (W1 mục 3), nên cần **OQ mới**. Đề xuất: khi `byEmail.googleId && byEmail.googleId !== profile.sub` thì từ chối (redirect `error=google`, log WARN chỉ với `user_id`). Thêm unit test. |
| A2 | Callback Google nhận tham số lặp (`?code=a&code=b`) | Đúng lỗi | Nhỏ | `backend/src/modules/accounts/dto/auth.dto.ts:62-74`; `auth.controller.ts:128-131` | Đã thử bằng curl: `/auth/google/callback?code=a&code=b&state=x` trả **400 JSON** `VALIDATION_ERROR` với câu tiếng Anh "code must be a string" (validator không có `message`). Cookie `google_oauth` không bị xoá. Lặp `error` cũng cho kết quả như vậy. Đây là route trình duyệt được chuyển tới, nên người dùng thấy JSON thô thay vì quay về `/login?error=google` (trái api A6 bước 1–2). Sửa: bỏ class `GoogleCallbackQuery`, nhận `@Query('code') code: unknown`, `@Query('state') state: unknown`, `@Query('error') error: unknown` như `googleStart`; giá trị không phải chuỗi thì xoá cookie rồi redirect `error=google`. Thêm e2e cho tham số lặp. |
| A3 | Refresh không nguyên tử (GET → so hash → SET) | Đúng lỗi | Nhỏ | `backend/src/modules/accounts/session/session.service.ts:119-132`, `:86-113` | Hai tab cùng refresh với một token: cả hai qua bước so hash, mỗi tab ghi một hash mới, bản ghi sau thắng. Trình duyệt có thể giữ cookie của bản thua, nên lần refresh kế tiếp trả 401 và người dùng bị đăng xuất. Không leo thang quyền. Cùng họ với N3 đã chấp nhận (TD-23 không phát hiện tái sử dụng). Sửa tuỳ chọn: compare-and-set bằng Lua (`GET` so hash rồi `SET` trong một script). Frontend đã gộp refresh trong một tab (`refreshInFlight`), nên chỉ xảy ra khi có nhiều tab. |
| A4 | `JSON.parse` dữ liệu Redis không có bảo vệ | Đúng lỗi | Nhỏ | `session.service.ts:124`, `:141` | Chỉ xảy ra khi khoá `auth:rt:<sid>` chứa dữ liệu hỏng (ghi tay, đổi cấu trúc). Khi đó refresh trả 500 thay vì 401. Logout cũng trả 500 thay vì "luôn 204" (api A4). Sửa: bọc `try/catch`, lỗi thì coi như phiên không hợp lệ (`verifyRefresh` ném `refreshInvalid()`, `revoke` xoá khoá rồi return). |
| A5 | Đăng xuất khi mất mạng chỉ xoá trạng thái phía client | **Đúng lỗi** | **Quan trọng** | `frontend/lib/auth/auth-provider.tsx:118-126` | Ảnh hưởng lớn hơn W1 ước tính ("access token còn 30 phút"). `catch {}` nuốt lỗi mạng, nên cookie httpOnly `refresh_token` và phiên Redis vẫn sống **7 ngày**. Lần sau mở app có mạng, effect ở `:98-108` gọi `/auth/refresh` thành công và **tự đăng nhập lại**. Trái BR-12 ("huỷ phiên"). Rủi ro trên máy dùng chung. Cách sửa ở dưới bảng. |
| A6 | Tài khoản đang khoá trả 423 mà không chạy bcrypt (lộ trạng thái qua thời gian) | Không phải lỗi | – | `auth.service.ts:74-97` | Mã 423 và câu trả về đã cho biết tài khoản đang khoá, và OQ-31 đã chấp nhận việc này. Đo thời gian không lộ thêm gì. Email không tồn tại vẫn chạy `burnPasswordCheck`. |
| A7 | Seed bỏ qua khi email ADMIN đã có, kể cả khi người đó là USER | Đúng lỗi | Nhỏ | `backend/src/database/seeds/base-seed.ts:36` | `existsBy({ email })` không xét `role`. Nếu `ADMIN_EMAIL` trùng một USER đã đăng ký, hệ thống không có ADMIN nào, vậy mà log vẫn in "ADMIN: đã có, giữ nguyên" (BR-13). Sửa: `findOneBy({ email })`; có rồi mà `role !== 'ADMIN'` thì ném lỗi rõ ràng ("ADMIN_EMAIL đang là tài khoản USER"), không tự nâng quyền. Thêm unit test cho TC-AUTH-085. |
| A8 | Ảnh GIF đổi đuôi `.jpg` vẫn được nhận làm ảnh đại diện | Đúng lỗi | Nhỏ | `frontend/components/profile/profile-view.tsx:81-87`; `frontend/lib/device/image.ts:21-26` | `validateImageFile` chỉ xem `file.type`. Sau đó `compress` vẽ lại thành JPEG, nên backend nhận một JPEG hợp lệ. Backend đúng (magic bytes), nhưng client nhận ảnh trái C4. Đã chốt ở OQ-99, sửa ở mục E. |
| A9 | Đăng nhập lại không thu hồi phiên của cookie cũ | Đúng lỗi | Nhỏ | `backend/src/modules/accounts/auth.controller.ts:169-180` | `startSession` chỉ đặt cookie mới. `sid` của cookie cũ còn trong Redis 7 ngày, không ai dùng được (cookie đã bị thay), nhưng trái ý "mỗi thiết bị một phiên" và làm Redis phình ra. Sửa: trong register, login và Google callback, gọi `await this.auth.logout(readCookie(req, REFRESH_COOKIE))` (nuốt lỗi) trước khi phát phiên mới. Thêm e2e: đăng nhập hai lần cùng cookie jar, khoá `auth:rt:<sid cũ>` phải mất. |
| A10 | Tên Google dài bị cắt bằng `.slice` theo đơn vị UTF-16 | Đúng lỗi | Nhỏ | `auth.service.ts:142-145` | Tên 99 ký tự rồi đến emoji thì bị cắt giữa cặp surrogate. Postgres lưu được nhưng ký tự cuối thành U+FFFD. Sửa: `Array.from(name).slice(0, FULL_NAME_MAX_LENGTH).join('')`. Unit test với `'a'.repeat(99) + '😀' + 'b'`. Cùng mẫu lỗi ở `plants/reminder-rules.ts:116` (ngoài phạm vi, xem đề xuất rule ở F). |
| A11 | Mật khẩu 72 ký tự nhưng bcrypt cắt ở 72 byte | Không phải lỗi mới | – | `backend/src/modules/accounts/password.ts` | Đã là nợ N1. OQ-32 chốt giới hạn 72 ký tự. |
| A12 | Regex email phía client lỏng hơn `IsEmail` backend | Không phải lỗi | – | `frontend/lib/auth/validation.ts:14` | Email như `a@b.c` qua được client, nhưng backend trả 400 với `errors[{field:'email'}]` cùng câu, và form hiện câu đó dưới ô email. Chỉ tốn thêm một request. Ghi cho TC-AUTH-033. |
| A13 | `?error=google` ở lại trên URL | Đúng lỗi | Nhỏ | `frontend/components/auth/login-view.tsx:38` | Tải lại trang thì câu lỗi Google hiện lại, dù người dùng không bấm Google lần nữa. Sửa: lấy câu lỗi vào state, rồi `router.replace(withNext(ROUTES.login, next))` một lần trong `useEffect`. |

**Cách sửa A5.** Dùng một cờ, không phải token, nên không trái TD-12:

```ts
const PENDING_LOGOUT = "auth:pendingLogout"
// signOut
try {
  await api.post(AUTH_ENDPOINTS.logout, undefined, { auth: false })
  localStorage.removeItem(PENDING_LOGOUT)
} catch {
  localStorage.setItem(PENDING_LOGOUT, "1")
}
// effect khởi động, trước refreshAccessToken()
if (localStorage.getItem(PENDING_LOGOUT)) {
  api.post(AUTH_ENDPOINTS.logout, undefined, { auth: false })
    .then(() => localStorage.removeItem(PENDING_LOGOUT)).catch(() => {})
  applyToken(null); return
}
// signIn: localStorage.removeItem(PENDING_LOGOUT)
```

`POST /auth/logout` luôn trả 204 kể cả khi token đã hỏng, nên gọi lại an toàn.

---

## B. Lỗi mới

| Mức | file:dòng | Vấn đề | Quy tắc/tài liệu vi phạm | Cách sửa |
|---|---|---|---|---|
| Nhỏ | `backend/src/modules/accounts/dto/profile.dto.ts:15-25`; `users.service.ts:44`, `:57-58` | `PATCH /users/me` với `{"fullName": null}` hoặc `{"locale": null}`: `@IsOptional()` bỏ qua cả `null` (đã kiểm trong `class-validator`). Bước kiểm ở `:44` chỉ so `=== undefined`, nên `changes.fullName = null` đi xuống `UPDATE`. Cột `full_name`/`locale` là NOT NULL (`data_model.md` bảng users), nên **trả 500** thay vì 400. Frontend không gửi `null`; chỉ gọi API trực tiếp mới gặp. | be-coding-rules §5 (lỗi validation ra đúng dạng TD-05); api U2 (400 `VALIDATION_ERROR`) | Thay `@IsOptional()` bằng `@ValidateIf((_, v) => v !== undefined)` cho hai trường này. Thêm e2e `null` cho từng trường. |
| Nhỏ | `backend/src/modules/accounts/auth.controller.ts:95-97` | `refresh()` xoá cookie với **mọi** lỗi, kể cả 5xx (Redis hoặc DB tạm chết). Redis gián đoạn vài giây là mọi người dùng đang mở app bị mất cookie và phải đăng nhập lại, dù phiên vẫn hợp lệ. | api A3 (`api_auth.md:116`: chỉ 401 `AUTH_REFRESH_INVALID` mới "kèm xoá cookie") | `if (error instanceof AppException && error.getStatus() === HttpStatus.UNAUTHORIZED) clearRefreshCookie(...)`. Thêm unit test controller: service ném lỗi 500 thì không có `Set-Cookie`. |
| Nhỏ | `frontend/app/error.tsx:12` | Prop `error` bị bỏ, không log. Lỗi Back Google (mục C) vì vậy không chẩn đoán được: màn hình chỉ có "Đã có lỗi xảy ra…", không có stack nào. | fe-coding-rules §7 (trạng thái lỗi), tinh thần §10 be (log để điều tra) | `useEffect(() => { console.error(error) }, [error])` (dev), sau này đổi sang reporter. Xem thêm F1 ở mục C. |
| Nhỏ | `auth.controller.ts:123` (đặt cookie), `session/auth-cookies.ts:33-42` | Hai tab cùng bấm "Tiếp tục với Google": cookie `google_oauth` (một tên, một path) bị tab sau ghi đè. Tab đầu chọn tài khoản xong thì `state` không khớp, nên redirect `error=google`. Đây là mục "2 tab, state OAuth" trong web_test_plan 6.4. | api A6 bước 1; BR-09 (không nên báo lỗi khi người dùng không làm sai) | Chấp nhận và ghi vào api doc là đủ cho đồ án. Nếu sửa: đặt tên cookie theo state (`google_oauth_<state8>`) hoặc lưu nhiều state trong một cookie có giới hạn. |
| Nhỏ | `backend/src/modules/accounts/users.service.ts:52-75` | Hai lần tải ảnh đại diện đồng thời: cả hai lưu tệp, cả hai đọc cùng `avatarUrl` cũ để xoá, bản `UPDATE` sau thắng, và tệp của bản thua thành tệp mồ côi trên đĩa. | TD-01 (StorageService quản lý vòng đời ảnh) | Chấp nhận (khó xảy ra vì nút bị khoá khi đang gửi). Nếu sửa: `UPDATE … RETURNING` giá trị cũ trong một câu lệnh rồi xoá đúng tệp đó. |
| Nhỏ | `backend/src/modules/accounts/accounts.module.ts:27` | `exports: [TypeOrmModule, UsersService]` cho phép mô-đun khác tiêm thẳng `Repository<User>`, bỏ qua `UsersService`. Hiện chưa ai dùng (đã grep). | be-coding-rules §2 (ranh giới mô-đun) | Chỉ export `UsersService`. |
| Nhỏ | `backend/src/main.ts:8-13` | Không gọi `app.enableShutdownHooks()`, nên `onModuleDestroy` (đóng Redis, `RedisLifecycle`) không chạy khi SIGTERM. Khi deploy, kết nối bị cắt ngang thay vì đóng gọn. | be-coding-rules §1/§3 (vận hành), TD-07 | Thêm `app.enableShutdownHooks()` trước `listen`. |
| Nhỏ | `backend/src/common/exceptions/default-errors.ts:6`; `frontend/lib/api/errors.ts:16-18`; `design_system/screens/auth.md:159`, `:164` | Chú thích còn ghi "chờ Dương duyệt" / "chờ duyệt", trong khi OQ-29 và OQ-30 đã chốt 05/12 (giữ câu như code). | Quy ước ghi nguồn quyết định | Đổi thành "Đã chốt OQ-29 (05/12)" / "OQ-30 (05/12)". Chi tiết ở mục E. |

Đã kiểm theo checklist skill và 6.4, không thấy lỗi:

- **Guard toàn cục:** JWT rồi Roles, ADMIN kế thừa USER. `@Public()` chỉ gắn ở các route auth công khai. `GET /users/me` không token trả 401 "Vui lòng đăng nhập" (đã curl).
- **Không lộ dữ liệu:** `password_hash`, `google_id`, `failed_login_count`, `locked_until` không có trong response (be §10).
- **Đăng nhập:** chống dò email bằng `burnPasswordCheck`. `recordFailedLogin` là một câu `UPDATE … RETURNING` nguyên tử, nên lần sai thứ 5 không bị đếm lệch khi gửi song song.
- **Đăng ký trùng email:** bắt 23505 nên chạy đua vẫn trả 409.
- **`safeNext`:** chặn `//evil`, `/\evil` và URL tuyệt đối, ở cả backend lẫn frontend.
- **Cookie refresh:** httpOnly, SameSite=Lax, path `/api/v1/auth`, Secure ở production.
- **CORS:** một origin, `credentials: true`. Origin lạ vẫn nhận ACAO `http://localhost:3000` (đã curl).
- **Ảnh:** magic bytes ở `StorageService`; interceptor giới hạn 20 MB, còn giới hạn 10 MB nằm ở service.
- **Form:** `FormError` có `role="alert"`, nút hiện mật khẩu đổi `aria-label`, `autocomplete` đúng.
- **Frontend:** `refreshAccessToken` gộp request và không bao giờ reject; `RequireAuth` và `useAuthRedirect` đúng TD-12.

---

## C. Lỗi Back Google

**Mức: Quan trọng.** Luồng thay thế BR-09 ("huỷ đăng nhập Google: quay lại màn đăng nhập") bị hỏng, đúng LỆCH-6 của W1.

**Kết luận:** chưa chứng minh được nguyên nhân gốc chỉ bằng đọc code. Bản repro headless 01/12 (thư mục `repro/` trong scratchpad, ảnh `bfcache.png`) cho trang login bình thường sau Back. Lỗi phụ thuộc môi trường trình duyệt của chủ dự án.

### Luồng thực tế

1. `GoogleButton` (`frontend/components/auth/google-button.tsx:43-49`) là thẻ `<a href>` thường (base-ui `render`, `nativeButton={false}`), nên bấm vào là điều hướng cả trang sang `GET /api/v1/auth/google`.
2. Backend trả 302 sang `accounts.google.com` (đã curl: `prompt=select_account`, scope `openid email profile`). Bản ghi 302 không tạo mục lịch sử.
3. Bấm Back ở màn chọn tài khoản là quay lại đúng mục `/login?next=…` cũ, theo một trong hai cách:
   - (a) tải lại tài liệu mới: AuthProvider refresh thất bại, hiện form, **không lỗi**;
   - (b) khôi phục từ **bfcache** (`pageshow` có `persisted = true`): giữ nguyên heap JS lúc rời trang.

### Giả thuyết xếp hạng

| Hạng | Giả thuyết | Cơ chế | Vì sao hợp |
|---|---|---|---|
| C1 (cao nhất) | Trang được khôi phục từ bfcache, App Router của Next 16 chạy lại và ném lỗi | `next/dist/client/components/app-router.js` nghe `pageshow` khi `persisted` và gọi `restore(url, history.state.__PRIVATE_NEXTJS_INTERNALS_TREE)`. `restoreReducer` có thể tải lại RSC của đoạn động. Ngoài ra `fetch-server-response.js` đặt cờ `isPageUnloading` lúc `pagehide`. Request RSC/prefetch/HMR bị huỷ giữa chừng khi trang bị đóng băng ("Failed to fetch", "Connection closed") sẽ đẩy lỗi lên error boundary gốc, tức `app/error.tsx`, ngay khi trang được thả băng. | Chỉ xảy ra khi Chrome cho trang vào bfcache, mà điều này phụ thuộc phiên bản, cờ thử nghiệm, tiện ích và chế độ dev/prod. Headless thường không bật bfcache giống bản thường, nên giải thích được vì sao repro headless không ra lỗi. |
| C2 | Tiện ích trình duyệt (trình quản lý mật khẩu, Google Translate, Grammarly…) sửa DOM của form login | React commit gặp `NotFoundError: Failed to execute 'removeChild'/'insertBefore'`, lỗi được bắt ở boundary gốc. Rất hay gặp ở trang có ô mật khẩu, và Back cùng bfcache làm trình quản lý mật khẩu chèn lại nút gợi ý. | Headless không có tiện ích. Hồ sơ thật của chủ dự án thì có. |
| C3 (thấp) | Lỗi trong code render của mình | `google-button.tsx:48` gọi `accountsApi.googleLoginUrl(next)` → `apiUrl` → `buildUrl`, hàm này **ném lỗi ngay lúc render** nếu `NEXT_PUBLIC_API_URL` thiếu (`frontend/lib/api/client.ts:33`). Hoặc `LanguageToggle` (Tooltip base-ui) mới thêm vào `FormShell` (`components/layout/page-shells.tsx:150-163`, commit 52194f7 lúc 02/12 00:54) ném lỗi khi trang được khôi phục. | Thời điểm "từ 02/12" trùng commit thêm `LanguageToggle`. Nhưng đọc code không thấy đường ném lỗi chắc chắn, và env thiếu thì trang login lần đầu cũng đã lỗi. |

### Cách sửa đề xuất

Làm F1 và F2 ngay; chúng sửa được C1 và che được C2, C3 cho người dùng.

- **F1. `app/error.tsx` (`:12`).**
  - Log `error`: `useEffect(() => console.error(error), [error])`.
  - Thêm lối thoát khi trang được khôi phục từ bfcache: `addEventListener('pageshow', e => { if (e.persisted) location.reload() })`.
  - Giữ nút "Thử lại" gọi `reset()`.
- **F2. Hook `useReloadOnBfcacheRestore()` trong `frontend/lib/auth/`.**
  - Mã: `useEffect(() => { const h = (e: PageTransitionEvent) => { if (e.persisted) window.location.reload() }; addEventListener('pageshow', h); return () => removeEventListener('pageshow', h) }, [])`.
  - Gọi trong `LoginView` và `RegisterView`, là hai trang rời đi bằng điều hướng cả trang sang Google.
  - Khi trang được khôi phục, nó tải lại sạch như nhánh (a): AuthProvider refresh, hiện form, không lỗi.
  - Chi phí: một lần tải lại khi Back, và chỉ ở hai màn này.
- **F3 (cho C2).**
  - Không cần code. Nếu W3 xác nhận do tiện ích thì ghi vào giới hạn đã biết.
  - Tuỳ chọn: thêm `translate="no"` ở `<form>` nếu thủ phạm là Google Translate.

### W3 xác nhận thế nào

1. Dùng **Chrome hồ sơ thường** của chủ dự án và mở DevTools:
   - Console và Network bật "Preserve log".
   - Vào `/login?next=/history`.
   - Trong Console, chạy `addEventListener('pageshow', e => console.log('pageshow persisted =', e.persisted))`. Listener này còn sống qua bfcache.
2. Bấm "Tiếp tục với Google", rồi bấm Back ở màn chọn tài khoản. Ghi lại:
   - lỗi đầy đủ trong Console (tên, câu lỗi, stack) và overlay lỗi của Next dev;
   - giá trị `persisted`;
   - `performance.getEntriesByType('navigation')[0].type` và `.notRestoredReasons`.
3. Chạy DevTools → Application → Back/forward cache → "Test back/forward cache" trên `/login` để biết trang có vào bfcache không và vì sao.
4. Lặp lại:
   - ở Incognito (không tiện ích) hoặc hồ sơ Guest;
   - ở Safari hoặc Firefox;
   - với `next build && next start` (an toàn khi dev đang chạy).
5. Đọc kết quả:
   - `persisted = true` và lỗi có stack trong `next/dist/client` → C1;
   - chỉ lỗi ở hồ sơ có tiện ích, hoặc lỗi `NotFoundError removeChild` → C2;
   - stack chỉ vào `google-button` hoặc `language-toggle` → C3.
6. Sau khi áp F1 và F2, chạy lại TC-AUTH-046 trên cả bốn môi trường ở bước 4.

---

## D. Bảo mật và phụ thuộc

| Mức | Hạng mục | Hiện trạng | Đề xuất (cần Dương duyệt nếu đụng phụ thuộc) |
|---|---|---|---|
| **Quan trọng** (trước deploy, TD-07) | Không có giới hạn tần suất | Không có throttler ở `configure-app.ts`, `common/common.module.ts` hay `app.module.ts`. Rủi ro xem ngay dưới bảng. | Hai cách, xem ngay dưới bảng. |
| Nhỏ | `npm audit` frontend (`--omit=dev`) | 1 critical (`cross-spawn` 7.0.6, dải lỗi 7.0.0–7.1.0: chèn lệnh/tham số **chỉ trên Windows**, qua `shadcn` → `execa`/`@dotenvx`) và 4 moderate (`minimatch` ReDoS, `@ts-morph/common`, `ts-morph`, `shadcn` 2.0.0–4.23.0). Tất cả nằm trong **CLI** `shadcn`, không chạy lúc runtime. App chỉ dùng `shadcn/tailwind.css` lúc build (`app/globals.css:6`). | **`npm audit fix` không `--force`** (fixAvailable, không đổi major: `shadcn` 4.23.0 → 4.24.x trong dải `^4`, `cross-spawn` ≥ 7.1.1, `minimatch`/`ts-morph` bản vá). Rủi ro thấp; kiểm bằng `npm run build` và `npm run lint`. Không chuyển `shadcn` sang devDependencies: nếu deploy chạy `npm ci --omit=dev` trước `next build` thì `@import "shadcn/tailwind.css"` gãy. |
| Nhỏ | `npm audit` backend (`--omit=dev`) | 7 moderate, tất cả qua `exceljs` 4.4.0 (`archiver`, `archiver-utils`, `glob`, `rimraf`, `uuid`, `zip-stream`). `exceljs` chỉ dùng trong `src/database/seeds/real/real-data.ts`. | **Chấp nhận và ghi nợ kỹ thuật.** Không chạy `npm audit fix --force`, vì lệnh đó hạ `exceljs` xuống 3.4.0 (đổi major ngược, dễ gãy seed). |
| Nhỏ | Phụ thuộc thừa | `@nestjs/passport`, `passport`, `passport-jwt` có trong `backend/package.json` nhưng `src/` không import (đã grep; guard JWT tự viết). | Gỡ ba gói này (và `@types/passport-jwt` nếu có). Rủi ro gần như 0; kiểm bằng `tsc --noEmit` và unit test. |

**Rủi ro khi không có giới hạn tần suất:**

- Dò mật khẩu rải trên nhiều tài khoản (mỗi email dưới 5 lần nên không bị khoá).
- **DoS khoá tài khoản:** sai 5 lần là khoá bất kỳ email nào 15 phút, lặp lại được mãi.
- Tốn CPU vì bcrypt ở login, register và đổi mật khẩu.
- Dò email qua `POST /auth/register` (409, BR-10).
- Tải ảnh 20 MB liên tục.

**Hai cách thêm giới hạn tần suất:**

- (a) **`@nestjs/throttler` 6.8.0.**
  - Gói chính thức, peerDeps `@nestjs/common`/`@nestjs/core` `^12`, hợp Nest 12.
  - Giới hạn gợi ý: login 10/phút/IP, register 5/phút/IP, refresh 30/phút/IP, PATCH `/users/me` và upload 10/phút/người dùng.
  - Bộ nhớ trong tiến trình là đủ cho một instance.
- (b) **Không thêm gói:** guard nhỏ trong `common/` dùng Redis có sẵn (`INCR` + `EXPIRE`, khoảng 40 dòng).

Điều kiện chung cho cả hai cách:

- Thêm mục 429 `TOO_MANY_REQUESTS` vào `default-errors.ts` với đủ câu vi/en. Hiện `defaultErrorFor(429)` rơi về `BAD_REQUEST` "Yêu cầu không hợp lệ", nên cần **OQ mới** cho câu chữ.
- Đặt `app.set('trust proxy', 1)` khi chạy sau proxy; nếu không, mọi người dùng chung một IP và chặn nhau.
- Tắt hoặc nới giới hạn khi `NODE_ENV=test`, nếu không e2e auth sẽ bị 429.

**Các hạng mục khác, không phải lỗi:**

- **Cookie:**
  - `refresh_token`: httpOnly, SameSite=Lax, `Path=/api/v1/auth`, Secure khi production (`session/auth-cookies.ts`).
  - `google_oauth`: httpOnly, 10 phút, path `/api/v1/auth/google`.
  - Lưu ý deploy: Lax đòi frontend và backend **cùng site** (cùng eTLD+1). Khác site thì phải `SameSite=None; Secure`, và khi đó phải xét lại CSRF cho `/auth/refresh` và `/auth/logout`.
- **Xoay refresh token:** mỗi lần refresh phát token mới và ghi đè hash. Đúng TD-23 (không phát hiện tái sử dụng, N3 đã chấp nhận). Chỗ chạy đua đã nêu ở A3.
- **CORS:** đúng be §10.
- **helmet 8.3.0:** tuỳ chọn, cần duyệt. Lợi ích chính là `X-Content-Type-Options: nosniff` cho `/uploads`. Rủi ro thấp vì ảnh đã được kiểm magic bytes.
- **OQ-101:** `/uploads` công khai (`configure-app.ts:31-40`). Chỉ ghi chú: bản dev chấp nhận, chốt cách bảo vệ ảnh khi deploy (TD-07).

---

## E. Việc code theo OQ đã chốt

### OQ-90: giữ việc xoá ô mật khẩu khi sai email hoặc mật khẩu

- Code: **không đổi.** Tuỳ chọn: thêm "(OQ-90)" vào chú thích ở `frontend/components/auth/login-view.tsx:90-96`.
- Tài liệu cần sửa:
  - `docs/auth/specs_auth.md` mục 5: thêm ngoại lệ "riêng ô Mật khẩu bị xoá khi sai thông tin đăng nhập (OQ-90)".
  - `design_system/screens/auth.md` S1: bỏ ✎.
  - `docs/auth/test_case_auth.md` TC-AUTH-024: kết quả mong đợi đổi thành "Email giữ nguyên, Mật khẩu trống", thay ghi chú LỆCH-1 bằng OQ-90.

### OQ-99: kiểm ảnh theo chữ ký tệp ở trình duyệt

`frontend/lib/device/image.ts:21-26` (dùng chung):

```ts
const SIGNATURES = [
  [0xff, 0xd8, 0xff],                                  // JPEG
  [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],    // PNG
]
export async function validateImageFile(file: Blob): Promise<string | null> {
  const invalid = pickText(DEVICE_TEXT).INVALID_IMAGE
  if (file.size === 0 || file.size > IMAGE_RULES.maxBytes) return invalid
  const head = new Uint8Array(await file.slice(0, 8).arrayBuffer())
  const ok = SIGNATURES.some((sig) => sig.every((b, i) => head[i] === b))
  return ok ? null : invalid
}
```

- Giữ `IMAGE_RULES.types` cho thuộc tính `accept` của input, không dùng để quyết định.
- `compress` (`:77`) để nguyên: sau khi kiểm chỉ còn JPG/PNG đi vào.

Nơi gọi phải đổi sang `await`:

- `frontend/components/profile/profile-view.tsx:81` thuộc feature này.
- Ba chỗ còn lại thuộc reviewer feature khác; sửa cùng một commit để không gãy kiểu:
  - `components/ds/image-picker.tsx:60`;
  - `components/catalog/image-gallery.tsx:55`;
  - `components/diagnosis/diagnose-flow.tsx:199`.
- Lưu ý `handlePickAvatar` đã là `async`.

Backend: **không đổi**. `StorageService.assertValidImage` đã kiểm magic bytes, interceptor ảnh đại diện không lọc theo mimetype.

Test:

- Playwright TC-AUTH-073: thêm GIF đổi đuôi `.jpg` (phải bị từ chối với câu C4) và PNG có `mimeType: ''` qua `setInputFiles({ name, mimeType: '', buffer })` (phải được nhận).
- e2e TC-AUTH-071: thêm ca PNG hợp lệ được nhận.
- Unit test `validateImageFile`: JPEG, PNG, GIF, WebP, tệp rỗng, tệp hơn 10 MB.

Tài liệu: BR-16 (specs auth) và screens S4 ghi "kiểm theo chữ ký tệp (OQ-99)".

### OQ-101: chỉ ghi chú

`/uploads` công khai ở `backend/src/configure-app.ts:31-40`. Không sửa code ở bản dev. Việc bảo vệ ảnh làm lúc deploy (TD-07).

### OQ-29 và OQ-30: giữ câu chữ hiện tại, chỉ sửa chú thích cũ

- `backend/src/common/exceptions/default-errors.ts:6`: "chờ Dương duyệt" → "đã chốt OQ-29 (05/12)".
- `frontend/lib/api/errors.ts:16-18`: tương tự, ghi OQ-30.
- `design_system/screens/auth.md:159` "(OQ-30, chờ duyệt)" → "(OQ-30, đã chốt 05/12)", và tiêu đề `:164` bỏ "chờ duyệt".

---

## F. Đề xuất sửa rules

**F-1. `.claude/rules/backend/be-coding-rules.md` §5**: thêm sau dòng "Mọi body và query đều có DTO…" (từ B dòng 1 và A2).

```diff
 - Mọi body và query đều có DTO dùng `class-validator`. Bật `ValidationPipe` với `whitelist` và `transform`.
+  - `@IsOptional()` bỏ qua cả `null`. Trường tuỳ chọn mà cột là NOT NULL (PATCH) dùng `@ValidateIf((_, v) => v !== undefined)`, để `null` bị trả 400 thay vì 500 ở câu UPDATE. *(Thêm 05/12 sau review `auth` W2.)*
+  - Mọi decorator `class-validator` phải có `message` lấy từ file messages (vi + en); câu mặc định tiếng Anh của thư viện không được lọt ra API.
+  - Route mà trình duyệt được **chuyển hướng** tới (callback OAuth) không dùng DTO ném 400: nhận tham số dạng `unknown`, kiểm bằng tay, sai thì redirect về màn có câu lỗi. Tham số lặp (`?code=a&code=b`) phải được xử lý.
```

**F-2. be §5 và fe §7: cắt chuỗi người dùng theo code point** (A10; cùng lỗi ở `plants/reminder-rules.ts:116`).

```diff
+- Cắt chuỗi do người dùng hoặc bên ngoài nhập (họ tên, tiêu đề…) theo **ký tự Unicode**: `Array.from(s).slice(0, n).join('')`, không dùng `s.slice(0, n)` (cắt giữa cặp surrogate của emoji).
```

**F-3. `.claude/rules/frontend/fe-coding-rules.md` §5**: error boundary (B dòng 3, mục C).

```diff
 - Rẽ nhánh xử lý theo `code`, không theo nội dung `message`.
+- Error boundary (`error.tsx`, `global-error.tsx`) phải log `error` (`console.error` trong `useEffect`), không bỏ prop này; nếu không thì lỗi chỉ thấy ở trình duyệt người dùng sẽ không điều tra được.
```

**F-4. fe §6**: kiểm ảnh theo chữ ký tệp (OQ-99).

```diff
 - Chỉ nhận JPG, PNG, tối đa 10 MB. Báo lỗi bằng đúng câu "Chỉ hỗ trợ ảnh JPG, PNG, dung lượng tối đa 10 MB" [C4 UC02].
+  Kiểm định dạng bằng chữ ký tệp (vài byte đầu) qua `validateImageFile` trong `lib/device/`, không dựa vào `file.type` hay đuôi tệp [OQ-99]. Kiểm **trước** khi nén (nén đổi mọi ảnh sang JPEG).
```

**F-5. fe §4 Giữ token [TD-12]**: đăng xuất khi mất mạng (A5).

```diff
   - Mở lại app hoặc tải lại trang: gọi refresh để lấy access token mới. Gặp `401`: refresh một lần rồi gửi lại request; vẫn lỗi thì về màn đăng nhập.
+  - Đăng xuất mà gọi `/auth/logout` thất bại (mất mạng): ghi cờ `auth:pendingLogout` (chỉ là cờ, không phải token) vào `localStorage`. Lần khởi động sau, có cờ thì gọi logout trước, **không** refresh; đăng nhập thành công thì xoá cờ [BR-12].
```

**F-6. fe §4 (đề xuất, chờ W3 xác nhận mục C).**

```diff
+- Màn rời đi bằng điều hướng cả trang (nút "Tiếp tục với Google") phải tải lại khi được khôi phục từ bfcache: dùng `useReloadOnBfcacheRestore()` (`pageshow` có `persisted`) [BR-09].
```

**F-7. `.claude/rules/tester/testing-rules.md` §1**: phần Negative.

```diff
   - Negative: dữ liệu sai định dạng, thiếu trường bắt buộc.
+    Với API PATCH: gửi `null` cho từng trường tuỳ chọn. Với route nhận query: gửi tham số lặp (`?x=a&x=b`). Mong đợi 400 đúng dạng TD-05 (hoặc redirect có câu lỗi với route trình duyệt), không phải 500 hay JSON tiếng Anh.
```

**F-8. be §1 hoặc §3**: tắt gọn tiến trình (B dòng 7).

```diff
+- `main.ts` gọi `app.enableShutdownHooks()` để `onModuleDestroy` (đóng Redis, hàng đợi) chạy khi nhận SIGTERM.
```

---

## G. Ghi chú cho W3

### Test case bị ảnh hưởng

| TC | Việc cần làm |
|---|---|
| TC-AUTH-024 | Kết quả mong đợi đổi theo OQ-90: email giữ, mật khẩu trống. |
| TC-AUTH-033 | Email như `a@b.c` qua được client; câu lỗi đến từ backend, hiện dưới ô email (A12). |
| TC-AUTH-046 (Back Google) | Chạy theo các bước ở mục C, "W3 xác nhận thế nào"; ghi `persisted`, stack và môi trường. Kỳ vọng FAIL cho tới khi áp F1, F2. |
| TC-AUTH-048 | Thêm bước tải lại trang khi đang có `?error=google`: hiện tại câu lỗi hiện lại (A13). |
| TC-AUTH-054/055 | Thêm ca tham số lặp ở callback: hiện trả 400 JSON tiếng Anh (A2). Thêm ca hai tab cùng bấm Google: tab đầu nhận `error=google` (B dòng 4). |
| TC-AUTH-057 (đăng xuất) | Mở rộng: tắt mạng (DevTools Offline), đăng xuất, bật mạng, tải lại trang. Kỳ vọng ở màn đăng nhập; hiện tại **tự đăng nhập lại** (A5). |
| TC-AUTH-071/073 | Theo OQ-99: GIF đổi đuôi `.jpg` bị từ chối, PNG có MIME rỗng được nhận. |
| TC-AUTH-085 (seed ADMIN) | Kiểm bằng unit test `base-seed`, **không** chạy `npm run seed` (lệnh này chạy `npm run build`, xoá `dist/` và giết `nest --watch`). Thêm ca `ADMIN_EMAIL` trùng USER (A7). |

### E2E nên thêm

- `PATCH /users/me` với `fullName: null` và `locale: null` → 400.
- Callback có tham số lặp → 302 `error=google`, cookie `google_oauth` bị xoá.
- Đăng nhập lại cùng cookie jar → khoá Redis của `sid` cũ mất (A9).
- Refresh khi service ném 5xx → không có `Set-Cookie` xoá (unit test controller là đủ).

### Lưu ý chạy test

- **Đồng thời (A3):** dùng hai context trình duyệt chung cookie, gọi `/auth/refresh` song song 2–3 lần, rồi refresh lần nữa. Có thể ra 401. Ghi là đã biết (N3/TD-23) nếu chưa sửa.
- **Giới hạn tần suất:** hiện chưa có, nên test "sai mật khẩu 5 lần" chạy được liên tục. Khi thêm throttler phải tắt nó cho `NODE_ENV=test`.
- **Dọn dữ liệu e2e:** `auth.e2e-spec.ts` xoá user theo tiền tố ở `afterAll` nhưng **không xoá khoá Redis** `auth:rt:*`. Chúng hết hạn sau 7 ngày, không ảnh hưởng kết quả, nhưng nên `SCAN`/`DEL` nếu đếm khoá Redis để kiểm A9.
- **Môi trường:** Google OAuth đã cấu hình ở dev (`/auth/google` trả 302 sang Google). Dùng tài khoản Google thử, không dùng tài khoản cá nhân, khi chụp evidence.
