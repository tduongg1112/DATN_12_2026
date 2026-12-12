"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  ArrowRight,
  ChartColumn,
  ChevronRight,
  Minus,
  TrendingDown,
  TrendingUp,
} from "lucide-react"

import { BarChart } from "@/components/ds/bar-chart"
import { DonutChart, type DonutSegment } from "@/components/ds/donut-chart"
import { LineChart } from "@/components/ds/line-chart"
import { PageHeader } from "@/components/ds/page-header"
import { EmptyState, ErrorState } from "@/components/ds/states"
import { StatusTag, Tag } from "@/components/ds/status-tag"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardHeading,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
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
import { useApiRequest } from "@/hooks/use-api-request"
import { dashboardApi } from "@/lib/api/dashboard"
import {
  formatDateKey,
  formatDay,
  localTimeZone,
  rangeBounds,
  readRange,
  toDateInput,
  type DashboardRange,
} from "@/lib/dashboard/range"
import { DASHBOARD_TEXT, type DashboardText } from "@/lib/dashboard/text"
import { RESULT_STATUS_DISPLAY } from "@/lib/diagnosis/text"
import {
  formatCount,
  formatDecimal,
  formatRate,
  useDocumentTitle,
  useLocale,
  useText,
  type Localized,
} from "@/lib/i18n"
import { dashboardDiagnosesHref, dashboardHref } from "@/lib/navigation"
import type { DashboardOverview } from "@/lib/types/dashboard"
import type { ResultType } from "@/lib/types/diagnosis"
import { cn } from "@/lib/utils"

import { CustomRangeFields, RangeSegmented } from "./range-bar"

const RESULT_COLORS: Record<ResultType, DonutSegment["color"]> = {
  DISEASE: "chart-1",
  HEALTHY: "chart-2",
  UNCERTAIN: "chart-3",
}
const RESULT_ORDER: ResultType[] = ["DISEASE", "HEALTHY", "UNCERTAIN"]

/** Icon dự phòng của trạng thái rỗng (DS 7.14) khi tắt minh hoạ; dùng chung S1, S2. */
export const DASHBOARD_EMPTY_ICON = ChartColumn

/**
 * Lưới thẻ dưới hàng KPI (v4, Figma D1, MA1): từ 1024 ba cột 1 : 1,22 : 1 (D1 328 / 400 / 328),
 * biểu đồ đường chiếm hai cột đầu nên các cột thẳng nhau từ trên xuống; 768–1023 hai cột; dưới
 * 768 một cột. Cách nhau 24 (mobile 20), như khoảng cách giữa các khối của trang (DS4-09).
 */
const GAP_CLASS = "gap-5 md:gap-6"
const GRID_CLASS = cn(
  "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.22fr)_minmax(0,1fr)]",
  GAP_CLASS
)
/** Card chiếm hai cột (biểu đồ đường) và card rộng hết lưới (số bệnh công khai). */
const SPAN_TWO = "md:col-span-2"
const SPAN_ALL = "md:col-span-2 lg:col-span-3"
/** Biểu đồ đường: cao 200 (mobile), 240 (từ 768). */
const CHART_HEIGHT = "h-50 md:h-60"

/**
 * S1 Dashboard (UC07; US-01, US-02; BR-01, 02, 04 → 06, 08, 09; design_system/screens/
 * dashboard.md bản 2.1). Khoảng thời gian nằm trên URL (`?range=` hoặc `?from=&to=`) để quay
 * lại từ S2 vẫn giữ. Đổi khoảng thì tải lại mọi chỉ số cùng lúc (một lần gọi S1, TD-35). Page
 * header vẽ ở đây vì mô tả và `Segmented` theo URL. Đọc `useSearchParams` nên trang phải bọc
 * `<Suspense>`.
 */
