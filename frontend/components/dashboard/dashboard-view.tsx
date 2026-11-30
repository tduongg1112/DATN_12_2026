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
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useApiRequest } from "@/hooks/use-api-request"
import { dashboardApi } from "@/lib/api/dashboard"
import {
  formatDateKey,
  localTimeZone,
  rangeBounds,
  readRange,
  toDateInput,
  type DashboardRange,
} from "@/lib/dashboard/range"
import {
  DASHBOARD_TEXT as T,
  formatCount,
  formatDecimal,
  formatRate,
} from "@/lib/dashboard/text"
import { RESULT_STATUS_DISPLAY } from "@/lib/diagnosis/text"
import { dashboardDiagnosesHref, dashboardHref } from "@/lib/navigation"
import type { DashboardOverview } from "@/lib/types/dashboard"
import type { ResultType } from "@/lib/types/diagnosis"
import { cn } from "@/lib/utils"

import { RangeBar } from "./range-bar"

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
 * dashboard.md). Khoảng thời gian nằm trên URL (`?range=` hoặc `?from=&to=`) để quay lại từ
 * S2 vẫn giữ. Đổi khoảng thì tải lại mọi chỉ số cùng lúc (một lần gọi S1, TD-35). Đọc
 * `useSearchParams` nên trang phải bọc `<Suspense>`.
 */
export function DashboardView() {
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
          "grid grid-cols-1 gap-4 transition-opacity duration-[var(--dur-base)] ease-standard lg:gap-6",
          reloading && "opacity-60"
        )}
      >
        <DashboardContent data={overview.data} range={range} />
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:gap-6">
      <RangeBar
        range={range}
        bounds={bounds}
        today={toDateInput(now)}
        onChange={changeRange}
        disabled={overview.loading}
      />
      {content}
    </div>
  )
}

function DashboardContent({
  data,
  range,
}: {
  data: DashboardOverview
  range: DashboardRange
}) {
  const empty = data.diagnoses.total === 0
  return (
    <>
      <KpiRow data={data} />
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
              formatAxis={formatCount}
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
              unit={T.UNIT}
              label={T.RESULT_RATIO}
              formatCount={formatCount}
              formatShare={formatRate}
              columns={[T.COL_RESULT, T.COUNT, "%"]}
              segments={RESULT_ORDER.map((type) => ({
                key: type,
                label: RESULT_STATUS_DISPLAY[type].label,
                value: data.diagnoses.byResult[type],
                color: RESULT_COLORS[type],
                href: dashboardDiagnosesHref(range, { resultType: type }),
              }))}
            />
          )}
        </Card>
      </div>
      <div className={PAIR_CLASS}>
        <CropCard data={data} range={range} />
        <ModelCard data={data} range={range} />
      </div>
      <div className={PAIR_CLASS}>
        <TopDiseasesCard data={data} range={range} />
        <PublishedCard data={data} />
      </div>
    </>
  )
}

/** Hàng KPI (DS 7.18): 4 card; từ 1024 mỗi card 3 cột, nhỏ hơn 2 × 2. */
function KpiRow({ data }: { data: DashboardOverview }) {
  const { newUsers, activeUsers } = data.users
  const avg = data.model.avgConfidence
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
      <Card className="min-w-0">
        <Kpi
          label={T.DIAGNOSES}
          value={formatCount(data.diagnoses.total)}
          unit={T.UNIT}
        />
      </Card>
      <Card className="min-w-0">
        <Kpi
          label={T.NEW_USERS}
          value={formatCount(newUsers.current)}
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
        <Kpi label={T.ACTIVE_USERS} value={formatCount(activeUsers)} />
      </Card>
      <Card className="min-w-0">
        <Kpi
          label={T.AVG_CONFIDENCE}
          value={avg === null ? T.NO_VALUE : formatDecimal(avg * 100)}
          unit={avg === null ? undefined : "%"}
        />
      </Card>
    </div>
  )
}

/** So với kỳ trước: tăng `success`, giảm `danger`, bằng `neutral` (OQ-65). */
function Trend({ percent }: { percent: number }) {
  if (percent > 0) {
    return (
      <StatusTag tone="success">{T.TREND_UP(formatDecimal(percent))}</StatusTag>
    )
  }
  if (percent < 0) {
    return (
      <StatusTag tone="danger">
        {T.TREND_DOWN(formatDecimal(-percent))}
      </StatusTag>
    )
  }
  return <StatusTag tone="neutral">{T.TREND_SAME(formatDecimal(0))}</StatusTag>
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
        <CardTitle>{title}</CardTitle>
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
function EmptyChart({ message = T.EMPTY }: { message?: string }) {
  return (
    <EmptyState
      illustration="dashboard-empty"
      icon={DASHBOARD_EMPTY_ICON}
      size="sm"
      message={message}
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
          formatNumber={formatCount}
          columns={[T.CROP, T.COUNT]}
          className="h-60"
        />
      )}
    </Card>
  )
}

