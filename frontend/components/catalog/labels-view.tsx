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
import { Button, BUTTON_TOUCH_CLASS } from "@/components/ui/button"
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

import { cn } from "@/lib/utils"

import {
  CardBody,
  CardBodyFooter,
  CardList,
  CardListSkeleton,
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

/** Hàng tóm tắt: 2 cột dưới 1024 (alert xuống hàng riêng), từ 1024 KPI 1 : 1 : alert 2,6 (D6). */
const SUMMARY_GRID =
  "grid grid-cols-2 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,2.6fr)]"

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
 * S6 Nhãn mô hình (US-07; BR-15, 19; OQ-59; design_system/screens/catalog.md; v3 Figma D6,
 * MA4): đối chiếu danh sách mã lớp của mô hình đang dùng (M1) với danh mục. Trên cùng là hàng
 * tóm tắt: 2 card KPI và alert nhắc gán (khi còn mã chưa gán); rồi card "Không còn trong mô
 * hình" (M2, khi có); rồi card bảng rộng hết (lọc "Tất cả" / "Chưa gán") từ 768, dưới 768 là
 * các thẻ mã lớp trên nền trang. Page header vẽ ở đây vì mô tả "{n} mã lớp" lấy từ M1 (bản 2.1).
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
  const filterControl = (
    <Segmented<Filter>
      label={T.LABEL_FILTER}
      options={[
        { value: "all", label: T.ALL },
        { value: "unassigned", label: T.UNASSIGNED },
      ]}
      value={filter}
      onChange={setFilter}
    />
  )
  const empty =
    shown.length === 0 ? (
      <EmptyState
        size="sm"
        illustration={filter === "unassigned" ? "done" : "search-empty"}
        message={filter === "unassigned" ? T.ALL_ASSIGNED : T.NOT_FOUND}
      />
    ) : null

  return (
    <>
      <LabelsHeader count={items.length} />
      <div className="grid grid-cols-1 gap-4">
        {/* Hàng tóm tắt (D6): 2 KPI + alert; dưới 1024 alert xuống hàng riêng rộng hết (MA4). */}
        <div className={SUMMARY_GRID}>
          <Card className="min-w-0">
            {/* Số bám đáy card: nhãn dài xuống dòng (EN, 360) mà hai số vẫn thẳng hàng. */}
            <Kpi
              className="flex-1 content-between"
              label={T.MODEL_CODES}
              value={formatCount(items.length, locale)}
            />
          </Card>
          <Card className="min-w-0">
            <Kpi
              className="flex-1 content-between"
              label={T.UNASSIGNED}
              value={
                <span
                  className={cn(unassigned.length > 0 && "text-fg-warning")}
                >
                  {formatCount(unassigned.length, locale)}
                </span>
              }
            />
          </Card>
          {unassigned.length > 0 && (
            <Alert
              tone="warning"
              className="col-span-2 items-center rounded-xl px-(--space-card) lg:col-span-1"
            >
              {T.MUST_ASSIGN}
            </Alert>
          )}
        </div>

        {stale.length > 0 && (
          <Card className="min-w-0">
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

        {/* Từ 768: card bảng (toolbar, bảng sát mép card, chân card). */}
        <Card className="min-w-0 gap-0 p-0 max-md:hidden">
          <div className={TOOLBAR_CLASS}>{filterControl}</div>
          <CardBody>
            {empty ?? (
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
                        className="min-w-44 type-code [overflow-wrap:anywhere]"
                      >
                        {item.classCode}
                      </TableCell>
                      <TableCell
                        align={COL.assignedTo.align}
                        className="min-w-32"
                      >
                        <AssignedTo item={item} />
                      </TableCell>
                      <TableCell
                        align={COL.status.align}
                        className="whitespace-nowrap"
                      >
                        <AssignedStatus assigned={item.assigned} />
                      </TableCell>
                      {/* Nút thao tác cách mép card 12: icon thẳng mép chữ 24 của bảng (D6). */}
                      <TableCell
                        align={COL.actions.align}
                        className="w-px py-0 whitespace-nowrap in-data-[area=admin]:last:pe-3"
                      >
                        <LabelAction item={item} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
            <CardBodyFooter>
              <p className="m-0 type-body text-fg-subtlest">
                {T.HEALTHY_IN_CROP_FORM}
              </p>
            </CardBodyFooter>
          </CardBody>
        </Card>

        {/* Dưới 768 (MA4): bộ lọc, các thẻ mã lớp và ghi chú nằm thẳng trên nền trang. */}
        <div className="grid grid-cols-1 gap-4 md:hidden">
          <div data-on="canvas" className="flex min-w-0">
            {filterControl}
          </div>
          {empty ? (
            <Card>{empty}</Card>
          ) : (
            <CardList>
              {shown.map((item) => (
                <li
                  key={item.classCode}
                  className={cn(
                    LIST_ITEM_CLASS,
                    "grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-2"
                  )}
                >
                  <span className="min-w-0 self-center type-code font-semibold [overflow-wrap:anywhere] text-fg">
                    {item.classCode}
                  </span>
                  <div className="self-start">
                    <AssignedStatus assigned={item.assigned} />
                  </div>
                  <p className="m-0 min-w-0 self-center type-body text-fg-subtle">
                    {assignedTo(T, item) ?? "—"}
                  </p>
                  <div className="self-end">
                    <LabelAction item={item} inCard />
                  </div>
                </li>
              ))}
            </CardList>
          )}
          <p className="m-0 type-body text-fg-subtlest">
            {T.HEALTHY_IN_CROP_FORM}
          </p>
        </div>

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
 * Chưa gán: nút Tertiary Gray S "Thêm bệnh với mã này" (dưới 768 cỡ L; v3 D6 nút trắng có
 * viền). Đã gán: "Chỉnh sửa" sang form của bệnh hoặc loại cây đang giữ mã; trên thẻ dưới 768
 * là nút tròn Secondary Gray (MA4).
 */
function LabelAction({
  item,
  inCard = false,
}: {
  item: ModelLabelItem
  inCard?: boolean
}) {
  const T = useText(CATALOG_TEXT)
  if (!item.assigned) {
    return (
      <Button
        variant="tertiary-gray"
        size="sm"
        className={BUTTON_TOUCH_CLASS}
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
      <IconButton
        variant={inCard ? "secondary-gray" : undefined}
        label={T.EDIT_NAMED(item.classCode)}
        href={href}
      >
        <Pencil aria-hidden />
      </IconButton>
    </div>
  )
}

/** Khung chờ đúng hình S6: hàng 2 KPI + card bảng 8 dòng (từ 768) hoặc các thẻ (dưới 768). */
function LabelsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4">
      <div className={SUMMARY_GRID}>
        {[0, 1].map((i) => (
          <Card key={i} className="min-w-0">
            <div className="grid gap-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-8 w-12" />
            </div>
          </Card>
        ))}
      </div>
      <Card className="min-w-0 gap-0 p-0 max-md:hidden">
        <div className={TOOLBAR_CLASS}>
          <Skeleton className="h-9 w-44 rounded-full" />
        </div>
        <CardBody>
          <RowsSkeleton rows={8} tableFrom="md" />
        </CardBody>
      </Card>
      <CardListSkeleton rows={4} />
    </div>
  )
}