export function DashboardView() {
  const T = useText(DASHBOARD_TEXT)
  useDocumentTitle(T.PAGE_TITLE)
  const router = useRouter()
  const searchParams = useSearchParams()
  // Mốc "hiện tại" cố định theo lần mở trang, để khoá yêu cầu không đổi giữa các lần render.
  const [now] = React.useState(() => new Date())
  const [tz] = React.useState(localTimeZone)
  const range = readRange(searchParams, now)
  const bounds = rangeBounds(range, now)

  const overview = useApiRequest(
    `dashboard|${bounds.from}|${bounds.to}|${tz}`,
    (signal) =>
      dashboardApi.overview({ from: bounds.from, to: bounds.to }, tz, signal)
  )
  const reloading = overview.loading && overview.data !== undefined

  function changeRange(next: DashboardRange) {
    router.replace(dashboardHref(next), { scroll: false })
  }

  let content: React.ReactNode
  if (overview.error) {
    content = (
      <Card>
        <ErrorState
          message={overview.error.message}
          onRetry={overview.reload}
        />
      </Card>
    )
  } else if (!overview.data) {
    content = <DashboardSkeleton />
  } else {
    content = (
      <div
        aria-busy={reloading}
        className={cn(
          "grid grid-cols-1 transition-opacity duration-[var(--dur-base)] ease-standard",
          GAP_CLASS,
          reloading && "opacity-60"
        )}
      >
        <DashboardContent data={overview.data} range={range} />
      </div>
    )
  }

  return (
    <>
      <DashboardHeader
        description={T.RANGE_SUMMARY(
          formatDay(bounds.firstDay),
          formatDay(bounds.lastDay)
        )}
        actions={
          <RangeSegmented
            range={range}
            bounds={bounds}
            onChange={changeRange}
            disabled={overview.loading}
          />
        }
      />
      <div className={cn("grid grid-cols-1", GAP_CLASS)}>
        {range.kind === "custom" && (
          <CustomRangeFields
            bounds={bounds}
            today={toDateInput(now)}
            onChange={changeRange}
            disabled={overview.loading}
          />
        )}
        {content}
      </div>
    </>
  )
}

/**
 * Page header của S1 (DS 6.5, P8; v4 Figma D1): tiêu đề L1 "Dashboard", mô tả "Từ dd/MM/yyyy
 * đến dd/MM/yyyy", `Segmented` khoảng thời gian (tấm kính cao 40) bên phải, trước nút đổi ngôn
 * ngữ và chuông của khung. Khung chờ của trang chỉ vẽ tiêu đề.
 */
export function DashboardHeader({
  description,
  actions,
}: {
  description?: string
  actions?: React.ReactNode
}) {
  const T = useText(DASHBOARD_TEXT)
  return (
    <PageHeader
      title={T.PAGE_TITLE}
      description={description}
      actions={actions}
    />
  )
}

/**
 * Nội dung S1 (v4, Figma D1, MA1): hàng KPI rồi một lưới thẻ sáng bo 24. Thứ tự đọc giữ như cũ:
 * số lượt, tỷ lệ dạng kết quả, loại cây, bệnh nhiều nhất, chất lượng mô hình, số bệnh công khai.
 * Tiêu đề thẻ là `h2` cỡ `type-subsection` (D1: thẻ trong lưới, 18/24).
 */
function DashboardContent({
  data,
  range,
}: {
  data: DashboardOverview
  range: DashboardRange
}) {
  const T = useText(DASHBOARD_TEXT)
  const resultStatus = useText(RESULT_STATUS_DISPLAY)
  const locale = useLocale()
  const empty = data.diagnoses.total === 0
  return (
    <>
      <KpiRow data={data} />
      <div className={GRID_CLASS}>
        <Card className={cn("min-w-0", SPAN_TWO)}>
          <SectionHeader
            title={T.DIAGNOSES}
            action={
              !empty && (
                <SeeLink href={dashboardDiagnosesHref(range)}>
                  {T.SEE_DETAILS}
                </SeeLink>
              )
            }
          />
          {empty ? (
            <EmptyChart />
          ) : (
            <LineChart
              points={data.diagnoses.daily.map((d) => ({
                key: d.date,
                value: d.count,
              }))}
              label={T.DIAGNOSES}
              formatKey={(key) => formatDateKey(key)}
              formatShortKey={(key) => formatDateKey(key, true)}
              formatValue={T.COUNT_UNIT}
              formatAxis={(n) => formatCount(n, locale)}
              columns={[T.DAY, T.COUNT]}
              className={CHART_HEIGHT}
            />
          )}
        </Card>
        <Card className="min-w-0">
          <SectionHeader title={T.RESULT_RATIO} />
          {empty ? (
            <EmptyChart />
          ) : (
            <DonutChart
              total={data.diagnoses.total}
              unit={T.UNIT(data.diagnoses.total)}
              label={T.RESULT_RATIO}
              formatCount={(n) => formatCount(n, locale)}
              formatShare={(share) => formatRate(share, 1, locale)}
              columns={[T.COL_RESULT, T.COUNT, T.SHARE]}
              segments={RESULT_ORDER.map((type) => ({
                key: type,
                label: resultStatus[type].label,
                value: data.diagnoses.byResult[type],
                color: RESULT_COLORS[type],
                href: dashboardDiagnosesHref(range, { resultType: type }),
              }))}
            />
          )}
        </Card>
        <CropCard data={data} range={range} />
        <TopDiseasesCard data={data} range={range} />
        <ModelCard data={data} range={range} />
        <PublishedCard data={data} />
      </div>
    </>
  )
}

