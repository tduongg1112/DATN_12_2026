"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { ArrowRight, ChartColumn } from "lucide-react"

import { BarChart } from "@/components/ds/bar-chart"
import { DonutChart, type DonutSegment } from "@/components/ds/donut-chart"
import { InfoList, InfoRow } from "@/components/ds/info-row"
import { Kpi } from "@/components/ds/kpi"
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

/** Lưới 8 + 4 (DS 8); dưới 1024 xếp dọc, mỗi card rộng hết. */
const PAIR_CLASS = "grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6"
/** Biểu đồ đường: cao 200 (mobile), 240 (từ 768). Biểu đồ cột: 240 từ 768, dưới 768 là cột ngang. */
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
          "grid grid-cols-1 gap-6 transition-opacity duration-[var(--dur-base)] ease-standard md:gap-8",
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
      <div className="grid grid-cols-1 gap-4 md:gap-6">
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
 * Page header của S1 (DS 6.5 bản 2.1, P8): tiêu đề L1 "Dashboard", mô tả "Từ dd/MM/yyyy đến
 * dd/MM/yyyy", `Segmented` khoảng thời gian bên phải. Khung chờ của trang chỉ vẽ tiêu đề.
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
 * Một nhóm của S1 (DS 8 bản 2.1): tiêu đề L2 `type-section`, cách lưới card bên dưới 16. Các
 * nhóm cách nhau 32 (24 dưới 768). Card trong nhóm có tiêu đề L3.
 */
function Group({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  const id = React.useId()
  return (
    <section aria-labelledby={id} className="grid min-w-0 grid-cols-1 gap-4">
      <h2 id={id} className="m-0 type-section text-fg">
        {title}
      </h2>
      {children}
    </section>
  )
}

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
      <Group title={T.GROUP_OVERVIEW}>
        <KpiRow data={data} />
      </Group>
      <Group title={T.GROUP_ACTIVITY}>
        <div className={PAIR_CLASS}>
          <Card className="min-w-0 lg:col-span-8">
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
          <Card className="min-w-0 lg:col-span-4">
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
        </div>
      </Group>
      <Group title={T.GROUP_CROP_MODEL}>
        <div className={PAIR_CLASS}>
          <CropCard data={data} range={range} />
          <ModelCard data={data} range={range} />
        </div>
      </Group>
      <Group title={T.GROUP_DISEASES}>
        {/* Hai card chênh chiều cao nhiều: không kéo cao bằng nhau (review v2.1 mục 1, dòng 9). */}
        <div className={cn(PAIR_CLASS, "lg:items-start")}>
          <TopDiseasesCard data={data} range={range} />
          <PublishedCard data={data} />
        </div>
      </Group>
    </>
  )
}

/** Hàng KPI (DS 7.18): 4 card; từ 1024 mỗi card 3 cột, nhỏ hơn 2 × 2. */
function KpiRow({ data }: { data: DashboardOverview }) {
  const T = useText(DASHBOARD_TEXT)
  const locale = useLocale()
  const { newUsers, activeUsers } = data.users
  const avg = data.model.avgConfidence
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
      <Card className="min-w-0">
        <Kpi
          label={T.DIAGNOSES}
          value={formatCount(data.diagnoses.total, locale)}
          unit={T.UNIT(data.diagnoses.total)}
        />
      </Card>
      <Card className="min-w-0">
        <Kpi
          label={T.NEW_USERS}
          value={formatCount(newUsers.current, locale)}
          trend={
            newUsers.changePercent === null ? (
              <span className="type-footnote text-fg-subtlest">
                {T.PREVIOUS(newUsers.previous)}
              </span>
            ) : (
              <Trend percent={newUsers.changePercent} />
            )
          }
        />
      </Card>
      <Card className="min-w-0">
        <Kpi label={T.ACTIVE_USERS} value={formatCount(activeUsers, locale)} />
      </Card>
      <Card className="min-w-0">
        <Kpi
          label={T.AVG_CONFIDENCE}
          value={
            avg === null ? T.NO_VALUE : formatDecimal(avg * 100, 1, locale)
          }
          unit={avg === null ? undefined : "%"}
        />
      </Card>
    </div>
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
      <StatusTag tone="success" className={wrap}>
        {T.TREND_UP(formatDecimal(percent, 1, locale))}
      </StatusTag>
    )
  }
  if (percent < 0) {
    return (
      <StatusTag tone="danger" className={wrap}>
        {T.TREND_DOWN(formatDecimal(-percent, 1, locale))}
      </StatusTag>
    )
  }
  return (
    <StatusTag tone="neutral" className={wrap}>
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
  // Không đủ chỗ (vd "Xem các lượt của {loại cây}" ở 390): link xuống dòng dưới tiêu đề,
  // căn trái; tiêu đề không bị bẻ dòng. `flex-[1_1_auto]` thay `flex-1` để hàng biết xuống dòng.
  return (
    <CardHeader className={cn("flex-wrap gap-y-1", className)}>
      <CardHeading className="flex-[1_1_auto]">
        <CardTitle as="h3" level="subsection">
          {title}
        </CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeading>
      {action && <CardAction className="max-md:ml-0">{action}</CardAction>}
    </CardHeader>
  )
}

