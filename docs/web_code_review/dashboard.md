# W2 · `/review-code dashboard` (05/12/2026)

> Phạm vi: toàn bộ code của feature (build-first), không phải diff. Nhánh `tduong-dev`, commit nền `b5b4156`; code dashboard từ `6d25ae0` (feat) và `bd2d697` (i18n, không đổi kết quả mong đợi của test nào).
> Đã đọc: `.claude/skills/review-code/SKILL.md`, cả 5 file `.claude/rules/**`, `web_test_plan.md` mục 6, `specs_dashboard.md`, `api_dashboard.md`, `database_design_dashboard.md`, `design_system/screens/dashboard.md`, `test_case_dashboard.md`, `test_plan_dashboard.md`, `web_test_findings.md` mục 2–4, OQ-61, 65, 103, 105, 106.
> Đã chạy: `npx vitest run src/modules/dashboard` → 2 file, 28/28 qua; `frontend npx tsc --noEmit` → 0 lỗi; `node scripts/check-i18n.mjs` → không có dòng nào của dashboard; GET không token tới S1, S2 → 401 `UNAUTHORIZED` (guard chạy trước validation). Không chạy e2e, không build backend.
> Mức: **Chặn** = lỗ bảo mật, mất dữ liệu, hỏng luồng chính · **Quan trọng** = sai specs hoặc OQ đã chốt, thiếu phân quyền, hỏng luồng thay thế hoặc ngoại lệ · **Nhỏ** = giao diện, bảo trì, chú thích hoặc tài liệu cũ.

**Tổng:** Chặn 0 · Quan trọng 2 (đều thuộc mục C: OQ-105, OQ-106) · Nhỏ 6 (A1, A2, A6, A7, B1, B2) · 1 nghi vấn cần chạy thử (A4, nếu đúng thì Nhỏ).

Các phần đạt yêu cầu: `@Roles('ADMIN')` đặt ở mức lớp (`dashboard.controller.ts:14-15`) nên phủ cả S1, S2; khu `/admin` bọc `RequireAuth roles={["ADMIN"]}` (`app/admin/layout.tsx:9`). DTO có validation, `tz` đi vào SQL qua tham số, không ghép chuỗi. Mọi câu chỉ đọc. Chỉ đếm `COMPLETED`, có tính lượt đã xoá mềm. Thứ tự có phá hoà đủ (`created_at DESC, id DESC`; `count DESC, tên, id`; `c.id`). `pageSize` 1–50, `page` ≥ 1. Có đủ trạng thái rỗng, lỗi, đang tải, tải lại (`OfflineBanner` đặt chung ở `components/providers.tsx:20`). Không có chữ viết cứng, không có class sai phong cách.

---

## A. Nghi vấn W1