/** Card "Chất lượng mô hình" [AI]: tỷ lệ "Chưa xác định", thời gian phản hồi, phiên bản. */
function ModelCard({
  data,
  range,
}: {
  data: DashboardOverview
  range: DashboardRange
}) {
  const { uncertainRate, avgResponseMs, modelVersion } = data.model
  return (
    <Card className="min-w-0 lg:col-span-4">
      <SectionHeader title={T.MODEL_QUALITY} />
      <InfoList>
        <InfoRow label={T.UNCERTAIN_RATE} stacked>
          {uncertainRate === null ? (
            T.NO_VALUE
          ) : (
            <Link
              href={dashboardDiagnosesHref(range, { resultType: "UNCERTAIN" })}
              className="rounded-sm font-medium text-fg-brand tabular-nums underline-offset-4 outline-none hover:underline focus-visible:ring-focus-brand"
            >
              {formatRate(uncertainRate)}
            </Link>
          )}
        </InfoRow>
        <InfoRow label={T.AVG_RESPONSE} stacked>
          <span className="font-medium tabular-nums">
            {avgResponseMs === null
              ? T.NO_VALUE
              : `${formatDecimal(avgResponseMs / 1000)} ${T.SECONDS}`}
          </span>
        </InfoRow>
        <InfoRow label={T.MODEL_VERSION} stacked>
          {modelVersion === null ? (
            T.NO_VALUE
          ) : (
            <Tag className="max-w-full">
              <span className="truncate">{modelVersion}</span>
            </Tag>
          )}
        </InfoRow>
      </InfoList>
    </Card>
  )
}

const FLUSH_CARD = "min-w-0 gap-0 overflow-hidden p-0 md:p-0"
const FLUSH_HEADER = "p-4 md:px-6 md:pt-6"

/** Bảng xếp hạng tối đa 5 bệnh (từ 768); mobile là danh sách thẻ (DS 7.10). */
function TopDiseasesCard({
  data,
  range,
}: {
  data: DashboardOverview
  range: DashboardRange
}) {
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
                <TableRow>
                  <TableHead className="w-16">
                    <span className="sr-only">{T.RANK}</span>
                  </TableHead>
                  <TableHead>{T.DISEASE_NAME}</TableHead>
                  <TableHead>{T.CROP}</TableHead>
                  <TableHead className="text-right">{T.COUNT}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row, i) => (
                  <TableRow
                    key={row.disease.id}
                    clickable
                    className="relative h-13 has-[a:focus-visible]:bg-item-hover has-[a:focus-visible]:shadow-[inset_0_0_0_2px_var(--border-focus)]"
                  >
                    <TableCell className="text-fg-subtlest tabular-nums">
                      {rank(i)}
                    </TableCell>
                    <TableCell className="w-full max-w-0">
                      <Link
                        href={href(row.disease.id)}
                        className="block truncate type-body font-medium text-fg outline-none after:absolute after:inset-0 after:content-['']"
                      >
                        {row.disease.name}
                      </Link>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {row.crop.name}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatCount(row.count)}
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
                    <span className="truncate type-footnote text-fg-subtlest">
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
          <TableRow>
            <TableHead>{T.CROP}</TableHead>
            <TableHead className="text-right">{T.DISEASE_COUNT}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.content.publishedByCrop.map((row) => (
            <TableRow key={row.crop.id}>
              <TableCell className="max-w-0 truncate">
                {row.crop.name}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatCount(row.count)}
              </TableCell>
            </TableRow>
          ))}
          <TableRow className="bg-surface-subtle font-medium">
            <TableCell>{T.TOTAL}</TableCell>
            <TableCell className="text-right tabular-nums">
              {formatCount(data.content.publishedTotal)}
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </Card>
  )
}

/** Khung chờ đúng hình các card (DS 7.15). */
export function DashboardSkeleton() {
  const block = (className: string) => (
    <Card className={cn("min-w-0", className)}>
      <Skeleton className="h-5 w-40" />
      <Skeleton className={cn("w-full rounded-md", CHART_HEIGHT)} />
    </Card>
  )
  return (
    <div
      role="status"
      aria-live="polite"
      className="grid grid-cols-1 gap-4 lg:gap-6"
    >
      <span className="sr-only">{T.LOADING}</span>
      <div
        className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6"
        aria-hidden
      >
        {[0, 1, 2, 3].map((i) => (
          <Card key={i} className="min-w-0 gap-3">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-8 w-1/2" />
          </Card>
        ))}
      </div>
      <div className={PAIR_CLASS} aria-hidden>
        {block("lg:col-span-8")}
        {block("lg:col-span-4")}
      </div>
      <div className={PAIR_CLASS} aria-hidden>
        {block("lg:col-span-8")}
        {block("lg:col-span-4")}
      </div>
    </div>
  )
}
