"use client"

import * as React from "react"
import {
  ArrowRight,
  Bell,
  Camera,
  CircleAlert,
  CircleCheck,
  CircleHelp,
  Ellipsis,
  Leaf,
  Pencil,
  Plus,
  Sprout,
  Trash2,
  TrendingDown,
  TrendingUp,
} from "lucide-react"

import { Alert } from "@/components/ds/alert"
import { ConfidenceMeter } from "@/components/ds/confidence-meter"
import { DateField } from "@/components/ds/date-field"
import {
  FilterChip,
  FilterChipGroup,
  FilterChipSelect,
} from "@/components/ds/filter-chip"
import { HealthStatus } from "@/components/ds/health-status"
import { IconButton } from "@/components/ds/icon-button"
import { ImageDropzone } from "@/components/ds/image-dropzone"
import { InfoList, InfoRow } from "@/components/ds/info-row"
import { Kpi } from "@/components/ds/kpi"
import { LineChart } from "@/components/ds/line-chart"
import { Logo, LogoMark } from "@/components/ds/logo"
import { PageHeader } from "@/components/ds/page-header"
import { Pagination } from "@/components/ds/pagination"
import { Progress } from "@/components/ds/progress"
import { SearchField } from "@/components/ds/search-field"
import { Segmented } from "@/components/ds/segmented"
import { SelectField } from "@/components/ds/select-field"
import { Spinner } from "@/components/ds/spinner"
import {
  EmptyState,
  ErrorState,
  type Illustration,
} from "@/components/ds/states"
import {
  CountBadge,
  Dot,
  StatusTag,
  Tag,
  type Tone,
} from "@/components/ds/status-tag"
import { notify, type ToastTone } from "@/components/ds/toast"
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button, type ButtonProps } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardBand,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardHeading,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Field,
  FieldCounter,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import {
  defineTableColumns,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableColumnHeads,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { LanguageToggle } from "@/components/layout/language-toggle"
import type { HealthStatus as HealthStatusValue } from "@/lib/types/domain"

/*
 * Trang kiểm tra Design system v4 "Leafy" (chỉ có khi `next dev`). Chữ trên trang là dữ liệu
 * mẫu để so với DS, không phải câu chữ của sản phẩm. Mục lục theo DS 2 → 7.
 */

function Section({
  id,
  title,
  ds,
  children,
}: {
  id: string
  title: string
  /** Mục tương ứng trong DS. */
  ds: string
  children: React.ReactNode
}) {
  return (
    <section
      id={id}
      className="grid min-w-0 scroll-mt-6 grid-cols-1 content-start gap-4"
    >
      <div className="flex items-baseline gap-2">
        <h2 className="m-0 type-section text-fg">{title}</h2>
        <span className="type-footnote text-fg-subtlest">DS {ds}</span>
      </div>
      {children}
    </section>
  )
}

function Swatch({ token, label }: { token: string; label?: string }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span
        className="size-10 shrink-0 rounded-md border border-line-subtlest"
        style={{ background: `var(--${token})` }}
      />
      <span className="min-w-0">
        <span className="block truncate type-code text-fg">--{token}</span>
        {label && (
          <span className="block type-footnote text-fg-subtlest">{label}</span>
        )}
      </span>
    </div>
  )
}

const BG_TOKENS: [string, string][] = [
  ["surface-canvas", "Nền trang"],
  ["surface-default", "Card, panel"],
  ["surface-subtle", "Khối phụ trong card"],
  ["surface-sunken", "Khối lồng trong card, ô nhập, header bảng"],
  ["surface-inverse", "Card kết quả, dock mobile, tooltip"],
  ["bg-brand-bold", "Nút Primary"],
  ["bg-brand-subtle", "Secondary Brand"],
  ["bg-highlight", "Tag nổi bật"],
  ["bg-chip-selected", "Chip đang chọn (nền tối)"],
  [
    "border-card",
    "Viền card: trong suốt ở khu người dùng, viền mảnh ở khu quản trị",
  ],
  ["border-chip-selected", "Viền chip đang chọn (nền tối)"],
  ["bg-accent-bold", "Secondary Gray trên card (DS3-14), ô icon"],
  ["bg-item-selected", "Mục đang chọn"],
  ["bg-control-on", "Switch bật"],
  ["bg-danger-bold", "Primary Negative"],
]

const TEXT_TOKENS: [string, string][] = [
  ["text-fg", "Nội dung chính"],
  ["text-fg-subtle", "Nhãn form, mô tả"],
  ["text-fg-subtlest", "Meta"],
  ["text-fg-placeholder", "Placeholder"],
  ["text-fg-brand", "Link"],
  ["text-fg-danger", "Lỗi"],
  ["text-fg-success", "Thành công"],
  ["text-fg-warning", "Cảnh báo"],
  ["text-fg-info", "Thông tin"],
]

/** Thang chữ v4 (DS 3.3, DS4-03; `app/globals.css`): Hanken Grotesk, chỉ hai độ đậm 400 và 500. */
const TYPE_SCALE: [string, string][] = [
  ["type-display", "Câu chính hero · type-display 50/54 · 500 · viết hoa"],
  [
    "type-page-title",
    "L1 · type-page-title 32/38 (mobile 26/30) · 500 · viết hoa · tiêu đề trang",
  ],
  ["type-h2", "Tên kết quả · type-h2 28/34 · 500"],
  ["type-section", "L2 · type-section 22/28 · 500 · tiêu đề khối"],
  ["type-subsection", "L3 · type-subsection 18/24 · 500 · tiêu đề con"],
  ["type-title", "Tên trong dòng · type-title 16/24 · 500"],
  ["type-body-lg", "Đoạn đọc · type-body-lg 16/25 · 400"],
  ["type-body", "Nội dung · type-body 15/22 · 400 · mặc định"],
  [
    "type-body-sm text-fg-subtlest",
    "Meta · type-body-sm text-fg-subtlest 14/21",
  ],
  ["type-footnote", "Chú thích · type-footnote 13/18 · tag, trục, lỗi dưới ô"],
  ["type-label", "Nhãn nhóm · type-label 12/16 · 500 · viết hoa"],
  ["type-kpi", "1.284 · type-kpi 44/46 · 400"],
  ["type-figure", "92% · type-figure 60/62 · 400"],
]