| # | Nghi vấn | Kết luận | Mức | file:dòng | Lý do |
|---|---|---|---|---|---|
| 1 | e2e so phiên bản mô hình với lượt mới nhất toàn hệ thống; có phải nguyên nhân fail khi chạy song song | **Đúng lỗi (ở test)**. Đây là nguyên nhân khả dĩ nhất | Nhỏ | `backend/test/dashboard.e2e-spec.ts:420-426` | Đây là assertion **duy nhất** trong file so kết quả API với trạng thái toàn hệ thống, đọc ở **hai thời điểm khác nhau**: Q7 chạy trong request, xong rồi test mới `SELECT` lại. Các assertion khác chỉ dùng dữ liệu tháng 3/2001 của chính file, hoặc so trong cùng một response (thứ tự `byCrop`, `publishedTotal`). Khi chạy song song, file khác liên tục chèn lượt `COMPLETED` có `completed_at = now()` hoặc gần hiện tại, với `model_version` khác nhau: `'e2e'` (catalog `:799`, reminders `:116`, i18n `:148`, library, plants, history), `'e2e-1'` (diagnosis e2e qua AI giả), còn CSDL dev có `mock-1` hoặc bản thật. Sau đó `afterAll` của các file đó lại xoá các lượt này. Vì vậy chỉ cần "lượt mới nhất" đổi trong khoảng vài chục ms giữa hai lần đọc là test fail. Điều này cũng khớp việc lần chạy song song 04/12 qua hết: xác suất thấp nhưng có. Không có log của lần fail nên chưa khẳng định được 100%; nguyên nhân phụ có thể là `hookTimeout` mặc định 10 s của vitest (vì `beforeAll` dựng Nest, gọi bcrypt 4 lần, chèn khoảng 25 dòng). Ngoài ra test này **lặp lại chính câu SQL của code** (`:423-424` giống `dashboard.service.ts:356-359`), nên code có sắp sai hay không lọc `FAILED` thì test vẫn qua. Kế hoạch D3 ở `test_plan_dashboard.md:47` ("hiện tại − 2 phút", "không ai dùng app") **vẫn có tranh chấp**, vì các file khác chèn `now()` muộn hơn mốc đó. **Cách sửa test** (không nới kết quả mong đợi, còn chặt hơn): xem khung ngay dưới bảng |
| 2 | Hoà ở vị trí thứ 5 cho kết quả khác nhau giữa tiếng Việt và tiếng Anh | **Đúng là có hành vi này**; specs chưa nói rõ (mục 3 của findings) | Nhỏ | `backend/src/modules/dashboard/dashboard.service.ts:330, :342` | `ORDER BY count DESC, ${localizedColumn('ds','name',locale)}, ds.id LIMIT 5` dùng tên theo ngôn ngữ (`COALESCE(name_en, name)` khi `en`). Ví dụ: bệnh X (vi "Bệnh A…", en "Z…") và bệnh Y (vi "Bệnh Z…", en "A…") cùng hoà ở hạng 5; xem bằng tiếng Việt thấy X, bằng tiếng Anh thấy Y. Tập 5 bệnh của một số liệu thống kê đổi theo ngôn ngữ giao diện. Thêm nữa, `postgres:18-alpine` (musl) có thể sắp theo mã ký tự, nên "Bệnh đ…" xếp sau "Bệnh t…" (cần kiểm ở W3, mục E). Đề xuất (Dương chốt): phá hoà bằng tên gốc `ds.name` rồi `ds.id`, giống nhau ở cả hai ngôn ngữ; ghi vào `api_dashboard.md:99` "bằng nhau thì theo tên tiếng Việt" |
| 3 | `model_version` NULL thì màn hiện "—" | **Không phải lỗi** | — | `dashboard.service.ts:354-361`; `dashboard-view.tsx:534-535` | Lượt `COMPLETED` luôn có `model_version`: giao dịch ghi kết quả đặt `modelVersion` cùng lúc với `status = 'COMPLETED'` (`diagnosis/diagnosis.service.ts:173-183`); AI thật thiếu `model_version` thì bị từ chối (`ai/http-ai-client.ts:103-104`); AI giả luôn trả `mock-1` (`mock-ai-client.ts:126`). Q7 chỉ lấy `COMPLETED`. Chỉ khi chưa có lượt nào mới ra `null`, và lúc đó "—" là đúng như screens (S1 v2 mục 5: "chưa có lượt: —"). Chỉ dữ liệu chèn tay bằng SQL mới tạo được trường hợp NULL |
| 4 | Tên múi giờ mà Node biết nhưng PostgreSQL không biết thì ra 500 | **Cần chạy thử ở W3** (rất có thể đúng) | Nhỏ nếu đúng | `backend/src/modules/dashboard/dto/dashboard.dto.ts:38-54`; dùng ở `dashboard.service.ts:295-300` | Đã thử Node 24.23 (ICU 79, tz 2026e): `Intl.DateTimeFormat` **nhận** `SystemV/EST5`, `US/Pacific-New` (tzdata đã bỏ từ 2020b) và các mã kiểu Java của ICU: `VST`→Asia/Saigon, `CTT`, `BET`, `AGT`, `PLT`, `PNT`, `PRT`, `IET`, `MIT`, `ACT`, `AET`, `CNT`, `NET`, `ECT`; tất cả đều qua regex `:43`. PostgreSQL không biết tên nào thì `AT TIME ZONE` báo lỗi `22023`, bộ lọc lỗi chung đổi thành 500. Cùng một tên còn có thể mang nghĩa khác nhau: `IST` với Node là Asia/Calcutta (+05:30), với bảng viết tắt Default của PostgreSQL là Israel (+02). Chỉ ADMIN gọi được, và giao diện luôn gửi tên chuẩn của trình duyệt, nên không ảnh hưởng luồng chính. Cách sửa: kiểm theo `pg_timezone_names` (nạp một lần lúc khởi động), hoặc bắt lỗi `22023` ở Q4 rồi trả 400 `VALIDATION_ERROR` với `field: 'tz'`. Sau OQ-106, Node sẽ tính "ngày mai" bằng ICU còn PostgreSQL chia ngày theo tzdata, nên càng nên giới hạn về tập tên mà PostgreSQL biết |
| 5 | Một số truy vấn không nối dự đoán hạng 1 | **Không phải lỗi** | — | `dashboard.service.ts:246-255` (Q2), `:291-309` (Q4), `:312-323` (Q5) | Tổng ở Q3, Q6, Q9 dùng `JOIN` hạng 1, còn Q2, Q4, Q5 thì không. Hai bên chỉ lệch khi có lượt `COMPLETED` mà không có dự đoán hạng 1. Code không cho chuyện đó xảy ra: dự đoán và `COMPLETED` ghi trong cùng một giao dịch (`diagnosis.service.ts:173-183`, BR-13); AI trả `predictions` rỗng thì bị từ chối (`http-ai-client.ts:107-108`); khoá ngoại nhãn là `RESTRICT` (`init-schema.ts:221`). Chỉ dữ liệu test chèn tay (vd `history.e2e-spec.ts:120` khi không có `top`) mới làm lệch, và chỉ trong lúc file đó đang chạy |
| 6 | Mốc "hiện tại" chốt lúc mở trang | **Đúng lỗi** | Nhỏ | `frontend/components/dashboard/dashboard-view.tsx:93, :105-107, :114, :155`; `dashboard-diagnoses-view.tsx:144` | `const [now] = useState(() => new Date())` không bao giờ được làm mới trong lúc trang còn mở (`router.replace` giữ nguyên component). Ví dụ 1: mở lúc 09:00, tới 15:00 bấm "7 ngày" thì `to` vẫn là 09:00, thiếu 6 giờ dữ liệu; specs ghi `to` = "Thời điểm hiện tại" (`api_dashboard.md:41`). Ví dụ 2: để trang mở qua 00:00 thì "30 ngày" không có hôm nay mới (OQ-61 "gồm cả hôm nay"), ô "Đến ngày" có `max` là hôm qua, và URL `to={hôm nay}` bị `readRange` coi là ngày tương lai nên về 30 ngày. "Thử lại" (`:114`) cũng gửi lại khoảng cũ. Hệ quả kèm theo: từ S1 bấm sang S2 thì S2 tự tính `now` mới, nên tổng ở S2 có thể lớn hơn số trên S1 (`api_dashboard.md:151` ghi hai số khớp). Cách sửa: `const [now, setNow] = useState(...)`; gọi `setNow(new Date())` trong `changeRange` và trước khi "Thử lại". Khoá request đã có `bounds.to` nên sẽ tự gọi lại |
| 7 | Câu đếm và câu lấy trang chạy song song: trang rỗng mà `total` > 0 thì màn có thể kẹt ở khung chờ | **Đúng lỗi** (hiếm khi xảy ra, nhưng phần giao diện thì chắc chắn kẹt khi gặp response đó) | Nhỏ | `backend/src/modules/dashboard/dashboard.service.ts:180-196`; `frontend/components/dashboard/dashboard-diagnoses-view.tsx:175-184, :205` | Hai câu chạy trên hai kết nối, không cùng một ảnh chụp dữ liệu. Nếu một lượt có `created_at` trong khoảng chuyển `PROCESSING → COMPLETED` đúng lúc giữa hai câu, `COUNT` có thể thấy 21 dòng trong khi trang 2 thấy 20 dòng nên trả `items: []`. Lúc đó giao diện tính `overflowHref` = trang `ceil(21/20)` = 2, trùng trang hiện tại, nên `router.replace` về đúng URL cũ; khoá request không đổi, không gọi lại API, và `:205` hiện `RowsSkeleton` mãi, không có "Thử lại". Trường hợp trang 1 cũng kẹt như vậy (URL không có `page`). Tái hiện chắc chắn bằng `page.route` trả `{items: [], total: 21, page: 2, pageSize: 20}`. Cách sửa: backend đếm trong cùng câu (`COUNT(*) OVER ()`, kèm một câu đếm riêng khi trang rỗng), hoặc chạy hai câu trong một giao dịch `REPEATABLE READ`; giao diện thì khi trang đích trùng trang hiện tại, hiện danh sách hoặc rỗng chứ không hiện khung chờ |

