"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { ImageOff } from "lucide-react"

import { CoverImage } from "@/components/ds/cover-image"
import { InfoList, InfoRow } from "@/components/ds/info-row"
import { PageHeader } from "@/components/ds/page-header"
import { Pagination } from "@/components/ds/pagination"
import { ResultStatus } from "@/components/ds/result-status"
import { Segmented, type SegmentOption } from "@/components/ds/segmented"
import { EmptyState, ErrorState } from "@/components/ds/states"
import { usePageBreadcrumb } from "@/components/layout/page-breadcrumb"
import { Card } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
import { catalogApi } from "@/lib/api/catalog"
import { dashboardApi } from "@/lib/api/dashboard"
import { HISTORY_TEXT } from "@/lib/history/text"
import {
  formatDay,
  localTimeZone,
  rangeBounds,
  readRange,
} from "@/lib/dashboard/range"
import {
  DASHBOARD_PAGE_SIZE,
  DASHBOARD_TEXT,
  type DashboardText,
} from "@/lib/dashboard/text"
import {
  DIAGNOSIS_TEXT,
  formatDiagnosisTime,
  formatPercent,
  RESULT_STATUS_DISPLAY,
} from "@/lib/diagnosis/text"
import { useDocumentTitle, useText, type Localized } from "@/lib/i18n"
import {
  dashboardDiagnosesHref,
  dashboardHref,
  parsePositiveId,
} from "@/lib/navigation"
import type {
  DashboardDiagnosesFilter,
  DashboardDiagnosisItem,
} from "@/lib/types/dashboard"
import type { ResultType } from "@/lib/types/diagnosis"
import { cn } from "@/lib/utils"

import { DASHBOARD_EMPTY_ICON } from "./dashboard-view"

const RESULT_TYPES: ResultType[] = ["DISEASE", "HEALTHY", "UNCERTAIN"]

/**
 * Cột bảng S2 (DS 7.10 bản 2.1, DS2-27): khai báo căn một lần cho tiêu đề và ô. "Dạng kết
 * quả", "Độ tin cậy" căn giữa; "Thời gian" căn trái.
 */
function diagnosisColumns(T: DashboardText) {
  return defineTableColumns([
    { key: "result", header: T.COL_RESULT, align: "left" },
    {
      key: "resultType",
      header: T.COL_RESULT_TYPE,
      align: "center",
      className: "xl:w-[170px]",
    },
    {
      key: "time",
      header: T.COL_TIME,
      align: "left",
      className: "xl:w-[190px]",
    },
    {
      key: "confidence",
      header: T.COL_CONFIDENCE,
      align: "right",
      className: "xl:w-[120px]",
    },
  ])
}
const COLUMNS: Localized<ReturnType<typeof diagnosisColumns>> = {
  vi: diagnosisColumns(DASHBOARD_TEXT.vi),
  en: diagnosisColumns(DASHBOARD_TEXT.en),
}

/** Chữ của `diagnosis` dùng cho tiêu đề lượt (bản theo ngôn ngữ đang dùng). */
interface TitleText {
  HEALTHY_TITLE: string
  UNCERTAIN_TITLE: string
}

/** Bộ lọc S2 trên URL: `?result=&crop=&disease=` (design_system/screens/dashboard.md). */
function readFilter(params: URLSearchParams): DashboardDiagnosesFilter {
  const result = params.get("result")
  return {
    resultType: RESULT_TYPES.includes(result as ResultType)
      ? (result as ResultType)
      : null,
    cropId: parsePositiveId(params.get("crop")),
    diseaseId: parsePositiveId(params.get("disease")),
  }
}

/** Tiêu đề theo dạng kết quả, như `history` (OQ-43). `D`: chữ của `diagnosis`. */
function itemTitle(item: DashboardDiagnosisItem, D: TitleText): string {
  if (item.resultType === "DISEASE" && item.topLabel.disease) {
    return item.topLabel.disease.name
  }
  if (item.resultType === "HEALTHY") return D.HEALTHY_TITLE
  return D.UNCERTAIN_TITLE
}

/** Lượt "Chưa xác định": dự đoán hạng 1 của mô hình (OQ-64), điều nhóm AI cần xem. */
function predicted(
  item: DashboardDiagnosisItem,
  T: DashboardText,
  D: TitleText
): string | null {
  if (item.resultType !== "UNCERTAIN") return null
  return T.PREDICTED(item.topLabel.disease?.name ?? D.HEALTHY_TITLE)
}

/**
 * S2 Chi tiết chỉ số (US-03; BR-03, 05; OQ-64; design_system/screens/dashboard.md): danh sách
 * lượt trong khoảng, lọc theo dạng kết quả, loại cây hoặc bệnh. Không hiện thông tin người
 * dùng hay cây trồng. Lượt người dùng đã xoá vẫn có nhưng không có ảnh (history BR-09).
 */