/** Class còn giữ cho một chỗ dùng riêng, không dùng cho chỗ mới. */
const LEGACY_TYPE: [string, string][] = [
  ["type-h1", "type-h1 34/38 · 500 · viết hoa (tiêu đề màn xác thực)"],
  ["type-h3", "type-h3 22/28 · 500 (trùng type-section)"],
  ["type-code", "type-code 14/22 (mã lớp)"],
]

const DEMO_COLUMNS = defineTableColumns([
  { key: "result", header: "Kết quả", align: "left" },
  { key: "status", header: "Dạng kết quả", align: "center", width: 170 },
  { key: "time", header: "Thời gian tra cứu", align: "left", width: 190 },
  { key: "confidence", header: "Độ tin cậy", align: "center", width: 120 },
  {
    key: "actions",
    header: "Thao tác",
    align: "right",
    width: 64,
    srOnlyHeader: true,
  },
])

const BUTTON_VARIANTS = [
  "primary",
  "secondary-brand",
  "secondary-gray",
  "tertiary-brand",
  "tertiary-gray",
  "text",
  "link",
  "primary-negative",
  "secondary-negative",
  "tertiary-negative",
] as const

type Variant = (typeof BUTTON_VARIANTS)[number]

/*
 * Ép trạng thái để xem tĩnh (DS 7.1): hover, nhấn, focus bàn phím. Lớp chép đúng token của
 * `components/ui/button.tsx`; `!` để vòng focus thắng bóng nút như khi tương tác thật.
 */
const FORCED_STATE: Record<
  Variant,
  { hover: string; pressed: string; focus: string }
> = {
  primary: {
    hover: "bg-accent-bold-hover",
    pressed: "bg-accent-bold-pressed ring-focus-brand!",
    focus: "ring-focus-brand!",
  },
  "secondary-brand": {
    hover: "bg-brand-bold-hover",
    pressed: "bg-brand-bold-pressed ring-focus-brand!",
    focus: "ring-focus-brand!",
  },
  "secondary-gray": {
    hover: "bg-white/90",
    pressed: "bg-neutral ring-focus-neutral!",
    focus: "ring-focus-neutral!",
  },
  "tertiary-brand": {
    hover: "border-line-brand-hover text-fg-brand-hover",
    pressed: "ring-focus-brand!",
    focus: "ring-focus-brand!",
  },
  "tertiary-gray": {
    hover: "bg-white/90",
    pressed: "bg-neutral ring-focus-neutral!",
    focus: "ring-focus-neutral!",
  },
  text: {
    hover: "bg-neutral-subtle-hover",
    pressed: "bg-neutral-subtle-pressed",
    focus: "ring-focus-neutral!",
  },
  link: {
    hover: "bg-neutral-subtle-hover text-fg-brand-hover",
    pressed: "bg-neutral-subtle-pressed",
    focus: "ring-focus-brand!",
  },
  "primary-negative": {
    hover: "bg-danger-bold-hover",
    pressed: "bg-danger-bold-pressed ring-focus-danger!",
    focus: "ring-focus-danger!",
  },
  "secondary-negative": {
    hover: "bg-danger-subtle-hover",
    pressed: "bg-danger-subtle-pressed ring-focus-danger!",
    focus: "ring-focus-danger!",
  },
  "tertiary-negative": {
    hover: "border-line-danger-hover",
    pressed: "ring-focus-danger!",
    focus: "ring-focus-danger!",
  },
}

const STATE_COLUMNS: {
  label: string
  props: (v: Variant) => Partial<ButtonProps>
}[] = [
  { label: "Nghỉ", props: () => ({}) },
  { label: "Hover", props: (v) => ({ className: FORCED_STATE[v].hover }) },
  { label: "Nhấn", props: (v) => ({ className: FORCED_STATE[v].pressed }) },
  {
    label: "Focus bàn phím",
    props: (v) => ({ className: FORCED_STATE[v].focus }),
  },
  { label: "Vô hiệu", props: () => ({ disabled: true }) },
  { label: "Đang xử lý", props: () => ({ loading: true }) },
]

