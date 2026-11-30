# 08 · Cài vào `code/frontend`

> **Phạm vi (DS2-29, Dương chốt 30/11/2026).** File thuộc **bộ mobile v1**, chép nguyên từ `../design/` ngày 30/11/2026. **Không chạy các bước dưới đây cho bản web**: `code/frontend` đã cài design system web (`../web/DESIGN_SYSTEM_WEB.md` mục 10, xong 28/11). Các bước chỉ để tham khảo khi làm bản app di động, lúc đó sẽ chốt cách tách giao diện theo nền tảng. Ghi chú "frontend repo git riêng" bên dưới đã lỗi thời: `code/` là monorepo (`technical_overview.md` H2).

Repo frontend hiện là template trắng. Nếu cứ thế mà code, kết quả sẽ là giao diện shadcn mặc định với font Inter. Các bước dưới đây nối design system vào repo. **Làm một lần, trước màn hình đầu tiên.**

## Stack hiện có

| Thành phần | Giá trị trong repo | Ghi chú |
|---|---|---|
| Framework | Next.js 16.4, React 19 | Đọc `AGENTS.md` của repo: API khác với kiến thức cũ, xem tài liệu trong `node_modules/next/dist/docs/` trước khi code |
| CSS | Tailwind v4 | Cấu hình trong CSS, không có `tailwind.config` |
| Thành phần | shadcn/ui, style `base-nova`, trên Base UI | |
| Icon | `lucide-react` | Khớp với `04-iconography.md` |
| Font hiện tại | Inter, chỉ bộ `latin` | **Phải thay** |
| Theme | `next-themes`, phím `d` đổi dark mode | **Phải khoá** về light |

## Sơ đồ thư mục

```
ĐATN/
├── design/                 tài liệu và bản gốc của token
└── code/
    ├── backend/
    └── frontend/           repo git riêng
        └── styles/         bản chép của tokens.css và components.css
```

`design/` nằm ngoài git của frontend. Đổi token thì đổi ở `design/code/` rồi chép lại vào `styles/`.

## Các bước

Chạy tại `code/frontend`.

**1. Chép CSS**

```bash
mkdir -p styles
cp ../../design/code/tokens.css ../../design/code/components.css styles/
cp ../../design/code/globals.css app/globals.css
```

**2. Thay font và ngôn ngữ trong `app/layout.tsx`**

```tsx
import { Be_Vietnam_Pro } from "next/font/google"

const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-be-vietnam",
  display: "swap",
})

// <html lang="vi" suppressHydrationWarning className={cn("antialiased", beVietnam.variable)}>
```

Bỏ các import Inter và Geist. `next/font` tự host font, không cần gói nào thêm.

**3. Khoá light mode trong `components/theme-provider.tsx`**

Xoá `ThemeHotkey`, đổi cấu hình thành:

```tsx
<NextThemesProvider attribute="class" forcedTheme="light" enableSystem={false} {...props}>
```

**4. Chỉnh `components/ui/button.tsx`**

Đây là component shadcn duy nhất đang có, và là mẫu cho các component sau.

| Vị trí | Hiện tại | Đổi thành |
|---|---|---|
| Lớp gốc | `rounded-lg text-sm font-medium` | `rounded-full type-label` |
| Nhấn | `active:not-aria-[haspopup]:translate-y-px` | `active:scale-[.98]` |
| Disabled | `disabled:opacity-50` | `disabled:bg-surface-sunken disabled:text-ink-tertiary` |
| `default` | `bg-primary hover:bg-primary/80` | `bg-primary hover:bg-inverse-2` |
| `secondary` | giữ | Thêm biến thể `accent`: `bg-olive text-primary hover:bg-[var(--olive-300)]` |
| `destructive` | `bg-destructive/10 text-destructive` | `bg-destructive text-white` |
| size `default` | `h-8 px-2.5` | `h-13 px-6` |
| size `sm` | `h-7` | `h-11 px-5` |
| size `icon` | `size-8` | `size-13 rounded-full` |
| size `icon-sm` | `size-7` | `size-11 rounded-full` |

**5. Kết nối Claude Code**

Thêm vào `code/frontend/CLAUDE.md`, sau dòng `@AGENTS.md`:

```md
## Giao diện
Mọi việc liên quan đến UI phải tuân theo design system tại ../../design/.
@../../design/README.md
Giá trị thiết kế chỉ lấy từ styles/tokens.css.
```

Vì `design/` nằm ngoài thư mục làm việc, lần đầu mở phiên Claude Code sẽ hiện hộp thoại xin xác nhận tệp ngoài. Chọn đồng ý, nếu không tài liệu sẽ không được nạp.

**6. Kiểm tra**

`npm run dev`, thay nội dung `app/page.tsx` bằng vài thành phần, so với `design/preview/style-guide.html`. Chữ tiếng Việt có dấu phải hiển thị cùng một font.