export function DashboardDiagnosesView() {
  const T = useText(DASHBOARD_TEXT)
  const H = useText(HISTORY_TEXT)
  const resultStatus = useText(RESULT_STATUS_DISPLAY)
  const columns = useText(COLUMNS)
  useDocumentTitle(T.DIAGNOSES_TITLE)
  const router = useRouter()
  const searchParams = useSearchParams()
  const [now] = React.useState(() => new Date())
  const [tz] = React.useState(localTimeZone)
  const range = readRange(searchParams, now)
  const bounds = rangeBounds(range, now)
  const filter = readFilter(searchParams)
  const page = parsePositiveId(searchParams.get("page")) ?? 1
  const [open, setOpen] = React.useState<DashboardDiagnosisItem | null>(null)
  const crops = useApiRequest(
    filter.cropId ? "admin-crops" : null,
    (signal) => catalogApi.crops(signal)
  )

  const list = useApiRequest(
    `dashboard-diagnoses|${bounds.from}|${bounds.to}|${tz}|${JSON.stringify(filter)}|${page}`,
    (signal) =>
      dashboardApi.diagnoses(
        { from: bounds.from, to: bounds.to },
        filter,
        { page, pageSize: DASHBOARD_PAGE_SIZE },
        tz,
        signal
      )
  )
  const data = list.data
  const title =
    filter.resultType === "UNCERTAIN" ? T.UNCERTAIN_TITLE : T.DIAGNOSES_TITLE
  // Thanh trên (DS 6.5 bản 2.1): "Dashboard › {tiêu đề}", mục đầu về S1 giữ khoảng thời gian.
  usePageBreadcrumb([
    { label: T.PAGE_TITLE, href: dashboardHref(range) },
    { label: title },
  ])

  function changePage(next: number) {
    router.replace(dashboardDiagnosesHref(range, { ...filter, page: next }))
  }

  function changeResultType(next: ResultType | null) {
    router.replace(
      dashboardDiagnosesHref(range, { ...filter, resultType: next, page: 1 }),
      { scroll: false }
    )
  }

  const resultOptions: SegmentOption<ResultType | "ALL">[] = [
    { value: "ALL", label: H.ALL },
    ...RESULT_TYPES.map((value) => ({
      value,
      label: resultStatus[value].label,
    })),
  ]

  // `?page=` vượt số trang (sửa URL tay): về trang cuối thay vì hiện bảng chỉ có hàng tiêu đề.
  const overflowHref =
    data && data.total > 0 && data.items.length === 0
      ? dashboardDiagnosesHref(range, {
          ...filter,
          page: Math.ceil(data.total / data.pageSize),
        })
      : null
  React.useEffect(() => {
    if (overflowHref) router.replace(overflowHref)
  }, [router, overflowHref])

  // Dòng tóm tắt bộ lọc (mô tả page header): khoảng · dạng kết quả · loại cây · bệnh · tổng.
  const first = data?.items[0]
  const activeCropName =
    first?.crop.name ??
    crops.data?.find((c) => c.id === filter.cropId)?.name
  const summary = [
    T.PERIOD(formatDay(bounds.firstDay), formatDay(bounds.lastDay)),
    filter.resultType && resultStatus[filter.resultType].label,
    filter.cropId && activeCropName,
    filter.diseaseId && first?.topLabel.disease?.name,
    data && T.COUNT_UNIT(data.total),
  ]
    .filter(Boolean)
    .join(" · ")

  let content: React.ReactNode
  if (list.error) {
    content = (
      <div className="p-(--space-card)">
        <ErrorState message={list.error.message} onRetry={list.reload} />
      </div>
    )
  } else if (!data || overflowHref) {
    content = <RowsSkeleton />
  } else if (data.total === 0) {
    content = (
      <EmptyState
        illustration="dashboard-empty"
        icon={DASHBOARD_EMPTY_ICON}
        message={T.EMPTY}
      />
    )
  } else {
    content = (
      <div
        aria-busy={list.loading}
        className={cn(
          "transition-opacity duration-[var(--dur-base)] ease-standard",
          list.loading && "opacity-60"
        )}
      >
        <div className="hidden md:block">
          <Table framed={false}>
            <TableCaption>{title}</TableCaption>
            <TableHeader className="bg-transparent">
              <TableColumnHeads columns={columns.list} />
            </TableHeader>
            <TableBody>
              {data.items.map((item) => (
                <DiagnosisRow key={item.id} item={item} onOpen={setOpen} />
              ))}
            </TableBody>
          </Table>
        </div>
        <ul className="m-0 grid list-none divide-y divide-line-subtlest p-0 md:hidden">
          {data.items.map((item) => (
            <DiagnosisListItem key={item.id} item={item} onOpen={setOpen} />
          ))}
        </ul>
        {data.total > data.pageSize && (
          <div className="border-t border-line-subtlest px-(--space-card) py-4">
            <Pagination
              page={data.page}
              pageSize={data.pageSize}
              total={data.total}
              onChange={changePage}
              labels={{
                nav: T.PAGINATION,
                prev: T.PREV_PAGE,
                next: T.NEXT_PAGE,
              }}
            />
          </div>
        )}
      </div>
    )
  }

  return (
    <>
      <PageHeader
        backHref={dashboardHref(range)}
        title={title}
        description={summary}
      />
      <div className="grid grid-cols-1 gap-5 md:gap-6">
        <div data-on="canvas" className="min-w-0">
          <Segmented<ResultType | "ALL">
            variant="glass"
            label={H.RESULT_FILTER_LABEL}
            options={resultOptions}
            value={filter.resultType ?? "ALL"}
            onChange={(v) => changeResultType(v === "ALL" ? null : v)}
          />
        </div>
        <Card className="min-w-0 gap-0 overflow-hidden rounded-2xl p-0 md:p-0">
          {content}
        </Card>
      </div>
      <ImageDialog item={open} onClose={() => setOpen(null)} />
    </>
  )
}