**Cách sửa test A1** (`backend/test/dashboard.e2e-spec.ts`):

```ts
// insertDiagnosis (:97-140): thêm 2 tuỳ chọn, mặc định giữ như cũ
modelVersion?: string;
completedAt?: Date;
// :111-114
const completedAt = status === 'PROCESSING' ? null
  : (o.completedAt ?? new Date(o.at.getTime() + (o.responseMs ?? 2000)));
// :118 thay 'e2e-dash' bằng tham số $10 = o.modelVersion ?? 'e2e-dash'

// beforeAll: D3 của TC-DASH-015. completed_at ở TƯƠNG LAI, nên lượt do file e2e khác tạo
// (now() hoặc quá khứ) không vượt được. created_at 10/01/2001 nằm ngoài mọi khoảng được kiểm
// (kỳ trước của D1 bắt đầu 21/02/2001; R0 là 01/2000).
const DAY = 24 * 60 * 60 * 1000;
const at = VN('2001-01-10T08:00:00');
await insertDiagnosis('v1', { userId: u3.id, cropId: A, at, top: [label.a, 0.9],
  modelVersion: `e2e-dash-${RUN}-v1`, completedAt: new Date(Date.now() + DAY) });
await insertDiagnosis('v2', { userId: u3.id, cropId: A, at, top: [label.a, 0.9],
  modelVersion: `e2e-dash-${RUN}-v2`, completedAt: new Date(Date.now() + 2 * DAY) });
await insertDiagnosis('vf', { userId: u3.id, cropId: A, at, status: 'FAILED',
  modelVersion: `e2e-dash-${RUN}-failed`, completedAt: new Date(Date.now() + 3 * DAY) });

// :420-426 thay bằng giá trị xác định, kiểm cả "bỏ FAILED" lẫn "không theo khoảng"
for (const range of [{}, { from: '2000-01-01T00:00:00+07:00', to: '2000-01-04T00:00:00+07:00' }]) {
  const r = await overview(range).expect(200);
  expect(r.body.model.modelVersion).toBe(`e2e-dash-${RUN}-v2`);
}
```

