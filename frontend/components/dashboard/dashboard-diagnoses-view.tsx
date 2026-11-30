"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { ImageOff } from "lucide-react"

import { CoverImage } from "@/components/ds/cover-image"
import { InfoList, InfoRow } from "@/components/ds/info-row"
import { PageHeader } from "@/components/ds/page-header"
import { Pagination } from "@/components/ds/pagination"
import { ResultStatus } from "@/components/ds/result-status"
import { EmptyState, ErrorState } from "@/components/ds/states"
import { Card } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
import { formatDay, rangeBounds, readRange } from "@/lib/dashboard/range"
import { DASHBOARD_PAGE_SIZE, DASHBOARD_TEXT as T } from "@/lib/dashboard/text"
import {
  DIAGNOSIS_TEXT,
  formatDiagnosisTime,
  formatPercent,
  RESULT_STATUS_DISPLAY,
} from "@/lib/diagnosis/text"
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

/** Tiêu đề theo dạng kết quả, như `history` (OQ-43). */
function itemTitle(item: DashboardDiagnosisItem): string {
  if (item.resultType === "DISEASE" && item.topLabel.disease) {
    return item.topLabel.disease.name
  }
  if (item.resultType === "HEALTHY") return DIAGNOSIS_TEXT.HEALTHY_TITLE
  return DIAGNOSIS_TEXT.UNCERTAIN_TITLE
}

/** Lượt "Chưa xác định": dự đoán hạng 1 của mô hình (OQ-64), điều nhóm AI cần xem. */
function predicted(item: DashboardDiagnosisItem): string | null {
  if (item.resultType !== "UNCERTAIN") return null
  return T.PREDICTED(
    item.topLabel.disease?.name ?? DIAGNOSIS_TEXT.HEALTHY_TITLE
  )
}

/**
 * S2 Chi tiết chỉ số (US-03; BR-03, 05; OQ-64; design_system/screens/dashboard.md): danh sách
 * lượt trong khoảng, lọc theo dạng kết quả, loại cây hoặc bệnh. Không hiện thông tin người
 * dùng hay cây trồng. Lượt người dùng đã xoá vẫn có nhưng không có ảnh (history BR-09).
 */
export function DashboardDiagnosesView() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [now] = React.useState(() => new Date())
  const range = readRange(searchParams, now)
  const bounds = rangeBounds(range, now)
  const filter = readFilter(searchParams)
  const page = parsePositiveId(searchParams.get("page")) ?? 1
  const [open, setOpen] = React.useState<DashboardDiagnosisItem | null>(null)

  const list = useApiRequest(
    `dashboard-diagnoses|${bounds.from}|${bounds.to}|${JSON.stringify(filter)}|${page}`,
    (signal) =>
      dashboardApi.diagnoses(
        { from: bounds.from, to: bounds.to },
        filter,
        { page, pageSize: DASHBOARD_PAGE_SIZE },
        signal
      )
  )
  const data = list.data

  function changePage(next: number) {
    router.replace(dashboardDiagnosesHref(range, { ...filter, page: next }))
  }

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
  const summary = [
    T.PERIOD(formatDay(bounds.firstDay), formatDay(bounds.lastDay)),
    filter.resultType && RESULT_STATUS_DISPLAY[filter.resultType].label,
    filter.cropId && first?.crop.name,
    filter.diseaseId && first?.topLabel.disease?.name,
    data && T.COUNT_UNIT(data.total),
  ]
    .filter(Boolean)
    .join(" · ")

  let content: React.ReactNode
  if (list.error) {
    content = (
      <div className="p-4 md:p-6">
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
            <TableCaption>
              {filter.resultType === "UNCERTAIN"
                ? T.UNCERTAIN_TITLE
                : T.DIAGNOSES_TITLE}
            </TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>{T.COL_RESULT}</TableHead>
                <TableHead>{T.COL_STATUS}</TableHead>
                <TableHead>{T.COL_TIME}</TableHead>
                <TableHead className="text-right">{T.COL_CONFIDENCE}</TableHead>
              </TableRow>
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
          <div className="border-t border-line-subtlest px-4 py-3 md:px-6">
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
        title={
          filter.resultType === "UNCERTAIN"
            ? T.UNCERTAIN_TITLE
            : T.DIAGNOSES_TITLE
        }
        description={summary}
      />
      <Card className="min-w-0 gap-0 overflow-hidden p-0 md:p-0">
        {content}
      </Card>
      <ImageDialog item={open} onClose={() => setOpen(null)} />
    </>
  )
}

interface RowProps {
  item: DashboardDiagnosisItem
  onOpen: (item: DashboardDiagnosisItem) => void
}

/** Ảnh 40 (hoặc 56): ảnh đã chỉnh; lượt đã xoá là ô `bg-neutral-subtlest` icon `ImageOff`. */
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
          "grid shrink-0 place-items-center rounded-sm bg-neutral-subtlest text-icon-subtle",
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
      className={cn("shrink-0 rounded-sm", className)}
    />
  )
}