interface RowProps {
  item: DashboardDiagnosisItem
  onOpen: (item: DashboardDiagnosisItem) => void
}

/** Ảnh 48 (bảng) hoặc 56 (thẻ), bo 16: ảnh đã chỉnh; lượt đã xoá là ô `bg-neutral-subtlest` icon `ImageOff`. */
function Thumb({
  item,
  className,
}: {
  item: DashboardDiagnosisItem
  className: string
}) {
  if (item.deleted) {
    return (
      <span
        aria-hidden
        className={cn(
          "grid shrink-0 place-items-center rounded-md bg-neutral-subtlest text-icon-subtle",
          className
        )}
      >
        <ImageOff className="size-5" />
      </span>
    )
  }
  return (
    <CoverImage
      src={item.imageUrl}
      alt=""
      iconSize={20}
      className={cn("shrink-0 rounded-md", className)}
    />
  )
}

/** Tiêu đề: có ảnh thì là nút mở ảnh lớn, phủ cả dòng; lượt đã xoá thì chỉ là chữ. */
function Title({ item, onOpen, className }: RowProps & { className: string }) {
  const D = useText(DIAGNOSIS_TEXT)
  if (item.deleted)
    return <span className={className}>{itemTitle(item, D)}</span>
  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      className={cn(
        className,
        "cursor-pointer text-left outline-none after:absolute after:inset-0 after:content-['']"
      )}
    >
      {itemTitle(item, D)}
    </button>
  )
}

/** Dòng phụ: dự đoán của mô hình (lượt "Chưa xác định") hoặc "Người dùng đã xoá lượt này". */
function Notes({ item }: { item: DashboardDiagnosisItem }) {
  const T = useText(DASHBOARD_TEXT)
  const D = useText(DIAGNOSIS_TEXT)
  const note = predicted(item, T, D)
  return (
    <>
      {note && (
        <span className="truncate type-body-sm text-fg-subtle">{note}</span>
      )}
      {item.deleted && (
        <span className="truncate type-body-sm text-fg-subtle">
          {T.DELETED}
        </span>
      )}
    </>
  )
}

const ROW_FOCUS =
  "has-[button:focus-visible]:bg-item-hover has-[button:focus-visible]:shadow-[inset_0_0_0_2px_var(--border-focus)]"

/**
 * Một lượt ở bảng (từ 768; DS 7.10, v4 Figma D8): dòng có ảnh cao 72, ảnh 48 bo 16; tên
 * `type-title` + loại cây `type-body-sm` mờ; dạng kết quả; thời gian và độ tin cậy số cùng bề
 * rộng (`type-num`; độ tin cậy `font-medium`).
 */
function DiagnosisRow({ item, onOpen }: RowProps) {
  const COL = useText(COLUMNS).byKey
  return (
    <TableRow
      clickable={!item.deleted}
      media
      className={cn("relative", ROW_FOCUS)}
    >
      <TableCell align={COL.result.align} className="w-full max-w-0">
        <div className="flex min-w-0 items-center gap-3">
          <Thumb item={item} className="size-12" />
          <div className="grid min-w-0 grid-cols-1">
            <Title
              item={item}
              onOpen={onOpen}
              className="truncate type-title text-fg"
            />
            <span className="truncate type-body-sm text-fg-subtlest">
              {item.crop.name}
            </span>
            <Notes item={item} />
          </div>
        </div>
      </TableCell>
      <TableCell align={COL.resultType.align} className="whitespace-nowrap">
        <ResultStatus resultType={item.resultType} />
      </TableCell>
      <TableCell
        align={COL.time.align}
        className="type-body-sm whitespace-nowrap text-fg-subtle type-num"
      >
        {formatDiagnosisTime(item.createdAt)}
      </TableCell>
      <TableCell
        align={COL.confidence.align}
        className="type-title whitespace-nowrap type-num"
      >
        {formatPercent(item.probability)}
      </TableCell>
    </TableRow>
  )
}