## Quy tắc dùng shadcn

Dùng shadcn để lấy hành vi và khả năng truy cập, không lấy diện mạo mặc định. Sau `npx shadcn@latest add <tên>`, luôn chỉnh lại theo bảng sau trước khi dùng.

| shadcn | Tương ứng trong `05-components.md` | Điều chỉnh chính |
|---|---|---|
| `button` | `.btn`, `.icon-btn` | Xem bước 4 |
| `card` | `.card` | `rounded-xl`, bỏ `border`, bỏ `shadow`, `p-5` |
| `input`, `textarea`, `select` | `.field__input` | `h-13 rounded-full bg-muted border-transparent px-5`, chữ 16px |
| `badge` | `.tag`, `.status` | `rounded-full` |
| `tabs` | `.chips` | Nền trang, mục chọn `bg-primary` |
| `switch` | `.switch` | Bật màu `bg-olive` |
| `dialog` | `.dialog` | `rounded-xl`, bỏ `border` |
| `sheet` | `.sheet` | `rounded-t-xl`, thêm `card--notch` |
| `table` | `.table` | Bỏ đường kẻ, hàng lẻ `bg-[var(--neutral-50)]` |
| `skeleton` | `.skeleton` | Giữ |
| `accordion` | `.accordion` | Giữ đường kẻ mảnh |
| `sonner` | `.toast` | Nền `bg-primary`, `rounded-full` |

**Dấu hiệu của code sai phong cách:** `rounded-md`, `rounded-lg` trên nút, `h-9`, `border` trên card, `shadow-sm`, `text-gray-*`, `bg-green-*`, `font-bold`.

## Thành phần tự xây

shadcn không có các thành phần sau. Đặt trong `components/ds/`, dùng class từ `styles/components.css`.

| File | Class |
|---|---|
| `dock.tsx` | `.dock`, `.dock__btn` |
| `card-stack.tsx` | `.stack`, `.seam`, `.card--notch` |
| `action-pill.tsx` | `.action-pill` |
| `dial.tsx` | `.dial` |
| `stripe-arc.tsx` | SVG tại `05-components.md` |
| `stat-row.tsx` | `.stat-row`, `.icon-tile` |
| `bar-chart.tsx` | `.bars` |
| `meter.tsx` | `.meter`, `.scrubber`, `.steps` |
| `capsule-slider.tsx` | `.capsule` |
| `health-status.tsx` | `.status` |

`components.css` được nạp trong `layer(components)`, nên class Tailwind trên cùng phần tử sẽ thắng. Ví dụ `className="card p-8"` cho padding 32.

## Lớp tiện ích Tailwind

`globals.css` đã khai báo sẵn.

| Nhóm | Lớp |
|---|---|
| Chữ | `type-display` `type-h1` `type-h2` `type-h3` `type-title` `type-body-lg` `type-body` `type-body-sm` `type-caption` `type-label` `type-overline` |
| Số | `type-num-xl` `type-num-lg` `type-num-md` `type-num-sm` `type-unit` |
| Nền | `bg-page` `bg-hero` `bg-surface` `bg-surface-muted` `bg-surface-sunken` `bg-inverse` `bg-inverse-2` |
| Màu nhấn | `bg-olive` `bg-olive-soft` `bg-hazel` `bg-hazel-soft` `bg-sage` |
| Chữ | `text-ink` `text-ink-secondary` `text-ink-tertiary` `text-ink-accent` |
| Trạng thái | `text-healthy` `bg-healthy-bg` `text-watch` `bg-watch-bg` `text-severe` `bg-severe-bg` |
| Bán kính | `rounded-xs` 8 · `rounded-sm` 12 · `rounded-md` 16 · `rounded-lg` 24 · `rounded-xl` 32 · `rounded-full` |
| Hoạ tiết | `bg-stripe-olive` `bg-stripe-bar` `bg-stripe-soft` `bg-stripe-dark` |
| Bóng | `shadow-float` `shadow-sheet` |

Lưu ý `rounded-*` của dự án này **khác mặc định Tailwind**: `rounded-sm` là 12px, không phải 4px.

## Icon trong React

```tsx
import { Leaf } from "lucide-react"

<Leaf size={24} aria-hidden />
```

Không cần truyền `strokeWidth`. `globals.css` đã đặt nét 1.5px cho mọi icon Lucide, kể cả icon bên trong component shadcn.

## Đóng gói thành app

Next.js ảnh hưởng tới lựa chọn đóng gói. Bọc bằng Capacitor cần bản web tĩnh (`output: "export"`), hoặc cho app tải thẳng từ server. Bản tĩnh không dùng được Server Components có dữ liệu động và Server Actions. PWA thì không có ràng buộc này. Nên chốt hướng này trước khi viết nhiều trang, vì nó quyết định cách lấy dữ liệu từ backend.
