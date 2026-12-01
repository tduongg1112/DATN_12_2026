"use client"

import * as React from "react"
import Link from "next/link"
import { Pencil } from "lucide-react"

import { Alert } from "@/components/ds/alert"
import { ConfirmDialog } from "@/components/ds/confirm-dialog"
import { IconButton } from "@/components/ds/icon-button"
import { Kpi } from "@/components/ds/kpi"
import { PageHeader } from "@/components/ds/page-header"
import { Segmented } from "@/components/ds/segmented"
import { EmptyState, ErrorState } from "@/components/ds/states"
import { StatusTag } from "@/components/ds/status-tag"
import { notify } from "@/components/ds/toast"
import { Button } from "@/components/ui/button"
import { Card, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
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
import { CLIENT_ERRORS, isApiError } from "@/lib/api"
import { catalogApi } from "@/lib/api/catalog"
import { CATALOG_TEXT, type CatalogText } from "@/lib/catalog/text"
import {
  formatCount,
  useDocumentTitle,
  useLocale,
  useText,
  type Localized,
} from "@/lib/i18n"
import { cropEditHref, diseaseEditHref, diseaseNewHref } from "@/lib/navigation"
import type { ModelLabelItem, StaleLabelItem } from "@/lib/types/catalog"

import {
  CardBody,
  CardBodyFooter,
  CardList,
  LIST_ITEM_CLASS,
  RowsSkeleton,
  TOOLBAR_CLASS,
} from "./list-parts"

type Filter = "all" | "unassigned"

/**
 * Cột bảng S6 (DS 7.10 bản 2.1, DS2-27; review v2.1 mục 5.7): mã lớp, "Gán cho" trái; trạng
 * thái giữa; thao tác phải, tiêu đề ẩn.
 */
const labelColumns = (T: CatalogText) =>
  defineTableColumns([
    { key: "classCode", header: T.COL_CLASS, align: "left" },
    { key: "assignedTo", header: T.ASSIGNED_TO, align: "left" },
    { key: "status", header: T.COL_STATUS, align: "center" },
    {
      key: "actions",
      header: T.COL_ACTIONS,
      align: "right",
      srOnlyHeader: true,
    },
  ])
/** Tiêu đề cột theo ngôn ngữ; căn cột giống nhau ở mọi bản. */
const COLUMNS: Localized<ReturnType<typeof labelColumns>> = {
  vi: labelColumns(CATALOG_TEXT.vi),
  en: labelColumns(CATALOG_TEXT.en),
}
const COL = COLUMNS.vi.byKey

function assignedTo(
  T: CatalogText,
  item: ModelLabelItem | StaleLabelItem
): string | null {
  if (item.disease) return `${item.disease.name} – ${item.crop?.name ?? ""}`
  if (item.crop) return T.HEALTHY_OF(item.crop.name)
  return null
}

function editHref(item: ModelLabelItem | StaleLabelItem): string | null {
  if (item.disease) return diseaseEditHref(item.disease.id)
  if (item.crop) return cropEditHref(item.crop.id)
  return null
}

/**
 * S6 Nhãn mô hình (US-07; BR-15, 19; OQ-59; design_system/screens/catalog.md): đối chiếu danh
 * sách mã lớp của mô hình đang dùng (M1) với danh mục. Lưới 8 + 4: trái card bảng (lọc "Tất
 * cả" / "Chưa gán"); phải card tóm tắt (2 KPI, alert nhắc gán) và card "Không còn trong mô
 * hình" (M2). Dưới 1024: tóm tắt → bảng → không còn trong mô hình. Page header vẽ ở đây vì
 * mô tả "{n} mã lớp" lấy từ M1 (bản 2.1).
 */
export function LabelsView() {
  const T = useText(CATALOG_TEXT)
  const errorText = useText(CLIENT_ERRORS)
  const columns = useText(COLUMNS)
  const locale = useLocale()
  useDocumentTitle(T.LABELS)
  const labels = useApiRequest("model-labels", (signal) =>
    catalogApi.modelLabels(signal)
  )
  const [filter, setFilter] = React.useState<Filter>("all")
  const [confirmOpen, setConfirmOpen] = React.useState(false)
  const [syncing, setSyncing] = React.useState(false)

  async function sync() {
    setSyncing(true)
    try {
      const { deactivated } = await catalogApi.syncLabels()
      notify(T.SYNCED(deactivated), { tone: "success" })
      setConfirmOpen(false)
      labels.reload()
    } catch (error) {
      notify(isApiError(error) ? error.message : errorText.INTERNAL_ERROR, {
        tone: "danger",
      })
    } finally {
      setSyncing(false)
    }
  }

  if (labels.error) {
    return (
      <>
        <LabelsHeader />
        <ErrorState
          message={
            labels.error.code === "AI_LABELS_UNAVAILABLE"
              ? T.AI_UNAVAILABLE
              : labels.error.message
          }
          onRetry={labels.reload}
        />
      </>
    )
  }
  if (!labels.data) {
    return (
      <>
        <LabelsHeader />
        <LabelsSkeleton />
      </>
    )
  }

  const { items, stale } = labels.data
  const unassigned = items.filter((i) => !i.assigned)
  const shown = filter === "all" ? items : unassigned

  return (
    <>
      <LabelsHeader count={items.length} />
      {/* Hàng 1 tự cao theo card tóm tắt, hàng 2 nhận phần còn lại của card bảng (trải 2 hàng). */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:items-start lg:gap-6">
        <Card className="min-w-0 lg:col-span-4 lg:col-start-9 lg:row-start-1">
          <div className="grid grid-cols-2 gap-4">
            <Kpi
              label={T.MODEL_CODES}
              value={formatCount(items.length, locale)}
            />
            <Kpi
              label={T.UNASSIGNED}
              value={formatCount(unassigned.length, locale)}
            />
          </div>
          {unassigned.length > 0 && (
            <Alert tone="warning">{T.MUST_ASSIGN}</Alert>
          )}
        </Card>

        <Card className="min-w-0 gap-0 p-0 md:p-0 lg:col-span-8 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <div className={TOOLBAR_CLASS}>
            <Segmented<Filter>
              label={T.LABEL_FILTER}
              options={[
                { value: "all", label: T.ALL },
                { value: "unassigned", label: T.UNASSIGNED },
              ]}
              value={filter}
              onChange={setFilter}
            />
          </div>
          <CardBody>
            {shown.length === 0 ? (
              <EmptyState
                size="sm"
                illustration={filter === "unassigned" ? "done" : "search-empty"}
                message={filter === "unassigned" ? T.ALL_ASSIGNED : T.NOT_FOUND}
              />
            ) : (
              <>
                <div className="hidden md:block">
                  <Table framed={false}>
                    <TableCaption>{T.LABELS}</TableCaption>
                    <TableHeader>
                      <TableColumnHeads columns={columns.list} />
                    </TableHeader>
                    <TableBody>
                      {shown.map((item) => (
                        <TableRow key={item.classCode}>
                          <TableCell
                            align={COL.classCode.align}
                            className="type-code [overflow-wrap:anywhere]"
                          >
                            {item.classCode}
                          </TableCell>
                          <TableCell
                            align={COL.assignedTo.align}
                            className="min-w-40"
                          >
                            <AssignedTo item={item} />
                          </TableCell>
                          <TableCell
                            align={COL.status.align}
                            className="whitespace-nowrap"
                          >
                            <AssignedStatus assigned={item.assigned} />
                          </TableCell>
                          <TableCell
                            align={COL.actions.align}
                            className="w-px py-0 pr-2 pl-0 whitespace-nowrap"
                          >
                            <LabelAction item={item} />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <CardList>
                  {shown.map((item) => (
                    <li key={item.classCode} className={LIST_ITEM_CLASS}>
                      <div className="grid min-w-0 flex-1 grid-cols-1 gap-1">
                        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="min-w-0 type-code [overflow-wrap:anywhere] text-fg">
                            {item.classCode}
                          </span>
                          <AssignedStatus assigned={item.assigned} />
                        </div>
                        <p className="m-0 type-body text-fg-subtle">
                          {assignedTo(T, item) ?? "—"}
                        </p>
                      </div>
                      <div className="shrink-0 self-center">
                        <LabelAction item={item} />
                      </div>
                    </li>
                  ))}
                </CardList>
              </>
            )}
            <CardBodyFooter>
              <p className="m-0 type-body text-fg-subtlest">
                {T.HEALTHY_IN_CROP_FORM}
              </p>
            </CardBodyFooter>
          </CardBody>
        </Card>

        {stale.length > 0 && (
          <Card className="min-w-0 lg:col-span-4 lg:col-start-9 lg:row-start-2">
            <CardHeader>
              <CardTitle level="section">{T.STALE_TITLE}</CardTitle>
            </CardHeader>
            <ul className="m-0 grid list-none p-0 [&>li+li]:border-t [&>li+li]:border-line-subtlest">
              {stale.map((s) => (
                <li key={s.classCode} className="grid gap-0.5 py-3 first:pt-0">
                  <span className="type-code [overflow-wrap:anywhere] text-fg">
                    {s.classCode}
                  </span>
                  <span className="type-body text-fg-subtle">
                    {assignedTo(T, s) ?? "—"}
                  </span>
                </li>
              ))}
            </ul>
            <CardFooter>
              <Button
                className="max-md:w-full"
                onClick={() => setConfirmOpen(true)}
              >
                {T.SYNC}
              </Button>
            </CardFooter>
          </Card>
        )}

        <ConfirmDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          title={T.SYNC_TITLE(stale.length)}
          description={T.SYNC_BODY}
          confirmLabel={T.SYNC}
          cancelLabel={T.CANCEL}
          confirmVariant="primary"
          busy={syncing}
          onConfirm={() => void sync()}
        />
      </div>
    </>
  )
}

/** Page header S6: tiêu đề "Nhãn mô hình", mô tả "{n} mã lớp" khi đã có danh sách. Không có nút. */
function LabelsHeader({ count }: { count?: number }) {
  const T = useText(CATALOG_TEXT)
  return (
    <PageHeader
      title={T.LABELS}
      description={count ? T.TOTAL_CODES(count) : undefined}
    />
  )
}

function AssignedTo({ item }: { item: ModelLabelItem }) {
  const T = useText(CATALOG_TEXT)
  const text = assignedTo(T, item)
  return text ? <>{text}</> : <span className="text-fg-subtlest">—</span>
}

function AssignedStatus({ assigned }: { assigned: boolean }) {
  const T = useText(CATALOG_TEXT)
  return (
    <StatusTag tone={assigned ? "success" : "warning"}>
      {assigned ? T.ASSIGNED : T.UNASSIGNED}
    </StatusTag>
  )
}

/**
 * Chưa gán: nút Secondary Gray S "Thêm bệnh với mã này" (dưới 768 cỡ L). Đã gán: "Chỉnh sửa"
 * sang form của bệnh hoặc loại cây đang giữ mã.
 */
function LabelAction({ item }: { item: ModelLabelItem }) {
  const T = useText(CATALOG_TEXT)
  if (!item.assigned) {
    return (
      <Button
        variant="secondary-gray"
        size="sm"
        className="max-md:h-10 max-md:px-4 max-md:type-title"
        nativeButton={false}
        render={<Link href={diseaseNewHref(item.classCode)} />}
      >
        {T.ADD_WITH_CODE}
      </Button>
    )
  }
  const href = editHref(item)
  if (!href) return null
  return (
    <div className="flex justify-end">
      <IconButton label={T.EDIT_NAMED(item.classCode)} href={href}>
        <Pencil aria-hidden />
      </IconButton>
    </div>
  )
}

/** Khung chờ đúng hình S6: card tóm tắt + card bảng 8 dòng. */
function LabelsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start lg:gap-6">
      <Card className="min-w-0 lg:col-span-4 lg:col-start-9 lg:row-start-1">
        <div className="grid grid-cols-2 gap-4">
          {[0, 1].map((i) => (
            <div key={i} className="grid gap-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-8 w-12" />
            </div>
          ))}
        </div>
      </Card>
      <Card className="min-w-0 gap-0 p-0 md:p-0 lg:col-span-8 lg:col-start-1 lg:row-start-1">
        <div className="p-4 md:p-6">
          <Skeleton className="h-8 w-44" />
        </div>
        <CardBody>
          <RowsSkeleton rows={8} tableFrom="md" />
        </CardBody>
      </Card>
    </div>
  )
}