/**
 * Hàng KPI (DS 7.18 bản v4, Figma D1, MA1): 4 thẻ cao bằng nhau; từ 1024 một hàng 4 cột, nhỏ hơn
 * 2 × 2, cách 24 (mobile 20). Thẻ đầu (số lượt chẩn đoán, chỉ số chính) là thẻ nền Moss, số Sprout
 * (DS4-05); ba thẻ còn lại sáng.
 */
function KpiRow({ data }: { data: DashboardOverview }) {
  const T = useText(DASHBOARD_TEXT)
  const locale = useLocale()
  const { newUsers, activeUsers } = data.users
  const avg = data.model.avgConfidence
  return (
    <div className={cn("grid grid-cols-2 lg:grid-cols-4", GAP_CLASS)}>
      <KpiCard
        inverse
        label={T.DIAGNOSES}
        value={formatCount(data.diagnoses.total, locale)}
        unit={T.UNIT(data.diagnoses.total)}
      />
      <KpiCard
        label={T.NEW_USERS}
        value={formatCount(newUsers.current, locale)}
        trend={
          newUsers.changePercent === null ? undefined : (
            <Trend percent={newUsers.changePercent} />
          )
        }
      />
      <KpiCard
        label={T.ACTIVE_USERS}
        value={formatCount(activeUsers, locale)}
      />
      <KpiCard
        featured
        label={T.AVG_CONFIDENCE}
        value={avg === null ? T.NO_VALUE : formatDecimal(avg * 100, 1, locale)}
        unit={avg === null ? undefined : "%"}
      />
    </div>
  )
}

/**
 * Một thẻ KPI (Figma D1): nhãn `type-label` (viết hoa 12), số `type-kpi` (44, nét 400) kèm đơn vị
 * `type-body-sm` căn đáy, tag so kỳ trước bên dưới. `inverse`: thẻ nền Moss, nhãn và đơn vị
 * `text-fg-inverse-subtle`, số `text-highlight` (Sprout). Dưới 384 số còn `type-h2` để thẻ hai
 * cột không tràn.
 */
function KpiCard({
  label,
  value,
  unit,
  trend,
  inverse = false,
  featured = false,
}: {
  label: string
  value: string
  unit?: string
  trend?: React.ReactNode
  inverse?: boolean
  featured?: boolean
}) {
  return (
    <Card
      tone={inverse ? "inverse" : undefined}
      highlight={featured ? "brand" : undefined}
      className={cn("min-w-0 justify-between gap-4", inverse && "wash-leaf")}
    >
      <p
        className={cn(
          "relative z-10 m-0 type-body-sm font-medium",
          inverse
            ? "text-fg-inverse-subtle"
            : featured
              ? "text-fg-brand"
              : "text-fg-subtle"
        )}
      >
        {label}
      </p>
      <div className="relative z-10 grid gap-2">
        <p className="m-0 flex min-w-0 flex-wrap items-baseline gap-x-2">
          <span
            className={cn(
              "min-w-0 type-kpi [overflow-wrap:anywhere] max-[24rem]:type-h2 max-[24rem]:font-normal md:type-figure",
              inverse ? "text-highlight" : "text-fg-strong"
            )}
          >
            {value}
          </span>
          {unit && (
            <span
              className={cn(
                "type-body md:type-subsection md:font-normal",
                inverse
                  ? "text-fg-inverse-subtle"
                  : featured
                    ? "text-fg-brand"
                    : "text-fg-subtlest"
              )}
            >
              {unit}
            </span>
          )}
        </p>
        {trend && <div className="min-w-0">{trend}</div>}
      </div>
    </Card>
  )
}