const TONES: Tone[] = ["success", "warning", "danger", "info", "neutral"]
const HEALTH: HealthStatusValue[] = [
  "NOT_DIAGNOSED",
  "HEALTHY",
  "DISEASED",
  "TREATING",
  "RECOVERED",
]
const CROPS = [
  { value: null, label: "Tất cả" },
  { value: "rice", label: "Lúa" },
  { value: "corn", label: "Ngô" },
  { value: "tomato", label: "Cà chua" },
  { value: "chili", label: "Ớt" },
  { value: "potato", label: "Khoai tây" },
]
const SORT_ITEMS = [
  { value: "newest", label: "Mới nhất" },
  { value: "oldest", label: "Cũ nhất" },
  { value: "confidence", label: "Độ tin cậy" },
]
const ILLUSTRATIONS: Illustration[] = [
  "history-empty",
  "search-empty",
  "plants-empty",
  "reminders-empty",
  "notifications-empty",
  "library-empty",
  "dashboard-empty",
  "upload",
  "done",
  "error",
  "offline",
  "not-found",
  "image-missing",
  "maintenance",
]
const ROWS = [
  {
    name: "Bệnh đạo ôn",
    crop: "Lúa",
    tone: "danger" as Tone,
    status: "Phát hiện bệnh",
    time: "09:12, 26/11/2026",
    pct: 92,
  },
  {
    name: "Cây khoẻ mạnh",
    crop: "Cà chua",
    tone: "success" as Tone,
    status: "Cây khoẻ mạnh",
    time: "16:40, 25/11/2026",
    pct: 88,
  },
  {
    name: "Chưa đủ chắc chắn để kết luận",
    crop: "Ngô",
    tone: "warning" as Tone,
    status: "Chưa xác định",
    time: "08:05, 24/11/2026",
    pct: 41,
  },
]
const NAV = [
  ["colors", "Màu"],
  ["type", "Chữ"],
  ["brand", "Logo"],
  ["buttons", "Nút"],
  ["layout", "Page header"],
  ["forms", "Biểu mẫu"],
  ["overlays", "Lớp nổi"],
  ["tags", "Tag, chip, tabs"],
  ["cards", "Card, bảng"],
  ["feedback", "Thông báo, trạng thái"],
] as const