`afterAll` đã xoá theo `user_id` (u3 nằm trong danh sách) nên không cần sửa. `test_plan_dashboard.md:47` (D3) và TC-DASH-015 nên đổi theo: `completed_at` ở tương lai thay cho "hiện tại − n phút"; bỏ điều kiện "không ai dùng app".

---

## B. Lỗi mới

| Mức | file:dòng | Vấn đề | Quy tắc hoặc tài liệu bị vi phạm | Cách sửa |
|---|---|---|---|---|
| Nhỏ | `frontend/app/admin/diagnoses/page.tsx:20` | `<Suspense fallback={null}>`: trong bản tĩnh (`useSearchParams` khiến trang bỏ prerender), trước khi hydrate xong thì S2 trắng hoàn toàn, không có tiêu đề hay khung chờ. S1 thì có (`app/admin/page.tsx:24-30`), và mọi trang khác cũng có. Ví dụ: mở thẳng `/admin/diagnoses?…` trên máy chậm thì thấy vùng trống rồi nội dung mới nhảy ra | `fe-coding-rules` mục 7 ("đủ trạng thái loading"); DS 7.15; screens S2 "đang tải `Skeleton` 6 dòng" | Đặt fallback là `<><PageHeader title={…} /><Card className="min-w-0 gap-0 overflow-hidden p-0 md:p-0"><RowsSkeleton /></Card></>`; `RowsSkeleton` đã được export (`dashboard-diagnoses-view.tsx:492`) |
| Nhỏ | `frontend/components/dashboard/dashboard-diagnoses-view.tsx:141` | `useDocumentTitle(T.DIAGNOSES_TITLE)` cố định. Mở S2 từ "Tỷ lệ 'Chưa xác định'" thì tab trình duyệt ghi "Lượt chẩn đoán", trong khi tiêu đề trang và breadcrumb là "Lượt 'Chưa xác định'" (`:162-168`) | screens S2 `:113` (tiêu đề theo bộ lọc) | Chuyển `useDocumentTitle(title)` xuống sau dòng tính `title` (`:162-163`) |

Không thấy lỗi mới nào ở mức Chặn hay Quan trọng ngoài hai việc theo OQ ở mục C. Các nghi vấn đã có ở mục 2.2 của findings (LỆCH-2: dung sai 1 giờ, LỆCH-4/5/6: specs) không báo lại.

---

## C. Việc code theo OQ đã chốt

### C1. OQ-105: link từ bảng xếp hạng bệnh thêm `result=DISEASE` · **Quan trọng**

API S2 **đã hỗ trợ** `resultType=DISEASE`: DTO `dashboard.dto.ts:79-81` (`IsIn(RESULT_TYPES)`), service `dashboard.service.ts:158-161`. Khi ghép với `diseaseId` (`:166-169`), tập lượt ra **đúng bằng** tập mà Q6 đếm (`:337-341`: `result_type = 'DISEASE'` và `l.disease_id`), nên số dòng ở S2 khớp số trên bảng. Backend không cần sửa logic.

| OQ | file:dòng | Thay đổi | Test cần sửa hoặc thêm |
|---|---|---|---|
| OQ-105 | `frontend/components/dashboard/dashboard-view.tsx:601` | `const href = (id: number) => dashboardDiagnosesHref(range, { diseaseId: id, resultType: "DISEASE" })`. URL thành `…&result=DISEASE&disease={id}` (thứ tự theo `lib/navigation.ts:265-276`). Bảng (`:638`) và danh sách thẻ mobile (`:662`) dùng chung hàm này | e2e (`dashboard.e2e-spec.ts`, khối S2): thêm ca `list({ diseaseId: disease.a, resultType: 'DISEASE' }).total === 2`, bằng `count` của Bệnh A trong `topDiseases`. Thêm ca cho Bệnh C (chỉ có lượt UNCERTAIN k7): `diseaseId` một mình trả `total = 1`, kèm `resultType=DISEASE` thì `total = 0`. Hai ca này ghi lại đúng khác biệt mà OQ-105 xử lý. Playwright: TC-DASH-052 bước 5 đổi thành `…&result=DISEASE&disease={A}`. TC-DASH-053 dùng D2, bệnh E: 3 lượt, không có lượt UNCERTAIN. TC-DASH-057: dòng tóm tắt khi đi từ bảng xếp hạng có thêm vế dạng kết quả, thành "… · Phát hiện bệnh · {Bệnh A} · 2 lượt" (`dashboard-diagnoses-view.tsx:188-196`) |
| OQ-105 | `backend/src/modules/dashboard/dashboard.service.ts:149` (chú thích) | Thêm: "Link từ bảng 'Bệnh phát hiện nhiều nhất' gửi kèm `resultType=DISEASE` (OQ-105); `diseaseId` một mình gồm cả lượt 'Chưa xác định' có hạng 1 là bệnh đó" | — |