/** So với kỳ trước: tăng `success`, giảm `danger`, bằng `neutral` (OQ-65). Cho phép xuống dòng trên cột KPI hẹp ở mobile (< 640) để không tràn và không cắt chữ. */
function Trend({ percent }: { percent: number }) {
  const T = useText(DASHBOARD_TEXT)
  const locale = useLocale()
  const wrap =
    "max-sm:h-auto max-sm:min-h-6 max-sm:py-0.5 max-sm:whitespace-normal [&>span:last-child]:max-sm:whitespace-normal"
  if (percent > 0) {
    return (
      <StatusTag
        tone="success"
        icon={<TrendingUp aria-hidden />}
        className={wrap}
      >
        {T.TREND_UP(formatDecimal(percent, 1, locale))}
      </StatusTag>
    )
  }
  if (percent < 0) {
    return (
      <StatusTag
        tone="danger"
        icon={<TrendingDown aria-hidden />}
        className={wrap}
      >
        {T.TREND_DOWN(formatDecimal(-percent, 1, locale))}
      </StatusTag>
    )
  }
  return (
    <StatusTag tone="neutral" icon={<Minus aria-hidden />} className={wrap}>
      {T.TREND_SAME(formatDecimal(0, 1, locale))}
    </StatusTag>
  )
}