export default function DesignCheckPage() {
  const [crop, setCrop] = React.useState<string | null>(null)
  const [result, setResult] = React.useState("all")
  const [search, setSearch] = React.useState("")
  const [page, setPage] = React.useState(2)
  const [note, setNote] = React.useState("Lá có đốm nâu hình thoi.")
  const [sort, setSort] = React.useState("newest")
  const [switchOn, setSwitchOn] = React.useState(true)
  const [nativeCrop, setNativeCrop] = React.useState("tomato")
  const [date, setDate] = React.useState("2026-11-24")
  const [choice, setChoice] = React.useState<string | null>("corn")

  return (
    <main className="min-h-dvh bg-canvas px-4 py-6 md:px-8">
      <div className="mx-auto grid max-w-(--size-container) grid-cols-1 gap-10">
        <header className="grid gap-4">
          <Logo />
          <div className="grid gap-1">
            <h1 className="m-0 type-page-title">
              {'Design system v4 "Leafy"'}
            </h1>
            <p className="m-0 type-body text-fg-subtle">
              Trang kiểm tra thành phần (chỉ khi dev). Dữ liệu trên trang là
              mẫu.
            </p>
          </div>
          <nav aria-label="Mục lục" className="flex flex-wrap gap-2">
            {NAV.map(([id, label]) => (
              <Button
                key={id}
                variant="tertiary-gray"
                size="sm"
                nativeButton={false}
                render={<a href={`#${id}`} />}
              >
                {label}
              </Button>
            ))}
          </nav>
        </header>

        <Section id="colors" title="Màu Semantic" ds="2.3, 2.4">
          <Card>
            <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {BG_TOKENS.map(([token, label]) => (
                <Swatch key={token} token={token} label={label} />
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardContent className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {TEXT_TOKENS.map(([cls, label]) => (
                <p key={cls} className={`m-0 type-body ${cls}`}>
                  {label} <span className="type-code">.{cls}</span>
                </p>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardHeading>
                <CardTitle level="section">
                  Tone trạng thái và nhãn đã chốt
                </CardTitle>
                <CardDescription>
                  Ánh xạ 21/11 giữ nguyên, chỉ đổi tên tone (DS2-07)
                </CardDescription>
              </CardHeading>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {TONES.map((tone) => (
                <StatusTag key={tone} tone={tone}>
                  {tone}
                </StatusTag>
              ))}
            </CardContent>
            <CardContent className="flex flex-wrap gap-2">
              {HEALTH.map((s) => (
                <HealthStatus key={s} status={s} />
              ))}
            </CardContent>
          </Card>
        </Section>

        <Section id="type" title="Thang chữ" ds="3.3">
          <Card>
            <CardContent className="gap-3">
              {TYPE_SCALE.map(([cls, label]) => (
                <div
                  key={cls}
                  className="grid gap-1 md:grid-cols-[280px_minmax(0,1fr)] md:items-baseline"
                >
                  <span className="type-footnote text-fg-subtlest">
                    {label}
                  </span>
                  <span
                    className={`${cls} min-w-0 break-words ${cls.includes("text-fg") ? "" : "text-fg"}`}
                  >
                    Chẩn đoán bệnh trên lá cây
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardHeading>
                <CardTitle level="section">Khoảng cách theo cấp</CardTitle>
                <CardDescription>
                  Page header → khối đầu 24; nhóm L2 → nhóm L2 32; tiêu đề L2 →
                  nội dung 16 (mô tả cách 4); tiêu đề L3 → nội dung 8–12; đoạn
                  văn → đoạn văn 12.
                </CardDescription>
              </CardHeading>
            </CardHeader>
            <CardContent className="gap-8">
              <div className="grid gap-4">
                <h3 className="m-0 type-section text-fg">
                  Hoạt động chẩn đoán
                </h3>
                <div className="grid gap-4 md:grid-cols-2">
                  <Card>
                    <CardTitle level="subsection" as="h4">
                      Card con (L3)
                    </CardTitle>
                    <p className="m-0 type-body-lg text-fg">
                      Đoạn đọc 16/26. Vết thuôn như điếu xì gà, xám lục rồi nâu
                      nhạt.
                    </p>
                  </Card>
                  <Card>
                    <CardTitle level="subsection" as="h4">
                      Card con khác (L3)
                    </CardTitle>
                    <p className="m-0 type-body text-fg-subtlest">
                      Meta 14 · Cà chua · 09:12, 26/11/2026
                    </p>
                  </Card>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardHeading>
                <CardTitle level="subsection">Class dùng riêng</CardTitle>
                <CardDescription>
                  Không dùng cho chỗ mới (DS 0.1).
                </CardDescription>
              </CardHeading>
            </CardHeader>
            <CardContent className="gap-3">
              {LEGACY_TYPE.map(([cls, label]) => (
                <div
                  key={cls}
                  className="grid gap-1 md:grid-cols-[280px_minmax(0,1fr)] md:items-baseline"
                >
                  <span className="type-footnote text-fg-subtlest">
                    {label}
                  </span>
                  <span className={`${cls} min-w-0 text-fg-subtle`}>
                    Chẩn đoán bệnh
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </Section>

        <Section id="brand" title="Logo Leafy" ds="5 · DS4-01">
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="flex-row flex-wrap items-center gap-6">
              <LogoMark />
              <LogoMark size={40} />
              <Logo />
              <Logo size={40} />
            </Card>
            <Card className="flex-row flex-wrap items-center gap-6 border-transparent bg-surface-inverse">
              <Logo inverse />
              <Logo inverse size={40} />
            </Card>
          </div>
        </Section>

        <Section
          id="buttons"
          title="Nút: 4 cấp + Negative × 3 cỡ"
          ds="7.1, 4.3"
        >
          <Card className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse">
              <thead>
                <tr className="text-left type-footnote text-fg-subtlest">
                  <th className="pb-2 font-medium">Kiểu</th>
                  <th className="pb-2 font-medium">S 32</th>
                  <th className="pb-2 font-medium">M 48 (mobile 52)</th>
                  <th className="pb-2 font-medium">L 48</th>
                  <th className="pb-2 font-medium">Icon S · M · L</th>
                  <th className="pb-2 font-medium">Vô hiệu</th>
                </tr>
              </thead>
              <tbody>
                {BUTTON_VARIANTS.map((variant) => (
                  <tr key={variant} className="border-t border-line-subtlest">
                    <td className="py-2 pr-4 type-code text-fg-subtle">
                      {variant}
                    </td>
                    <td className="py-2 pr-4">
                      <Button variant={variant} size="sm">
                        Lưu
                      </Button>
                    </td>
                    <td className="py-2 pr-4">
                      <Button variant={variant}>
                        <Plus aria-hidden />
                        Thêm cây
                      </Button>
                    </td>
                    <td className="py-2 pr-4">
                      <Button variant={variant} size="lg">
                        Chẩn đoán
                      </Button>
                    </td>
                    <td className="py-2 pr-4">
                      <div className="flex items-center gap-2">
                        <IconButton
                          label="Sửa"
                          variant={variant}
                          size="icon-sm"
                        >
                          <Pencil aria-hidden />
                        </IconButton>
                        <IconButton label="Sửa" variant={variant}>
                          <Pencil aria-hidden />
                        </IconButton>
                        <IconButton
                          label="Sửa"
                          variant={variant}
                          size="icon-lg"
                        >
                          <Pencil aria-hidden />
                        </IconButton>
                      </div>
                    </td>
                    <td className="py-2">
                      <Button variant={variant} disabled>
                        Lưu
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <Card className="overflow-x-auto">
            <CardTitle level="section">Trạng thái (cỡ M)</CardTitle>
            <table className="w-full min-w-[860px] border-collapse">
              <thead>
                <tr className="text-left type-footnote text-fg-subtlest">
                  <th className="pb-2 font-medium">Kiểu</th>
                  {STATE_COLUMNS.map((c) => (
                    <th key={c.label} className="pb-2 font-medium">
                      {c.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {BUTTON_VARIANTS.map((variant) => (
                  <tr key={variant} className="border-t border-line-subtlest">
                    <td className="py-3 pr-4 type-code text-fg-subtle">
                      {variant}
                    </td>
                    {STATE_COLUMNS.map((c) => (
                      <td key={c.label} className="py-3 pr-4">
                        <Button variant={variant} {...c.props(variant)}>
                          <Plus aria-hidden />
                          Lưu
                        </Button>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <Card className="flex-row flex-wrap items-center gap-3">
            <Button loading>Đang lưu</Button>
            <Button variant="secondary-gray" loading>
              <Camera aria-hidden />
              Chụp ảnh
            </Button>
            <IconButton label="Xoá" variant="text">
              <Trash2 aria-hidden />
            </IconButton>
            <Button variant="link">
              Xem tất cả
              <ArrowRight aria-hidden />
            </Button>
          </Card>
        </Section>

        <Section
          id="layout"
          title="Page header (không có thanh trên)"
          ds="6.5 · DS4-08"
        >
          <Card className="block overflow-hidden p-0 md:p-0">
            {/* DS4-08: không có thanh trên; đổi ngôn ngữ và chuông nằm ở hàng tiêu đề trang. */}
            <div className="grid gap-8 bg-canvas px-6 pt-8 pb-6">
              <PageHeader
                className="mb-0 md:mb-0"
                title="Chi tiết tra cứu"
                description="Màn chi tiết: nút quay lại tròn trắng 40; tiện ích của khung (đổi ngôn ngữ, chuông) ở bên phải."
                backHref="/dev"
                utilities={<LanguageToggle />}
              />
              <PageHeader
                className="mb-0 md:mb-0"
                title="Cây trồng của tôi"
                description="Màn danh sách: một Primary M bên phải, căn giữa theo chiều dọc."
                utilities={<LanguageToggle />}
                actions={
                  <Button>
                    <Plus aria-hidden />
                    Thêm cây
                  </Button>
                }
              />
            </div>
          </Card>
          <p className="m-0 type-body text-fg-subtle">
            Khung thật (sidebar trắng nổi, menu tài khoản ở đáy sidebar):{" "}
            <a className="text-fg-brand" href="/dev/shells/user">
              /dev/shells/user
            </a>
            ,{" "}
            <a className="text-fg-brand" href="/dev/shells/admin">
              /dev/shells/admin
            </a>
            .
          </p>
        </Section>

        <Section id="forms" title="Biểu mẫu" ds="7.2, 7.3, 7.17">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="dc-name" required>
                    Tên gọi
                  </FieldLabel>
                  <Input id="dc-name" placeholder="Ví dụ: Luống cà chua" />
                  <FieldDescription>Tối đa 100 ký tự</FieldDescription>
                </Field>
                <Field invalid>
                  <FieldLabel htmlFor="dc-email">Email (L, lỗi)</FieldLabel>
                  <Input
                    id="dc-email"
                    size="lg"
                    defaultValue="nguoidung@"
                    aria-invalid
                  />
                  <FieldError>Email không hợp lệ</FieldError>
                </Field>
                <Field>
                  <FieldLabel htmlFor="dc-disabled">Vô hiệu</FieldLabel>
                  <Input
                    id="dc-disabled"
                    disabled
                    defaultValue="Không sửa được"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="dc-readonly">Chỉ đọc</FieldLabel>
                  <Input id="dc-readonly" readOnly defaultValue="CROP_TOMATO" />
                </Field>
                <Field>
                  <FieldLabel htmlFor="dc-note">Ghi chú</FieldLabel>
                  <Textarea
                    id="dc-note"
                    value={note}
                    maxLength={255}
                    onChange={(e) => setNote(e.target.value)}
                  />
                  <FieldCounter value={note.length} max={255} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="dc-date">Từ ngày (DateField)</FieldLabel>
                  <DateField
                    id="dc-date"
                    value={date}
                    onValueChange={setDate}
                    max="2026-11-30"
                    className="md:w-48"
                  />
                  <FieldDescription>
                    Giá trị ra ngoài: {date || "(rỗng)"}
                  </FieldDescription>
                </Field>
                <div className="grid gap-4 md:grid-cols-3">
                  <Field>
                    <FieldLabel htmlFor="dc-date-lg">Cỡ L</FieldLabel>
                    <DateField
                      id="dc-date-lg"
                      size="lg"
                      value="2026-11-24"
                      onValueChange={() => undefined}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="dc-date-invalid">
                      Lỗi do trang báo
                    </FieldLabel>
                    <DateField
                      id="dc-date-invalid"
                      invalid
                      value="2026-12-01"
                      onValueChange={() => undefined}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="dc-date-disabled">Vô hiệu</FieldLabel>
                    <DateField
                      id="dc-date-disabled"
                      disabled
                      value="2026-11-24"
                      onValueChange={() => undefined}
                    />
                  </Field>
                </div>
              </FieldGroup>
            </Card>
            <Card>
              <FieldGroup>
                <Field>
                  <FieldLabel>Sắp xếp (ui/select, panel 7.4)</FieldLabel>
                  <Select
                    items={SORT_ITEMS}
                    value={sort}
                    onValueChange={(v) => v && setSort(v)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SORT_ITEMS.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <SelectField
                  id="dc-native"
                  label="Loại cây (select gốc)"
                  value={nativeCrop}
                  options={CROPS.slice(1).map((c) => ({
                    value: String(c.value),
                    label: c.label,
                  }))}
                  onChange={setNativeCrop}
                />
                <SearchField
                  value={search}
                  onChange={setSearch}
                  label="Tìm theo tên bệnh"
                  clearLabel="Xoá nội dung tìm kiếm"
                />
                <div className="grid gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 type-body">
                    <Checkbox defaultChecked /> Đã chọn
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-2 type-body">
                    <Checkbox /> Chưa chọn
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-2 type-body">
                    <Checkbox indeterminate /> Chọn một phần
                  </label>
                  <label className="inline-flex items-center gap-2 type-body text-fg-disabled">
                    <Checkbox disabled /> Vô hiệu
                  </label>
                </div>
                <RadioGroup defaultValue="water">
                  <label className="inline-flex cursor-pointer items-center gap-2 type-body">
                    <RadioGroupItem value="water" /> Tưới nước
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-2 type-body">
                    <RadioGroupItem value="fertilize" /> Bón phân
                  </label>
                </RadioGroup>
                <label className="inline-flex w-fit cursor-pointer items-center gap-2 type-body">
                  <Switch checked={switchOn} onCheckedChange={setSwitchOn} />{" "}
                  Nhắc kiểm tra lại
                </label>
              </FieldGroup>
            </Card>
          </div>
          <ImageDropzone
            onBrowse={() => notify("Mở hộp chọn tệp")}
            onDropFile={() => notify("Đã nhận tệp")}
            title="Kéo ảnh vào đây hoặc"
            browseLabel="Tải ảnh lên"
            secondaryAction={{
              label: "Chụp ảnh",
              icon: <Camera aria-hidden />,
              onClick: () => notify("Mở máy ảnh"),
            }}
          />
        </Section>

        <Section id="overlays" title="Lớp nổi" ds="7.4, 7.5, 7.11">
          <Card className="flex-row flex-wrap items-center gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="tertiary-gray" />}>
                <Ellipsis aria-hidden />
                Dropdown
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>Thao tác</DropdownMenuLabel>
                <DropdownMenuItem>
                  <Pencil aria-hidden />
                  Chỉnh sửa
                </DropdownMenuItem>
                <DropdownMenuItem disabled>
                  <Sprout aria-hidden />
                  Vô hiệu
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
                  <DropdownMenuRadioItem value="newest">
                    Mới nhất
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="oldest">
                    Cũ nhất
                  </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="danger">
                  <Trash2 aria-hidden />
                  Xoá
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <IconButton
              label="Tooltip tối, hiện sau 300 ms"
              variant="tertiary-gray"
            >
              <Bell aria-hidden />
            </IconButton>

            <Popover>
              <PopoverTrigger render={<Button variant="tertiary-gray" />}>
                Popover
              </PopoverTrigger>
              <PopoverContent>
                <PopoverTitle>Độ tin cậy</PopoverTitle>
                <PopoverDescription>
                  Xác suất mô hình gán cho kết quả hạng 1.
                </PopoverDescription>
              </PopoverContent>
            </Popover>

            <Dialog>
              <DialogTrigger render={<Button variant="secondary-gray" />}>
                Modal 520
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Thêm ghi chú</DialogTitle>
                  <DialogDescription>
                    Ghi lại việc đã làm cho cây hôm nay.
                  </DialogDescription>
                </DialogHeader>
                <Field>
                  <FieldLabel htmlFor="dc-modal-note">Nội dung</FieldLabel>
                  <Textarea id="dc-modal-note" />
                </Field>
                <DialogFooter>
                  <DialogClose render={<Button variant="secondary-gray" />}>
                    Huỷ
                  </DialogClose>
                  <Button>Lưu</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <AlertDialog>
              <AlertDialogTrigger
                render={<Button variant="secondary-negative" />}
              >
                Alert dialog 440
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Xoá cây Luống cà chua?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Nhật ký chăm sóc và lịch nhắc của cây sẽ bị xoá.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogClose
                    render={<Button variant="secondary-gray" />}
                  >
                    Huỷ
                  </AlertDialogClose>
                  <AlertDialogClose
                    render={<Button variant="primary-negative" />}
                  >
                    Xoá cây
                  </AlertDialogClose>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <Sheet>
              <SheetTrigger render={<Button variant="secondary-gray" />}>
                Drawer phải 760
              </SheetTrigger>
              <SheetContent side="right">
                <SheetHeader>
                  <SheetTitle>Chi tiết lượt tra cứu</SheetTitle>
                </SheetHeader>
                <SheetDescription>
                  Drawer phải, bo 16 ở cạnh trái, padding 24.
                </SheetDescription>
                <SheetFooter>
                  <Button>Lưu</Button>
                </SheetFooter>
              </SheetContent>
            </Sheet>
          </Card>
        </Section>

        <Section
          id="tags"
          title="Tag, badge, chip, segmented, tabs"
          ds="7.6, 7.7"
        >
          <Card>
            <CardContent>
              <div className="flex flex-wrap items-center gap-2">
                <Tag>Cà chua</Tag>
                <Tag variant="highlight">Đang phổ biến</Tag>
                <span className="inline-flex items-center gap-2 type-body">
                  <Bell aria-hidden className="size-5 text-icon" />
                  <CountBadge count={3} />
                  <CountBadge count={120} />
                </span>
                <span className="inline-flex items-center gap-2 type-body">
                  <Dot /> Có cập nhật mới
                </span>
              </div>
              <div className="grid gap-3">
                <p className="m-0 type-body font-medium text-fg-subtle">
                  Chip lọc 36 (hàng công cụ) và chip lựa chọn 40 (chọn bắt buộc
                  trong form), DS 7.7
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <FilterChip selected={false}>Nghỉ</FilterChip>
                  <FilterChip
                    selected={false}
                    className="border-line-strong bg-item-hover"
                  >
                    Hover (ép)
                  </FilterChip>
                  <FilterChip selected>Đang chọn</FilterChip>
                  <FilterChip selected className="bg-chip-selected-hover">
                    Đang chọn + hover (ép)
                  </FilterChip>
                  <FilterChip selected={false} disabled>
                    Vô hiệu
                  </FilterChip>
                  <FilterChip selected disabled>
                    Đang chọn, vô hiệu
                  </FilterChip>
                  <FilterChip selected={false} count={12}>
                    Có số đếm
                  </FilterChip>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <FilterChip size="choice" selected={false}>
                    Nghỉ
                  </FilterChip>
                  <FilterChip size="choice" selected>
                    Đang chọn
                  </FilterChip>
                  <FilterChip size="choice" selected={false} disabled>
                    Vô hiệu
                  </FilterChip>
                </div>
              </div>
              <FilterChipGroup
                label="Loại cây"
                options={CROPS}
                value={crop}
                onChange={setCrop}
              />
              <FilterChipGroup
                label="Loại cây (chọn bắt buộc)"
                options={CROPS.filter((c) => c.value !== null)}
                value={choice}
                onChange={setChoice}
                size="choice"
              />
              {/* DS2-19: lọc loại cây khi quá 6 lựa chọn */}
              <FilterChipSelect<string>
                label="Lọc theo loại cây"
                allLabel="Tất cả"
                placeholder="Chọn loại cây"
                options={CROPS.filter(
                  (c): c is { value: string; label: string } => c.value !== null
                )}
                value={crop}
                onChange={setCrop}
              />
              <Segmented
                label="Dạng kết quả"
                value={result}
                onChange={setResult}
                options={[
                  { value: "all", label: "Tất cả" },
                  { value: "disease", label: "Phát hiện bệnh" },
                  { value: "healthy", label: "Cây khoẻ mạnh" },
                  { value: "uncertain", label: "Chưa xác định" },
                ]}
              />
              <Segmented
                variant="glass"
                label="Khoảng thời gian"
                value={result}
                onChange={setResult}
                options={[
                  { value: "all", label: "7 ngày" },
                  { value: "disease", label: "30 ngày" },
                  { value: "healthy", label: "90 ngày" },
                  { value: "uncertain", label: "Tuỳ chọn" },
                ]}
              />
              <Tabs defaultValue="overview">
                <TabsList>
                  <TabsTrigger value="overview">Tổng quan</TabsTrigger>
                  <TabsTrigger value="timeline">Dòng thời gian</TabsTrigger>
                  <TabsTrigger value="reminders">Lịch nhắc</TabsTrigger>
                </TabsList>
                <TabsContent
                  value="overview"
                  className="type-body text-fg-subtle"
                >
                  Nội dung tab Tổng quan.
                </TabsContent>
                <TabsContent
                  value="timeline"
                  className="type-body text-fg-subtle"
                >
                  Nội dung tab Dòng thời gian.
                </TabsContent>
                <TabsContent
                  value="reminders"
                  className="type-body text-fg-subtle"
                >
                  Nội dung tab Lịch nhắc.
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </Section>

        <Section
          id="cards"
          title="Card, info row, KPI, bảng"
          ds="7.8, 7.9, 7.10, 7.18"
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardHeading>
                  <CardTitle level="section">Card có header (L2)</CardTitle>
                  <CardDescription>
                    Mô tả type-body text-fg-subtle, cách tiêu đề 4
                  </CardDescription>
                </CardHeading>
                <CardAction>
                  <Button variant="link" size="sm">
                    Xem tất cả
                    <ArrowRight aria-hidden />
                  </Button>
                </CardAction>
              </CardHeader>
              <CardContent>
                <InfoList>
                  <InfoRow label="Loại cây" stacked>
                    Cà chua
                  </InfoRow>
                  <InfoRow label="Ngày trồng" stacked>
                    02/10/2026
                  </InfoRow>
                  <InfoRow label="Tình trạng" stacked>
                    <HealthStatus status="TREATING" />
                  </InfoRow>
                </InfoList>
              </CardContent>
              <CardFooter>
                <Button variant="secondary-gray">Huỷ</Button>
                <Button>Lưu</Button>
              </CardFooter>
            </Card>
            <Card interactive tabIndex={0}>
              <CardTitle level="section">Card bấm được</CardTitle>
              <p className="m-0 type-body text-fg-subtle">
                Nghỉ: shadow-card. Hover: shadow-raised, viền
                border-line-strong.
              </p>
            </Card>
            <Card selected>
              <CardTitle level="section">Card đang chọn</CardTitle>
              <p className="m-0 type-body text-fg-subtle">
                Viền border-selected, nền brand-subtlest.
              </p>
            </Card>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Card>
              <CardBand
                tone="danger"
                icon={<CircleAlert aria-hidden />}
                aside="Kết quả chẩn đoán"
              >
                Phát hiện bệnh
              </CardBand>
              <p className="m-0 type-body text-fg-subtle">Có khả năng là</p>
              <p className="m-0 type-h2 font-semibold text-fg">
                Cháy lá lớn trên ngô
              </p>
              <p className="m-0 type-body-lg text-fg">
                Card nổi bật kiểu A: dải đầu theo tone (DS 7.8).
              </p>
            </Card>
            <Card highlight="ring" className="min-w-0">
              <CardTitle level="section">Loại cây</CardTitle>
              <CardDescription>
                Card nổi bật kiểu B: viền nhấn + vòng nhạt.
              </CardDescription>
              <FilterChipGroup
                label="Loại cây"
                options={CROPS.filter((c) => c.value !== null)}
                value={null}
                onChange={() => undefined}
                size="choice"
              />
            </Card>
            <Card>
              <CardBand
                tone="success"
                icon={<CircleCheck aria-hidden />}
                aside="Kết quả chẩn đoán"
              >
                Cây khoẻ mạnh
              </CardBand>
              <p className="m-0 type-h2 font-semibold text-fg">Cây khoẻ mạnh</p>
            </Card>
            <Card>
              <CardBand
                tone="warning"
                icon={<CircleHelp aria-hidden />}
                aside="Kết quả chẩn đoán"
              >
                Chưa xác định
              </CardBand>
              <CardTitle level="subsection">
                Thông tin lượt tra cứu (info row 7.9)
              </CardTitle>
              <InfoList>
                <InfoRow label="Loại cây">Ngô</InfoRow>
                <InfoRow label="Thời gian tra cứu">30/11/2026 20:59</InfoRow>
                <InfoRow label="Nhóm tác nhân">Nấm</InfoRow>
              </InfoList>
            </Card>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <Card className="md:col-span-2">
              <Kpi label="Tổng lượt chẩn đoán" value="1.550" unit="lượt" />
            </Card>
            <Card>
              <Kpi
                label="Người dùng"
                value="42"
                unit="người"
                trend={
                  <StatusTag tone="success" icon={<TrendingUp aria-hidden />}>
                    +12% so với kỳ trước
                  </StatusTag>
                }
              />
            </Card>
            <Card>
              <Kpi
                label="Bệnh công khai"
                value="18"
                unit="bệnh"
                trend={
                  <StatusTag tone="danger" icon={<TrendingDown aria-hidden />}>
                    -4% so với kỳ trước
                  </StatusTag>
                }
              />
            </Card>
          </div>
          <Card>
            <LineChart
              className="h-60"
              label="Lượt chẩn đoán theo ngày"
              points={[3, 5, 4, 8, 6, 9, 12, 7, 10, 14].map((value, i) => ({
                key: `0${i + 1}/12`.slice(-5),
                value,
              }))}
              formatKey={(k) => k}
              formatShortKey={(k) => k}
              formatValue={(v) => `${v} lượt`}
              formatAxis={(v) => String(v)}
              columns={["Ngày", "Lượt"]}
            />
          </Card>
          <Table>
            <TableCaption>Bảng mẫu</TableCaption>
            {/* Căn cột khai báo một lần cho header và ô (DS 7.10, DS2-27). */}
            <TableHeader>
              <TableColumnHeads columns={DEMO_COLUMNS.list} />
            </TableHeader>
            <TableBody>
              {ROWS.map((row, i) => (
                <TableRow
                  key={row.name}
                  media
                  clickable
                  data-state={i === 1 ? "selected" : undefined}
                >
                  <TableCell align={DEMO_COLUMNS.byKey.result.align}>
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid size-12 shrink-0 place-items-center rounded-md bg-surface-sunken text-icon-subtle">
                        <Leaf aria-hidden className="size-5" />
                      </span>
                      <span className="grid min-w-0">
                        <span className="truncate type-title text-fg">
                          {row.name}
                        </span>
                        <span className="type-body text-fg-subtlest">
                          {row.crop}
                        </span>
                      </span>
                    </div>
                  </TableCell>
                  <TableCell align={DEMO_COLUMNS.byKey.status.align}>
                    <StatusTag tone={row.tone}>{row.status}</StatusTag>
                  </TableCell>
                  <TableCell
                    align={DEMO_COLUMNS.byKey.time.align}
                    className="whitespace-nowrap"
                  >
                    {row.time}
                  </TableCell>
                  <TableCell
                    align={DEMO_COLUMNS.byKey.confidence.align}
                    className="type-title font-semibold tabular-nums"
                  >
                    {row.pct}%
                  </TableCell>
                  <TableCell align={DEMO_COLUMNS.byKey.actions.align}>
                    <IconButton
                      label={`Xoá lần tra cứu: ${row.name}`}
                      size="icon-sm"
                    >
                      <Trash2 aria-hidden />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Pagination
            page={page}
            pageSize={10}
            total={86}
            onChange={setPage}
            labels={{
              nav: "Phân trang",
              prev: "Trang trước",
              next: "Trang sau",
            }}
            summary={`Hiển thị ${(page - 1) * 10 + 1}–${Math.min(page * 10, 86)} trên 86`}
          />
        </Section>

        <Section
          id="feedback"
          title="Alert, toast, trạng thái, loading"
          ds="7.12–7.16"
        >
          <div className="grid gap-3">
            <Alert tone="success" title="Đã lưu">
              Kết quả đã được lưu vào cây Luống cà chua.
            </Alert>
            <Alert tone="warning" title="Ảnh hơi tối">
              Chụp ở nơi đủ sáng để kết quả chính xác hơn.
            </Alert>
            <Alert
              tone="danger"
              title="Không tải được dữ liệu"
              onClose={() => undefined}
            >
              Kiểm tra mạng và thử lại.
            </Alert>
            <Alert tone="info" compact>
              Alert gọn một dòng, cao 40.
            </Alert>
          </div>
          <Card className="flex-row flex-wrap items-center gap-2">
            {(["success", "warning", "danger", "info"] as ToastTone[]).map(
              (tone) => (
                <Button
                  key={tone}
                  variant="tertiary-gray"
                  onClick={() => notify(`Toast ${tone}`, { tone })}
                >
                  Toast {tone}
                </Button>
              )
            )}
            <Button
              variant="tertiary-gray"
              onClick={() => notify("Đã lưu ghi chú")}
            >
              Toast trung tính
            </Button>
            <Button
              variant="tertiary-gray"
              onClick={() =>
                notify("Đã xoá 2 lần tra cứu", {
                  action: {
                    label: "Hoàn tác",
                    onClick: () => notify("Đã khôi phục 2 lần tra cứu"),
                  },
                })
              }
            >
              Toast có nút (5 giây)
            </Button>
          </Card>
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <EmptyState
                illustration="plants-empty"
                icon={Sprout}
                message="Bạn chưa thêm cây nào"
                action={{ label: "Thêm cây", onClick: () => undefined }}
                secondaryAction={{
                  label: "Chẩn đoán ngay",
                  onClick: () => undefined,
                }}
              />
            </Card>
            <Card>
              <EmptyState
                icon={Sprout}
                message="Cỡ nhỏ: icon trong ô tròn 56"
                size="sm"
              />
            </Card>
          </div>
          <ErrorState
            message="Không kết nối được máy chủ. Kiểm tra mạng và thử lại."
            onRetry={() => undefined}
          />
          <Card>
            <CardTitle level="section">
              Icon trạng thái (DS 5.2, DS4-07)
            </CardTitle>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
              {ILLUSTRATIONS.map((name) => (
                <EmptyState
                  key={name}
                  illustration={name}
                  message={name}
                  size="sm"
                  className="p-0"
                />
              ))}
            </div>
          </Card>
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <div className="flex items-center gap-4">
                <Spinner size={16} />
                <Spinner size={20} />
                <Spinner size={32} />
                <Spinner size={48} />
              </div>
              <Progress label="Đang tải ảnh lên" value={64} />
              <Progress label="Đang phân tích" />
              <div className="grid gap-2">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-24 rounded-xl" />
              </div>
            </Card>
            <Card>
              <p className="m-0 type-body text-fg-subtle">Độ tin cậy</p>
              <ConfidenceMeter value={0.92} label="Độ tin cậy" />
              <ConfidenceMeter value={0.41} label="Độ tin cậy" size="sm" />
            </Card>
          </div>
        </Section>
      </div>
    </main>
  )
}