/** Link ở header card kèm `ArrowRight` 16 (DS 7.8). */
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
      nativeButton={false}
      render={<Link href={href} />}
      className="max-w-full"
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

/** Phân bố theo loại cây (Bảng 4.12): cột đang chọn mặc định là cột cao nhất. */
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
    <Card className="min-w-0 lg:col-span-8">
      <SectionHeader
        title={T.BY_CROP}
        action={
          !empty &&
          selected &&
          selected.value > 0 && (
            <SeeLink
              href={dashboardDiagnosesHref(range, { cropId: selected.key })}
            >
              {T.CROP_DIAGNOSES(selected.label)}
            </SeeLink>
          )
        }
      />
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
          className="h-60"
        />
      )}
    </Card>
  )
}

/**
 * Card "Chất lượng mô hình" [AI]: tỷ lệ "Chưa xác định", thời gian phản hồi, phiên bản. Số liệu
 * dạng info row (DS 7.9 bản 2.1): nhãn trái, số phải `font-bold`; phiên bản là tag chữ mono.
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
    <Card className="min-w-0 lg:col-span-4">
      <SectionHeader title={T.MODEL_QUALITY} />
      <InfoList>
        <InfoRow label={T.UNCERTAIN_RATE} metric>
          {uncertainRate === null ? (
            T.NO_VALUE
          ) : (
            <Link
              href={dashboardDiagnosesHref(range, { resultType: "UNCERTAIN" })}
              className="rounded-sm text-fg-brand underline-offset-4 outline-none hover:underline focus-visible:ring-focus-brand"
            >
              {formatRate(uncertainRate, 1, locale)}
            </Link>
          )}
        </InfoRow>
        <InfoRow label={T.AVG_RESPONSE} metric>
          {avgResponseMs === null
            ? T.NO_VALUE
            : `${formatDecimal(avgResponseMs / 1000, 1, locale)} ${T.SECONDS}`}
        </InfoRow>
        <InfoRow label={T.MODEL_VERSION} metric>
          {modelVersion === null ? (
            T.NO_VALUE
          ) : (
            <Tag className="max-w-full font-mono">
              <span className="truncate">{modelVersion}</span>
            </Tag>
          )}
        </InfoRow>
      </InfoList>
    </Card>
  )
}

const FLUSH_CARD = "min-w-0 gap-0 overflow-hidden p-0 md:p-0"

/** Cột bảng "Bệnh phát hiện nhiều nhất" (DS 7.10 bản 2.1, DS2-27; tiêu đề ẩn "Hạng", P8). */
function topColumns(T: DashboardText) {
  return defineTableColumns([
    {
      key: "rank",
      header: T.RANK,
      align: "center",
      srOnlyHeader: true,
      className: "w-16",
    },
    { key: "name", header: T.DISEASE_NAME, align: "left" },
    { key: "crop", header: T.CROP, align: "left" },
    { key: "count", header: T.COUNT, align: "center", className: "w-28" },
  ])
}
const TOP_COLUMNS: Localized<ReturnType<typeof topColumns>> = {
  vi: topColumns(DASHBOARD_TEXT.vi),
  en: topColumns(DASHBOARD_TEXT.en),
}

/** Cột bảng "Số bệnh đang công khai". */
function publishedColumns(T: DashboardText) {
  return defineTableColumns([
    { key: "crop", header: T.CROP, align: "left" },
    {
      key: "count",
      header: T.DISEASE_COUNT,
      align: "center",
      className: "w-28",
    },
  ])
}
const PUBLISHED_COLUMNS: Localized<ReturnType<typeof publishedColumns>> = {
  vi: publishedColumns(DASHBOARD_TEXT.vi),
  en: publishedColumns(DASHBOARD_TEXT.en),
}
const FLUSH_HEADER = "p-4 md:px-6 md:pt-6"