function SectionHeader({
  title,
  description,
  action,
  className,
}: {
  title: string
  description?: string
  action?: React.ReactNode
  className?: string
}) {
  // Không đủ chỗ: link xuống dòng dưới tiêu đề, căn trái; tiêu đề không bị bẻ dòng.
  // `flex-[1_1_auto]` thay `flex-1` để hàng biết xuống dòng. Link cao hơn tiêu đề nên căn giữa
  // theo chiều dọc (D1).
  return (
    <CardHeader className={cn("flex-wrap items-center gap-y-1", className)}>
      <CardHeading className="flex-[1_1_auto]">
        <CardTitle level="subsection">{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeading>
      {action && <CardAction className="max-md:ml-0">{action}</CardAction>}
    </CardHeader>
  )
}

/**
 * Link ở header thẻ kèm `ArrowRight` 16 (DS 7.8): nút link cỡ S, lấn trên dưới 4 để hàng tiêu đề
 * các thẻ cạnh nhau cao bằng nhau (Figma D1); vùng chạm 44 trên mobile do `Button` lo.
 */
function SeeLink({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  return (
    <Button
      variant="link"
      size="sm"
      nativeButton={false}
      render={<Link href={href} />}
      className="-my-1 max-w-full type-body-sm"
    >
      <span className="truncate">{children}</span>
      <ArrowRight className="size-4" aria-hidden />
    </Button>
  )
}

/**
 * BR-06: khoảng không có lượt nào thì thay biểu đồ bằng minh hoạ nhỏ. `message` khác chỉ dùng
 * cho card bệnh nhiều nhất khi khoảng có lượt nhưng không có lượt "Phát hiện bệnh".
 */
function EmptyChart({ message }: { message?: string }) {
  const T = useText(DASHBOARD_TEXT)
  return (
    <EmptyState
      illustration="dashboard-empty"
      icon={DASHBOARD_EMPTY_ICON}
      size="sm"
      message={message ?? T.EMPTY}
    />
  )
}

/**
 * Phân bố theo loại cây (Bảng 4.12): cột đang chọn mặc định là cột cao nhất. Link "Xem các lượt
 * của {loại cây}" nằm dưới biểu đồ, căn trái (Figma D1, MA1; bản 2.1 ở header card).
 */
function CropCard({
  data,
  range,
}: {
  data: DashboardOverview
  range: DashboardRange
}) {
  const T = useText(DASHBOARD_TEXT)
  const locale = useLocale()
  const bars = data.diagnoses.byCrop.map((b) => ({
    key: b.crop.id,
    label: b.crop.name,
    value: b.count,
  }))
  const highest = bars.reduce<(typeof bars)[number] | null>(
    (best, b) => (best === null || b.value > best.value ? b : best),
    null
  )
  // Chọn lại cột cao nhất khi dữ liệu đổi (khoảng khác).
  const dataKey = data.range.from + data.range.to
  const [pick, setPick] = React.useState<{ key: string; crop: number } | null>(
    null
  )
  const selectedId =
    pick?.key === dataKey && bars.some((b) => b.key === pick.crop)
      ? pick.crop
      : (highest?.key ?? null)
  const selected = bars.find((b) => b.key === selectedId) ?? null
  const empty = data.diagnoses.total === 0

  return (
    <Card className="min-w-0">
      <SectionHeader title={T.BY_CROP} />
      {empty ? (
        <EmptyChart />
      ) : (
        <BarChart
          bars={bars}
          selected={selectedId}
          onSelect={(crop) => setPick({ key: dataKey, crop: Number(crop) })}
          label={T.BY_CROP}
          formatValue={T.COUNT_UNIT}
          formatNumber={(n) => formatCount(n, locale)}
          columns={[T.CROP, T.COUNT]}
        />
      )}
      {!empty && selected && selected.value > 0 && (
        // Nút link lấn trái 8 (`px-2` của nút) để chữ thẳng mép nội dung card.
        <div className="-ms-2 mt-auto flex min-w-0">
          <SeeLink
            href={dashboardDiagnosesHref(range, { cropId: selected.key })}
          >
            {T.CROP_DIAGNOSES(selected.label)}
          </SeeLink>
        </div>
      )}
    </Card>
  )
}

/**
 * Thẻ "Chất lượng mô hình" [AI]: tỷ lệ "Chưa xác định", thời gian phản hồi, phiên bản, các dòng
 * chia bằng vạch mảnh. Từ 768 (Figma D1) nhãn `type-body-sm` nằm trên số `type-h2` nét 400; dưới
 * 768 (Figma MA1) nhãn trái, số phải `type-body font-medium`. Phiên bản là tag chữ mono.
 */
function ModelCard({
  data,
  range,
}: {
  data: DashboardOverview
  range: DashboardRange
}) {
  const T = useText(DASHBOARD_TEXT)
  const locale = useLocale()
  const { uncertainRate, avgResponseMs, modelVersion } = data.model
  return (
    <Card className="min-w-0">
      <SectionHeader title={T.MODEL_QUALITY} />
      <dl className="m-0 grid grid-cols-1 divide-y divide-line-subtlest">
        <MetricRow label={T.UNCERTAIN_RATE}>
          {uncertainRate === null ? (
            T.NO_VALUE
          ) : (
            <Link
              href={dashboardDiagnosesHref(range, { resultType: "UNCERTAIN" })}
              className="rounded-sm text-fg-brand type-num underline underline-offset-4 outline-none hover:text-fg-brand-hover focus-visible:ring-focus-brand md:no-underline md:hover:underline"
            >
              {formatRate(uncertainRate, 1, locale)}
            </Link>
          )}
        </MetricRow>
        <MetricRow label={T.AVG_RESPONSE}>
          {avgResponseMs === null ? (
            T.NO_VALUE
          ) : (
            <span>
              <span className="type-num">
                {formatDecimal(avgResponseMs / 1000, 1, locale)}
              </span>{" "}
              <span className="type-body-sm font-normal text-fg-subtle">
                {T.SECONDS}
              </span>
            </span>
          )}
        </MetricRow>
        <MetricRow label={T.MODEL_VERSION}>
          {modelVersion === null ? (
            T.NO_VALUE
          ) : (
            <Tag className="max-w-full font-mono">
              <span className="truncate">{modelVersion}</span>
            </Tag>
          )}
        </MetricRow>
      </dl>
    </Card>
  )
}

/** Một dòng số liệu của thẻ "Chất lượng mô hình" (xem `ModelCard`). */
function MetricRow({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-4 py-3 first:pt-0 last:pb-0 md:grid md:grid-cols-1 md:justify-items-start md:gap-1">
      <dt className="min-w-0 flex-1 type-body-sm text-fg-subtle">{label}</dt>
      <dd className="m-0 flex max-w-[60%] min-w-0 justify-end text-right type-body font-medium text-fg md:max-w-full md:justify-start md:text-left md:type-h2 md:font-normal">
        {children}
      </dd>
    </div>
  )
}

const FLUSH_CARD = "min-w-0 gap-0 overflow-hidden p-0 md:p-0"

/**
 * Cột bảng "Bệnh phát hiện nhiều nhất" (DS 7.10 bản 2.1, DS2-27; tiêu đề ẩn "Hạng", P8). Từ
 * v3, giữ ở v4 (Figma D1): loại cây thành dòng phụ dưới tên bệnh thay cho cột riêng, vì thẻ chỉ
 * chiếm một phần ba hàng.
 */
function topColumns(T: DashboardText) {
  return defineTableColumns([
    {
      key: "rank",
      header: T.RANK,
      align: "center",
      srOnlyHeader: true,
      className: "w-12",
    },
    { key: "name", header: T.DISEASE_NAME, align: "left" },
    { key: "count", header: T.COUNT, align: "right", className: "w-24" },
  ])
}
const TOP_COLUMNS: Localized<ReturnType<typeof topColumns>> = {
  vi: topColumns(DASHBOARD_TEXT.vi),
  en: topColumns(DASHBOARD_TEXT.en),
}

/** Header của card có bảng sát mép: giữ padding card ở trên và hai bên. */
const FLUSH_HEADER = "px-(--space-card) pt-(--space-card) pb-4"

/** Bảng xếp hạng tối đa 5 bệnh (từ 768); mobile là danh sách (DS 7.10, Figma MA1). */
function TopDiseasesCard({
  data,
  range,
}: {
  data: DashboardOverview
  range: DashboardRange
}) {
  const T = useText(DASHBOARD_TEXT)
  const locale = useLocale()
  const columns = useText(TOP_COLUMNS)
  const TOP = columns.byKey
  const rows = data.diagnoses.topDiseases
  const rank = (i: number) => String(i + 1).padStart(2, "0")
  const href = (id: number) =>
    dashboardDiagnosesHref(range, { diseaseId: id, resultType: "DISEASE" })

  return (
    <Card className={FLUSH_CARD}>
      <SectionHeader title={T.TOP_DISEASES} className={FLUSH_HEADER} />
      {rows.length === 0 ? (
        <div className="px-(--space-card) pb-(--space-card)">
          <EmptyChart
            message={data.diagnoses.total === 0 ? T.EMPTY : T.NO_DISEASE}
          />
        </div>
      ) : (
        <>
          <div className="hidden md:block">
            <Table framed={false}>
              <TableCaption>{T.TOP_DISEASES}</TableCaption>
              <TableHeader>
                <TableColumnHeads columns={columns.list} />
              </TableHeader>
              <TableBody>
                {rows.map((row, i) => (
                  <TableRow
                    key={row.disease.id}
                    clickable
                    className="relative has-[a:focus-visible]:bg-item-hover has-[a:focus-visible]:shadow-[inset_0_0_0_2px_var(--border-focus)]"
                  >
                    <TableCell
                      align={TOP.rank.align}
                      className="text-fg-subtlest type-num"
                    >
                      {rank(i)}
                    </TableCell>
                    <TableCell
                      align={TOP.name.align}
                      className="w-full max-w-0 py-2"
                    >
                      <Link
                        href={href(row.disease.id)}
                        className="block type-body font-medium text-fg outline-none after:absolute after:inset-0 after:content-['']"
                      >
                        {row.disease.name}
                      </Link>
                      <span className="block type-body-sm text-fg-subtlest">
                        {row.crop.name}
                      </span>
                    </TableCell>
                    <TableCell
                      align={TOP.count.align}
                      className="font-medium type-num"
                    >
                      <span className="inline-flex items-center justify-end gap-1.5">
                        {formatCount(row.count, locale)}
                        <ChevronRight
                          aria-hidden
                          className="size-4 shrink-0 text-icon-subtle"
                        />
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <ol className="m-0 grid list-none divide-y divide-line-subtlest border-t border-line-subtlest p-0 md:hidden">
            {rows.map((row, i) => (
              <li key={row.disease.id} className="relative">
                <Link
                  href={href(row.disease.id)}
                  className="flex min-h-14 items-center gap-3 px-(--space-card) py-3 outline-none hover:bg-item-hover focus-visible:bg-item-hover focus-visible:shadow-[inset_0_0_0_2px_var(--border-focus)]"
                >
                  <span className="w-6 shrink-0 text-fg-subtlest type-num">
                    {rank(i)}
                  </span>
                  <span className="grid min-w-0 flex-1 grid-cols-1">
                    <span className="type-body font-medium text-fg">
                      {row.disease.name}
                    </span>
                    <span className="type-body-sm text-fg-subtlest">
                      {row.crop.name}
                    </span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1.5 type-body font-medium text-fg">
                    <span className="type-num">
                      {formatCount(row.count, locale)}
                    </span>{" "}
                    <span className="font-normal text-fg-subtlest">
                      {T.UNIT(row.count)}
                    </span>
                    <ChevronRight
                      aria-hidden
                      className="size-4 shrink-0 text-icon-subtle"
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </>
      )}
    </Card>
  )
}

/**
 * Số bệnh đang công khai theo loại cây, theo danh mục hiện tại (không theo khoảng, OQ-63). v4
 * (Figma D1, MA1): thẻ rộng hết lưới, mỗi loại cây một ô chìm bo 20 (tên trên, số `type-section`
 * nét 400 dưới) và ô "Tổng" viền mảnh nền trắng cuối; 8 ô một hàng từ 1024, 4 ô từ 640, 2 ô dưới
 * 640, cách nhau 12.
 */
function PublishedCard({ data }: { data: DashboardOverview }) {
  const T = useText(DASHBOARD_TEXT)
  const locale = useLocale()
  const cell = "grid min-w-0 content-start gap-1 rounded-lg px-4 py-3"
  return (
    <Card className={cn("min-w-0", SPAN_ALL)}>
      <SectionHeader title={T.PUBLISHED} description={T.PUBLISHED_NOTE} />
      <dl className="m-0 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {data.content.publishedByCrop.map((row) => (
          <div key={row.crop.id} className={cn(cell, "bg-surface-sunken")}>
            <dt className="type-body-sm [overflow-wrap:anywhere] text-fg-subtle">
              {row.crop.name}
            </dt>
            <dd className="m-0 type-section font-normal text-fg-strong type-num">
              {formatCount(row.count, locale)}
            </dd>
          </div>
        ))}
        <div className={cn(cell, "border border-line-subtle bg-white/70")}>
          <dt className="type-body-sm font-medium text-fg">{T.TOTAL}</dt>
          <dd className="m-0 type-section font-normal text-fg-strong type-num">
            {formatCount(data.content.publishedTotal, locale)}
          </dd>
        </div>
      </dl>
    </Card>
  )
}

/** Khung chờ đúng hình (DS 7.15): hàng KPI rồi lưới thẻ như S1 (D1). */
export function DashboardSkeleton() {
  const T = useText(DASHBOARD_TEXT)
  const block = (className?: string) => (
    <Card className={cn("min-w-0", className)}>
      <Skeleton className="h-6 w-40" />
      <Skeleton className={cn("w-full rounded-md", CHART_HEIGHT)} />
    </Card>
  )
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("grid grid-cols-1", GAP_CLASS)}
    >
      <span className="sr-only">{T.LOADING}</span>
      <div
        className={cn("grid grid-cols-2 lg:grid-cols-4", GAP_CLASS)}
        aria-hidden
      >
        {[0, 1, 2, 3].map((i) => (
          <Card key={i} className="min-w-0 gap-2.5">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-11 w-1/2" />
          </Card>
        ))}
      </div>
      <div className={GRID_CLASS} aria-hidden>
        {block(SPAN_TWO)}
        {block()}
        {block()}
        {block()}
        {block()}
        <Card className={cn("min-w-0", SPAN_ALL)}>
          <Skeleton className="h-6 w-56" />
          <Skeleton className="h-16 w-full rounded-lg" />
        </Card>
      </div>
    </div>
  )
}