Tài liệu cần sửa: `api_dashboard.md:116` ("từng hàng bệnh (`diseaseId` **và `resultType=DISEASE`**, OQ-105)"); `:118` (ghi rõ `diseaseId` một mình gồm cả lượt UNCERTAIN, còn link từ bảng xếp hạng kèm `resultType=DISEASE`); `:151` (thêm "và link bệnh kèm `resultType=DISEASE`" vào câu "tổng ở S1 khớp số dòng S2"). `design_system/screens/dashboard.md:15` (ví dụ route S2), `:94` ("Cả dòng bấm được → S2 lọc bệnh **và 'Phát hiện bệnh'**"), `:113` (dòng tóm tắt khi đi từ bệnh). `test_case_dashboard.md`: LỆCH-1 đổi thành OQ-105 ở `:101`, `:118`; sửa các ca 052, 057.

### C2. OQ-106: API chặn `to` sau 00:00 ngày mai theo `tz` · **Quan trọng**

Lỗi hiện tại: `dashboard-range.ts:62` chỉ kiểm `from > now`. Gọi thẳng API với `to` bằng hiện tại + 300 ngày vẫn được 200, `daily` toàn số 0 ở tương lai.

**Thiếu sót kèm theo:** S2 không nhận `tz`. `DashboardDiagnosesQuery` (`dto :77-111`) không có trường này; `whitelist` lặng lẽ bỏ nó đi; `dashboard.service.ts:155` gọi `resolveRange` không truyền `tz`; giao diện `lib/api/dashboard.ts:26-43` cũng không gửi. Nếu chỉ thêm phép kiểm với múi giờ mặc định (Việt Nam) thì máy quản trị ở múi giờ phía tây Việt Nam bị chặn nhầm ở S2. Ví dụ máy để UTC, 10:00Z ngày D, chọn khoảng tuỳ chọn kết thúc hôm nay: `to` = 00:00Z ngày D+1. Mốc "00:00 ngày mai giờ Việt Nam" là 17:00Z ngày D, nên S2 trả 400 trong khi S1 (có `tz=UTC`) vẫn 200.

| OQ | file:dòng | Thay đổi | Test cần sửa hoặc thêm |
|---|---|---|---|
| OQ-106 | `backend/src/modules/dashboard/dashboard-range.ts:49-66` | Thêm hàm `startOfTomorrow(now, tz)` (khung code bên dưới bảng). Điều kiện ở `:62` thêm `\|\| to.getTime() > startOfTomorrow(now, tz).getTime()`; đúng 00:00 ngày mai thì **cho qua** (khoảng tuỳ chọn kết thúc hôm nay). Dùng lại `dashboardRangeInvalid()` với câu đã duyệt ở OQ-65 "Khoảng thời gian không hợp lệ (tối đa 366 ngày)"; không thêm câu mới. Sửa chú thích `:49-51` | Unit `dashboard-range.spec.ts`, dùng `NOW = 2026-11-30T05:00Z`, nên 00:00 ngày mai giờ Việt Nam là `2026-11-30T17:00Z`: (a) `to = '2026-12-01T00:00:00+07:00'`, `tz` mặc định → hợp lệ; (b) `'2026-12-01T00:00:00.001+07:00'` → 400; (c) `tz = 'UTC'`, `to = '2026-12-01T00:00:00Z'` → hợp lệ; (d) cùng `to` như (c) nhưng `tz` mặc định → 400; (e) `startOfTomorrow` với `America/New_York` quanh 08/03/2026 (ngày đổi giờ): `now = 2026-03-07T12:00Z` → `2026-03-08T05:00Z`; `now = 2026-03-08T12:00Z` → `2026-03-09T04:00Z`. **Sửa hàng `:51`** "from sau hiện tại": `to` hiện là `2026-12-01T00:00:00Z`, sau khi sửa sẽ bị chặn bởi cả quy tắc `to`, nên ca này không còn kiểm riêng quy tắc `from`. Đổi `to` thành `'2026-11-30T16:00:00Z'` |
| OQ-106 | `backend/src/modules/dashboard/dto/dashboard.dto.ts:56-75` | Chuyển `tz` (cùng 4 decorator ở `:70-74`) từ `DashboardQuery` lên `DashboardRangeQuery`, để S1 và S2 dùng chung. Sửa chú thích `:22-26` | `dto/dashboard.dto.spec.ts`: S2 nhận `tz: 'UTC'`; thêm `[{ tz: 'Mars/Olympus' }, 'tz']` vào bảng lỗi của S2. Ca "mặc định trang 1 cỡ 20" (`:56-74`) giữ nguyên vì không gửi `tz` thì không có khoá này |
| OQ-106 | `backend/src/modules/dashboard/dashboard.service.ts:155` | `resolveRange(query.from, query.to, now, query.tz)` | e2e: thêm hàng `['to sau 00:00 ngày mai (OQ-106)', { from: vnMidnight(-6), to: vnMidnight(2) }]` vào `it.each` ở `:474-494` (chạy cả S1 lẫn S2, đúng TC-DASH-028). Thêm ca TC-DASH-027: `{ from: vnMidnight(-6), to: vnMidnight(1) }` → 200 ở cả hai endpoint, `daily` 7 phần tử, phần tử cuối là hôm nay. Tính `vnMidnight` **độc lập với code**: giờ Việt Nam là UTC+7 cố định, `const vn = new Date(Date.now() + 7*H); Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + k) - 7*H`. Thêm ca S2 với `tz: 'Mars/Olympus'` → 400 `VALIDATION_ERROR` `field: 'tz'`, để chứng minh S2 đã nhận `tz`. Hàng "from sau hiện tại" (`:481-484`, năm 2999) nên thêm một biến thể `from = hiện tại + 1 phút`, `to = hiện tại + 2 phút`, để vẫn kiểm riêng quy tắc `from` |
| OQ-106 | `frontend/lib/api/dashboard.ts:26-43` | `diagnoses(range, filter, page, tz, signal)` và thêm `tz` vào `query` | `npm run typecheck` |
| OQ-106 | `frontend/components/dashboard/dashboard-diagnoses-view.tsx:144-160` | `const [tz] = React.useState(localTimeZone)` (import từ `lib/dashboard/range`); thêm `|${tz}` vào khoá request; truyền `tz` khi gọi API | Playwright TC-DASH-041: request S2 cũng có `tz=UTC` |