/** Một lượt ở danh sách thẻ (dưới 768): ảnh 56, tiêu đề + độ tin cậy, trạng thái, meta. */
function DiagnosisListItem({ item, onOpen }: RowProps) {
  return (
    <li
      className={cn(
        "relative flex gap-3 px-(--space-card) py-3",
        !item.deleted && "hover:bg-item-hover",
        ROW_FOCUS
      )}
    >
      <Thumb item={item} className="size-14" />
      <div className="grid min-w-0 flex-1 grid-cols-1 gap-1">
        <div className="flex min-w-0 items-baseline gap-2">
          <Title
            item={item}
            onOpen={onOpen}
            className="min-w-0 flex-1 truncate type-title text-fg"
          />
          <span className="shrink-0 type-title text-fg type-num">
            {formatPercent(item.probability)}
          </span>
        </div>
        <div>
          <ResultStatus resultType={item.resultType} />
        </div>
        <span className="truncate type-body-sm text-fg-subtlest">
          {[item.crop.name, formatDiagnosisTime(item.createdAt)].join(" · ")}
        </span>
        <Notes item={item} />
      </div>
    </li>
  )
}

/**
 * Ảnh đã gửi chẩn đoán (modal nội dung, DS 7.11; dưới 768 là sheet). v4 (Figma D8b): hộp rộng 760;
 * ảnh vuông bo 20 bên trái; thông tin bên phải nhãn trái, giá trị phải; số cùng bề rộng.
 */
function ImageDialog({
  item,
  onClose,
}: {
  item: DashboardDiagnosisItem | null
  onClose: () => void
}) {
  const T = useText(DASHBOARD_TEXT)
  const D = useText(DIAGNOSIS_TEXT)
  // Giữ nội dung trong lúc hộp thoại chạy hiệu ứng đóng.
  const [shown, setShown] = React.useState(item)
  if (item && item !== shown) setShown(item)
  const current = item ?? shown

  return (
    <Dialog open={item !== null} onOpenChange={(o) => !o && onClose()}>
      {current && (
        <DialogContent
          size="content"
          className="md:w-[min(760px,calc(100vw-48px))]"
        >
          <DialogHeader>
            <DialogTitle>{T.IMAGE_DIALOG}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-6 md:grid-cols-2">
            <CoverImage
              src={current.imageUrl}
              alt={itemTitle(current, D)}
              iconSize={48}
              className="aspect-square w-full rounded-lg"
            />
            <InfoList className="content-start">
              <InfoRow label={T.COL_RESULT} spread>
                {itemTitle(current, D)}
              </InfoRow>
              <InfoRow label={T.COL_RESULT_TYPE} spread>
                <div className="grid justify-items-end gap-1">
                  <ResultStatus resultType={current.resultType} />
                  {predicted(current, T, D) && (
                    <span className="type-body-sm text-fg-subtle">
                      {predicted(current, T, D)}
                    </span>
                  )}
                </div>
              </InfoRow>
              <InfoRow label={T.COL_CONFIDENCE} spread>
                <span className="type-title type-num">
                  {formatPercent(current.probability)}
                </span>
              </InfoRow>
              <InfoRow label={T.CROP} spread>
                {current.crop.name}
              </InfoRow>
              <InfoRow label={T.COL_TIME} spread>
                <span className="font-normal type-num">
                  {formatDiagnosisTime(current.createdAt)}
                </span>
              </InfoRow>
            </InfoList>
          </div>
        </DialogContent>
      )}
    </Dialog>
  )
}

/** Khung chờ 6 dòng (DS 7.15): header bảng 48, dòng có ảnh 72. */
export function RowsSkeleton() {
  const T = useText(DASHBOARD_TEXT)
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">{T.LOADING}</span>
      <div aria-hidden>
        <div className="hidden h-12 bg-surface-sunken md:block" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="flex h-20 items-center gap-3 border-t border-line-subtlest px-(--space-card) first:border-t-0 md:h-18 md:first:border-t"
          >
            <Skeleton className="size-14 rounded-md md:size-12" />
            <div className="grid flex-1 gap-1.5">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3 w-1/4" />
            </div>
            <Skeleton className="hidden h-5 w-24 rounded-full md:block" />
            <Skeleton className="h-4 w-10" />
          </div>
        ))}
      </div>
    </div>
  )
}
