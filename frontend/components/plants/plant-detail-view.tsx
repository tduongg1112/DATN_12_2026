"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  ArrowRight,
  Camera,
  Pencil,
  Plus,
  Repeat,
  Sprout,
  Trash2,
} from "lucide-react"

import { ConfirmDialog } from "@/components/ds/confirm-dialog"
import { CoverImage } from "@/components/ds/cover-image"
import { HealthStatus } from "@/components/ds/health-status"
import { InfoList, InfoRow } from "@/components/ds/info-row"
import { PageHeader } from "@/components/ds/page-header"
import { SeverityPill } from "@/components/ds/severity-pill"
import { Tag } from "@/components/ds/status-tag"
import { EmptyState, ErrorState } from "@/components/ds/states"
import { notify } from "@/components/ds/toast"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardHeader,
  CardHeading,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { usePageBreadcrumb } from "@/components/layout/page-breadcrumb"
import { useApiRequest } from "@/hooks/use-api-request"
import { CLIENT_ERRORS, isApiError } from "@/lib/api"
import { libraryApi } from "@/lib/api/library"
import { plantsApi } from "@/lib/api/plants"
import {
  DIAGNOSIS_TEXT,
  formatDiagnosisTime,
  textLines,
} from "@/lib/diagnosis/text"
import { useDocumentTitle, useText } from "@/lib/i18n"
import {
  diagnosePlantHref,
  diseaseDetailHref,
  parsePositiveId,
  plantEditHref,
  ROUTES,
} from "@/lib/navigation"
import {
  clearSuggestions,
  hasFollowUp,
  pendingSuggestions,
} from "@/lib/plants/follow-ups"
import { formatDate, PLANTS_TEXT } from "@/lib/plants/text"
import type {
  CurrentDisease,
  PlantDetail,
  PlantLogView,
  ReminderView,
} from "@/lib/types/plants"
import { cn } from "@/lib/utils"

import { ItemActions } from "./item-actions"
import { CareNoteSheet, StatusSheet } from "./plant-sheets"
import { PlantFollowUps, ReminderSheet } from "./reminder-sheets"
import { IconTile, PlantTimeline } from "./plant-timeline"
import { REMINDER_ICONS } from "./reminder-icons"
import { MEDIA, useMediaQuery } from "./use-media-query"

/**
 * Tiêu đề thẻ của chi tiết cây: từ 768 là nhãn viết hoa 12 mờ (v4 U6), dưới 768 giữ tiêu đề khối
 * `type-section` (M6).
 */
const CARD_LABEL_CLASS = "md:type-label md:text-fg-subtlest"

/** Mục đang sửa hoặc sắp xoá: một lịch nhắc hoặc một ghi chú chăm sóc (OQ-117). */
type ItemTarget =
  | { kind: "reminder"; item: ReminderView }
  | { kind: "note"; item: PlantLogView }

/**
 * S3 Chi tiết cây `/plants/detail?id=` (US-03 → 08; BR-05 → 09, 11; v4 Figma U6, M6). Đọc
 * `useSearchParams` nên trang phải bọc `<Suspense>`. Page header vẽ trong nội dung vì tiêu đề là
 * tên cây.
 */
export function PlantDetailView() {
  const T = useText(PLANTS_TEXT)
  const diagnosisText = useText(DIAGNOSIS_TEXT)
  useDocumentTitle(T.PAGE_TITLE)
  const searchParams = useSearchParams()
  const id = parsePositiveId(searchParams.get("id"))
  const request = useApiRequest(id === null ? null : `plant:${id}`, (signal) =>
    plantsApi.get(id ?? 0, signal)
  )
  /** Bản mới nhất sau khi cập nhật tình trạng (không phải tải lại). */
  const [updated, setUpdated] = React.useState<PlantDetail | null>(null)
  const loaded = request.data?.id === id ? request.data : undefined
  const data = updated && loaded && updated.id === loaded.id ? updated : loaded

  if (
    id === null ||
    request.error?.status === 404 ||
    request.error?.status === 400
  ) {
    return (
      <>
        <PlantDetailHeader />
        <Card>
          <EmptyState
            illustration="not-found"
            icon={Sprout}
            message={diagnosisText.NOT_FOUND}
            secondaryAction={{ label: T.BACK_TO_PLANTS, href: ROUTES.plants }}
          />
        </Card>
      </>
    )
  }
  if (request.error) {
    return (
      <>
        <PlantDetailHeader />
        <ErrorState message={request.error.message} onRetry={request.reload} />
      </>
    )
  }
  if (!data) {
    return (
      <>
        <PlantDetailHeader />
        <PlantDetailSkeleton />
      </>
    )
  }
  return (
    <DetailContent
      key={data.id}
      plant={data}
      onChanged={(next) => setUpdated(next)}
      onReload={() => {
        setUpdated(null)
        request.reload()
      }}
    />
  )
}