/** Tiêu đề: có ảnh thì là nút mở ảnh lớn, phủ cả dòng; lượt đã xoá thì chỉ là chữ. */
function Title({ item, onOpen, className }: RowProps & { className: string }) {
  if (item.deleted) return <span className={className}>{itemTitle(item)}</span>
  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      className={cn(
        className,
        "cursor-pointer text-left outline-none after:absolute after:inset-0 after:content-['']"
      )}
    >
      {itemTitle(item)}
    </button>
  )
}

/** Dòng phụ: dự đoán của mô hình (lượt "Chưa xác định") hoặc "Người dùng đã xoá lượt này". */
function Notes({ item }: { item: DashboardDiagnosisItem }) {
  const note = predicted(item)
  return (
    <>
      {note && (
        <span className="truncate type-footnote text-fg-subtle">{note}</span>
      )}
      {item.deleted && (
        <span className="truncate type-footnote text-fg-subtle">
          {T.DELETED}
        </span>
      )}
    </>
  )
}

const ROW_FOCUS =
  "has-[button:focus-visible]:bg-item-hover has-[button:focus-visible]:shadow-[inset_0_0_0_2px_var(--border-focus)]"

/** Một lượt ở bảng (từ 768): ảnh 40, tiêu đề + loại cây, trạng thái, thời gian, độ tin cậy. */
function DiagnosisRow({ item, onOpen }: RowProps) {
  return (
    <TableRow
      clickable={!item.deleted}
      className={cn("relative h-13", ROW_FOCUS)}
    >
      <TableCell className="w-full max-w-0">
        <div className="flex min-w-0 items-center gap-3">
          <Thumb item={item} className="size-10" />
          <div className="grid min-w-0 grid-cols-1">
            <Title
              item={item}
              onOpen={onOpen}
              className="truncate type-body font-medium text-fg"
            />
            <span className="truncate type-footnote text-fg-subtlest">
              {item.crop.name}
            </span>
            <Notes item={item} />
          </div>
        </div>
      </TableCell>
      <TableCell>
        <ResultStatus resultType={item.resultType} />
      </TableCell>
      <TableCell className="whitespace-nowrap">
        {formatDiagnosisTime(item.createdAt)}
      </TableCell>
      <TableCell className="text-right type-body font-medium whitespace-nowrap tabular-nums">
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
        "relative flex gap-3 px-4 py-3",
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
          <span className="shrink-0 type-body font-medium text-fg tabular-nums">
            {formatPercent(item.probability)}
          </span>
        </div>
        <div>
          <ResultStatus resultType={item.resultType} />
        </div>
        <span className="truncate type-footnote text-fg-subtlest">
          {[item.crop.name, formatDiagnosisTime(item.createdAt)].join(" · ")}
        </span>
        <Notes item={item} />
      </div>
    </li>
  )
}

/** Ảnh đã gửi chẩn đoán (modal nội dung 880, DS 7.11; dưới 768 là sheet). */
function ImageDialog({
  item,
  onClose,
}: {
  item: DashboardDiagnosisItem | null
  onClose: () => void
}) {
  // Giữ nội dung trong lúc hộp thoại chạy hiệu ứng đóng.
  const [shown, setShown] = React.useState(item)
  if (item && item !== shown) setShown(item)
  const current = item ?? shown

  return (
    <Dialog open={item !== null} onOpenChange={(o) => !o && onClose()}>
      {current && (
        <DialogContent size="content">
          <DialogHeader>
            <DialogTitle>{T.IMAGE_DIALOG}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-6 md:grid-cols-2">
            <CoverImage
              src={current.imageUrl}
              alt={itemTitle(current)}
              iconSize={48}
              className="aspect-square w-full rounded-xl"
            />
            <InfoList>
              <InfoRow label={T.COL_RESULT} stacked>
                <span className="font-medium">{itemTitle(current)}</span>
              </InfoRow>
              <InfoRow label={T.COL_STATUS} stacked>
                <div className="grid justify-items-start gap-1">
                  <ResultStatus resultType={current.resultType} />
                  {predicted(current) && (
                    <span className="type-footnote text-fg-subtle">
                      {predicted(current)}
                    </span>
                  )}
                </div>
              </InfoRow>
              <InfoRow label={T.COL_CONFIDENCE} stacked>
                <span className="font-medium tabular-nums">
                  {formatPercent(current.probability)}
                </span>
              </InfoRow>
              <InfoRow label={T.CROP} stacked>
                {current.crop.name}
              </InfoRow>
              <InfoRow label={T.COL_TIME} stacked>
                {formatDiagnosisTime(current.createdAt)}
              </InfoRow>
            </InfoList>
          </div>
        </DialogContent>
      )}
    </Dialog>
  )
}

/** Khung chờ 6 dòng (DS 7.15). */
export function RowsSkeleton() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">{T.LOADING}</span>
      <div aria-hidden>
        <div className="hidden h-[46px] bg-surface-sunken md:block" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="flex h-18 items-center gap-3 border-t border-line-subtlest px-4 first:border-t-0 md:h-13 md:first:border-t"
          >
            <Skeleton className="size-14 rounded-sm md:size-10" />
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