Khung hàm cho `dashboard-range.ts`. Không thêm dependency; nên đặt ở `src/common/` để OQ-103 dùng chung, xem C3:

```ts
/** Ngày theo lịch của `at` trong múi giờ `tz`. */
function zonedYmd(at: Date, tz: string): [number, number, number] {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(at);
  const n = (t: string) => Number(p.find((x) => x.type === t)?.value);
  return [n('year'), n('month'), n('day')];
}
/** Giờ địa phương − UTC (ms) tại thời điểm `at`. */
function zoneOffsetMs(at: Date, tz: string): number {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric',
    day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(at);
  const n = (t: string) => Number(p.find((x) => x.type === t)?.value);
  return Date.UTC(n('year'), n('month') - 1, n('day'), n('hour'), n('minute'), n('second')) - Math.floor(at.getTime() / 1000) * 1000;
}
/** 00:00 ngày mai theo `tz` (OQ-106). Tính hai lần để đúng cả ngày đổi giờ mùa hè. */
export function startOfTomorrow(now: Date, tz: string): Date {
  const [y, m, d] = zonedYmd(now, tz);
  const wall = Date.UTC(y, m - 1, d + 1);
  const first = wall - zoneOffsetMs(new Date(wall), tz);
  return new Date(wall - zoneOffsetMs(new Date(first), tz));
}
```

Tài liệu cần sửa: `api_dashboard.md:56` (thêm "`to` không sau 00:00 ngày mai theo `tz` (OQ-106)"); `:57` ("S1, S2"); `:112` (thêm "`to` sau 00:00 ngày mai theo `tz`" vào cột "Khi nào"); `:118` ("không cần `tz`" thành "`tz` như S1, để kiểm 'không sau hôm nay'"); `:149` (cách tính "00:00 ngày mai" bằng `Intl`). `test_case_dashboard.md`: LỆCH-3 đổi thành OQ-106 ở `:76`, `:120`; TC-DASH-027, 028 thêm `tz`.

Lưu ý khi làm: các khoảng có sẵn gửi `to` = giờ máy. Nếu máy quản trị chạy nhanh hơn máy chủ và đã sang ngày mới (vd chạy nhanh 2 phút lúc 23:59 máy chủ), các khoảng này cũng nhận 400. Cửa sổ rất nhỏ, chấp nhận được, nhưng nên biết khi gặp báo lỗi lúc nửa đêm.

### C3. OQ-103: "hôm nay" theo giờ Việt Nam cho ngày không có giờ · không phải sửa code dashboard

Dashboard không lưu và không nhận ngày thuần. `from`, `to` là thời điểm ISO có múi giờ, nên OQ-103 không áp trực tiếp. Hai quyết định vẫn nhất quán: khi thiếu `tz` thì dashboard mặc định `Asia/Ho_Chi_Minh` (`dashboard-range.ts:14`), trùng múi giờ của OQ-103; khi có `tz` thì theo `tz` (OQ-61, OQ-106). Đề xuất: `my_plants` (OQ-103, `plant.dto.ts:62-73`) và dashboard (OQ-106) **dùng chung một hàm** `startOfTomorrow(now, tz)` đặt ở `src/common/`, `my_plants` truyền `'Asia/Ho_Chi_Minh'`. Như vậy chỉ có một chỗ tính và một bộ unit test biên. Lưu ý: hiện chỉ dashboard nhận `tz` từ request.