function DetailContent({
  plant,
  onChanged,
  onReload,
}: {
  plant: PlantDetail
  onChanged: (plant: PlantDetail) => void
  onReload: () => void
}) {
  const T = useText(PLANTS_TEXT)
  const clientErrors = useText(CLIENT_ERRORS)
  const router = useRouter()
  const [sheet, setSheet] = React.useState<
    | "status"
    | "note"
    | "reminder"
    | "delete"
    | "edit-item"
    | "delete-item"
    | null
  >(null)
  /** Lịch nhắc hoặc ghi chú đang sửa / sắp xoá; giữ lại khi đóng để sheet đóng êm. */
  const [target, setTarget] = React.useState<ItemTarget | null>(null)
  const [removingItem, setRemovingItem] = React.useState(false)
  /** Mỗi lần mở "Đặt lịch nhắc" dựng lại form, để giờ mặc định tính theo lúc mở. */
  const [reminderForm, setReminderForm] = React.useState(0)
  const [deleting, setDeleting] = React.useState(false)
  /**
   * Gợi ý nhắc vừa nhận khi tạo cây (S2, S5), kèm lịch "Kiểm tra lại cây" khi tạo từ lượt bệnh
   * (OQ-120): mở "Gợi ý lịch nhắc" một lần.
   */
  const [followUp] = React.useState(() => pendingSuggestions(plant.id))
  React.useEffect(() => clearSuggestions(plant.id), [plant.id])

  async function remove() {
    setDeleting(true)
    try {
      await plantsApi.remove(plant.id)
      notify(T.DELETED, { tone: "success" })
      router.replace(ROUTES.plants)
    } catch (e) {
      notify(isApiError(e) ? e.message : clientErrors.INTERNAL_ERROR, {
        tone: "danger",
      })
      setDeleting(false)
      setSheet(null)
    }
  }

  function openItem(next: ItemTarget, action: "edit-item" | "delete-item") {
    setTarget(next)
    setSheet(action)
  }

  /** R4 hoặc P9: xoá hẳn lịch nhắc hoặc ghi chú, rồi tải lại cây. */
  async function removeItem() {
    if (!target) return
    setRemovingItem(true)
    try {
      if (target.kind === "reminder") {
        await plantsApi.removeReminder(plant.id, target.item.id)
        notify(T.REMINDER_DELETED, { tone: "success" })
      } else {
        await plantsApi.removeLog(plant.id, target.item.id)
        notify(T.NOTE_DELETED, { tone: "success" })
      }
      setSheet(null)
      onReload()
    } catch (e) {
      notify(isApiError(e) ? e.message : clientErrors.INTERNAL_ERROR, {
        tone: "danger",
      })
      setSheet(null)
    } finally {
      setRemovingItem(false)
    }
  }

  const info: { term: string; value: string }[] = [
    { term: T.CROP, value: plant.crop.name },
    ...(plant.plantedDate
      ? [{ term: T.PLANTED_DATE, value: formatDate(plant.plantedDate) }]
      : []),
    ...(plant.note ? [{ term: T.NOTE, value: plant.note }] : []),
    ...(plant.lastDiagnosedAt
      ? [
          {
            term: T.LAST_DIAGNOSED_LABEL,
            value: formatDate(plant.lastDiagnosedAt),
          },
        ]
      : []),
  ]
  const disease = plant.currentDisease
  const treatment = textLines(disease?.treatment ?? null)
  const canChangeStatus = plant.allowedStatusChanges.length > 0
  // OQ-112: loại cây đang tạm ẩn thì ẩn nút "Chẩn đoán lại" để không dẫn tới ngõ cụt.
  const activeCrops = useApiRequest("crops", (signal) =>
    libraryApi.crops(signal)
  )
  const canDiagnose =
    !activeCrops.data || activeCrops.data.some((c) => c.id === plant.crop.id)
  const wide = useMediaQuery(MEDIA.wide)
  usePageBreadcrumb([
    { label: T.PAGE_TITLE, href: ROUTES.plants },
    { label: plant.name },
  ])

  return (
    <>
      <PlantDetailHeader plant={plant} />

      {/* Lưới hai cột từ 1024 (v4 U6): trái 8/12 (bệnh đang mắc, dòng thời gian), phải 4/12 (thông
       * tin cây, lịch nhắc). Hai cột bằng đáy: thẻ cuối mỗi cột giãn hết phần còn lại. Dưới 1024
       * hai cột thành `contents`, các thẻ xếp một cột theo thứ tự M6 (thông tin, bệnh, lịch nhắc,
       * dòng thời gian). Mobile chừa chỗ cho nút "Chẩn đoán lại" dính đáy (cao 52 + cách 12). */}
      <div className="grid grid-cols-1 gap-5 max-md:pb-16 md:gap-6 lg:grid-cols-12">
        <div className="contents lg:col-span-4 lg:col-start-9 lg:row-start-1 lg:flex lg:min-w-0 lg:flex-col lg:gap-6">
          <Card
            className={cn(
              "gap-0 p-3 md:p-3 lg:last:flex-1",
              disease ? "max-lg:order-2" : "max-lg:order-1"
            )}
          >
            <div className="grid gap-4 md:max-lg:grid-cols-2 md:max-lg:items-start md:max-lg:gap-6">
              <CoverImage
                src={plant.avatarUrl}
                alt={T.PLANT_PHOTO(plant.name)}
                iconSize={48}
                className="aspect-[4/3] rounded-md"
              />
              <div className="grid min-w-0 content-start gap-4 px-2 md:px-3 md:max-lg:px-0">
                {/* Dưới 768 tình trạng nằm dưới ảnh (M6) thay vì cạnh tên cây ở page header. */}
                <HealthStatus
                  status={plant.healthStatus}
                  className="justify-self-start md:hidden"
                />
                {/* Từ 768: nhãn trái, giá trị phải, kẻ dòng (U6). Dưới 768: hai cột, nhãn trên giá
                 * trị, không kẻ dòng (M6). */}
                <InfoList
                  className={cn(
                    wide
                      ? "[&_dt]:shrink-0"
                      : "-mt-2 grid-cols-2 gap-x-4 divide-y-0 [&>div]:content-start"
                  )}
                >
                  {info.map((row) => (
                    <InfoRow
                      key={row.term}
                      label={row.term}
                      stacked={!wide}
                      spread={wide}
                    >
                      {row.value}
                    </InfoRow>
                  ))}
                </InfoList>
              </div>
            </div>
            {/* Hàng nút (U6, M6): "Chẩn đoán lại" (nút Sprout duy nhất của màn; dưới 768 dính đáy
             * nên không lặp ở đây), hai nút viền xếp dọc, đường chia, rồi "Chỉnh sửa" (chữ Leaf) và
             * "Xoá cây" (chữ Clay) chia đôi. */}
            <div className="grid gap-3 px-2 pt-5 pb-2 md:px-3 md:pb-3">
              {canDiagnose && (
                <Button
                  className="w-full max-md:hidden"
                  nativeButton={false}
                  render={<Link href={diagnosePlantHref(plant.id)} />}
                >
                  <Camera aria-hidden />
                  {T.DIAGNOSE_AGAIN}
                </Button>
              )}
              {canChangeStatus && (
                <Button
                  variant="secondary-gray"
                  className="w-full"
                  onClick={() => setSheet("status")}
                >
                  {T.UPDATE_STATUS}
                </Button>
              )}
              <Button
                variant="secondary-gray"
                className="w-full"
                onClick={() => {
                  setReminderForm((n) => n + 1)
                  setSheet("reminder")
                }}
              >
                {T.REMIND_ME}
              </Button>
              <div className="mt-1 grid grid-cols-2 gap-3 border-t border-line-subtlest pt-3">
                <Button
                  variant="link"
                  className="w-full"
                  nativeButton={false}
                  render={<Link href={plantEditHref(plant.id)} />}
                >
                  <Pencil aria-hidden />
                  {T.EDIT}
                </Button>
                <Button
                  variant="text"
                  className="w-full text-fg-danger"
                  onClick={() => setSheet("delete")}
                >
                  <Trash2 aria-hidden />
                  {T.DELETE}
                </Button>
              </div>
            </div>
          </Card>
          {plant.reminders.length > 0 && (
            <RemindersCard
              className="max-lg:order-3 lg:flex-1"
              reminders={plant.reminders}
              onEdit={(item) =>
                openItem({ kind: "reminder", item }, "edit-item")
              }
              onDelete={(item) =>
                openItem({ kind: "reminder", item }, "delete-item")
              }
            />
          )}
        </div>

        <div className="contents lg:col-span-8 lg:col-start-1 lg:row-start-1 lg:flex lg:min-w-0 lg:flex-col lg:gap-6">
          {disease && (
            <DiseaseCard
              className="max-lg:order-1"
              disease={disease}
              treatment={treatment}
              dark={wide}
            />
          )}
          <Card className="max-lg:order-4 lg:flex-1">
            <CardHeader className="items-center max-sm:flex-wrap">
              <CardHeading className="max-sm:min-w-fit">
                <CardTitle level="section" className={CARD_LABEL_CLASS}>
                  {T.TIMELINE}
                </CardTitle>
              </CardHeading>
              <CardAction>
                {/* Từ 768 là nút chữ Leaf (U6); dưới 768 nút viền cỡ S (M6), vùng chạm vẫn 44
                 * nhờ `::after` của `Button`. */}
                <Button
                  variant={wide ? "link" : "tertiary-gray"}
                  size="sm"
                  onClick={() => setSheet("note")}
                >
                  <Plus aria-hidden />
                  {T.ADD_NOTE}
                </Button>
              </CardAction>
            </CardHeader>
            <PlantTimeline
              plant={plant}
              onEditNote={(item) =>
                openItem({ kind: "note", item }, "edit-item")
              }
              onDeleteNote={(item) =>
                openItem({ kind: "note", item }, "delete-item")
              }
            />
          </Card>
        </div>
      </div>

      {/* Dưới 768: "Chẩn đoán lại" dính đáy trên dock kèm nền chuyển mờ tránh đè cắt nút/chữ. */}
      {canDiagnose && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-10 bg-gradient-to-t from-canvas via-canvas/95 to-transparent px-5 pt-6 pb-[calc(94px+env(safe-area-inset-bottom,0px))] md:hidden">
          <Button
            className="pointer-events-auto w-full"
            nativeButton={false}
            render={<Link href={diagnosePlantHref(plant.id)} />}
          >
            <Camera aria-hidden />
            {T.DIAGNOSE_AGAIN}
          </Button>
        </div>
      )}

      <StatusSheet
        plant={plant}
        open={sheet === "status"}
        onOpenChange={(open) => setSheet(open ? "status" : null)}
        onSaved={onChanged}
      />
      <CareNoteSheet
        plantId={plant.id}
        open={sheet === "note"}
        onOpenChange={(open) => setSheet(open ? "note" : null)}
        onSaved={onReload}
      />
      <ReminderSheet
        key={reminderForm}
        plantId={plant.id}
        open={sheet === "reminder"}
        onOpenChange={(open) => setSheet(open ? "reminder" : null)}
        onSaved={onReload}
      />
      {/* Sửa lịch nhắc hoặc ghi chú (OQ-117): dùng lại hai sheet trên ở chế độ sửa. */}
      {target?.kind === "reminder" && (
        <ReminderSheet
          key={`reminder-${target.item.id}`}
          plantId={plant.id}
          reminder={target.item}
          open={sheet === "edit-item"}
          onOpenChange={(open) => setSheet(open ? "edit-item" : null)}
          onSaved={onReload}
        />
      )}
      {target?.kind === "note" && (
        <CareNoteSheet
          key={`note-${target.item.id}`}
          plantId={plant.id}
          log={target.item}
          open={sheet === "edit-item"}
          onOpenChange={(open) => setSheet(open ? "edit-item" : null)}
          onSaved={onReload}
        />
      )}
      <ConfirmDialog
        open={sheet === "delete-item"}
        onOpenChange={(open) => setSheet(open ? "delete-item" : null)}
        title={
          target?.kind === "reminder"
            ? T.DELETE_REMINDER_TITLE(target.item.title)
            : T.DELETE_NOTE_TITLE
        }
        description={
          <p className="m-0">
            {target?.kind === "reminder"
              ? T.DELETE_REMINDER_BODY
              : T.DELETE_NOTE_BODY}
          </p>
        }
        confirmLabel={T.DELETE_ITEM}
        cancelLabel={T.CANCEL}
        onConfirm={removeItem}
        busy={removingItem}
      />
      {hasFollowUp(followUp) && (
        <PlantFollowUps
          link={{ plant, suggestRecovered: false, ...followUp }}
          onDone={onReload}
        />
      )}
      <ConfirmDialog
        open={sheet === "delete"}
        onOpenChange={(open) => setSheet(open ? "delete" : null)}
        title={T.DELETE_TITLE(plant.name)}
        description={<p className="m-0">{T.DELETE_BODY}</p>}
        confirmLabel={T.DELETE}
        cancelLabel={T.CANCEL}
        onConfirm={remove}
        busy={deleting}
      />
    </>
  )
}