/** Bảng xếp hạng tối đa 5 bệnh (từ 768); mobile là danh sách thẻ (DS 7.10). */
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
  const href = (id: number) => dashboardDiagnosesHref(range, { diseaseId: id })

  return (
    <Card className={cn(FLUSH_CARD, "lg:col-span-8")}>
      <SectionHeader title={T.TOP_DISEASES} className={FLUSH_HEADER} />
      {rows.length === 0 ? (
        <div className="px-4 pb-4 md:px-6 md:pb-6">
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
                      className="text-fg-subtlest tabular-nums"
                    >
                      {rank(i)}
                    </TableCell>
                    <TableCell
                      align={TOP.name.align}
                      className="w-full max-w-0"
                    >
                      <Link
                        href={href(row.disease.id)}
                        className="block truncate type-body font-medium text-fg outline-none after:absolute after:inset-0 after:content-['']"
                      >
                        {row.disease.name}
                      </Link>
                    </TableCell>
                    <TableCell
                      align={TOP.crop.align}
                      className="whitespace-nowrap"
                    >
                      {row.crop.name}
                    </TableCell>
                    <TableCell align={TOP.count.align} className="tabular-nums">
                      {formatCount(row.count, locale)}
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
                  className="flex min-h-14 items-center gap-3 px-4 py-3 outline-none hover:bg-item-hover focus-visible:bg-item-hover focus-visible:shadow-[inset_0_0_0_2px_var(--border-focus)]"
                >
                  <span className="w-6 shrink-0 text-fg-subtlest tabular-nums">
                    {rank(i)}
                  </span>
                  <span className="grid min-w-0 flex-1 grid-cols-1">
                    <span className="truncate type-body font-medium text-fg">
                      {row.disease.name}
                    </span>
                    <span className="truncate type-body text-fg-subtlest">
                      {row.crop.name}
                    </span>
                  </span>
                  <span className="shrink-0 type-body font-medium text-fg tabular-nums">
                    {T.COUNT_UNIT(row.count)}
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

/** Số bệnh đang công khai theo loại cây, theo danh mục hiện tại (không theo khoảng, OQ-63). */
function PublishedCard({ data }: { data: DashboardOverview }) {
  const T = useText(DASHBOARD_TEXT)
  const locale = useLocale()
  const columns = useText(PUBLISHED_COLUMNS)
  const PUB = columns.byKey
  return (
    <Card className={cn(FLUSH_CARD, "lg:col-span-4")}>
      <SectionHeader
        title={T.PUBLISHED}
        description={T.PUBLISHED_NOTE}
        className={FLUSH_HEADER}
      />
      <Table framed={false}>
        <TableCaption>{T.PUBLISHED}</TableCaption>
        <TableHeader>
          <TableColumnHeads columns={columns.list} />
        </TableHeader>
        <TableBody>
          {data.content.publishedByCrop.map((row) => (
            <TableRow key={row.crop.id}>
              <TableCell align={PUB.crop.align} className="max-w-0 truncate">
                {row.crop.name}
              </TableCell>
              <TableCell align={PUB.count.align} className="tabular-nums">
                {formatCount(row.count, locale)}
              </TableCell>
            </TableRow>
          ))}
          {/* Dòng "Tổng": nền `surface-subtle`, weight 600 (DS 8 bản 2.1). */}
          <TableRow className="bg-surface-subtle font-bold">
            <TableCell align={PUB.crop.align}>{T.TOTAL}</TableCell>
            <TableCell align={PUB.count.align} className="tabular-nums">
              {formatCount(data.content.publishedTotal, locale)}
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </Card>
  )
}

/** Khung chờ đúng hình (DS 7.15): 4 nhóm, mỗi nhóm có tiêu đề L2 và lưới card như S1. */
export function DashboardSkeleton() {
  const T = useText(DASHBOARD_TEXT)
  const heading = <Skeleton className="h-7 w-48" />
  const block = (className: string) => (
    <Card className={cn("min-w-0", className)}>
      <Skeleton className="h-6 w-40" />
      <Skeleton className={cn("w-full rounded-md", CHART_HEIGHT)} />
    </Card>
  )
  const pair = (
    <div className={PAIR_CLASS}>
      {block("lg:col-span-8")}
      {block("lg:col-span-4")}
    </div>
  )
  return (
    <div
      role="status"
      aria-live="polite"
      className="grid grid-cols-1 gap-6 md:gap-8"
    >
      <span className="sr-only">{T.LOADING}</span>
      <div className="grid grid-cols-1 gap-4" aria-hidden>
        {heading}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {[0, 1, 2, 3].map((i) => (
            <Card key={i} className="min-w-0 gap-2">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-8 w-1/2" />
            </Card>
          ))}
        </div>
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} className="grid grid-cols-1 gap-4" aria-hidden>
          {heading}
          {pair}
        </div>
      ))}
    </div>
  )
}