---

## D. Đề xuất sửa rules (chỉ đề xuất, chờ Dương duyệt)

**D1. `.claude/rules/tester/testing-rules.md` mục 3** (lặp lại: TC-DASH-015, 017 và D3 của test plan dashboard đều dựa vào trạng thái toàn hệ thống trên CSDL dùng chung)

```diff
 - **Không bao giờ sửa kết quả mong đợi để test pass.** Test fail thì sửa code. Nếu bản thân test case sai thì báo Dương, sửa specs hoặc test case trước, rồi chạy lại.
+- **Test e2e trên CSDL dùng chung không so với trạng thái toàn hệ thống đọc ở một lần khác.** Chỉ số không theo khoảng (vd "lượt hoàn tất mới nhất", tổng toàn hệ thống) phải được làm cho xác định bằng dữ liệu của chính lần chạy: dùng mốc mà file khác không dùng (vd `completed_at` ở tương lai), hoặc so phần chênh trong cùng một response. Không chép câu SQL của code làm kết quả mong đợi (test như vậy không bắt được SQL sai). Sai: gọi API rồi `SELECT … ORDER BY completed_at DESC LIMIT 1` để so. Đúng: chèn lượt `e2e-…-v2` có `completed_at = hiện tại + 1 ngày`, mong đợi đúng `e2e-…-v2`. *(Thêm 05/12 sau review `dashboard` W2.)*
```

**D2. `.claude/rules/backend/be-coding-rules.md` mục 5** (lặp lại: OQ-103 `my_plants` và OQ-106 `dashboard`; cả hai đều để giao diện chặn còn API thì không, hoặc chặn theo UTC)

```diff
 - Mọi body và query đều có DTO dùng `class-validator`. Bật `ValidationPipe` với `whitelist` và `transform`.
+- **"Không sau hôm nay" kiểm ở API**, không chỉ ở giao diện, và theo múi giờ đã chốt: ngày thuần (`DATE`) theo giờ Việt Nam (OQ-103); khoảng thời gian của dashboard theo `tz` của request (OQ-106). Dùng một hàm chung tính "00:00 ngày mai theo múi giờ" (`src/common/`), có unit test biên: đúng 00:00 ngày mai thì qua, thêm 1 ms thì bị chặn, kèm một múi giờ có giờ mùa hè. Sai: chỉ kiểm `from ≤ now` nên `to` + 300 ngày vẫn lọt. Sai: so với ngày UTC + 1. *(Thêm 05/12 sau review `dashboard` W2.)*
```

**D3. `.claude/rules/backend/be-coding-rules.md` mục 5** (lặp lại nếu W3 xác nhận: `disease_library` `q` chứa `%00` ra 500; dashboard `tz` Node biết mà PostgreSQL không biết)

```diff
+- **DTO chặn mọi giá trị mà PostgreSQL sẽ từ chối**, để lỗi đầu vào ra 400 chứ không ra 500: ký tự NUL `\u0000` trong chuỗi (PostgreSQL báo `22021`), tên múi giờ mà `Intl` của Node nhận nhưng PostgreSQL không biết (`22023`, vd `SystemV/EST5`, `VST`). Kiểm theo đúng tầng dùng giá trị: múi giờ dùng trong SQL thì so với `pg_timezone_names`, không chỉ `Intl.DateTimeFormat`. *(Đề xuất 05/12; chỉ ghi sau khi W3 tái hiện được 500.)*
```

**D4. `.claude/rules/frontend/fe-coding-rules.md` mục 7** (lặp lại 3 lần: dashboard `now`; history nhóm "Hôm nay" `history-list-view.tsx:318`; my_plants `today` của form ghi chú `plant-sheets.tsx:108`)

```diff
+- **Mốc "hiện tại" hoặc "hôm nay" giữ trong state** (để khoá request không đổi giữa các lần render) phải được làm mới ở mỗi thao tác của người dùng (đổi khoảng, đổi bộ lọc, "Thử lại", mở form), không giữ suốt vòng đời trang. Sai: `const [now] = useState(() => new Date())` rồi dùng cho mọi lần đổi khoảng. Đúng: `const [now, setNow] = useState(() => new Date())`, rồi `function changeRange(r) { setNow(new Date()); router.replace(…) }`. Kiểm: để trang mở qua 00:00, bấm "7 ngày" thì khoảng phải có hôm nay mới. *(Thêm 05/12 sau review `dashboard` W2.)*
```

**D5. `.claude/rules/backend/be-coding-rules.md` mục 9 (Dashboard)** (OQ-105; mỗi chỉ số mới có "Xem chi tiết" đều có thể mắc lại)