/**
 * Page header của S3: nút quay lại (về trang trước trong app; mở thẳng thì về `/plants`),
 * tiêu đề là tên cây kèm tình trạng (v4 U6; dưới 768 tình trạng chuyển vào thẻ thông tin, M6).
 * Không có nút (DS3-07): nút nằm trong thẻ thông tin ở cột phải.
 */
export function PlantDetailHeader({ plant }: { plant?: PlantDetail }) {
  return (
    <PageHeader
      title={
        plant ? (
          <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
            {plant.name}
            {/* Tag nằm trong `h1` viết hoa, giãn chữ âm: trả về chữ thường, giãn chữ 0. */}
            <HealthStatus
              status={plant.healthStatus}
              className="tracking-normal normal-case max-md:hidden"
            />
          </span>
        ) : undefined
      }
      backHref={ROUTES.plants}
      backBehavior="history"
    />
  )
}

/**
 * Thẻ "Bệnh đang mắc" (BR-06; v4 Figma U6, M6). Tên bệnh cùng dòng với tag mức độ nguy hại (Dương
 * yêu cầu 01/12); tên dài thì tag xuống dòng.
 * - `dark` (từ 768, U6): thẻ nền Moss, khối quan trọng nhất của màn (DS4-05). Nhãn viết hoa mờ,
 *   nút viền trắng "Xem chi tiết bệnh", tên bệnh `type-h2` chữ trắng; "Hướng xử lý" là các khối
 *   trắng mờ bo 20, số trong ô tròn Sprout.
 * - Dưới 768 (M6): thẻ sáng, tiêu đề `type-section` và liên kết "Xem chi tiết bệnh" cùng hàng (hẹp
 *   thì liên kết xuống dòng), tên bệnh 18; các bước là khối tint, số trong ô tròn Moss.
 */
