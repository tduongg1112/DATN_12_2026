"use client"

import * as React from "react"
import Link from "next/link"
import { Pencil, Plus } from "lucide-react"

import { Alert } from "@/components/ds/alert"
import { ConfirmDialog } from "@/components/ds/confirm-dialog"
import { IconButton } from "@/components/ds/icon-button"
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
  CardBodyFooter,
  CardList,
  CardListSkeleton,
  LIST_ITEM_CLASS,
  RowsSkeleton,
  TABLE_CARD_CLASS,
  TABLE_HEAD_CLASS,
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
  "grid grid-cols-2 gap-5 md:gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,2.6fr)]"
/** Khoảng cách giữa các khối của màn: 20 dưới 768, 24 từ 768 (v4). */
const STACK_CLASS = "grid grid-cols-1 gap-5 md:gap-6"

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
 * S6 Nhãn mô hình (US-07; BR-15, 19; OQ-59; design_system/screens/catalog.md; v4 Figma D6,
 * MA4): đối chiếu danh sách mã lớp của mô hình đang dùng (M1) với danh mục. Trên cùng là hàng
 * tóm tắt: 2 thẻ KPI và alert nhắc gán (khi còn mã chưa gán); rồi thẻ "Không còn trong mô
 * hình" (M2, khi có); rồi thẻ bảng bo 28 (lọc "Tất cả" / "Chưa gán" trong thẻ, danh sách phẳng
 * theo code chứ không nhóm theo loại cây như bản vẽ) từ 768, dưới 768 là các thẻ mã lớp trên
 * nền trang. Page header vẽ ở đây vì mô tả "{n} mã lớp" lấy từ M1 (bản 2.1).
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
      <div className={STACK_CLASS}>
        {/* Hàng tóm tắt (D6): 2 KPI + alert; dưới 1024 alert xuống hàng riêng rộng hết (MA4). */}
        <div className={SUMMARY_GRID}>
          <LabelKpi
            label={T.MODEL_CODES}
            value={formatCount(items.length, locale)}
          />
          <LabelKpi
            label={T.UNASSIGNED}
            value={formatCount(unassigned.length, locale)}
            warning={unassigned.length > 0}
          />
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
                <li key={s.classCode} className="grid gap-1 py-3 first:pt-0">
                  <span className="type-body-sm font-medium [overflow-wrap:anywhere] text-fg">
                    {s.classCode}
                  </span>
                  <span className="type-body-sm text-fg-subtle">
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

        {/* Từ 768: thẻ bảng bo 28 (bộ lọc trong thẻ, bảng sát mép thẻ, chân thẻ; D6). */}
        <Card className={cn(TABLE_CARD_CLASS, "max-md:hidden")}>
          <div className={TOOLBAR_CLASS}>{filterControl}</div>
          {empty ?? (
            <Table framed={false}>
              <TableCaption>{T.LABELS}</TableCaption>
              <TableHeader className={TABLE_HEAD_CLASS}>
                <TableColumnHeads columns={columns.list} />
              </TableHeader>
              <TableBody>
                {shown.map((item) => (
                  <TableRow key={item.classCode}>
                    <TableCell
                      align={COL.classCode.align}
                      className="min-w-44 type-body-sm font-medium [overflow-wrap:anywhere] text-fg"
                    >
                      {item.classCode}
                    </TableCell>
                    <TableCell
                      align={COL.assignedTo.align}
                      className="min-w-32 type-body-sm text-fg-subtle"
                    >
                      <AssignedTo item={item} />
                    </TableCell>
                    <TableCell
                      align={COL.status.align}
                      className="whitespace-nowrap"
                    >
                      <AssignedStatus assigned={item.assigned} />
                    </TableCell>
                    {/* Nút thao tác cách mép thẻ 12: icon thẳng mép chữ 24 của bảng (D6). */}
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
            <p className="m-0 type-body-sm text-fg-subtlest">
              {T.HEALTHY_IN_CROP_FORM}
            </p>
          </CardBodyFooter>
        </Card>

        {/* Dưới 768 (MA4): bộ lọc, các thẻ mã lớp và ghi chú nằm thẳng trên nền trang. */}
        <div className="grid grid-cols-1 gap-5 md:hidden">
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
                  <span className="min-w-0 self-center type-title [overflow-wrap:anywhere] text-fg">
                    {item.classCode}
                  </span>
                  <div className="self-start">
                    <AssignedStatus assigned={item.assigned} />
                  </div>
                  <p className="m-0 min-w-0 self-center type-body-sm text-fg-subtle">
                    {assignedTo(T, item) ?? "—"}
                  </p>
                  <div className="self-end">
                    <LabelAction item={item} inCard />
                  </div>
                </li>
              ))}
            </CardList>
          )}
          <p className="m-0 type-body-sm text-fg-subtlest">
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

/**
 * Một ô KPI của hàng tóm tắt (v4 D6, MA4): nhãn `type-label`, số `type-kpi` nét 400 (dưới 768
 * `type-h1`). Số bám đáy thẻ: nhãn dài xuống dòng (EN, 360) mà hai số vẫn thẳng hàng. Còn mã
 * chưa gán thì số tô Clay (`text-fg-warning`), như bản trước.
 */
function LabelKpi({
  label,
  value,
  warning = false,
}: {
  label: string
  value: string
  warning?: boolean
}) {
  return (
    <Card className="min-w-0 justify-between gap-2">
      <p className="m-0 type-label text-fg-subtle">{label}</p>
      <p
        className={cn(
          "m-0 type-kpi type-num max-md:type-h1 max-md:font-normal",
          warning ? "text-fg-warning" : "text-fg-strong"
        )}
      >
        {value}
      </p>
    </Card>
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
 * Chưa gán: nút Tertiary Gray S "Thêm bệnh với mã này" kèm icon `Plus` trong bảng (dưới 768 cao
 * 44, không icon; v4 D6, MA4). Đã gán: "Chỉnh sửa" sang form của bệnh hoặc loại cây đang giữ
 * mã; trên thẻ dưới 768 là nút tròn Secondary Gray (MA4).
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
    // OQ-115: mã khoẻ mạnh gán ở form loại cây (BR-16), không hiện nút "Thêm bệnh với mã này".
    if (/healthy/i.test(item.classCode)) return null
    return (
      <Button
        variant="tertiary-gray"
        size="sm"
        className={BUTTON_TOUCH_CLASS}
        nativeButton={false}
        render={<Link href={diseaseNewHref(item.classCode)} />}
      >
        {!inCard && <Plus aria-hidden />}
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

/** Khung chờ đúng hình S6: hàng 2 KPI + thẻ bảng 8 dòng (từ 768) hoặc các thẻ (dưới 768). */
function LabelsSkeleton() {
  return (
    <div className={STACK_CLASS}>
      <div className={SUMMARY_GRID}>
        {[0, 1].map((i) => (
          <Card key={i} className="min-w-0 gap-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-10 w-16 md:h-12" />
          </Card>
        ))}
      </div>
      <Card className={cn(TABLE_CARD_CLASS, "max-md:hidden")}>
        <div className={TOOLBAR_CLASS}>
          <Skeleton className="h-9 w-44 rounded-full" />
        </div>
        <RowsSkeleton rows={8} tableFrom="md" />
      </Card>
      <CardListSkeleton rows={4} />
    </div>
  )
}