```diff
 - Lọc theo khoảng thời gian trên `diagnoses.created_at` (chỉ mục `ix_diagnoses_created`).
+- Mỗi chỉ số có "Xem chi tiết": link sang S2 phải mang **đủ mọi điều kiện của câu đếm** chỉ số đó (bảng xếp hạng bệnh đếm `result_type = 'DISEASE'` thì link kèm `result=DISEASE`, OQ-105). Mỗi loại link có một test e2e so `total` của S2 với số trên S1. Sai: link bệnh chỉ có `disease=` nên S2 có thêm lượt "Chưa xác định". *(Thêm 05/12 sau review `dashboard` W2.)*
```

Nhãn "(đề xuất)" còn lại trong rules: chỉ có quy tắc mã test case `TC-<MÃ>-<NNN>` (`testing-rules.md:18`). `test_case_dashboard.md` dùng đúng mẫu này (TC-DASH-001 → 064), nên nếu Dương đồng ý thì bỏ được nhãn.

---

## E. Ghi chú cho W3

- **e2e dashboard:** trước khi sửa A1, chạy riêng `cd backend && npx vitest run --config ./vitest.config.e2e.ts test/dashboard.e2e-spec.ts`. Nếu chạy song song mà fail: lỗi `expected … to be …` ở `:426` là đúng nguyên nhân A1; lỗi `Hook timed out in 10000ms` là do tải máy (khi đó thêm `hookTimeout` vào `vitest.config.e2e.ts`).
- **A4 (múi giờ):** trước tiên đọc PostgreSQL bằng `docker exec postgres_db psql -c "SELECT name FROM pg_timezone_names WHERE name IN ('SystemV/EST5','US/Pacific-New','VST','CTT','BET','IET')"` và `pg_timezone_abbrevs` với các mã đó (chỉ đọc). Sau đó gọi S1 bằng token ADMIN với `tz=VST`, `tz=SystemV/EST5`: mong đợi 400 `VALIDATION_ERROR` `field: tz`. Nếu ra 500 thì A4 đúng.
- **Thứ tự chữ có dấu (A2, TC-DASH-013, 014):** kiểm `SELECT datcollate, datlocprovider FROM pg_database WHERE datname = current_database()`. Image `postgres:18-alpine` (musl) có thể sắp theo mã ký tự. Tên bệnh trong test hiện khác nhau ở chữ ASCII (A…M) nên chưa bị ảnh hưởng; ca kiểm "đ" hay "ơ" thì cần biết trước kết quả này.
- **Múi giờ Chrome gửi lên:** Node 24 trả `Asia/Saigon` cho `Asia/Ho_Chi_Minh` (`resolvedOptions().timeZone`). Nếu Chrome của Playwright (`timezoneId: "Asia/Ho_Chi_Minh"`) cũng gửi `tz=Asia/Saigon` thì TC-DASH-005, 040 (đang mong đợi `tz=Asia/Ho_Chi_Minh`) fail **do test case**, không phải do code. Nên mong đợi một trong hai tên, hoặc báo Dương sửa test case.
- **OQ-106:** không chạy TC-DASH-027, 028 trong khoảng 23:58–00:02 giờ Việt Nam. Sau khi code C2, TC-DASH-028 phải 400 ở cả S1 lẫn S2, còn TC-DASH-027 phải 200 ở cả hai.
- **OQ-105 (TC-DASH-053):** dùng D2, bệnh E. Trước khi sửa link: S2 có 4 dòng, gồm 1 lượt UNCERTAIN. Sau khi sửa: 3 dòng, khớp số trên bảng.
- **A6 (mốc hiện tại):** kiểm bằng `page.clock` của Playwright: mở lúc 23:59, cho đồng hồ chạy qua 00:01, bấm "7 ngày". Request phải có `to` thuộc ngày mới và `daily` có phần tử của ngày mới. Code hiện tại sẽ FAIL; ghi `BLOCKED` theo A6 nếu chưa sửa.
- **A7 (kẹt khung chờ):** tái hiện bằng `page.route` trả `{ items: [], total: 21, page: 2, pageSize: 20 }` cho `page=2`. Code hiện tại sẽ hiện khung chờ mãi.
- **Số S1 so với S2:** với các khoảng có sẵn (7, 30, 90 ngày), S2 tự tính lại `now` nên `total` có thể lớn hơn số trên S1 nếu có lượt mới hoàn tất giữa hai lần tải. Ca so khớp số (TC-DASH-030, 052, 053) dùng khoảng tuỳ chọn năm 2001.
- **B1:** fallback `null` chỉ thấy được trước khi hydrate; khó kiểm tự động, nên ưu tiên thấp.
- **Dữ liệu:** kiểm các khoảng 2000–2001 còn trống trước khi seed (test plan mục 4). Nếu áp cách sửa A1 thì có thêm 3 lượt ngày 10/01/2001 của u3, nên tránh dùng tháng 1/2001 cho bộ dữ liệu khác.