function DiseaseCard({
  disease,
  treatment,
  dark,
  className,
}: {
  disease: CurrentDisease
  treatment: string[]
  dark: boolean
  className?: string
}) {
  const T = useText(PLANTS_TEXT)
  const detailLink = disease.detailAvailable && (
    <Button
      variant={dark ? "inverse" : "link"}
      size="sm"
      nativeButton={false}
      render={<Link href={diseaseDetailHref(disease.id)} />}
    >
      {T.VIEW_DISEASE}
      {dark && <ArrowRight aria-hidden />}
    </Button>
  )
  return (
    <Card
      tone={dark ? "inverse" : undefined}
      className={cn("gap-5", dark && "wash-leaf p-7", className)}
    >
      <CardHeader className="items-center max-sm:flex-wrap">
        <CardHeading className="max-sm:min-w-fit">
          {dark ? (
            <h2 className="m-0 type-label text-fg-inverse-subtle">
              {T.CURRENT_DISEASE}
            </h2>
          ) : (
            <CardTitle level="section">{T.CURRENT_DISEASE}</CardTitle>
          )}
        </CardHeading>
        {detailLink && <CardAction>{detailLink}</CardAction>}
      </CardHeader>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h3
          className={cn(
            "m-0 min-w-0 [overflow-wrap:anywhere]",
            dark ? "type-h2 text-fg-inverse" : "type-subsection text-fg"
          )}
        >
          {disease.name}
        </h3>
        <SeverityPill severity={disease.severity} />
      </div>
      {treatment.length > 0 && (
        <section
          className={cn(
            "grid gap-3 border-t pt-5",
            dark ? "border-white/15" : "border-line-subtlest"
          )}
        >
          <h4
            className={cn(
              "m-0",
              dark
                ? "type-label text-fg-inverse-subtle"
                : "type-body-sm text-fg-subtle"
            )}
          >
            {T.TREATMENT}
          </h4>
          <ol className="m-0 grid list-none gap-3 p-0">
            {treatment.map((line, i) => (
              <li
                key={i}
                className={cn(
                  "flex items-start gap-3 rounded-lg px-4 py-3",
                  dark ? "bg-white/8" : "bg-brand-subtle"
                )}
              >
                <span
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-full type-footnote font-medium type-num",
                    dark
                      ? "bg-highlight text-fg-on-accent"
                      : "bg-surface-inverse text-fg-inverse"
                  )}
                >
                  {i + 1}
                </span>
                <span
                  className={cn(
                    "min-w-0 pt-0.5 type-body-lg",
                    dark ? "text-fg-inverse" : "text-fg"
                  )}
                >
                  {line}
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </Card>
  )
}

/**
 * Thẻ "Lịch nhắc" (OQ-49; v4 Figma U6, M6): nhắc đang bật, gồm cả lịch nhắc mặc định "Kiểm tra
 * lại" (BR-20). Mỗi hàng là icon trong ô tròn tint 40, tên 16 medium, dòng "Lần tới" và ghi chú
 * người dùng nhập (OQ-83) nếu có. Nhắc lặp có tag tint "mỗi {n} ngày": từ 768 nằm dưới dòng "Lần
 * tới" kèm icon lặp (U6), dưới 768 cạnh tên (M6). Cuối hàng là nút "⋯" Sửa / Xoá (BR-14a, OQ-117).
 */
function RemindersCard({
  reminders,
  onEdit,
  onDelete,
  className,
}: {
  reminders: ReminderView[]
  onEdit: (reminder: ReminderView) => void
  onDelete: (reminder: ReminderView) => void
  className?: string
}) {
  const T = useText(PLANTS_TEXT)
  return (
    <Card className={className}>
      <CardTitle level="section" className={CARD_LABEL_CLASS}>
        {T.REMINDERS}
      </CardTitle>
      <ul className="m-0 grid list-none content-start divide-y divide-line-subtlest p-0">
        {reminders.map((r) => (
          <li
            key={r.id}
            className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
          >
            <IconTile icon={REMINDER_ICONS[r.type]} tone="tint" />
            <span className="grid min-w-0 flex-1 justify-items-start gap-0.5">
              <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                <span className="type-title [overflow-wrap:anywhere] text-fg">
                  {r.title}
                </span>
                {r.repeatDays ? (
                  <Tag className="md:hidden">{T.EVERY(r.repeatDays)}</Tag>
                ) : null}
              </span>
              <span className="type-body-sm text-fg-subtlest">
                {T.NEXT_AT(formatDiagnosisTime(r.nextRemindAt))}
              </span>
              {r.note && (
                <span className="type-body-sm [overflow-wrap:anywhere] whitespace-pre-line text-fg-subtle">
                  {r.note}
                </span>
              )}
              {r.repeatDays ? (
                <Tag className="mt-1.5 max-md:hidden">
                  <span className="inline-flex items-center gap-1.5">
                    <Repeat aria-hidden className="size-3.5 shrink-0" />
                    {T.EVERY(r.repeatDays)}
                  </span>
                </Tag>
              ) : null}
            </span>
            <ItemActions
              label={r.title}
              onEdit={() => onEdit(r)}
              onDelete={() => onDelete(r)}
            />
          </li>
        ))}
      </ul>
    </Card>
  )
}

/**
 * Khung chờ đúng hình (DS 7.15): cột phải thẻ ảnh, thông tin và hàng nút; cột trái thẻ bệnh và
 * thẻ dòng thời gian (dưới 1024 xếp một cột, thẻ thông tin trước).
 */
export function PlantDetailSkeleton() {
  const T = useText(PLANTS_TEXT)
  return (
    <div
      role="status"
      aria-live="polite"
      className="grid grid-cols-1 gap-5 md:gap-6 lg:grid-cols-12 lg:items-start"
    >
      <span className="sr-only">{T.LOADING}</span>
      <Card
        className="gap-0 p-3 md:p-3 lg:col-span-4 lg:col-start-9 lg:row-start-1"
        aria-hidden
      >
        <div className="grid gap-4 md:max-lg:grid-cols-2 md:max-lg:gap-6">
          <Skeleton className="aspect-[4/3] rounded-md" />
          <div className="grid content-start gap-2 px-2 md:px-3 md:max-lg:px-0">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-5 w-3/5" />
          </div>
        </div>
        <div className="grid gap-3 px-2 pt-5 pb-2 md:px-3 md:pb-3">
          <Skeleton className="h-12 w-full rounded-full max-md:hidden" />
          <Skeleton className="h-12 w-full rounded-full" />
        </div>
      </Card>
      <div
        className="grid gap-5 md:gap-6 lg:col-span-8 lg:col-start-1 lg:row-start-1"
        aria-hidden
      >
        <Card className="gap-3">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-20" />
        </Card>
        <Card className="gap-3">
          <Skeleton className="h-6 w-1/4" />
          <Skeleton className="h-16" />
        </Card>
      </div>
    </div>
  )
}
